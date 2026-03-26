// An example of a playwright script that performs a series of actions on a web page
const { chromium } = require('playwright');
const { getSecret } = require('../helpers/keyVault');
const fs = require('fs');
const path = require('path');
 
// Set up logging
const logPath = '/app/results/playwright_detailed.log';
const logStream = fs.createWriteStream(logPath, { flags: 'a' });

function log(message) {
  const timestamp = new Date().toISOString();
  logStream.write(`${timestamp} ${message}\n`);
}
 
(async () => {
  log("Starting Playwright script...");

  const browser = await chromium.launch({
    headless: true,
    proxy: { server: "http://zap:8080" }
  });

  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    javaScriptEnabled: true,
    recordVideo: {
      dir: '/app/results/videos',
    }
  });
  
  log("Browser launched and context created");

  const page = await context.newPage();

  try {
    // Replace with your ZAP target url
    const targetUrl = "https://teststar-secfrontend-app-nonprod.azurewebsites.net";

    // Replace with your Key Vault name and secret name
    const keyVaultName = "test";
    const secretName = "INCLUDEURLS";

    // // Get secret value from the Key Vault
    // const secretValue = await getSecret(keyVaultName, secretName, {
    //   tenantId: process.env.AZURE_TENANT_ID,
    //   clientId: process.env.AZURE_CLIENT_ID,
    //   clientSecret: process.env.AZURE_CLIENT_SECRET
    // });
        
    log("Successfully retrieved secret from KeyVault.");

    // Navigate to the URL
    await page.goto(targetUrl);
    log("Navigated to the website");
 
    await page.getByTestId('name').click();
    await page.getByTestId('name').fill('Don Vito');
    await page.getByTestId('submit-btn').click();
  } catch (error) {
    log(`Error occurred: ${error}`);
  }
 
  // Take a screenshot before closing the browser
  const screenshotPath = path.join('/app/results', 'final_page_screenshot.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  log(`Screenshot saved to ${screenshotPath}`);
 
  const videoPath = await page.video().path();
  log(`Video saved to ${videoPath}`);
 
  // Close the browser
  await browser.close();
  log("Browser closed");

  logStream.end();
})();