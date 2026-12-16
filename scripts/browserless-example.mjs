// Minimal Browserless example: connects to a remote Chromium browser and
// prints the title of a public page.
//
//   node --env-file-if-exists=.env.local scripts/browserless-example.mjs
//
// Get a token from https://browserless.io/account/
import { chromium } from "playwright-core";

const token = process.env.BROWSERLESS_TOKEN;
if (!token) {
  console.error("BROWSERLESS_TOKEN is not set. Add it to .env.local or your environment.");
  process.exit(1);
}

const endpoint = `wss://production-sfo.browserless.io?token=${encodeURIComponent(token)}`;

async function main() {
  const browser = await chromium.connectOverCDP(endpoint);
  try {
    // Use the default context. newContext() does not inherit launch settings.
    const context = browser.contexts()[0];
    const page = await context.newPage();
    await page.goto("https://example.com/", { waitUntil: "domcontentloaded" });
    console.log(`The page's title is: ${await page.title()}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
