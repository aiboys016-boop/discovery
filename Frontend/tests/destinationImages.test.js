import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanDestinationPhotos } from '../src/utils/destinationImages.js';
test('removes conflicting photo and prefers the source-attributed alternative', () => {
  const suspect = {url:'https://upload.wikimedia.org/wikipedia/commons/9/9e/ADI_KAILASH.jpg'};
  const alternate = {url:'https://example.org/photo.jpg', sourcePage:'https://commons.wikimedia.org/wiki/File:Adi_Kailash_and_Parvati_kund,_Uttarakhand.jpg'};
  const result=cleanDestinationPhotos({slug:'adi-kailash',coverImage:suspect,gallery:[suspect,alternate]});
  assert.equal(result.coverImage,alternate);assert.equal(result.gallery.length,1);
});
test('keeps an unrelated editorial cover and does not invent a replacement', () => {
  const image={url:'https://example.org/actual.jpg'};assert.equal(cleanDestinationPhotos({slug:'adi-kailash',coverImage:image}).coverImage,image);
  assert.equal(cleanDestinationPhotos({slug:'adi-kailash',coverImage:{url:'https://upload.wikimedia.org/wikipedia/commons/9/9e/ADI_KAILASH.jpg'},gallery:[]}).coverImage,null);
});
