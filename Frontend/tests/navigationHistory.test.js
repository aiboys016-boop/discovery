import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canGoBackInApp } from '../src/utils/navigationHistory.js';
import { hasQuestionableStayPhoto } from '../src/utils/stayPhotoReview.js';
test('direct entries do not navigate to external or blank browser history', () => {
 assert.equal(canGoBackInApp(null),false);
 assert.equal(canGoBackInApp({idx:0}),false);
 assert.equal(canGoBackInApp({idx:1}),true);
 assert.equal(canGoBackInApp({idx:'1'}),false);
});
test('known unrelated and stock stay imagery is withheld', () => {
 assert.equal(hasQuestionableStayPhoto({slug:'kmvn-gunji-camp'}),true);
 assert.equal(hasQuestionableStayPhoto({slug:'langdale-lodge-nainital'}),true);
 assert.equal(hasQuestionableStayPhoto({slug:'new-listing'}),false);
});
