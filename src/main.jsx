import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutDashboard, PanelsTopLeft, Files, Layers3, ScanLine, Plus, Sparkles, ArrowRight, ArrowUpRight, Award, Palette, ShieldCheck, ChevronRight, Pencil, Copy, Trash2, Download, Search, Upload, FileSpreadsheet, Check, X, Menu, HardDrive, Eye, WandSparkles, FileText, Image as ImageIcon, ArrowLeft, Save } from 'lucide-react';
import Papa from 'papaparse';
import { Certificate } from './Certificate';
import { templates, getTemplate, newCertificate, sampleCertificates, makeId, formatDate } from './model';
import { exportCertificate } from './export';
import { validateBatch, buildBatch } from './bulk.js';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-800.css';
import './style.css';

const STORAGE = 'certify-studio-v1';
const nav = [
  ['Dashboard', LayoutDashboard], ['Templates', PanelsTopLeft], ['My certificates', Files],
  ['Bulk generation', Layers3], ['Verify certificate', ScanLine]
];
function initialData() {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
  } catch {}
  return sampleCertificates();
}
function initialTrash() {
  try { const value = JSON.parse(localStorage.getItem(STORAGE + '-trash') || '[]'); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
function Brand() {
  return <div className="brand"><div className="brand-mark"><Award size={25} strokeWidth={1.8} /></div><div><strong>CERTIFY</strong><span>Smart Certificate Studio</span></div></div>;
}
function TemplateCard({ template, onChoose }) {
  return <button className="template-card" onClick={() => onChoose(template.id)} aria-label={`Use ${template.name} template`}>
    <div className="template-art"><Certificate data={{ ...newCertificate(template.id), id: '', date: '2026-06-14', recipient: 'Alex Morgan', title: 'Certificate of Excellence', organization: 'Northfield University' }} showQr={false} /></div>
    <div className="template-meta"><div><strong>{template.name}</strong><span>{template.category}</span></div><ArrowUpRight size={17} /></div>
  </button>;
}
function Stat({ icon: Icon, value, label, detail, tone }) {
  return <div className="stat"><div className={'stat-icon ' + tone}><Icon size={21} strokeWidth={1.8} /></div><div><span className="stat-label">{label}</span><div className="stat-line"><strong>{value}</strong><small>{detail}</small></div></div></div>;
}
function App() {
  const [certs, setCerts] = useState(initialData);
  const [trash, setTrash] = useState(initialTrash);
  const [page, setPage] = useState('Dashboard');
  const [draft, setDraft] = useState(null);
  const [notice, setNotice] = useState('');
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [verifyId, setVerifyId] = useState('');
  const [result, setResult] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [purgeId, setPurgeId] = useState(null);
  const [busy, setBusy] = useState(false);
  const preview = useRef(null);
  const notify = msg => setNotice(msg);
  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify(certs)); }
    catch { setNotice('Storage is full. Your latest changes could not be saved locally.'); }
  }, [certs]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE + '-trash', JSON.stringify(trash)); }
    catch { setNotice('Storage is full. Your trash could not be saved locally.'); }
  }, [trash]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(t); }, [notice]);
  useEffect(() => {
    const route = () => {
      if (location.hash.startsWith('#verify/')) {
        let id;
        try { id = decodeURIComponent(location.hash.slice(8)).toUpperCase(); } catch { return; }
        setVerifyId(id); setResult(id); setPage('Verify certificate'); setMenu(false);
      }
    };
    route(); window.addEventListener('hashchange', route); return () => window.removeEventListener('hashchange', route);
  }, []);
  const go = p => { setPage(p); setMenu(false); setQuery(''); if (location.hash) history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0, 0); };
  const create = id => { setDraft(newCertificate(id)); go('Editor'); };
  const edit = c => { setDraft({ ...c }); go('Editor'); };
  const duplicate = c => {
    const now = new Date().toISOString();
    const copy = { ...c, id: makeId(), createdAt: now, updatedAt: now, sample: false };
    setCerts(old => [copy, ...old]); notify('Certificate duplicated.'); 
  };
  const save = () => {
    if (!draft.recipient.trim() || !draft.title.trim() || !draft.organization.trim()) { notify('Enter a recipient, title and organization first.'); return; }
    const saved = { ...draft, sample: false, updatedAt: new Date().toISOString() };
    setCerts(old => [saved, ...old.filter(c => c.id !== saved.id)]); setDraft(saved); notify('Certificate saved locally.');
  };
  const download = async format => {
    if (!preview.current) return;
    if (!draft.recipient.trim() || !draft.title.trim() || !draft.organization.trim()) { notify('Enter a recipient, title and organization first.'); return; }
    setBusy(true);
    try {
      await exportCertificate(preview.current, draft, format);
      const saved = { ...draft, sample: false, updatedAt: new Date().toISOString() };
      setCerts(old => [saved, ...old.filter(c => c.id !== saved.id)]); setDraft(saved);
      notify(format.toUpperCase() + ' downloaded and certificate saved.');
    }
    catch { notify('Export failed. Try a smaller logo and export again.'); }
    finally { setBusy(false); }
  };
  const change = (key, value) => setDraft(d => ({ ...d, [key]: value }));
  const selectTemplate = id => setDraft(d => ({ ...d, templateId: id, ink: undefined, accent: undefined, paper: undefined }));
  const uploadLogo = e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 1024 * 1024) { notify('Choose a PNG, JPEG or WebP image under 1 MB.'); return; }
    const reader = new FileReader(); reader.onload = () => change('logo', reader.result); reader.readAsDataURL(file);
  };
  const sorted = useMemo(() => [...certs].sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)), [certs]);
  const activeNav = ['Editor','Recently deleted'].includes(page) ? 'My certificates' : page;
  const title = page === 'Editor' ? 'Certificate editor' : page;
  const rows = (items) => <div className="table-wrap"><table><thead><tr><th>Recipient</th><th>Certificate</th><th>Date</th><th>Actions</th></tr></thead>
    <tbody>{items.map(c => <tr key={c.id}><td><div className="recipient"><span className="initials">{c.recipient?.split(' ').map(n => n[0]).slice(0,2).join('')}</span><strong>{c.recipient}</strong></div></td>
      <td><span>{c.title}</span><small>{getTemplate(c.templateId).name}</small></td><td>{formatDate(c.date)}</td>
      <td><div className="actions"><button title="Edit certificate" onClick={() => edit(c)}><Pencil size={16}/></button><button title="Duplicate certificate" onClick={() => duplicate(c)}><Copy size={16}/></button><button title="Delete certificate" onClick={() => setDeleteId(c.id)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>
    {!items.length && <div className="empty">No certificates found. Create one to get started.</div>}</div>;
  return <div className="app-shell">
    {menu && <div className="scrim" onClick={() => setMenu(false)} />}
    <aside className={menu ? 'sidebar open' : 'sidebar'}>
      <Brand />
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([name, Icon]) => <button key={name} className={activeNav === name ? 'nav-item active' : 'nav-item'} onClick={() => go(name)}><Icon size={20} strokeWidth={1.8}/><span>{name}</span>{activeNav === name && <span className="active-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="local-card"><div className="local-icon"><HardDrive size={19}/></div><div><strong>Local workspace</strong><span>Saved on this device</span></div></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb"><button className="mobile-menu" onClick={() => setMenu(true)} aria-label="Open navigation"><Menu size={21}/></button><span>Workspace</span><ChevronRight size={15}/><strong>{title}</strong></div>
        <div className="top-right"><span className="local-status"><i/> Local workspace</span><span className="avatar">CS</span></div></header>
      <div className="content">
        {page === 'Dashboard' && <>
          <div className="page-heading"><div><div className="eyebrow">WORKSPACE OVERVIEW</div><h1>Dashboard</h1><p>Your certificate studio at a glance.</p></div></div>
          <section className="hero">
            <div className="hero-rings"/><div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> SMART CERTIFICATE STUDIO</div>
              <h2>Make every achievement<br/>look exceptional.</h2>
              <p>Design, personalize and share beautiful certificates in minutes.</p>
              <button className="primary" onClick={() => create('royal')}><Plus size={18}/> Create certificate <ArrowRight size={17}/></button>
            </div>
            <div className="hero-certificate"><Certificate data={{ ...newCertificate('royal'), id: '', date: '2026-06-14', recipient: 'Alex Morgan' }} showQr={false}/></div>
          </section>
          <div className="stats">
            <Stat icon={Award} value={certs.length} label="Certificates created" detail="In your workspace" tone="lavender"/>
            <Stat icon={Palette} value={templates.length} label="Design templates" detail="Ready to customize" tone="gold"/>
            <Stat icon={ShieldCheck} value="Ready" label="Verification" detail="ID & QR enabled" tone="mint"/>
          </div>
          <section className="section"><div className="section-heading"><div><div className="eyebrow">DESIGN LIBRARY</div><h2>Explore templates</h2><p>Start with a professionally designed layout.</p></div><button className="text-link" onClick={() => go('Templates')}>View all templates <ArrowRight size={16}/></button></div>
            <div className="template-grid">{templates.slice(0,4).map(t => <TemplateCard key={t.id} template={t} onChoose={create}/>)}</div></section>
          <section className="section recent"><div className="section-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>Recent certificates</h2></div><button className="text-link" onClick={() => go('My certificates')}>View all <ArrowRight size={16}/></button></div>{rows(sorted.slice(0,3))}</section>
        </>}
        {page === 'Templates' && <><PageHeading eyebrow="DESIGN LIBRARY" title="Certificate templates" description="Choose a design to open it in the editor."/><div className="template-grid library">{templates.map(t => <TemplateCard key={t.id} template={t} onChoose={create}/>)}</div></>}
        {page === 'My certificates' && <><div className="heading-row"><PageHeading eyebrow="YOUR WORKSPACE" title="My certificates" description="Manage the certificates saved on this device."/><button className="primary" onClick={() => create('royal')}><Plus size={18}/> Create certificate</button></div>
          <button className="text-link trash-link" onClick={() => go('Recently deleted')}><Trash2 size={15}/> Recently deleted ({trash.length})</button>
          <div className="searchbox"><Search size={18}/><input placeholder="Search recipients, titles or IDs" value={query} onChange={e => setQuery(e.target.value)}/></div>
          {rows(sorted.filter(c => [c.recipient,c.title,c.id,c.organization].join(' ').toLowerCase().includes(query.toLowerCase())))}</>}
        {page === 'Recently deleted' && <>
          <button className="back" onClick={() => go('My certificates')}><ArrowLeft size={16}/> My certificates</button>
          <PageHeading eyebrow="YOUR WORKSPACE" title="Recently deleted" description="Restore certificates or permanently remove them from this browser."/>
          <div className="table-wrap"><table><thead><tr><th>Recipient</th><th>Certificate</th><th>Actions</th></tr></thead>
            <tbody>{trash.map(c => <tr key={c.id}><td>{c.recipient}</td><td>{c.title}</td><td><div className="actions">
              <button className="text-link" onClick={() => { setCerts(old => [c,...old.filter(x => x.id !== c.id)]); setTrash(old => old.filter(x => x.id !== c.id)); notify('Certificate restored.'); }}>Restore</button>
              <button title="Permanently delete" onClick={() => setPurgeId(c.id)}><Trash2 size={16}/></button>
            </div></td></tr>)}</tbody></table>{!trash.length && <div className="empty">No deleted certificates.</div>}</div>
        </>}
        {page === 'Editor' && draft && <>
          <button className="back" onClick={() => go('My certificates')}><ArrowLeft size={16}/> My certificates</button>
          <div className="heading-row"><PageHeading eyebrow="DESIGN STUDIO" title="Certificate editor" description="Personalize your certificate with a live preview."/>
            <button className="primary" onClick={save}><Save size={17}/> Save certificate</button></div>
          <div className="editor-grid"><div className="panel fields"><h3>Certificate details</h3>
            {[['recipient','Recipient name'],['title','Certificate title'],['organization','Organization'],['date','Date'],['signature','Signature name'],['signatureRole','Signature role']].map(([key,label]) =>
              <label key={key}>{label}<input type={key === 'date' ? 'date' : 'text'} value={draft[key] || ''} maxLength={key === 'signature' ? 28 : key === 'signatureRole' ? 32 : 65} onChange={e => change(key,e.target.value)}/></label>)}
            <label>Description<textarea rows="4" maxLength="260" value={draft.description} onChange={e => change('description',e.target.value)}/></label>
            <label>Second signature name (optional)<input value={draft.signature2 || ''} maxLength="28" onChange={e => change('signature2',e.target.value)}/></label>
            <label>Second signature role<input value={draft.signatureRole2 || ''} maxLength="32" onChange={e => change('signatureRole2',e.target.value)}/></label>
            <label>Organization logo <span className="upload"><Upload size={16}/> {draft.logo ? 'Replace logo' : 'Upload image'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadLogo}/></span></label>
            {draft.logo && <button className="text-link" onClick={() => change('logo','')}>Remove logo</button>}
          </div><div className="editor-right"><div className="panel preview-panel"><div className="panel-title"><h3>Live preview</h3><span className="live"><i/> Live</span></div>
            <div className="preview-art"><Certificate data={draft} svgRef={preview}/></div>
            <div className="export-row"><button className="secondary" disabled={busy} onClick={() => download('pdf')}><FileText size={17}/> Download PDF</button><button className="secondary" disabled={busy} onClick={() => download('png')}><ImageIcon size={17}/> Download PNG</button></div>
            <div className="id-line">Certificate ID <strong>{draft.id}</strong> · Downloads also save this certificate.</div></div>
            <div className="panel customize"><h3>Design settings</h3>
              <label>Template<select value={draft.templateId} onChange={e => selectTemplate(e.target.value)}>{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
              <div className="setting-grid"><label>Font<select value={draft.font} onChange={e => change('font',e.target.value)}><option value="serif">Classic serif</option><option value="elegant">Elegant serif</option><option value="sans">Modern sans</option></select></label>
              <label>Border<select value={draft.border || 'classic'} onChange={e => change('border',e.target.value)}><option value="classic">Decorative</option><option value="simple">Simple</option><option value="none">None</option></select></label></div>
              <div className="color-grid">{[['ink','Text'],['accent','Accent'],['paper','Background']].map(([key,label]) => <label key={key}>{label}<input type="color" value={draft[key] || getTemplate(draft.templateId)[key]} onChange={e => change(key,e.target.value)}/></label>)}</div>
            </div></div></div>
        </>}
        {page === 'Bulk generation' && <Bulk onGenerate={items => { setCerts(old => [...items, ...old]); notify(`${items.length} certificates saved.`); go('My certificates'); }}/>}
        {page === 'Verify certificate' && <>
          <PageHeading eyebrow="CERTIFICATE LOOKUP" title="Verify certificate" description="Check a certificate ID against this device’s saved records."/>
          <div className="panel verify-panel"><form onSubmit={e => { e.preventDefault(); setResult(verifyId.trim().toUpperCase()); }}><label>Certificate ID<input placeholder="CRT-…" value={verifyId} onChange={e => { setVerifyId(e.target.value); setResult(null); }} required/></label><button className="primary"><ScanLine size={17}/> Verify</button></form>
            {result && (() => { const found = certs.find(c => c.id === result); return <div className={found ? 'result found' : 'result'}>{found ? <><ShieldCheck size={22}/><div><strong>Certificate found</strong><p>{found.recipient} · {found.title} · {found.organization}</p></div></> : <><Search size={22}/><div><strong>No matching certificate</strong><p>This ID is not saved on this device.</p></div></>}</div>; })()}
            <p className="muted">QR codes open this lookup. Records are stored locally and are only available in this browser.</p></div>
        </>}
      </div>
    </main>
    {notice && <div className="toast" role="status"><Check size={17}/>{notice}</div>}
    {deleteId && <div className="modal-back" onClick={() => setDeleteId(null)}><div className="modal" role="dialog" aria-modal="true" aria-label="Delete certificate" onClick={e => e.stopPropagation()}><h3>Delete certificate?</h3><p>Move this certificate to Recently deleted. You can restore it later.</p><div className="modal-actions"><button className="secondary" onClick={() => setDeleteId(null)}>Cancel</button><button className="danger" onClick={() => { const c = certs.find(x => x.id === deleteId); if (c) setTrash(old => [c,...old]); setCerts(old => old.filter(c => c.id !== deleteId)); setDeleteId(null); notify('Certificate moved to Recently deleted.'); }}>Move to trash</button></div></div></div>}
    {purgeId && <div className="modal-back" onClick={() => setPurgeId(null)}><div className="modal" role="dialog" aria-modal="true" aria-label="Permanently delete certificate" onClick={e => e.stopPropagation()}><h3>Permanently delete?</h3><p>This certificate cannot be restored.</p><div className="modal-actions"><button className="secondary" onClick={() => setPurgeId(null)}>Cancel</button><button className="danger" onClick={() => { setTrash(old => old.filter(c => c.id !== purgeId)); setPurgeId(null); notify('Certificate permanently deleted.'); }}>Delete permanently</button></div></div></div>}
  </div>;
}
function PageHeading({ eyebrow, title, description }) {
  return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>;
}
function Bulk({ onGenerate }) {
  const [base, setBase] = useState(newCertificate());
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  const read = file => {
    setError(''); setRecords([]);
    if (!file) return;
    Papa.parse(file, { header: true, skipEmptyLines: 'greedy', transformHeader: h => h.trim().toLowerCase(),
      complete: r => {
        const problem = validateBatch(r);
        if (problem) { setError(problem); return; }
        setRecords(r.data);
      }, error: () => setError('Could not read this CSV file.') });
  };
  const sample = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['recipient,title,description,organization,date,signature,signatureRole\nJamie Chen,Workshop Participation,For completing the workshop,Northfield University,2026-06-14,Dr. Taylor Reed,Academic Director\nMorgan Patel,Workshop Participation,For completing the workshop,Northfield University,2026-06-14,Dr. Taylor Reed,Academic Director\n'], { type: 'text/csv' })); a.download = 'certify-sample.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return <><PageHeading eyebrow="BATCH WORKSPACE" title="Bulk generation" description="Create multiple certificates from a CSV file."/>
    <div className="panel bulk-panel"><h3>1. Choose a template</h3><label>Design<select value={base.templateId} onChange={e => setBase({ ...base, templateId: e.target.value })}>{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
      <h3>2. Upload recipient data</h3><p>Include a recipient column. Optional columns are title, description, organization, date, signature, signatureRole, signature2 and signatureRole2.</p>
      <label className="upload"><FileSpreadsheet size={18}/> Choose CSV file<input type="file" accept=".csv,text/csv" onChange={e => read(e.target.files?.[0])}/></label>
      <button className="text-link sample-link" onClick={sample}><Download size={16}/> Download sample CSV</button>
      {error && <p className="error">{error}</p>}
      {records.length > 0 && <div className="batch-preview"><strong>{records.length} recipients ready</strong><p>{records.slice(0,5).map(r => r.recipient).join(', ')}{records.length > 5 ? '…' : ''}</p></div>}
      <button className="primary" disabled={!records.length} onClick={() => onGenerate(buildBatch(records, base))}><WandSparkles size={17}/> Generate certificates</button>
    </div></>;
}
createRoot(document.getElementById('root')).render(<App/>);
