// =========================================================================
// ROOMS_STAFF.JS: Centre, Rooms Allotment, RBSE प्रपत्र-22 Staff & Timetable
// =========================================================================
function loadCentreInputs() {
  document.getElementById('c-code').value = appState.centre.code || '';
  document.getElementById('c-name').value = appState.centre.name || '';
  document.getElementById('c-exam').value = appState.centre.exam || '';
  document.getElementById('c-sup').value = appState.centre.sup || '';
  document.getElementById('c-inc').value = appState.centre.inc || '';
  document.getElementById('c-order').value = appState.centre.orderNo || 'RBSE/EXAM/2027/01';
  updateLogoPreview();
}

function saveCentreDetails() {
  appState.centre = {
    ...appState.centre,
    code: document.getElementById('c-code').value.trim(),
    name: document.getElementById('c-name').value.trim(),
    exam: document.getElementById('c-exam').value.trim(),
    sup: document.getElementById('c-sup').value.trim(),
    inc: document.getElementById('c-inc').value.trim(),
    orderNo: document.getElementById('c-order').value.trim()
  };
  saveState();
}

function addRoom(cap = 24) {
  const g = suggestAutoGrid(cap);
  const num = appState.rooms.length + 1;
  appState.rooms.push({
    id: 'rm_' + Date.now() + num, name: `कक्ष संख्या ${num}`,
    rows: g.rows, benches: g.benches, maxSeats: cap,
    priority: false, active: true, mode: 'AUTO', rowSchools: []
  });
  saveState(true); renderRooms();
}

function addQuickRooms(count, cap = 24) {
  const g = suggestAutoGrid(cap);
  const base = appState.rooms.length;
  for (let i = 1; i <= count; i++) {
    appState.rooms.push({
      id: 'rm_' + Date.now() + '_' + i,
      name: cap >= 40 ? `परीक्षा हॉल ${base + i}` : `कक्ष संख्या ${base + i}`,
      rows: g.rows, benches: g.benches, maxSeats: cap,
      priority: i === 1 && base === 0, active: true, mode: 'AUTO', rowSchools: []
    });
  }
  saveState(); renderRooms();
}

function updateRoom(id, field, val) {
  const r = appState.rooms.find(x => x.id === id);
  if (!r) return;
  if (field === 'maxSeats') {
    const cap = Math.max(1, parseInt(val, 10) || 24);
    const g = suggestAutoGrid(cap);
    r.maxSeats = cap; r.rows = g.rows; r.benches = g.benches;
  } else if (field === 'rows' || field === 'benches') {
    r[field] = Math.max(1, parseInt(val, 10) || 1);
    r.maxSeats = r.rows * r.benches;
  } else {
    r[field] = val;
  }
  saveState(true); renderRooms();
}

function updateRoomRowSchool(id, rowIdx, schName) {
  const r = appState.rooms.find(x => x.id === id);
  if (!r) return;
  if (!Array.isArray(r.rowSchools)) r.rowSchools = [];
  r.rowSchools[rowIdx] = schName;
  saveState(true);
}

function deleteRoom(id) {
  appState.rooms = appState.rooms.filter(x => x.id !== id);
  saveState(); renderRooms();
}

function renderRooms() {
  const box = document.getElementById('rooms-container');
  if (!appState.rooms.length) {
    box.innerHTML = `<div style="text-align:center;padding:24px;color:var(--slate-500)">अभी कोई कक्ष नहीं जोड़ा गया है। ऊपर <b>"⚡ 5 बोर्ड कक्ष (24 सीट)"</b> या <b>"➕ नया कक्ष जोड़ें"</b> पर क्लिक करें।</div>`;
    return;
  }
  box.innerHTML = `<div class="grid-2">` + appState.rooms.map(r => {
    const isActive = r.active !== false;
    const cap = Number(r.maxSeats) || (Number(r.rows) * Number(r.benches));
    const invig = cap > 30 ? 2 : 1;
    const mode = r.mode || 'AUTO';

    let manualRowsHtml = '';
    if (mode === 'MANUAL_ROWS' && isActive) {
      manualRowsHtml = `<div style="margin-top:10px;padding:10px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px">
        <div style="font-size:11.5px;font-weight:700;color:var(--primary);margin-bottom:6px">पंक्ति-वार स्कूल लॉकिंग (Row-wise School Lock):</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px">
          ${Array.from({ length: r.rows }, (_, idx) => {
            const cur = (r.rowSchools && r.rowSchools[idx]) || '';
            return `<div>
              <label style="font-size:11px">पंक्ति ${idx + 1}</label>
              <select style="min-height:34px;font-size:12px;padding:4px 6px" onchange="updateRoomRowSchool('${r.id}',${idx},this.value)">
                <option value="">Auto (कोई भी)</option>
                ${appState.schools.map(s => `<option value="${escapeHtml(s.name)}" ${cur === s.name ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
              </select>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }

    return `
    <div style="border:1.5px solid ${!isActive ? '#cbd5e1' : (r.priority ? '#4f46e5' : 'var(--slate-200)')};border-radius:12px;padding:14px;background:${!isActive ? '#f1f5f9' : (r.priority ? '#f5f7ff' : '#fff')};opacity:${isActive ? '1' : '0.72'}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;flex-wrap:wrap">
        <input type="text" value="${escapeHtml(r.name)}" onchange="updateRoom('${r.id}','name',this.value)" style="font-weight:700;min-height:36px;padding:6px 10px;flex:1;min-width:130px" />
        <span class="badge ${isActive ? 'badge-indigo' : 'badge-amber'}">${isActive ? `👨‍🏫 ${invig} वीक्षक` : '⏸️ रिज़र्व'}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1.2fr;gap:6px;margin-bottom:10px">
        <div><label>क्षमता (Cap)</label><input type="number" min="4" max="100" value="${cap}" onchange="updateRoom('${r.id}','maxSeats',this.value)" style="min-height:38px;font-weight:700;color:var(--primary)" /></div>
        <div><label>पंक्तियाँ</label><input type="number" min="1" max="10" value="${r.rows}" onchange="updateRoom('${r.id}','rows',this.value)" style="min-height:38px" /></div>
        <div><label>बेंच/पंक्ति</label><input type="number" min="1" max="15" value="${r.benches}" onchange="updateRoom('${r.id}','benches',this.value)" style="min-height:38px" /></div>
        <div>
          <label>अलॉटमेंट मोड</label>
          <select style="min-height:38px;font-size:12px;padding:4px 6px" onchange="updateRoom('${r.id}','mode',this.value)">
            <option value="AUTO" ${mode === 'AUTO' ? 'selected' : ''}>⚡ AUTO</option>
            <option value="MANUAL_ROWS" ${mode === 'MANUAL_ROWS' ? 'selected' : ''}>🎯 MANUAL_ROWS</option>
          </select>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-size:12px">
            <input type="checkbox" ${isActive ? 'checked' : ''} onchange="updateRoom('${r.id}','active',this.checked)" /> ✅ सक्रिय
          </label>
          <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-size:12px">
            <input type="checkbox" ${r.priority ? 'checked' : ''} onchange="updateRoom('${r.id}','priority',this.checked)" /> ♿ ग्राउंड फ़्लोर
          </label>
        </div>
        <button class="btn btn-danger btn-sm" onclick="deleteRoom('${r.id}')">🗑️</button>
      </div>
      ${manualRowsHtml}
    </div>`;
  }).join('') + `</div>`;
}

// Staff Master (RBSE गोप. प्रपत्र-22 + Employee ID + Manual/Auto On-Duty Dates + Bulk Import)
function addStaffMember() {
  appState.staff.push({
    id: 'stf_' + Date.now(), empId: '', name: `वीक्षक ${appState.staff.length + 1}`,
    post: 'अध्यापक / व्याख्याता', subjectCode: '', posting: appState.centre.name || '',
    mobile: '', email: '', role: 'INVIGILATOR', present: true, relativeInExam: false, dutyDates: ''
  });
  saveState(true); renderStaff();
}

function addSampleStaff() {
  const base = appState.staff.length;
  for (let i = 1; i <= 8; i++) {
    appState.staff.push({
      id: 'stf_' + Date.now() + '_' + i, empId: '', name: `शिक्षक ${base + i}`,
      post: 'वरिष्ठ अध्यापक / अध्यापक', subjectCode: '', posting: appState.centre.name || '',
      mobile: '', email: '', role: 'INVIGILATOR', present: true, relativeInExam: false, dutyDates: ''
    });
  }
  saveState(); renderStaff();
}

function updateStaff(id, field, val) {
  const s = appState.staff.find(x => x.id === id);
  if (!s) return;
  s[field] = val;
  saveState(true);
}

function deleteStaff(id) {
  appState.staff = appState.staff.filter(x => x.id !== id);
  saveState(); renderStaff();
}

function parseDutyDatesList(str) {
  return String(str || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
}

function toggleStaffImportPanel() {
  const p = document.getElementById('staff-import-panel');
  if (p) p.style.display = p.style.display === 'none' ? 'block' : 'none';
}

function downloadStaffTemplateCSV() {
  const header = 'EmployeeID,Name,Post,SubjectCode,PostingSchool,Mobile,Email,Role,RelativeInExam\n';
  const sample = 'RJDU20150101,रमेश कुमार शर्मा,वरिष्ठ अध्यापक,001,राउमावि पालदेवल,9829012345,ramesh@gmail.com,INVIGILATOR,NO\n';
  const blob = new Blob(['\uFEFF' + header + sample], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'RBSE_Staff_Master_Template.csv';
  a.click();
  showToast('स्टाफ Excel/CSV टेम्पलेट डाउनलोड हो गया 📥', 'success');
}

function parseCSVLine(line) {
  const res = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQ = !inQ; }
    else if ((ch === ',' || ch === '\t') && !inQ) { res.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  res.push(cur.trim());
  return res;
}

function processStaffCSVText(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let added = 0;
  lines.forEach((line, idx) => {
    const cols = parseCSVLine(line);
    if (idx === 0 && /name|employee|नाम/i.test(line)) return; // skip header
    if (!cols.length || !cols.join('').trim()) return;

    let empId = '', name = '', post = 'अध्यापक', subjectCode = '', posting = appState.centre.name || '', mobile = '', email = '', role = 'INVIGILATOR', relativeInExam = false, dutyDates = '';
    if (cols.length === 1) {
      name = cols[0];
    } else {
      empId = cols[0] || '';
      name = cols[1] || cols[0] || 'वीक्षक';
      post = cols[2] || 'अध्यापक';
      subjectCode = (cols[3] || '').replace(/\D/g, '').slice(0, 3);
      posting = cols[4] || appState.centre.name || '';
      mobile = cols[5] || '';
      email = cols[6] || '';
      const rRaw = (cols[7] || '').toUpperCase();
      if (['INVIGILATOR', 'EXEMPT_CS', 'EXEMPT_INCHARGE', 'FLYING', 'CLASS4'].includes(rRaw)) role = rRaw;
      relativeInExam = /^(YES|TRUE|1|हाँ)$/i.test(cols[8] || '');
      dutyDates = cols[9] || '';
    }
    appState.staff.push({
      id: 'stf_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random()*999),
      empId, name, post, subjectCode, posting, mobile, email, role, present: true, relativeInExam, dutyDates
    });
    added++;
  });
  if (added > 0) {
    saveState(); renderStaff();
    showToast(`${added} कार्मिक सफलतापूर्वक जोड़े गए ✅`, 'success');
  } else {
    showToast('कोई मान्य स्टाफ पंक्ति नहीं मिली', 'warning');
  }
}

function uploadStaffCSV(e) {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(txt => processStaffCSVText(txt));
  e.target.value = '';
}

function importStaffFromBulkText() {
  const txt = document.getElementById('staff-bulk-paste').value.trim();
  if (!txt) { showToast('कृपया पहले डेटा पेस्ट करें', 'warning'); return; }
  processStaffCSVText(txt);
  document.getElementById('staff-bulk-paste').value = '';
}

async function syncStaffFromGoogleSheet() {
  const url = document.getElementById('staff-gsheet-url').value.trim();
  if (!url) { showToast('कृपया Google Sheet का Publish to Web (CSV) लिंक डालें', 'warning'); return; }
  showToast('Google Sheet से डेटा लोड हो रहा है...', 'info');
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Fetch failed');
    const txt = await resp.text();
    processStaffCSVText(txt);
  } catch (err) {
    showToast('लिंक लोड नहीं हो सका—सुनिश्चित करें कि शीट "Publish to web → CSV" है', 'error');
  }
}

function renderStaff() {
  const box = document.getElementById('staff-container');
  if (!appState.staff.length) {
    box.innerHTML = `<div style="text-align:center;padding:20px;color:var(--slate-500);font-size:13px">अभी कोई वीक्षक/स्टाफ नहीं जोड़ा गया है। ऊपर से <b>📥 Excel/CSV टेम्पलेट</b> डाउनलोड करके भरें या <b>➕ नया कार्मिक</b> जोड़ें।</div>`;
    return;
  }

  box.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>उप.</th><th>नाम, पद व Employee ID</th><th>विषय (प्रपत्र-22) व भूमिका</th><th>पदस्थापन, मोबाइल व ई-मेल</th><th>ऑन-ड्यूटी दिनांक (Auto + Manual)</th><th>हटाएं</th></tr></thead>
    <tbody>
      ${appState.staff.map(s => {
        const dList = parseDutyDatesList(s.dutyDates);
        return `
        <tr style="${s.relativeInExam ? 'background:#fef2f2' : ''}">
          <td style="text-align:center"><input type="checkbox" ${s.present !== false ? 'checked' : ''} onchange="updateStaff('${s.id}','present',this.checked)" title="उपस्थित" /></td>
          <td style="min-width:165px">
            <input type="text" value="${escapeHtml(s.name)}" placeholder="नाम" onchange="updateStaff('${s.id}','name',this.value)" style="min-height:32px;padding:4px 8px;margin-bottom:4px;font-weight:700" />
            <div style="display:flex;gap:4px">
              <input type="text" value="${escapeHtml(s.post)}" placeholder="पद" onchange="updateStaff('${s.id}','post',this.value)" style="min-height:30px;padding:3px 6px;font-size:11.5px;flex:1" />
              <input type="text" value="${escapeHtml(s.empId || '')}" placeholder="Emp ID" class="mono" onchange="updateStaff('${s.id}','empId',this.value)" style="min-height:30px;padding:3px 6px;font-size:11px;width:95px" />
            </div>
          </td>
          <td style="min-width:155px">
            <select style="min-height:32px;padding:3px 6px;font-size:11.5px;margin-bottom:4px" onchange="updateStaff('${s.id}','subjectCode',this.value)">
              <option value="">विषय: सामान्य (कोई प्रतिबंध नहीं)</option>
              ${Object.entries(RBSE_SUBJECTS).map(([k, v]) => `<option value="${k}" ${s.subjectCode === k ? 'selected' : ''}>${k} - ${v.split('(')[0].trim()}</option>`).join('')}
            </select>
            <div style="display:flex;gap:4px;align-items:center">
              <select style="min-height:30px;padding:2px 4px;font-size:11.5px;flex:1" onchange="updateStaff('${s.id}','role',this.value)">
                <option value="INVIGILATOR" ${s.role === 'INVIGILATOR' ? 'selected' : ''}>👨‍🏫 वीक्षक</option>
                <option value="EXEMPT_CS" ${s.role === 'EXEMPT_CS' ? 'selected' : ''}>🏛️ केंद्राधीक्षक</option>
                <option value="EXEMPT_INCHARGE" ${s.role === 'EXEMPT_INCHARGE' ? 'selected' : ''}>📋 प्रभारी</option>
                <option value="FLYING" ${s.role === 'FLYING' ? 'selected' : ''}>🛡️ उड़नदस्ता</option>
                <option value="CLASS4" ${s.role === 'CLASS4' ? 'selected' : ''}>🔔 चतुर्थ श्रेणी</option>
              </select>
              <label style="display:flex;align-items:center;gap:2px;margin:0;font-size:10.5px;color:var(--danger);cursor:pointer;white-space:nowrap" title="निकट संबंधी परीक्षा में?">
                <input type="checkbox" ${s.relativeInExam ? 'checked' : ''} onchange="updateStaff('${s.id}','relativeInExam',this.checked);renderStaff()" /> संबंधी
              </label>
            </div>
          </td>
          <td style="min-width:165px">
            <input type="text" value="${escapeHtml(s.posting || '')}" placeholder="पदस्थापन विद्यालय" onchange="updateStaff('${s.id}','posting',this.value)" style="min-height:30px;padding:3px 6px;margin-bottom:4px;font-size:11.5px" />
            <div style="display:flex;gap:4px">
              <input type="text" value="${escapeHtml(s.mobile || '')}" placeholder="मोबाइल" class="mono" onchange="updateStaff('${s.id}','mobile',this.value)" style="min-height:30px;padding:3px 6px;font-size:11px" />
              <input type="text" value="${escapeHtml(s.email || '')}" placeholder="ई-मेल" onchange="updateStaff('${s.id}','email',this.value)" style="min-height:30px;padding:3px 6px;font-size:11px" />
            </div>
          </td>
          <td style="min-width:185px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
              <span style="font-size:10.5px;color:var(--slate-500)">कॉमा से लिखें (Manual Edit)</span>
              <span class="badge badge-green" style="font-size:10.5px;padding:2px 7px">${dList.length} दिन</span>
            </div>
            <input type="text" value="${escapeHtml(s.dutyDates || '')}" placeholder="उदा. 12-03-2027, 15-03-2027" class="mono" onchange="updateStaff('${s.id}','dutyDates',this.value);renderStaff()" style="min-height:32px;padding:4px 6px;font-size:11.5px" />
          </td>
          <td><button class="btn btn-danger btn-sm" onclick="deleteStaff('${s.id}')">🗑️</button></td>
        </tr>`;
      }).join('')}
    </tbody>
  </table></div>`;
}

// Timetable
function populateSubjectsDatalist() {
  document.getElementById('rbse-subjects-list').innerHTML = Object.entries(RBSE_SUBJECTS).map(([k, v]) => `<option value="${k} - ${v}"></option>`).join('');
}

function previewTimetableFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const box = document.getElementById('tt-preview');
  box.innerHTML = file.type === 'application/pdf'
    ? `<iframe src="${url}" style="width:100%;height:460px;border:none"></iframe>`
    : `<img src="${url}" alt="Timetable Preview" />`;
}

function addTimetableEntry() {
  const date = document.getElementById('tt-date').value;
  const shift = document.getElementById('tt-shift').value;
  const cls = document.getElementById('tt-class').value;
  const subjRaw = document.getElementById('tt-subject').value.trim();
  if (!date || !subjRaw) { showToast('कृपया दिनांक और विषय चुनें', 'warning'); return; }
  const codeMatch = subjRaw.match(/\b(\d{3})\b/);
  appState.timetable.push({ id: 'tt_' + Date.now(), date, shift, cls, subjectCode: codeMatch ? codeMatch[1] : '', subjectName: subjRaw });
  appState.timetable.sort((a, b) => a.date.localeCompare(b.date));
  saveState(); renderTimetable();
  document.getElementById('tt-subject').value = '';
}

function deleteTimetable(id) {
  appState.timetable = appState.timetable.filter(t => t.id !== id);
  saveState(); renderTimetable();
}

function renderTimetable() {
  const tbody = document.getElementById('tt-list-body');
  if (!appState.timetable.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--slate-500)">अभी कोई परीक्षा तारीख़ नहीं जोड़ी गई है।</td></tr>`;
    return;
  }
  tbody.innerHTML = appState.timetable.map(t => `
    <tr>
      <td class="mono">${formatDateIN(t.date)}</td>
      <td><span class="badge badge-indigo">कक्षा ${t.cls}</span></td>
      <td><b>${escapeHtml(t.subjectName)}</b><div style="font-size:11px;color:var(--slate-500)">${escapeHtml(t.shift)}</div></td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteTimetable('${t.id}')">🗑️</button></td>
    </tr>`).join('');
}

function updateLogoPreview() {
  const img = document.getElementById('centre-logo-preview');
  if (img) img.src = getActiveRBSELogo();
}

function uploadCentreLogo(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    appState.centre.logoDataUrl = reader.result;
    saveState();
    updateLogoPreview();
    showToast('आधिकारिक HD लोगो सेव हो गया ✅', 'success');
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function resetCentreLogo() {
  appState.centre.logoDataUrl = '';
  saveState();
  updateLogoPreview();
  showToast('डिफ़ॉल्ट RBSE लोगो सेट किया गया', 'info');
}


// Google Sheet Step-by-Step Guide Modal
function openGSheetGuideModal() {
  const m = document.getElementById('gsheet-guide-modal');
  if (m) m.style.display = 'flex';
}
function closeGSheetGuideModal(e) {
  const m = document.getElementById('gsheet-guide-modal');
  if (!m) return;
  if (!e || e.target === m || e.currentTarget.classList.contains('gsheet-close-btn')) {
    m.style.display = 'none';
  }
}
