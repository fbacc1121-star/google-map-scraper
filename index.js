const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "YOUR_API_KEY_HERE";

app.post('/scrape', async (req, res) => {
  const { city, keyword } = req.body;

  try {
    const geoResp = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(city)}&key=${GOOGLE_API_KEY}`);
    const location = geoResp.data.results[0]?.geometry.location;
    if (!location) return res.status(404).json({ error: 'Location not found' });

    const results = [];
    let pagetoken = null;

    do {
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${location.lat},${location.lng}&radius=50000&keyword=${encodeURIComponent(keyword)}&key=${GOOGLE_API_KEY}${pagetoken ? `&pagetoken=${pagetoken}` : ''}`;
      const { data } = await axios.get(url);
      if (data.results) results.push(...data.results);
      pagetoken = data.next_page_token;
      if (pagetoken) await new Promise(resolve => setTimeout(resolve, 2000)); // wait before next page
    } while (pagetoken && results.length < 60);

    const formatted = results.map(place => ({
      business_name: place.name,
      category: place.types?.[0],
      rating: place.rating,
      review_count: place.user_ratings_total,
      address: place.vicinity,
      latitude: place.geometry?.location?.lat,
      longitude: place.geometry?.location?.lng,
      business_status: place.business_status,
      place_id: place.place_id,
      google_maps_url: `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
      photo_urls: place.photos?.map(p => `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${p.photo_reference}&key=${GOOGLE_API_KEY}`) || []
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Scrape failed:', error.message);
    res.status(500).json({ error: 'Scrape failed' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});