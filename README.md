# Rain clock

A weather app that shows the next 24 hours as a clock face. Blue spokes mark when it will rain, longer spokes mean heavier rain, and the red hand is now. The shaded part, from midnight round to the red hand, is tomorrow.

Behind the clock is a landmark near the chosen place. The app finds a well-known sight on Wikipedia, takes its freely licensed photo from Wikimedia Commons, removes the sky and draws a live one in its place. Sun position, cloud, rain, snow, fog and lightning follow the forecast, and the moon shows its real phase. The clock rim marks daylight, twilight and darkness over 24 hours, with midnight at the top. Around Ely it uses a drawing of the cathedral made for this app. Photos keep their own licences, and each is credited in the app.

It is one file, `index.html`, with no build step and no API key. The small files beside it are only for the icon and alerts. It needs to be served over HTTPS so the browser will share your location.

The week list mentions snow when at least two of five weather centres forecast it. Under the clock it suggests the best time for a walk today and says whether frost is likely tonight.

From two days before the clocks change, a notice on the front says which way and when.

The Today section shows something worth looking out for, chosen from the day’s weather and what is usual in nature for the time of year, and the next key dates for the place: national days, bank holidays, festivals and clock changes. Diwali and Lunar New Year dates are built in up to 2030.

## Alerts on your phone

`.github/workflows/alerts.yml` checks the forecast about every 15 minutes and sends a message to one phone when rain, storms, strong wind or frost are on the way. It stays quiet from 22:00 to 07:00.

To set it up, open the app from its Home Screen icon, scroll to "Alerts on this phone", and follow the steps there. The app makes a code, which you save in this repository as an Actions secret called `ALERTS`. The code lets its holder send messages to your phone and includes your rough location, so paste it nowhere else.

GitHub can run checks late, and it pauses them after 60 days without a change to the repository. If that happens, switch the workflow back on under Actions.

## Services used

- [Open-Meteo](https://open-meteo.com/) for forecasts and town search
- BigDataCloud to turn coordinates into a place name
- Wikipedia and Wikimedia Commons for nearby landmarks and photos
- MET Norway as a spare forecast for alerts
- GOV.UK and Nager.Date for public holidays
- GeoJS for a rough location when location access is blocked

Coordinates are rounded to two decimal places before they are sent.
