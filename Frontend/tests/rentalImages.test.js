import test from 'node:test';
import assert from 'node:assert/strict';
import { rentalCardImage } from '../src/utils/rentalImages.js';
test('Wikimedia card thumbnails use a supported 500px size', () => {
  const input = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Honda_Activa_6G.jpg/1920px-Honda_Activa_6G.jpg';
  assert.equal(rentalCardImage(input), input.replace('1920px-', '500px-'));
});
test('other hosts and original images remain unchanged', () => {
  for (const url of ['https://example.org/1920px-test.jpg', 'https://upload.wikimedia.org/wikipedia/commons/a/a1/photo.jpg', 'not a url']) assert.equal(rentalCardImage(url), url);
  assert.equal(rentalCardImage(null), '');
});
