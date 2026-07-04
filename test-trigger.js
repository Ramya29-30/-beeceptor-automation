const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false, channel: 'chrome' });
  const page = await browser.newPage();

  await page.goto('https://ram-api.free.beeceptor.com/');
  const content = await page.textContent('body');
  console.log('Response from endpoint:', content);

  if (content.includes('This is an instant response!')) {
    console.log('✅ SUCCESS: Endpoint returned the expected mock response');
  } else {
    console.log('❌ FAILED: Response did not match expected content');
  }

  await page.waitForTimeout(3000);
  await browser.close();
})();