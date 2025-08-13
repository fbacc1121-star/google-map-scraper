const { chromium } = require('playwright');
const fs = require('fs');
const raw = require('./data/maps_data.json');

const emailRegex = /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g;
const socialRegexes = {
  facebook: /https?:\/\/(www\.)?facebook\.com\/[a-zA-Z0-9_.\-/]+/gi,
  instagram: /https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.\-/]+/gi,
  linkedin: /https?:\/\/(www\.)?linkedin\.com\/[a-zA-Z0-9_.\-/]+/gi,
  twitter: /https?:\/\/(www\.)?twitter\.com\/[a-zA-Z0-9_.\-/]+/gi
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const results = [];

  for (const item of raw) {
    const url = item.website;
    const result = { url, emails: [], socials: {} };
    if (!url) {
      result.error = "No website";
      results.push(result);
      continue;
    }

    const page = await context.newPage();
    try {
      const res = await page.goto(url, { timeout: 20000 });
      if (!res || !res.ok()) {
        result.error = `Failed to load: ${res?.status()}`;
      } else {
        await page.waitForTimeout(3000);
        const content = await page.content();
        result.emails = [...new Set(content.match(emailRegex) || [])];
        for (const [platform, regex] of Object.entries(socialRegexes)) {
          result.socials[platform] = [...new Set(content.match(regex) || [])];
        }
      }
    } catch (err) {
      result.error = err.message;
    } finally {
      results.push(result);
      await page.close();
    }
  }

  await browser.close();
  fs.writeFileSync('scraped_leads.json', JSON.stringify(results, null, 2));
  console.log('Scraping complete. Output written to scraped_leads.json');
})();
