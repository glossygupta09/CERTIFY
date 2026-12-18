import React from 'react';
import QRCode from 'qrcode';
import { getTemplate, formatDate } from './model';

function Star({ x, y, r, fill }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .43 : r;
    return `${x + Math.cos(a) * d},${y + Math.sin(a) * d}`;
  }).join(' ');
  return <polygon points={points} fill={fill} />;
}
function Corner({ x, y, rotate, accent, style }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate})`} fill="none" stroke={accent}>
    {style === 'ornate' ? <>
      <path d="M0 100 V0 H100 M8 78 V8 H78 M15 57 V15 H57" strokeWidth="2" />
      <path d="M1 42 C38 42 12 10 42 1 M8 32 C26 30 20 20 32 8 M17 45 C44 43 43 18 45 17" strokeWidth="2.5" />
      <path d="M0 65 Q15 60 15 46 Q26 57 36 49 Q28 36 15 36 Q15 18 36 15 Q49 28 49 36" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="4" fill={accent} />
    </> : style === 'botanical' ? <>
      <path d="M0 100 Q12 40 92 0 M0 75 Q30 35 70 15" strokeWidth="2" />
      {[0,1,2,3,4].map(i => <g key={i} transform={`translate(${8+i*15} ${72-i*15}) rotate(${-20-i*8})`}>
        <path d="M0 0 Q-19 -6 -15 -23 Q1 -18 0 0 M0 0 Q18 -13 27 -8 Q17 5 0 0" fill={accent} opacity=".75" />
      </g>)}
    </> : <>
      <path d="M0 95 V0 H95 M0 62 L62 0 M0 40 L40 0 M0 20 L20 0" strokeWidth="3" />
      <path d="M0 0 H32 L0 32 Z" fill={accent} opacity=".45" />
    </>}
  </g>;
}
function Seal({ x, y, accent, ink }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-20 15 L-29 62 L-9 53 L0 65 L12 20 M20 15 L29 62 L9 53 L0 65 L-12 20" fill={accent} />
    <circle r="31" fill={accent} />
    <circle r="25" fill="none" stroke={ink} strokeWidth="1.5" opacity=".65" />
    <circle r="20" fill="none" stroke={ink} strokeWidth="1" opacity=".65" />
    <Star x={0} y={0} r={13} fill={ink} />
  </g>;
}
function Decoration({ id, accent }) {
  if (id === 'midnight') return <g fill="none" stroke={accent} opacity=".75">
    <path d="M45 175 V72 H72 V45 H175 M955 525 V628 H928 V655 H825" strokeWidth="4"/>
    <path d="M52 160 V79 H79 V52 H160 M948 540 V621 H921 V648 H840" strokeWidth="2"/>
    {[0,1,2,3,4,5,6].map(i => <path key={i} d={`M${42+i*9} 42 L42 ${42+i*9} M${958-i*9} 658 L958 ${658-i*9}`} strokeWidth="2"/>)}
  </g>;
  if (id === 'modern' || id === 'blush') return <g fill="none" stroke={accent}>
    <path d="M30 190 Q120 145 145 30 M970 510 Q880 555 855 670" strokeWidth="24" opacity=".12"/>
    <path d="M30 210 Q140 160 165 30 M970 490 Q860 540 835 670" strokeWidth="2" opacity=".6"/>
    {id === 'blush' && [0,1,2].map(i => <g key={i} transform={`translate(${75+i*18} ${125-i*22})`} opacity=".65">
      <circle r="8" strokeWidth="2"/><circle r="3" fill={accent}/>
    </g>)}
  </g>;
  if (id === 'botanical' || id === 'sage') return <g fill={accent} opacity=".4">
    {[0,1,2,3,4].map(i => <g key={i}>
      <path d={`M35 ${220+i*37} Q${70+i*3} ${196+i*37} 49 ${181+i*37} Q32 ${191+i*37} 35 ${220+i*37}`}/>
      <path d={`M965 ${480-i*37} Q${930-i*3} ${504-i*37} 951 ${519-i*37} Q968 ${509-i*37} 965 ${480-i*37}`}/>
    </g>)}
  </g>;
  if (id === 'terra') return <g fill={accent}>
    <path d="M0 0 H115 L0 115 Z M1000 700 H885 L1000 585 Z" opacity=".35"/>
    <path d="M0 135 L135 0 M1000 565 L865 700" stroke={accent} strokeWidth="5" opacity=".55"/>
    <path d="M0 151 L151 0 M1000 549 L849 700" stroke={accent} strokeWidth="2" opacity=".55"/>
  </g>;
  if (id === 'classic') return <g fill="none" stroke={accent} opacity=".65">
    <path d="M55 185 V515 M945 185 V515 M65 210 V490 M935 210 V490" strokeWidth="2"/>
    {[0,1,2,3,4].map(i => <g key={i}><path d={`M55 ${245+i*50} l9 9 -9 9 -9 -9z M945 ${245+i*50} l9 9 -9 9 -9 -9z`} fill={accent}/></g>)}
  </g>;
  return null;
}
function wrap(text, max = 72) {
  const lines = []; let line = '';
  const words = String(text || '').split(/\s+/).flatMap(word => word.match(new RegExp(`.{1,${max}}`, 'g')) || []);
  for (const word of words) {
    if (line && (line + ' ' + word).length > max) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines.length > 4 && max < 95 ? wrap(text, max + 5) : lines.slice(0, 4);
}
export const fontChoices = { serif: 'Georgia, Times New Roman, serif', sans: 'Arial, Helvetica, sans-serif', elegant: 'Palatino Linotype, Book Antiqua, Palatino, serif' };
export function Certificate({ data, showQr = true, svgRef }) {
  const t = getTemplate(data.templateId);
  const ink = data.ink || t.ink, accent = data.accent || t.accent, paper = data.paper || t.paper;
  const font = fontChoices[data.font] || fontChoices.serif;
  let qr;
  if (showQr && data.id) {
    const url = window.location.origin + window.location.pathname + '#verify/' + encodeURIComponent(data.id);
    qr = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules;
  }
  const qrPath = qr && Array.from(qr.data, (v, i) => v ? `M${i % qr.size} ${Math.floor(i / qr.size)}h1v1h-1z` : '').join('');
  const lines = wrap(data.description);
  const border = data.border || 'classic';
  return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700" role="img" aria-label={`${data.title} for ${data.recipient}`}>
    <rect width="1000" height="700" fill={paper} />
    {t.style === 'geometric' && <>
      <path d="M0 0 H235 L0 152 Z M1000 700 H765 L1000 548 Z" fill={accent} opacity=".28"/>
      <path d="M0 0 H160 L0 105 Z M1000 700 H840 L1000 595 Z" fill={accent} opacity=".45"/>
      <path d="M0 175 L265 0 M1000 525 L735 700" stroke={accent} strokeWidth="2" opacity=".65"/>
    </>}
    {t.style === 'modern' && <>
      <path d="M0 0 H220 L0 65 Z M1000 700 H780 L1000 635 Z" fill={accent} opacity=".14"/>
      <path d="M0 85 L280 0 M1000 615 L720 700" stroke={accent} strokeWidth="2" opacity=".45"/>
    </>}
    {border !== 'none' && <>
      <rect x="18" y="18" width="964" height="664" rx={t.style === 'modern' ? 14 : 1} fill="none" stroke={accent} strokeWidth="3" />
      <rect x="29" y="29" width="942" height="642" fill="none" stroke={accent} strokeWidth="1.5" opacity=".8" />
      {border === 'classic' && <>
        <Corner x={35} y={35} rotate={0} accent={accent} style={t.style} />
        <Corner x={965} y={35} rotate={90} accent={accent} style={t.style} />
        <Corner x={965} y={665} rotate={180} accent={accent} style={t.style} />
        <Corner x={35} y={665} rotate={270} accent={accent} style={t.style} />
      </>}
      {border === 'classic' && <Decoration id={t.id} accent={accent}/>}
    </>}
    {data.logo ? <image href={data.logo} x="460" y="51" width="80" height="65" preserveAspectRatio="xMidYMid meet" /> :
      <g transform="translate(500 88)" fill="none" stroke={accent}>
        <circle r="23" strokeWidth="2" /><circle r="18" strokeWidth="1" />
        <Star x={0} y={0} r={13} fill={accent} />
      </g>}
    <g textAnchor="middle" fill={ink} fontFamily={font}>
      <text x="500" y="144" fontFamily="Arial, sans-serif" fontSize="17" letterSpacing="4">{String(data.organization || '').toUpperCase().slice(0, 65)}</text>
      <text x="500" y="220" fontSize={Math.min(47, 820 / Math.max(1, String(data.title || '').length * .57))} fontWeight="bold">{String(data.title || '').slice(0, 65)}</text>
      <path d="M370 241 H630" stroke={accent} strokeWidth="2" />
      <text x="500" y="285" fontFamily="Arial, sans-serif" fontSize="16" letterSpacing="3">THIS IS TO CERTIFY THAT</text>
      <text x="500" y="362" fontSize={Math.min(62, 800 / Math.max(1, String(data.recipient || '').length * .58))} fontStyle="italic">{String(data.recipient || '').slice(0, 65)}</text>
      <path d="M280 381 H720" stroke={accent} strokeWidth="1.5" />
      {lines.map((line, i) => <text key={i} x="500" y={420+i*25} fontSize={Math.min(21, 810 / Math.max(1, line.length * .55))}>{line}</text>)}
    </g>
    <g fill={ink} textAnchor="middle">
      <text x={data.signature2 ? 205 : 250} y="558" fontSize="24" fontFamily={font}>{formatDate(data.date)}</text>
      <path d={data.signature2 ? 'M115 572 H295' : 'M145 572 H355'} stroke={accent} strokeWidth="1.5" />
      <text x={data.signature2 ? 205 : 250} y="596" fontSize="14" fontFamily="Arial, sans-serif" letterSpacing="2">DATE</text>
      <text x={data.signature2 ? 500 : 750} y="555" fontSize={Math.min(27, (data.signature2 ? 180 : 200) / Math.max(1, String(data.signature || '').length * .55))} fontFamily={font} fontStyle="italic">{String(data.signature || '').slice(0, 28)}</text>
      <path d={data.signature2 ? 'M400 572 H600' : 'M645 572 H855'} stroke={accent} strokeWidth="1.5" />
      <text x={data.signature2 ? 500 : 750} y="596" fontSize="14" fontFamily="Arial, sans-serif">{String(data.signatureRole || '').slice(0, 32)}</text>
      {data.signature2 && <>
        <text x="795" y="555" fontSize={Math.min(27, 180 / Math.max(1, String(data.signature2).length * .55))} fontFamily={font} fontStyle="italic">{String(data.signature2).slice(0, 28)}</text>
        <path d="M695 572 H895" stroke={accent} strokeWidth="1.5" />
        <text x="795" y="596" fontSize="14" fontFamily="Arial, sans-serif">{String(data.signatureRole2 || '').slice(0, 24)}</text>
      </>}
    </g>
    {!data.signature2 && <Seal x={500} y={561} accent={accent} ink={paper} />}
    {qr && <g transform="translate(899 600)">
      <rect width="76" height="76" fill="#fff" />
      <svg x="8" y="8" width="60" height="60" viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges"><path d={qrPath} fill="#111827" /></svg>
    </g>}
    <text x="500" y="650" textAnchor="middle" fill={ink} opacity=".75" fontFamily="Arial, sans-serif" fontSize="12" letterSpacing="1.5">{data.id}</text>
  </svg>;
}
