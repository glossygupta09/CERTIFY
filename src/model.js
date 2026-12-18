export const templates = [
  { id: 'royal', name: 'Royal Heritage', category: 'Academic', ink: '#192b50', accent: '#b58a3a', paper: '#fffaf0', style: 'ornate' },
  { id: 'modern', name: 'Modern Laureate', category: 'Workshop', ink: '#292452', accent: '#7755c9', paper: '#f8f4ff', style: 'modern' },
  { id: 'botanical', name: 'Botanical Honor', category: 'Achievement', ink: '#214c42', accent: '#719981', paper: '#f4f9ef', style: 'botanical' },
  { id: 'midnight', name: 'Midnight Elite', category: 'Internship', ink: '#f5d995', accent: '#d0a65f', paper: '#142342', style: 'geometric' },
  { id: 'blush', name: 'Blush Signature', category: 'Achievement', ink: '#663b52', accent: '#bb7792', paper: '#fff2f5', style: 'modern' },
  { id: 'classic', name: 'Classic Scholar', category: 'Academic', ink: '#27364c', accent: '#58799c', paper: '#f2f7fc', style: 'ornate' },
  { id: 'terra', name: 'Terracotta Award', category: 'Workshop', ink: '#69392c', accent: '#b76a47', paper: '#fff3e6', style: 'geometric' },
  { id: 'sage', name: 'Sage Distinction', category: 'Internship', ink: '#304d4a', accent: '#568d83', paper: '#eef8f5', style: 'botanical' }
];
export function makeId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return 'CRT-' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}
export function newCertificate(templateId = 'royal') {
  return { id: makeId(), templateId, recipient: 'Alex Morgan', title: 'Certificate of Achievement', description: 'In recognition of outstanding dedication and exceptional performance.', organization: 'Northfield University', date: new Date().toISOString().slice(0, 10), signature: 'Dr. Taylor Reed', signatureRole: 'Academic Director', font: 'serif', logo: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}
export function sampleCertificates() {
  return [
    { ...newCertificate('royal'), recipient: 'Alex Morgan', title: 'Certificate of Achievement', createdAt: '2026-06-14T10:00:00.000Z', updatedAt: '2026-06-14T10:00:00.000Z', date: '2026-06-14', sample: true },
    { ...newCertificate('modern'), recipient: 'Jordan Lee', title: 'Workshop Participation', createdAt: '2026-06-12T10:00:00.000Z', updatedAt: '2026-06-12T10:00:00.000Z', date: '2026-06-12', sample: true },
    { ...newCertificate('botanical'), recipient: 'Sam Rivera', title: 'Certificate of Excellence', createdAt: '2026-06-10T10:00:00.000Z', updatedAt: '2026-06-10T10:00:00.000Z', date: '2026-06-10', sample: true }
  ];
}
export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value.length === 10 ? value + 'T12:00:00' : value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export function getTemplate(id) { return templates.find(t => t.id === id) || templates[0]; }
