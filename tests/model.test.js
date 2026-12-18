import test from 'node:test';
import assert from 'node:assert/strict';
import Papa from 'papaparse';
import QRCode from 'qrcode';
import { templates, makeId, newCertificate, sampleCertificates, formatDate, getTemplate } from '../src/model.js';
import { validateBatch, buildBatch } from '../src/bulk.js';

const parse = text => Papa.parse(text, { header: true, skipEmptyLines: 'greedy', transformHeader: h => h.trim().toLowerCase() });
test('eight unique templates and valid defaults', () => {
  assert.equal(templates.length, 8);
  assert.equal(new Set(templates.map(t => t.id)).size, 8);
  assert.equal(getTemplate('modern').name, 'Modern Laureate');
  assert.equal(newCertificate('modern').templateId, 'modern');
  assert.equal(sampleCertificates().length, 3);
});
test('certificate IDs are unique and QR codes can be generated', () => {
  const ids = Array.from({ length: 1000 }, makeId);
  assert.equal(new Set(ids).size, 1000);
  assert.match(ids[0], /^CRT-[0-9A-F]{16}$/);
  assert.ok(QRCode.create('http://localhost:3000/#verify/' + ids[0]).modules.size > 0);
});
test('CSV validation and batch field mapping', () => {
  const parsed = parse('recipient,title,signatureRole\n"Lee, Jordan",Workshop,Director\nSam Rivera,Internship,Lead');
  assert.equal(validateBatch(parsed), '');
  const batch = buildBatch(parsed.data, newCertificate('sage'));
  assert.equal(batch.length, 2);
  assert.equal(batch[0].recipient, 'Lee, Jordan');
  assert.equal(batch[0].signatureRole, 'Director');
  assert.equal(batch[0].templateId, 'sage');
  assert.notEqual(batch[0].id, batch[1].id);
  assert.ok(validateBatch(parse('title\nWorkshop')));
  assert.ok(validateBatch(parse('recipient,date\nAlex,not-a-date')));
  assert.ok(validateBatch(parse('recipient\n' + 'A'.repeat(66))));
});
test('dates format consistently and invalid values remain readable', () => {
  assert.equal(formatDate('2026-06-14'), 'Jun 14, 2026');
  assert.equal(formatDate('invalid'), 'invalid');
});
