const { chromium } = require('playwright');

const TOKEN_ID = 'b0c496ee-e2c5-43c9-ada1-5fb8a2d7916d';

(async () => {
  const browser = await chromium.launch({ headless: false, channel: 'chrome' });
  const page = await browser.newPage();

  console.log('Triggering endpoint...');
  await page.goto('https://ram-api.free.beeceptor.com/');
  const content = await page.textContent('body');
  console.log('Instant response:', content);

  console.log('Waiting for callout to land...');
  await page.waitForTimeout(6000);

  const response = await page.request.get(
    `https://webhook.site/token/${TOKEN_ID}/requests?sorting=newest&per_page=5`
  );
  const data = await response.json();

  console.log('--- Last 5 requests on webhook.site ---');
  data.data.forEach(req => {
    console.log(`${req.method}  |  ${req.created_at}  |  size: ${req.size} bytes`);
  });

  const hasPost = data.data.some(req => req.method === 'POST');
  if (hasPost) {
    console.log('✅ SUCCESS: A POST callout was found');
  } else {
    console.log('❌ No POST found in the last 5 requests');
  }

  await browser.close();
})();