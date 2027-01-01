// Decides what is worth a message. Pure: forecast and memory in, messages and new memory out.
const Q = 900000, H = 3600000, MIN = 60000;
export function decide(wx, mem, now) {
  const out = [], m = { ...mem }, clock = t => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: wx.tz }).format(t), hour = +clock(now).slice(0, 2), day = new Intl.DateTimeFormat('en-CA', { timeZone: wx.tz }).format(now);
  if (hour >= 22 || hour < 7) return { out, mem: m }; // quiet at night
  const rain = wx.rain.filter(x => x.t + Q > now), at = t => wx.hours.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), due = (k, gap) => now - (m[k] ?? 0) > gap, hrs = n => wx.hours.filter(x => x.t > now - H && x.t <= now + n * H);

  const storm = hrs(3).find(x => x.storm);
  if (storm && due('storm', 6 * H)) { out.push({ tag: 'storm', title: 'Thunderstorm possible', body: storm.t <= now ? 'It could start at any time. Go indoors if you hear thunder.' : `Around ${clock(storm.t)}. Go indoors if you hear thunder.` }); m.storm = now }

  const first = rain.find(x => x.mm >= .1), soon = first && first.t - now < 45 * MIN;
  if (soon) {
    let end = first.t; for (const x of rain) if (x.mm >= .1 && x.t - end <= 2 * Q) end = x.t; end += Q;
    const word = at(Math.max(first.t, now)).snow ? 'Snow' : 'Rain', heavy = rain.find(x => x.mm >= 1.5 && x.t < end), until = end - now > 20 * H ? 'It looks set in.' : `Until about ${clock(end)}.`;
    if (due('wet', H)) { // new spell: at least an hour since it was last wet
      const mins = Math.max(5, Math.round((first.t - now) / MIN / 5) * 5);
      out.push({ tag: 'rain', title: first.t <= now ? (word === 'Snow' ? 'It’s snowing' : 'It’s raining') : `${word} in about ${mins} minutes`, body: until + (heavy && word === 'Rain' ? ` Heavy around ${clock(heavy.t)}.` : '') }); if (heavy) m.heavy = now }
    else if (heavy && heavy.t - now < H && due('heavy', 3 * H)) { out.push({ tag: 'rain', title: 'Heavy rain on the way', body: `Around ${clock(heavy.t)}. ${until}` }); m.heavy = now }
    m.wet = Math.max(now, Math.min(end, now + 30 * MIN)); }

  const gust = hrs(6).reduce((a, b) => b.gust > a.gust ? b : a, { gust: 0 });
  if (gust.gust >= 55 && due('wind', 12 * H)) { out.push({ tag: 'wind', title: 'Very strong wind', body: `Gusts up to ${Math.round(gust.gust)} mph around ${clock(gust.t)}.` }); m.wind = now }

  if (hour >= 19 && m.frost !== day) { // one evening check for the night ahead
    const night = hrs(14).filter(x => x.t >= now - H), icy = night.filter(x => x.c <= .5 || x.c <= 1.5 && x.cloud < 50);
    if (icy.length) { const wet = wx.rain.some(x => x.mm >= .1 && x.t > now - H && x.t < icy.at(-1).t); out.push({ tag: 'frost', title: 'Frost likely tonight', body: `From about ${clock(icy[0].t)}, down to ${Math.round(Math.min(...night.map(x => x.c)))}°. Allow 5 minutes to clear the car.${wet ? ' Paths may be icy.' : ''}` }); m.frost = day } }
  return { out, mem: m };
}
