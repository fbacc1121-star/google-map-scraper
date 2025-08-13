import puppeteer from 'puppeteer';

export async function scrapeWebsiteForContacts(websiteUrl) {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  try {
    await page.goto(websiteUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    const pageContent = await page.content();

    const emailRegex = /[\w.-]+@[\w.-]+\.[A-Za-z]{2,6}/g;
    const emails = [...new Set(pageContent.match(emailRegex) || [])];

    const links = await page.$$eval('a', anchors =>
      anchors.map(a => a.href).filter(href =>
        href.includes('linkedin.com') ||
        href.includes('facebook.com') ||
        href.includes('instagram.com') ||
        href.includes('twitter.com')
      )
    );

    const social = {
      linkedin: links.find(url => url.includes('linkedin.com')) || null,
      facebook: links.find(url => url.includes('facebook.com')) || null,
      instagram: links.find(url => url.includes('instagram.com')) || null,
      twitter: links.find(url => url.includes('twitter.com')) || null,
    };

    await browser.close();
    return { emails, social };
  } catch (error) {
    console.error('Error scraping website:', error.message);
    await browser.close();
    return { emails: [], social: {} };
  }
}
