import { it } from 'node:test';
import assert from 'node:assert/strict';
import { chatbotPageLink } from './chatbotLinks';
it('porta alle pagine dell’offerta nella lingua del visitatore', () => {
  assert.equal(chatbotPageLink('/it/cladding', 'fr'), '/fr/cladding');
  assert.equal(chatbotPageLink('https://www.kalea.space/it/servizi/rigenerazione-parquet', 'en'), '/en/servizi/rigenerazione-parquet');
});
it('non rende cliccabili link esterni, amministrazione o prodotti rimossi', () => {
  for (const href of ['https://example.com', '/admin', '/it/hypermatt', 'javascript:alert(1)', '/it/cladding/../../admin']) assert.equal(chatbotPageLink(href, 'it'), null);
});