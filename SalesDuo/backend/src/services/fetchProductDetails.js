/**
 * Real Amazon Product Fetcher for SalesDuo (fetchProductDetails.js)
 * ----------------------------------------
 * 1. Fetches via Axios + Cheerio (fast and lightweight)
 * 2. Falls back to Puppeteer for JS-rendered or blocked pages
 * 3. Returns clean structured product data
 * 4. Stealth mode + optional proxy support for Puppeteer
 * 5. Robust multi-TLD fallback (com, co.uk, ca, de, etc.) if primary TLD fails.
 */

const axios = require("axios");
const cheerio = require("cheerio");

const puppeteerExtra = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteerExtra.use(StealthPlugin());

const DEFAULT_USER_AGENT =
  process.env.USER_AGENT ||
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.5845.111 Safari/537.36";

const FALLBACK_TLDS = ["com", "co.uk", "ca", "de", "fr", "es", "it", "in"];


const normalizeText = (t) => (t || "").replace(/\s+/g, " ").trim();

async function fetchWithAxios(url) {
  const resp = await axios.get(url, {
    headers: {
      "User-Agent": DEFAULT_USER_AGENT,
      "Accept-Language": "en-US,en;q=0.9",
    },
    validateStatus: (status) => status >= 200 && status < 500,
    timeout: 30000,
  });

  if (resp.status >= 400) {
    const err = new Error(`Axios failed with status code: ${resp.status}`);
    err.code = "AXIOS_STATUS_ERROR";
    err.status = resp.status;
    throw err;
  }

  return resp.data;
}

function parseHtmlForProduct(html, asin) {
  const $ = cheerio.load(html);

  const title = normalizeText(
    $("#productTitle").text() ||
    $("h1#title").text() ||
    $("span#productTitle").text() ||
    $("meta[name='title']").attr("content")
  );

  const bullets = [];
  $("#feature-bullets li, #feature-bullets .a-list-item").each((i, el) => {
    const txt = normalizeText($(el).text());
    if (txt && txt.length > 3) bullets.push(txt);
  });

  const description = normalizeText(
    $("#productDescription").text() ||
    $("#aplus .aplus-descriptions").text() ||
    $("#aplus_feature_div").text() ||
    $("meta[name='description']").attr("content") ||
    ""
  );

  return { asin, title, bullets, description };
}

async function fetchWithPuppeteer(url) {
  
  const launchOptions = {
    headless: process.env.HEADLESS_MODE !== "false",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  };

  if (process.env.PROXY_URL) {
    launchOptions.args.push(`--proxy-server=${process.env.PROXY_URL}`);
  }

  const browser = await puppeteerExtra.launch(launchOptions);
  const page = await browser.newPage();

  await page.setUserAgent(DEFAULT_USER_AGENT);
  await page.setViewport({ width: 1280, height: 800 });
  await page.setExtraHTTPHeaders({ "Accept-Language": "en-US,en;q=0.9" });

  await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  const html = await page.content();
  await browser.close();
  return html;
}

async function fetchProductDetails({ asin, tld = "com" }) { // ⭐ Changed default TLD to 'com'
  if (!asin || typeof asin !== "string") throw new Error("Invalid ASIN");

  // Build the list of TLDs to try: Primary TLD first, followed by fallbacks, without duplicates.
  const tldsToTry = [tld].filter((v, i, a) => a.indexOf(v) === i);
  for (const fallbackTld of FALLBACK_TLDS) {
      if (!tldsToTry.includes(fallbackTld)) {
          tldsToTry.push(fallbackTld);
      }
  }

  for (const domain of tldsToTry) {
    const url = `https://www.amazon.${domain}/dp/${asin}`;
    let needsBrowser = false;

    try {
      console.log(`🕵️ Fetching Amazon product page (Axios): ${url}`);
      const html = await fetchWithAxios(url);
      const parsed = parseHtmlForProduct(html, asin);

      if (parsed.title && parsed.title.length > 3) {
        return { url, ...parsed };
      } else {
        console.warn(`⚠️ Title not found via Cheerio on ${domain}. Trying Puppeteer...`);
        needsBrowser = true;
      }
    } catch (err) {
      console.warn(`⚠️ Axios fetch failed for ${asin} on ${domain}: ${err.message}`);
      
      if (err.status === 404 || err.code === "AXIOS_STATUS_ERROR" || err.isAxiosError) needsBrowser = true;
      else throw err; 
    }

    if (needsBrowser && process.env.USE_PUPPETEER === "true") {
      try {
        console.log(`🚀 Attempting Puppeteer fallback for ${asin} on ${domain}...`);
        const html = await fetchWithPuppeteer(url);
        const parsed = parseHtmlForProduct(html, asin);

        if (parsed.title && parsed.title.length > 3) {
          console.log(`✅ Puppeteer fallback succeeded for ${asin} on ${domain}`);
          return { url, ...parsed };
        }
      } catch (puppeteerError) {
        console.error(`🚨 Puppeteer fallback failed on ${domain}: ${puppeteerError.message}`);
        
      }
    }
  }

  throw new Error(`Failed to fetch product data for ASIN ${asin} on all tried domains.`);
}

module.exports = fetchProductDetails;