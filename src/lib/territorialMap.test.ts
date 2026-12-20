import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { siteMapItems, storedCoordinates, municipalityName } from './territorialMap';
describe('cantieri sulla mappa', () => {
  test('separa il comune dalla località per la ricerca di riserva', () => {
    assert.equal(municipalityName("SAN MARTINO DEL LAGO LOCALITA' CARUBERTO"), 'SAN MARTINO DEL LAGO');
  });
  test('include lavori in corso, finiti e futuri', () => {
    const items = siteMapItems(['in_corso', 'completato', 'pianificato'].map((status, i) => ({
      id: String(i), title: status, status, address: null, city: null, province: null,
      region: null, latitude: 45.7364947, longitude: 7.3177482,
    })));
    assert.deepEqual(items.map(i => i.extra), ['in_corso', 'completato', 'pianificato']);
    assert.equal(items.every(i => i.coords?.lat === 45.7364947), true);
  });
  test('usa coordinate salvate senza indirizzo e rifiuta coordinate invalide', () => {
    assert.deepEqual(storedCoordinates(45.7364947, 7.3177482), { lat: 45.7364947, lng: 7.3177482 });
    assert.equal(storedCoordinates(null, 7), null);
    assert.equal(storedCoordinates(95, 7), null);
  });
  test('mantiene i cantieri senza posizione', () => {
    const items = siteMapItems([{ id: 'futuro', title: 'Futuro', status: 'pianificato',
      address: null, city: null, province: null, region: null, latitude: null, longitude: null }]);
    assert.equal(items.length, 1);
    assert.equal(items[0]!.coords, null);
  });
});
