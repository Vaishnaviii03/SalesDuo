const fetchProductDetails = require('../services/fetchProductDetails');
const axios = require('axios');
jest.mock('axios');

test('parses simple Amazon HTML', async () => {
  const html = `
    <html>
      <span id="productTitle">Test Product</span>
      <div id="feature-bullets"><ul><li>Feature One</li><li>Feature Two</li></ul></div>
      <div id="productDescription">Long description here</div>
    </html>`;
  axios.get.mockResolvedValue({ data: html });

  const res = await fetchProductDetails({ asin: 'B012345678', tld: 'com' });
  expect(res.title).toBe('Test Product');
  expect(res.bullets).toContain('Feature One');
  expect(res.description).toContain('Long description');
});
