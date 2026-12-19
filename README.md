# Cirrus Weather Studio

A responsive weather dashboard with live forecasts, photographic scenery and animated weather effects.

## Run locally

Open index.html through a local web server or a static hosting service. Live weather needs internet access. Automatic India SACHET alerts require the included Python server.

On Windows, extract the folder and double-click start.bat. Python 3 is required for the local server. The browser opens automatically. Press Ctrl+C in the terminal to stop the server.

The server normally opens at http://127.0.0.1:8765/ and uses the next available port through 8774 if that port is busy. Keep the terminal and browser page open for alert checks. Internet access is required.

On macOS or Linux, run `python3 server.py` from this folder.

The app needs an internet connection to retrieve forecasts and city search results from Open-Meteo. Location access is optional and depends on browser permission. The default city is New Delhi.

## Features

- Current conditions and local time
- Eight-hour temperature chart and rain probabilities
- Seven-day forecast with temperature ranges
- Wind, humidity, pressure, UV, visibility, sunrise and sunset
- City search, optional location detection and Celsius/Fahrenheit switching
- Weather photography, animated rain, snow and drifting clouds
- Responsive layout and reduced-motion support

Forecasts are supplied by https://open-meteo.com/. Photographs are illustrative and do not depict the selected city. Images are from Unsplash.

- landscape: photo-1470252649378-9c29740c9fa8
- cloudy: photo-1501630834273-4b5604d2ee31
- rain: photo-1519692933481-e162a57d6721
- snow: photo-1519681393784-d120267933ba
- night: photo-1419242902214-272b3f66ee7a

The static files can also be hosted on a web server. India’s official alert integration requires the included Python server or an equivalent implementation of its local alert endpoint.


## Allergy outlook

The allergy section describes pollen, dust mites, mould and pet dander. It displays modelled US AQI, PM2.5 and PM10 from the Open-Meteo Air Quality API using CAMS data. Pollen concentrations are displayed where available from the European CAMS forecast. Coverage is seasonal and unavailable values are labelled accordingly. Air readings are environmental estimates and cannot diagnose individual allergies.

Allergy information: https://www.nhs.uk/conditions/allergies/
Air quality data: https://open-meteo.com/en/docs/air-quality-api and https://atmosphere.copernicus.eu/

## What to wear

The guide updates with the selected city's feels-like temperature. It suggests clothing layers and adds rain, wind or sun protection when relevant. Suggestions are general and can be adjusted for personal comfort.

## Weather notices and emergency contacts

The notice panel checks official National Weather Service alerts in the US and NDMA SACHET alerts in India every five minutes while the page is open. For India, the Python server checks public SACHET messages against the selected point using available alert polygons and excludes expired messages. It searches the national feed and, when available, the state feed. Feed outages, missing geometry and limited feed searches can leave coverage incomplete. Check the linked official sources for all warnings. The UK, Canada and Australia have links to their national weather services. Other locations show a WMO link. Search for a city to establish its country when location detection cannot determine it.

Forecast heads-ups cover thunderstorms, heavy precipitation, heavy snow, fog, high or low feels-like temperatures and strong wind in the next 12 hours. These are planning reminders from Open-Meteo data. The app cannot predict tornadoes or guarantee that a warning will arrive. Follow official local emergency guidance.

New notices change the bell badge. Optional browser notifications require permission and a secure context such as localhost or HTTPS. Checks require the page to remain open and can be delayed by browser background throttling. There is no background push service.

Emergency contacts are shown for India, the US, the UK, Canada and Australia. Search for a city to match the country. Government sources include https://www.india.gov.in/directory/helpline, https://www.911.gov/calling-911/ and https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers.

Official US alert API documentation https://www.weather.gov/documentation/services-web-alerts
India official alerts https://sachet.ndma.gov.in/
India alert feeds https://sachet.ndma.gov.in/CapFeed
Safety guidance https://www.ready.gov/

## Explore nearby

The compass button opens a drawer with weather-based essentials and a Where to buy tab. The tab looks up nearby named shops from OpenStreetMap using the regional Overpass API provided by dresel.systems. It shows shop categories, approximate distances, available addresses and map links. Shop searches on Google Maps remain available if the live lookup fails.

Shop categories suggest possible items. Stock and opening hours are unverified. The lookup uses coordinates rounded to two decimal places when the tab is opened. OpenStreetMap data is provided by OpenStreetMap contributors https://www.openstreetmap.org/copyright.


## Hourly UV forecast

The animated UV gauge and hourly chart show local-time estimates for today and tomorrow from Open-Meteo. Select an hour to see its UV category and general sun-protection guidance. The scale follows WHO guidance https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index/

## Weather notice bell

Use the bell in the navigation bar to open or close weather notices. New supported official alerts and forecast-based heads-ups add an unread count. Opening the panel marks its notices as read for the current browser session. Regional official warning links and emergency contacts remain available inside the panel. Browser notifications are optional and checks run while the page is open.

## Local location

Select the location button and review the sharing information before continuing. If you grant browser location permission, the app uses your device coordinates for the forecast and identifies the city and country through BigDataCloud’s client-side reverse geocoding service. Supported official alert checks use that location. You can decline and search for a city instead. If the device moves, select the location button again to update the area. Location is not continuously tracked or saved by Cirrus.

Enable browser notifications inside the bell if desired. Alerts depend on source coverage, internet access and browser permissions. Keep using official local emergency channels for urgent warnings.

## Moon cycle

The Moon cycle card shows an estimated current phase, illuminated percentage and upcoming main phases in the selected location’s time zone. Select any of the eight phase illustrations to preview it, then return to the current phase. The calculations run locally using approximate solar and lunar longitude formulas. The drawings are schematic and local viewing orientation can vary. For precise phase times consult the US Naval Observatory at https://aa.usno.navy.mil/data/api.

The phase strip scrolls horizontally with touch, a trackpad or mouse dragging. Use the arrow buttons or keyboard arrow keys to move between phases. Play cycle animates the phases automatically and can be paused. Reduced-motion preferences are respected.

