import { jsPDF } from 'jspdf';

export async function exportCertificate(svg, data, format) {
  const copy = svg.cloneNode(true);
  copy.setAttribute('width', '3000');
  copy.setAttribute('height', '2100');
  const xml = new XMLSerializer().serializeToString(copy);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = url; });
    const canvas = document.createElement('canvas');
    canvas.width = 3000; canvas.height = 2100;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable.');
    ctx.drawImage(image, 0, 0, 3000, 2100);
    const png = canvas.toDataURL('image/png');
    const name = (data.recipient || 'certificate').replace(/[^a-z0-9_-]+/gi, '-');
    if (format === 'pdf') {
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const w = pdf.internal.pageSize.getWidth(), h = pdf.internal.pageSize.getHeight();
      const width = Math.min(w, h / .7), height = width * .7;
      pdf.addImage(png, 'PNG', (w-width)/2, (h-height)/2, width, height);
      pdf.save(name + '.pdf');
    } else {
      const a = document.createElement('a'); a.href = png; a.download = name + '.png'; a.click();
    }
  } finally { URL.revokeObjectURL(url); }
}
