// Runs on GitHub every 15 minutes or so. These logs are public, so nothing private is ever printed.
import fs from 'node:fs'; import crypto from 'node:crypto'; import { push } from './push.mjs'; import { decide } from './rules.mjs';
const raw = (process.env.ALERTS || '').trim(), FILE = 'alerts-memory/state.json';
if (!raw) { console.log('Alerts are not set up yet.'); process.exit(0) }
let box; try { box = JSON.parse(Buffer.from(raw, 'base64').toString()); if (!box.sub?.endpoint || !box.key || !isFinite(box.lat)) throw 0 } catch { console.log('The ALERTS code is not complete. Copy it again from the app.'); process.exit(1) }
let mem = {}; try { mem = JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch {}
const get = async (url, headers = {}) => { const r = await fetch(url, { headers, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error('HTTP ' + r.status); return r.json() };

async function openMeteo() {
  const d = await get(`https://api.open-meteo.com/v1/forecast?latitude=${box.lat}&longitude=${box.lon}&minutely_15=precipitation&forecast_minutely_15=100&hourly=temperature_2m,weather_code,cloud_cover,wind_gusts_10m&timeformat=unixtime&timezone=auto&wind_speed_unit=mph&forecast_days=3`), h = d.hourly;
  return { rain: d.minutely_15.time.map((t, i) => ({ t: (t - 900) * 1000, mm: d.minutely_15.precipitation[i] ?? 0 })), hours: h.time.map((t, i) => { const k = h.weather_code[i]; return { t: t * 1000, c: h.temperature_2m[i], cloud: h.cloud_cover[i] ?? 50, gust: h.wind_gusts_10m[i] ?? 0, storm: k >= 95, snow: k >= 71 && k <= 77 || k === 85 || k === 86 } }) };
}
async function metNorway() { // spare, if the first has hit its limit for this shared machine
  const d = await get(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${box.lat}&lon=${box.lon}`, { 'User-Agent': 'rain-clock github.com/2hy5dvw9sc-pixel/rain-clock' }), s = d.properties.timeseries.filter(x => x.data.next_1_hours);
  return { rain: s.flatMap(x => { const mm = x.data.next_1_hours.details.precipitation_amount ?? 0, t = Date.parse(x.time); return [0, 1, 2, 3].map(i => ({ t: t + i * 900000, mm: mm >= .2 ? Math.max(.1, mm / 4) : 0 })) }), hours: s.map(x => { const i = x.data.instant.details, k = x.data.next_1_hours.summary.symbol_code; return { t: Date.parse(x.time), c: i.air_temperature, cloud: i.cloud_area_fraction ?? 50, gust: (i.wind_speed_of_gust ?? i.wind_speed * 1.5) * 2.237, storm: /thunder/.test(k), snow: /snow/.test(k) } }) };
}

const id = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 12), list = []; let bad = false;
if (mem.id !== id) { mem = { id }; list.push({ tag: 'hello', title: 'Rain clock alerts are on', body: 'You’ll hear about rain, storms, strong wind and frost. Quiet from 22:00 to 07:00.' }) }
let wx; try { wx = await openMeteo() } catch { try { wx = await metNorway() } catch { console.log('No forecast this time.') } }
if (wx) { const r = decide({ ...wx, tz: box.tz || 'Europe/London' }, mem, Date.now()); mem = r.mem; list.push(...r.out) }
for (const m of list) { const s = await push(box, m).catch(() => 0); console.log(s >= 200 && s < 300 ? 'Sent a message.' : `A message was not accepted (${s}).`); if (!(s >= 200 && s < 300)) bad = true; if (s === 404 || s === 410) console.log('This phone has stopped alerts. Turn them on again in the app.') }
if (!list.length) console.log('Nothing to report.');
if (!bad) { fs.mkdirSync('alerts-memory', { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(mem)) }
process.exit(bad ? 1 : 0);
