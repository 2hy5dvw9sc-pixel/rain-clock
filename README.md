# Rain clock

A weather app that shows the next 24 hours as a clock face. Blue spokes mark when it will rain, longer spokes mean heavier rain, and the red hand is now.

Behind the clock is a landmark near the chosen place. The app finds a well-known sight on Wikipedia, takes its freely licensed photo from Wikimedia Commons, removes the sky and draws a live one in its place. Sun position, cloud, rain, snow, fog and lightning follow the forecast, and the moon shows its real phase. The clock rim marks daylight, twilight and darkness over 24 hours, with midnight at the top. Around Ely it uses a drawing of the cathedral made for this app. Photos keep their own licences, and each is credited in the app.

It is one file, `index.html`, with no build step and no API key. It needs to be served over HTTPS so the browser will share your location.

## Services used

- [Open-Meteo](https://open-meteo.com/) for forecasts and town search
- BigDataCloud to turn coordinates into a place name
- Wikipedia and Wikimedia Commons for nearby landmarks and photos
- GeoJS for a rough location when location access is blocked

Coordinates are rounded to two decimal places before they are sent.
