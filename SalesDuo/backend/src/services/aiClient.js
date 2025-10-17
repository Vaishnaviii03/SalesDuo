const axios = require('axios');
const cheerio = require('cheerio');

const DEFAULT_USER_AGENT =
  process.env.USER_AGENT ||
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.5845.111 Safari/537.36';

const normalizeText = (t) => (t || '').replace(/\s+/g, ' ').trim();

async function fetchWithAxios(url) {
  const resp = await axios.get(url, {
    headers: { 'User-Agent': DEFAULT_USER_AGENT },
    timeout: 15000
  });
  return resp.data;
}

async function parseHtmlForProduct(html, asin) {
  const $ = cheerio.load(html);

  const title = normalizeText(
    $('#productTitle').text() || $('h1#title').text() || $('span#title').text()
  );

  let bullets = [];
  $('#feature-bullets li, #feature-bullets .a-list-item').each((i, el) => {
    const txt = normalizeText($(el).text());
    if (txt) bullets.push(txt);
  });

  let description = normalizeText(
    $('#productDescription').text() ||
      $('#aplus .aplus-descriptions').text() ||
      $('meta[name="description"]').attr('content')
  );

  return { asin, title, bullets, description };
}

async function fetchProductDetails({ asin, tld = 'com' }) {
  if (!asin || typeof asin !== 'string') throw new Error('Invalid ASIN');

  const url = `https://www.amazon.${tld}/dp/${asin}`;

  try {
    const html = await fetchWithAxios(url);
    const parsed = await parseHtmlForProduct(html, asin);

    if (!parsed.title || parsed.title.length < 3) {
      const err = new Error('No title found — page may require browser rendering.');
      err.code = 'NEED_BROWSER';
      throw err;
    }
    return { url, ...parsed };
  } catch (err) {
    if (err.code === 'NEED_BROWSER') throw err;
    throw err;
  }
}

module.exports = fetchProductDetails;
