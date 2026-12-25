// =========================================================================
// SCHOOLS.JS: Multi-School Cards, X-Coord PDF Parser, Stream Tag, Summary & NSO
// =========================================================================
function addNewSchoolCard() {
  const id = 'sch_' + Date.now();
  appState.schools.push({ id, name: `विद्यालय ${appState.schools.length + 1}`, code: '', students10: [], students12: [] });
  saveState(true); renderSchools();
  showToast('नया स्कूल कार्ड जोड़ा गया', 'success');
}

function deleteSchool(id) {
  if (!confirm('क्या आप इस स्कूल और इसके सभी छात्रों का डेटा हटाना चाहते हैं?')) return;
  appState.schools = appState.schools.filter(s => s.id !== id);
  saveState(); renderSchools();
}

function updateSchoolMeta(id) {
  const sch = appState.schools.find(s => s.id === id);
  if (!sch) return;
  sch.name = document.getElementById(`sname-${id}`).value.trim() || 'अनाम विद्यालय';
  sch.code = document.getElementById(`scode-${id}`).value.trim();
  saveState(); renderSchoolsSummary();
}

function splitIntoSeries(students) {
  if (!students || !students.length) return [];
  const sorted = [...students].sort((a, b) => Number(a.roll) - Number(b.roll));
  const series = [];
  let curr = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    if (Number(sorted[i].roll) - Number(sorted[i - 1].roll) > 50) { series.push(curr); curr = [sorted[i]]; }
    else curr.push(sorted[i]);
  }
  series.push(curr);
  return series;
}

function computeSeriesBadges(students) {
  if (!students || !students.length) return '<span class="badge badge-amber">0 छात्र</span>';
  const series = splitIntoSeries(students);
  const nsoCount = students.filter(s => s.nso).length;
  let html = series.map((grp, idx) => {
    const stTag = grp[0].stream ? ` [${grp[0].stream}]` : '';
    return `<span class="badge badge-indigo">Series-${idx + 1}${stTag}: ${grp[0].roll}–${grp[grp.length - 1].roll} (${grp.length})</span>`;
  }).join(' ');
  if (nsoCount > 0) html += ` <span class="badge badge-red">NSO: ${nsoCount}</span>`;
  return html;
}

function renderSchools() {
  const box = document.getElementById('schools-container');
  if (!appState.schools.length) {
    box.innerHTML = `<div style="text-align:center;padding:28px;color:var(--slate-500)">अभी कोई स्कूल नहीं जोड़ा गया है। ऊपर <b>"➕ नया स्कूल जोड़ें"</b> बटन पर क्लिक करें।</div>`;
    renderSchoolsSummary();
    return;
  }
  box.innerHTML = appState.schools.map((s, idx) => {
    const pal = SCHOOL_PALETTE[idx % SCHOOL_PALETTE.length];
    return `
    <div class="card" style="border-left:5px solid ${pal.dot};background:#fafbff">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px">
        <span class="badge" style="background:${pal.bg};color:${pal.dot};border:1px solid ${pal.border}">#${idx + 1}</span>
        <input type="text" id="sname-${s.id}" value="${escapeHtml(s.name)}" placeholder="विद्यालय का नाम (School Name)" style="flex:2;min-width:200px" />
        <input type="text" id="scode-${s.id}" value="${escapeHtml(s.code)}" placeholder="स्कूल कोड (उदा. 1110314)" class="mono" style="flex:1;min-width:140px" />
        <button class="btn btn-success btn-sm" onclick="updateSchoolMeta('${s.id}')">💾 नाम सेव करें</button>
        <button class="btn btn-danger btn-sm" onclick="deleteSchool('${s.id}')">🗑️ हटाएं</button>
      </div>
      <div class="grid-2">
        ${renderClassUploadBox(s, '10', 'कक्षा 10 (Class 10th)')}
        ${renderClassUploadBox(s, '12', 'कक्षा 12 (Class 12th)')}
      </div>
    </div>`;
  }).join('');
  renderSchoolsSummary();
}

function renderSchoolsSummary() {
  const box = document.getElementById('schools-summary-table');
  const badge = document.getElementById('summary-total-badge');
  if (!appState.schools.length) {
    box.innerHTML = `<div style="padding:16px;text-align:center;color:var(--slate-500);font-size:13px">कोई स्कूल डेटा उपलब्ध नहीं है।</div>`;
    badge.textContent = '0 छात्र';
    return;
  }
  let t10 = 0, t12 = 0, tNso = 0;
  const rows = appState.schools.map((s, idx) => {
    const pal = SCHOOL_PALETTE[idx % SCHOOL_PALETTE.length];
    const a10 = (s.students10 || []).filter(x => !x.nso);
    const a12 = (s.students12 || []).filter(x => !x.nso);
    const nso = (s.students10 || []).filter(x => x.nso).length + (s.students12 || []).filter(x => x.nso).length;
    t10 += a10.length; t12 += a12.length; tNso += nso;

    const r10 = splitIntoSeries(a10).map(g => `${g[0].roll}–${g[g.length - 1].roll}`).join(', ') || '—';
    const r12 = splitIntoSeries(a12).map(g => `${g[0].roll}–${g[g.length - 1].roll}${g[0].stream ? ' ('+g[0].stream+')' : ''}`).join(', ') || '—';

    return `<tr>
      <td><span class="legend-dot" style="background:${pal.dot}"></span><b>${escapeHtml(s.name)}</b>${s.code ? ` <span class="mono" style="font-size:11px;color:var(--slate-500)">(${escapeHtml(s.code)})</span>` : ''}</td>
      <td class="mono" style="font-size:12px">${r10}</td><td><b>${a10.length}</b></td>
      <td class="mono" style="font-size:12px">${r12}</td><td><b>${a12.length}</b></td>
      <td>${nso > 0 ? `<span class="badge badge-red">${nso}</span>` : '0'}</td>
      <td><b>${a10.length + a12.length}</b></td>
    </tr>`;
  }).join('');

  badge.textContent = `कुल सक्रिय: ${t10 + t12} छात्र`;
  box.innerHTML = `
    <table>
      <thead><tr><th>विद्यालय का नाम</th><th>कक्षा 10 रोल रेंज</th><th>10वीं छात्र</th><th>कक्षा 12 रोल रेंज</th><th>12वीं छात्र</th><th>NSO</th><th>कुल योग</th></tr></thead>
      <tbody>
        ${rows}
        <tr style="background:var(--primary-soft);font-weight:800">
          <td>महायोग (Grand Total — ${appState.schools.length} स्कूल)</td><td>—</td><td>${t10}</td><td>—</td><td>${t12}</td><td>${tNso}</td><td>${t10 + t12}</td>
        </tr>
      </tbody>
    </table>`;
}

function renderClassUploadBox(s, cls, title) {
  const list = cls === '10' ? s.students10 : s.students12;
  const streamSelect = cls === '12' ? `
    <select id="rstream-${s.id}-${cls}" style="min-height:36px;font-size:12.5px">
      <option value="">संकाय चुनें (वैकल्पिक — Arts/Sci/Com)</option>
      <option value="Arts">कला संकाय (Arts)</option>
      <option value="Science">विज्ञान संकाय (Science)</option>
      <option value="Commerce">वाणिज्य संकाय (Commerce)</option>
      <option value="Agri">कृषि संकाय (Agriculture)</option>
    </select>` : `
    <select id="rstream-${s.id}-${cls}" style="min-height:36px;font-size:12.5px">
      <option value="">सामान्य (Non-Vocational)</option>
      <option value="Vocational">व्यावसायिक (Vocational)</option>
    </select>`;

  return `
    <div class="class-box">
      <h4><span>📘 ${title}</span> <span class="badge badge-green">${list.length} छात्र</span></h4>
      <div style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:4px">${computeSeriesBadges(list)}</div>
      <label>1. RBSE Nominal Roll PDF / CSV / TXT अपलोड करें:</label>
      <input type="file" accept=".pdf,.csv,.txt" style="margin-bottom:10px;padding:8px" onchange="handleFileUpload(event, '${s.id}', '${cls}')" />
      <details style="margin-bottom:10px">
        <summary style="font-size:12.5px;font-weight:700;color:var(--slate-700);cursor:pointer">➕ वैकल्पिक: रोल नंबर रेंज या कॉपी-पेस्ट से जोड़ें</summary>
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:8px">
          ${streamSelect}
          <div style="display:flex;gap:6px">
            <input type="number" id="rstart-${s.id}-${cls}" placeholder="प्रारंभ रोल नं." class="mono" />
            <input type="number" id="rend-${s.id}-${cls}" placeholder="अंतिम रोल नं." class="mono" />
          </div>
          <textarea id="rpaste-${s.id}-${cls}" placeholder="या यहाँ रोल नंबर पेस्ट करें..." class="mono"></textarea>
          <button class="btn btn-primary btn-sm" onclick="saveManualRolls('${s.id}', '${cls}')">💾 सेव करें (Save Class ${cls})</button>
        </div>
      </details>
      <div style="display:flex;gap:6px;justify-content:flex-end">
        <button class="btn btn-outline btn-sm" onclick="clearClassData('${s.id}', '${cls}')">🧹 साफ़ करें</button>
      </div>
    </div>`;
}

function clearClassData(schId, cls) {
  const sch = appState.schools.find(s => s.id === schId);
  if (!sch) return;
  if (cls === '10') sch.students10 = []; else sch.students12 = [];
  saveState(); renderSchools();
}

function saveManualRolls(schId, cls) {
  const sch = appState.schools.find(s => s.id === schId);
  if (!sch) return;
  const start = parseInt(document.getElementById(`rstart-${schId}-${cls}`).value, 10);
  const end = parseInt(document.getElementById(`rend-${schId}-${cls}`).value, 10);
  const paste = document.getElementById(`rpaste-${schId}-${cls}`).value.trim();
  const streamEl = document.getElementById(`rstream-${schId}-${cls}`);
  const stream = streamEl ? streamEl.value : '';

  const newRolls = new Set();
  if (!isNaN(start) && !isNaN(end) && end >= start && (end - start) <= 2000) {
    for (let r = start; r <= end; r++) newRolls.add(String(r));
  }
  if (paste) {
    paste.split(/[\s,;]+/).forEach(tok => {
      const clean = tok.replace(/\D/g, '');
      if (clean.length >= 5 && clean.length <= 9) newRolls.add(clean);
    });
  }
  if (!newRolls.size) { showToast('कृपया सही रोल नंबर रेंज या लिस्ट डालें', 'warning'); return; }

  const arr = Array.from(newRolls).sort((a, b) => Number(a) - Number(b)).map(r => ({
    roll: r, shId: '', name: 'Student ' + r, mother: '', father: '', subjects: [], stream, nso: false
  }));
  if (cls === '10') sch.students10 = mergeStudents(sch.students10, arr);
  else sch.students12 = mergeStudents(sch.students12, arr);
  saveState(); renderSchools();
  showToast(`${arr.length} रोल नंबर सफलतापूर्वक सेव हुए ✅`, 'success');
}

function mergeStudents(existing, incoming) {
  const map = new Map();
  (existing || []).forEach(s => map.set(s.roll, s));
  incoming.forEach(s => map.set(s.roll, { ...(map.get(s.roll) || {}), ...s }));
  return Array.from(map.values()).sort((a, b) => Number(a.roll) - Number(b.roll));
}

async function handleFileUpload(event, schId, cls) {
  const file = event.target.files[0];
  if (!file) return;
  const sch = appState.schools.find(s => s.id === schId);
  if (!sch) return;

  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'pdf') {
    showToast('RBSE PDF पढ़ी जा रही है... कृपया प्रतीक्षा करें', 'info');
    try {
      const parsed = await parseRBSENominalPDF(file);
      if (!parsed.students.length) { showToast('PDF में रोल नंबर नहीं मिले', 'warning'); return; }
      if (parsed.schoolName && sch.name.startsWith('विद्यालय ')) sch.name = parsed.schoolName;
      if (parsed.schoolCode && !sch.code) sch.code = parsed.schoolCode;
      if (cls === '10') sch.students10 = mergeStudents(sch.students10, parsed.students);
      else sch.students12 = mergeStudents(sch.students12, parsed.students);
      saveState(); renderSchools();
      showToast(`PDF से ${parsed.students.length} छात्र सफलतापूर्वक निकाले गए ✅`, 'success');
    } catch (err) {
      console.error(err);
      showToast('PDF पढ़ने में त्रुटि—सुनिश्चित करें कि यह टेक्स्ट PDF है', 'error');
    }
  } else {
    const text = await file.text();
    const rolls = [];
    text.split(/\r?\n/).forEach(line => {
      const m = line.match(/\b(\d{6,7})\b/);
      if (m) {
        const parts = line.split(/[,\t]+/).map(x => x.trim());
        rolls.push({
          roll: m[1], shId: (line.match(/\b(\d{9})\b/) || ['',''])[1],
          name: parts[1] && !/^\d+$/.test(parts[1]) ? parts[1] : 'Student ' + m[1],
          mother: parts[2] || '', father: parts[3] || '',
          subjects: (line.match(/\b(0\d{2}|1\d{2})\b/g) || []), stream: '', nso: false
        });
      }
    });
    if (!rolls.length) { showToast('फ़ाइल में कोई रोल नंबर नहीं मिला', 'warning'); return; }
    if (cls === '10') sch.students10 = mergeStudents(sch.students10, rolls);
    else sch.students12 = mergeStudents(sch.students12, rolls);
    saveState(); renderSchools();
    showToast(`${rolls.length} छात्र इम्पोर्ट हुए ✅`, 'success');
  }
  event.target.value = '';
}

async function parseRBSENominalPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  await tryExtractRBSELogoFromPDF(pdf);
  const students = [];
  let detectedSchoolName = '', detectedSchoolCode = '';

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const pageWidth = page.getViewport({ scale: 1.0 }).width;
    const textContent = await page.getTextContent();
    const items = textContent.items.map(it => ({ str: it.str.trim(), x: it.transform[4], y: it.transform[5] })).filter(it => it.str.length > 0);

    const fullText = items.map(i => i.str).join(' ');
    if (!detectedSchoolName) {
      const mSch = fullText.match(/SCHOOL\s+(\d{5,8})\s*:\s*([A-Z0-9 ,.()-]+?)(?:NOMINAL|CENTRE|$)/i);
      if (mSch) { detectedSchoolCode = mSch[1]; detectedSchoolName = mSch[2].trim(); }
    }

    const leftLimit = pageWidth * 0.18;
    const rollItems = items.filter(it => it.x < leftLimit && /^\d{7}$/.test(it.str)).sort((a, b) => b.y - a.y);

    for (let i = 0; i < rollItems.length; i++) {
      const rItem = rollItems[i];
      const nextY = (i + 1 < rollItems.length) ? rollItems[i + 1].y : rItem.y - 35;
      const rowItems = items.filter(it => it.y <= rItem.y + 12 && it.y >= Math.max(nextY + 2, rItem.y - 28));

      const shItem = rowItems.find(it => it.x < leftLimit && /^\d{9}$/.test(it.str));
      const nameParts = rowItems.filter(it => it.x >= pageWidth * 0.18 && it.x < pageWidth * 0.36 && /^[A-Z\s.]{2,}$/i.test(it.str) && !/^\d+$/.test(it.str)).sort((a, b) => b.y - a.y || a.x - b.x).map(it => it.str);
      const mfItems = rowItems.filter(it => it.x >= pageWidth * 0.35 && it.x < pageWidth * 0.54 && /^[A-Z\s.]{2,}$/i.test(it.str) && !/^(YES|NO)$/i.test(it.str)).sort((a, b) => b.y - a.y);

      const subjSet = new Set();
      rowItems.filter(it => it.x > pageWidth * 0.52).forEach(it => {
        const matches = it.str.match(/\b(0\d{2}|1\d{2})\b/g);
        if (matches) matches.forEach(c => subjSet.add(c));
      });

      students.push({
        roll: rItem.str, shId: shItem ? shItem.str : '',
        name: nameParts.join(' ').trim() || ('Student ' + rItem.str),
        mother: mfItems.length > 0 ? mfItems[0].str : '',
        father: mfItems.length > 1 ? mfItems.slice(1).map(x => x.str).join(' ') : '',
        subjects: Array.from(subjSet), stream: '', nso: false
      });
    }
  }

  const uniq = new Map();
  students.forEach(s => { if (!uniq.has(s.roll)) uniq.set(s.roll, s); });
  return { schoolName: detectedSchoolName, schoolCode: detectedSchoolCode, students: Array.from(uniq.values()).sort((a, b) => Number(a.roll) - Number(b.roll)) };
}

function searchStudents() {
  const q = document.getElementById('search-student-inp').value.trim().toLowerCase();
  const filterCls = document.getElementById('search-filter-class').value;
  const out = document.getElementById('search-results');

  const matches = [];
  appState.schools.forEach(sch => {
    ['10', '12'].forEach(cls => {
      if (filterCls === '10' && cls !== '10') return;
      if (filterCls === '12' && cls !== '12') return;
      (cls === '10' ? sch.students10 : sch.students12).forEach(st => {
        if (filterCls === 'NSO' && !st.nso) return;
        if (!q || st.roll.includes(q) || (st.shId && st.shId.includes(q)) || (st.name && st.name.toLowerCase().includes(q))) {
          matches.push({ schId: sch.id, schName: sch.name, cls, st });
        }
      });
    });
  });

  if (!matches.length) { out.innerHTML = `<p style="font-size:13px;color:var(--slate-500)">कोई छात्र नहीं मिला।</p>`; return; }
  const shown = matches.slice(0, 30);
  out.innerHTML = `
    <div style="font-size:12px;color:var(--slate-500);margin-bottom:8px">कुल ${matches.length} परिणाम (शीर्ष ${shown.length} दिखाए जा रहे हैं)</div>
    <div class="grid-2">
      ${shown.map(m => `
        <div style="border:1px solid var(--slate-200);border-radius:10px;padding:12px;background:${m.st.nso ? '#fef2f2' : '#fff'}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span class="mono" style="font-weight:800;font-size:15px;color:var(--primary)">${m.st.roll}</span>
            <span class="badge ${m.st.nso ? 'badge-red' : 'badge-indigo'}">कक्षा ${m.cls}${m.st.stream ? ' • '+m.st.stream : ''} ${m.st.nso ? '• NSO' : ''}</span>
          </div>
          <div style="font-weight:700;font-size:14px">${escapeHtml(m.st.name)}</div>
          <div style="font-size:12px;color:var(--slate-700);margin:4px 0">
            🏫 ${escapeHtml(m.schName)} ${m.st.shId ? `• SH.ID: <span class="mono">${m.st.shId}</span>` : ''}<br>
            👩 माता: <b>${escapeHtml(m.st.mother || '—')}</b> | 👨 पिता: <b>${escapeHtml(m.st.father || '—')}</b><br>
            📚 विषय कोड: <span class="mono">${(m.st.subjects || []).join(', ') || '—'}</span>
          </div>
          <div style="display:flex;gap:6px;margin-top:8px">
            <button class="btn btn-outline btn-sm" onclick="swapMotherFather('${m.schId}','${m.cls}','${m.st.roll}')">🔄 Swap M/F</button>
            <button class="btn ${m.st.nso ? 'btn-success' : 'btn-danger'} btn-sm" onclick="toggleNSO('${m.schId}','${m.cls}','${m.st.roll}')">
              ${m.st.nso ? '✅ NSO हटाएं' : '🚫 NSO मार्क करें'}
            </button>
          </div>
        </div>`).join('')}
    </div>`;
}

function swapMotherFather(schId, cls, roll) {
  const sch = appState.schools.find(s => s.id === schId);
  const st = sch && (cls === '10' ? sch.students10 : sch.students12).find(x => x.roll === roll);
  if (!st) return;
  [st.mother, st.father] = [st.father, st.mother];
  saveState(true); searchStudents();
  showToast(`रोल नं. ${roll}: माता/पिता का नाम बदला गया 🔄`, 'success');
}

function toggleNSO(schId, cls, roll) {
  const sch = appState.schools.find(s => s.id === schId);
  const st = sch && (cls === '10' ? sch.students10 : sch.students12).find(x => x.roll === roll);
  if (!st) return;
  st.nso = !st.nso;
  saveState(true); renderSchools(); searchStudents();
  showToast(`रोल नं. ${roll} ${st.nso ? 'NSO मार्क किया गया' : 'पुनः सक्रिय किया गया'}`, 'info');
}

// Auto-extract official HD colored RBSE logo from Page 1 of Nominal Roll PDF
async function tryExtractRBSELogoFromPDF(pdf) {
  try {
    if (appState.centre.logoDataUrl) return; // Keep existing custom/extracted logo
    const page = await pdf.getPage(1);
    const vp = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement('canvas');
    canvas.width = vp.width;
    canvas.height = vp.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    // On RBSE Nominal Roll Page 1 (Instructions cover), the HD colored RBSE logo is centered near top
    const cropW = Math.round(vp.width * 0.24);
    const cropH = Math.round(cropW * 0.88);
    const sx = Math.round((vp.width - cropW) / 2);
    const sy = Math.round(vp.height * 0.11);

    const out = document.createElement('canvas');
    out.width = cropW;
    out.height = cropH;
    const octx = out.getContext('2d');
    octx.drawImage(canvas, sx, sy, cropW, cropH, 0, 0, cropW, cropH);

    // Check if cropped region has non-white colored pixels (confirming logo presence)
    const imgData = octx.getImageData(0, 0, cropW, cropH).data;
    let colored = 0;
    for (let i = 0; i < imgData.length; i += 16) {
      if (imgData[i] < 230 || imgData[i+1] < 230 || imgData[i+2] < 230) colored++;
    }
    if (colored > 200) {
      appState.centre.logoDataUrl = out.toDataURL('image/png');
      updateLogoPreview();
      showToast('PDF से आधिकारिक HD रंगीन RBSE लोगो स्वतः अटैच हो गया 🏛️', 'success');
    }
  } catch (e) { console.warn('Logo auto-extract skipped:', e); }
}
