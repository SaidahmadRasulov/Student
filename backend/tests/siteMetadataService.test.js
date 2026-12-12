import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWebsiteMetadata } from '../src/services/siteMetadataService.js';

test('parseWebsiteMetadata extracts title and description from HTML', () => {
  const html = `
    <!doctype html>
    <html>
      <head>
        <title>Smart Market — Online Do‘kon</title>
        <meta name="description" content="Mahsulotlarni onlayn buyurtma qilish va savatcha tizimi." />
      </head>
      <body><h1>Smart Market</h1></body>
    </html>
  `;
  const res = parseWebsiteMetadata(html);
  assert.equal(res.title, 'Smart Market — Online Do‘kon');
  assert.equal(
    res.description,
    'Mahsulotlarni onlayn buyurtma qilish va savatcha tizimi.'
  );
});

test('parseWebsiteMetadata ignores generic Vite/React titles and falls back to h1 and first paragraph', () => {
  const html = `
    <html>
      <head>
        <title>Vite + React</title>
      </head>
      <body>
        <h1>Ob-havo ilovasi</h1>
        <p>Bu ilova shaharlar bo‘yicha jonli ob-havo ma’lumotlarini ko‘rsatadi.</p>
      </body>
    </html>
  `;
  const res = parseWebsiteMetadata(html);
  assert.equal(res.title, 'Ob-havo ilovasi');
  assert.equal(
    res.description,
    'Bu ilova shaharlar bo‘yicha jonli ob-havo ma’lumotlarini ko‘rsatadi.'
  );
});

test('parseWebsiteMetadata prefers og:title and handles HTML entities', () => {
  const html = `
    <html>
      <head>
        <meta property="og:title" content="Coffee &amp; Bakery" />
        <meta property="og:description" content="Mazali pishiriqlar &quot;menu&quot; sahifasi" />
      </head>
    </html>
  `;
  const res = parseWebsiteMetadata(html);
  assert.equal(res.title, 'Coffee & Bakery');
  assert.equal(res.description, 'Mazali pishiriqlar "menu" sahifasi');
});
