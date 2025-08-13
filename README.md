# Google Maps Enriched Scraper

Scrapes up to 60 businesses using Google Places API, then enriches them by visiting their websites to extract:

- Emails
- Facebook / Instagram / LinkedIn / Twitter links

## Setup

1. Install dependencies
```
npm install
```

2. Create a `.env` file in root:
```
GOOGLE_API_KEY=YOUR_GOOGLE_API_KEY
```

3. Run it:
```
npm start
```

4. Visit:
```
http://localhost:3000/scrape?keyword=dentist&city=mumbai
```

Make sure:
- Google Cloud billing is enabled
- Places API + Geocoding API are enabled in your Google project
