import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateContact, telegramContact } from './sales';

const contact = { name: 'Cliente Prova', phone: '+39 320 123 4567', location: 'Bergamo', email: '', request: 'Sopralluogo per cladding', product: 'Cladding & Ceiling', consent: true };
const transcript = 'Sono Cliente Prova, il mio telefono è +39 320 123 4567. Voglio un sopralluogo per cladding a Bergamo, potete ricontattarmi.';
describe('raccolta contatti commerciale', () => {
  it('salva il contatto senza rendere obbligatoria l’email', () => assert.deepEqual(validateContact(contact, transcript), contact));
  it('non salva senza consenso', () => assert.equal(validateContact({ ...contact, consent: false }, transcript), null));
  it('non inventa un telefono non presente nella conversazione', () => assert.equal(validateContact({ ...contact, phone: '3331112222' }, transcript), null));
  it('non inventa un nome non presente nella conversazione', () => assert.equal(validateContact({ ...contact, name: 'Nome Inventato' }, transcript), null));
  it('non accetta email inventate', () => assert.equal(validateContact({ ...contact, email: 'falso@example.com' }, transcript), null));
  it('manda su Telegram nome, contatto, città e richiesta senza interpretare HTML', () => {
    const text = telegramContact(contact, '/it/cladding');
    for (const value of [contact.name, contact.phone, contact.location, contact.request, '/it/cladding']) assert.ok(text.includes(value));
  });
});