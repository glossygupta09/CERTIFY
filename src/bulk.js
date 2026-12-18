import { makeId } from './model.js';

const fields = { recipient: 65, title: 65, description: 260, organization: 65, date: 10, signature: 28, signaturerole: 32, signature2: 28, signaturerole2: 32 };
export function validateBatch(result) {
  if (result.errors.length || !result.meta.fields?.includes('recipient') || !result.data.length) return 'Use a valid CSV with a recipient column and a name in every row.';
  if (result.data.length > 500) return 'Please use at most 500 rows per batch.';
  for (const row of result.data) {
    if (!String(row.recipient || '').trim()) return 'Every row needs a recipient name.';
    for (const [field, limit] of Object.entries(fields)) {
      if (String(row[field] || '').trim().length > limit) return `The ${field} column exceeds ${limit} characters.`;
    }
    if (row.date && !/^\d{4}-\d{2}-\d{2}$/.test(row.date.trim())) return 'Use YYYY-MM-DD for dates.';
  }
  return '';
}
export function buildBatch(records, base) {
  const now = new Date().toISOString();
  const names = { signaturerole: 'signatureRole', signaturerole2: 'signatureRole2' };
  return records.map(row => ({
    ...base,
    ...Object.fromEntries(Object.keys(fields).filter(k => String(row[k] || '').trim()).map(k => [names[k] || k, String(row[k]).trim()])),
    id: makeId(), createdAt: now, updatedAt: now
  }));
}
