# Rain clock

A weather app that shows the next 12 hours as a clock face. Blue spokes mark when it will rain, longer spokes mean heavier rain, and the red hand is now.

It is one file, `index.html`, with no build step and no API key. It needs to be served over HTTPS so the browser will share your location.

## Services used

- [Open-Meteo](https://open-meteo.com/) for forecasts and town search
- BigDataCloud to turn coordinates into a place name
- GeoJS for a rough location when location access is blocked

Coordinates are rounded to two decimal places before they are sent.
