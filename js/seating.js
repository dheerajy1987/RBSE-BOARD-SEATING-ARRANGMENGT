// =========================================================================
// SEATING.JS: Multi-Subject Same-Date Combine, Auto-Spread, Cinema Preview & प्रपत्र-22 Duty
// =========================================================================
function getSameDateSessions() {
  // Group timetable entries that share exact same Date + Shift (e.g. 12th History + Chemistry on same day)
  const map = new Map();
  appState.timetable.forEach(t => {
    const key = `${t.date}|${t.shift}`;
    if (!map.has(key)) map.set(key, { date: t.date, shift: t.shift, entries: [] });
    map.get(key).entries.push(t);
  });
  return Array.from(map.values()).filter(s => s.entries.length > 1);
}

function getAutoDateGroups() {
  const groups = new Map();
  appState.timetable.forEach(t => {
    const rolls = [];
    appState.schools.forEach(s => {
      (t.cls === '10' ? s.students10 : s.students12).forEach(st => {
        if (st.nso) return;
        if (t.subjectCode && st.subjects && st.subjects.length && !st.subjects.includes(t.subjectCode)) return;
        rolls.push(st.roll);
      });
    });
    const sig = `${t.cls}|${t.shift}|${rolls.length}|${rolls[0] || ''}|${rolls[rolls.length - 1] || ''}`;
    if (!groups.has(sig)) groups.set(sig, { cls: t.cls, entries: [], count: rolls.length });
    groups.get(sig).entries.push(t);
  });
  return Array.from(groups.values()).filter(g => g.entries.length > 1);
}

function populateSeatingSources() {
  const sel = document.getElementById('seat-source');
  let opts = `
    <option value="ALL_10">📘 कक्षा 10 — सभी छात्र (Morning Shift)</option>
    <option value="ALL_12">📗 कक्षा 12 — सभी छात्र (Morning Shift)</option>
    <option value="ALL_BOTH">🔀 संयुक्त (कक्षा 10 + कक्षा 12 मिक्स शिफ्ट)</option>
  `;
  const sameDate = getSameDateSessions();
  if (sameDate.length) {
    opts += `<optgroup label="📚 एक ही तिथि के एकाधिक विषय (Multi-Subject Combine)">`;
    sameDate.forEach((s, i) => {
      const subs = s.entries.map(e => `${e.cls}th ${e.subjectName.split('(')[0].trim()}`).join(' + ');
      opts += `<option value="SESS_${i}">📚 ${formatDateIN(s.date)} संयुक्त: ${escapeHtml(subs)}</option>`;
    });
    opts += `</optgroup>`;
  }
  const autoGroups = getAutoDateGroups();
  if (autoGroups.length) {
    opts += `<optgroup label="✨ ऑटो डेट-ग्रुप (समान छात्र वाली तारीख़ें)">`;
    autoGroups.forEach((g, i) => {
      const dStr = g.entries.map(e => formatDateIN(e.date)).join(', ');
      opts += `<option value="GRP_${i}">✨ कक्षा ${g.cls} संयुक्त (${dStr}) — ${g.count} छात्र</option>`;
    });
    opts += `</optgroup>`;
  }
  if (appState.timetable.length) {
    opts += `<optgroup label="📅 एकल परीक्षा दिनांक (Single Subject)">`;
    appState.timetable.forEach(t => {
      opts += `<option value="TT_${t.id}">📅 ${formatDateIN(t.date)} | कक्षा ${t.cls} | ${escapeHtml(t.subjectName)}</option>`;
    });
    opts += `</optgroup>`;
  }
  sel.innerHTML = opts;
}

function getSchoolColorMap() {
  const map = {};
  appState.schools.forEach((s, idx) => { map[s.name] = SCHOOL_PALETTE[idx % SCHOOL_PALETTE.length]; });
  return map;
}

// RBSE गोप. प्रपत्र-22 Compliant Duty Roster (Auto Subject-Conflict & Relative Exemption)
function buildDutyRosterData() {
  const data = appState.lastSeating;
  if (!data || !data.roomsUsed.length) return null;

  const examCodes = Array.isArray(data.subjectCodes) ? data.subjectCodes.filter(Boolean) : [];
  const presentStaff = appState.staff.filter(s => s.present !== false);

  const controlRoom = presentStaff.filter(s => s.role === 'EXEMPT_CS' || s.role === 'EXEMPT_INCHARGE' || s.role === 'FLYING');
  const class4 = presentStaff.filter(s => s.role === 'CLASS4');

  const autoExempted = [];
  let invigPool = [];

  presentStaff.filter(s => s.role === 'INVIGILATOR').forEach(s => {
    if (s.relativeInExam) {
      autoExempted.push({ ...s, reason: 'निकट संबंधी परीक्षा में (प्रपत्र-22, बिंदु 1-ब)' });
    } else if (s.subjectCode && examCodes.includes(s.subjectCode)) {
      autoExempted.push({ ...s, reason: `स्वयं का विषय कोड ${s.subjectCode} (प्रपत्र-22, बिंदु 1-ब)` });
    } else {
      invigPool.push(s);
    }
  });

  if (invigPool.length > 1) {
    const shift = (appState.dutySeed || 0) % invigPool.length;
    invigPool = invigPool.slice(shift).concat(invigPool.slice(0, shift));
  }

  let ptr = 0;
  const roomDuties = data.roomsUsed.map(rm => {
    const assigned = [];
    for (let i = 0; i < rm.invig; i++) {
      if (ptr < invigPool.length) assigned.push(invigPool[ptr++]);
      else assigned.push({ name: '— (रिक्त / अतिरिक्त वीक्षक लगाएं)', post: '' });
    }
    return {
      roomName: rm.roomName, count: rm.count,
      summaryText: rm.schSummary.map(s => `${s.schName} (${s.from}-${s.to})`).join(', '),
      assigned
    };
  });
  const relievers = invigPool.slice(ptr);
  return { controlRoom, roomDuties, relievers, class4, autoExempted };
}

function rotateDutyRoster() {
  appState.dutySeed = (appState.dutySeed || 0) + 1;
  saveState(true); renderDutyPreview();
  showToast('वीक्षक ड्यूटी अगले कक्षों के लिए रोटेट हो गई 🔄', 'success');
}

function renderDutyPreview() {
  const card = document.getElementById('duty-preview-card');
  const body = document.getElementById('duty-preview-body');
  const roster = buildDutyRosterData();
  if (!roster) { card.style.display = 'none'; return; }
  card.style.display = 'block';

  if (!appState.staff.length) {
    body.innerHTML = `<div style="padding:12px;background:var(--warning-soft);color:var(--warning);border-radius:10px;font-size:13px;font-weight:600">
      ⚠️ अभी कोई वीक्षक स्टाफ नहीं जोड़ा गया है। कृपया <b>"केंद्र, कक्ष व स्टाफ"</b> टैब में जाकर वीक्षक जोड़ें।
    </div>`;
    return;
  }

  body.innerHTML = `
    ${roster.autoExempted.length ? `
      <div style="padding:10px 12px;background:var(--danger-soft);color:var(--danger);border-radius:10px;font-size:12.5px;margin-bottom:10px">
        <b>🛡️ गोप. प्रपत्र-22 (बिंदु 1-ब) के तहत ड्यूटी से स्वतः मुक्त वीक्षक:</b><br>
        ${roster.autoExempted.map(e => `• <b>${escapeHtml(e.name)}</b> — ${escapeHtml(e.reason)}`).join('<br>')}
      </div>` : ''}
    <div class="table-wrap">
      <table>
        <thead><tr><th>कक्ष संख्या</th><th>परीक्षार्थी</th><th>नियुक्त वीक्षक (Invigilators)</th></tr></thead>
        <tbody>
          ${roster.roomDuties.map(rd => `
            <tr>
              <td><b>${escapeHtml(rd.roomName)}</b></td>
              <td>${rd.count}</td>
              <td>${rd.assigned.map(a => `<span class="badge badge-indigo" style="margin:2px">${escapeHtml(a.name)}</span>`).join('')}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    ${roster.relievers.length ? `<div style="margin-top:10px;font-size:12.5px"><b>🔄 आरक्षित / रिलीवर वीक्षक (Relievers):</b> ${roster.relievers.map(r => escapeHtml(r.name)).join(', ')}</div>` : ''}`;
}

function generateSeatingPlan() {
  const activeRooms = appState.rooms.filter(r => r.active !== false);
  if (!activeRooms.length) { showToast('कृपया पहले "केंद्र, कक्ष व स्टाफ" टैब में सक्रिय कक्ष जोड़ें', 'warning'); return; }

  const src = document.getElementById('seat-source').value;
  const mode = document.getElementById('seat-mode').value;
  const flipRooms = document.getElementById('opt-flip-rooms').checked;
  const splitSeries = document.getElementById('opt-split-series').checked;
  const autoSpread = document.getElementById('opt-auto-spread').checked;

  // Determine target filters: array of { cls, subjectCode }
  let targets = [{ cls: '10', subjectCode: '' }];
  let clsLabel = '10', subjectName = 'सभी विषय (General)', dateLabel = '', shift = appState.centre.time || 'प्रातः 08:30 - 11:45 AM';
  let subjectCodes = [];

  if (src === 'ALL_12') { targets = [{ cls: '12', subjectCode: '' }]; clsLabel = '12'; }
  else if (src === 'ALL_BOTH') { targets = [{ cls: '10', subjectCode: '' }, { cls: '12', subjectCode: '' }]; clsLabel = '10 & 12'; subjectName = 'संयुक्त परीक्षा (10th + 12th)'; }
  else if (src.startsWith('SESS_')) {
    const sess = getSameDateSessions()[Number(src.replace('SESS_', ''))];
    if (sess) {
      targets = sess.entries.map(e => ({ cls: e.cls, subjectCode: e.subjectCode }));
      clsLabel = [...new Set(sess.entries.map(e => e.cls))].join(' & ');
      subjectName = sess.entries.map(e => e.subjectName.split('(')[0].trim()).join(' + ');
      subjectCodes = sess.entries.map(e => e.subjectCode).filter(Boolean);
      dateLabel = formatDateIN(sess.date);
      shift = sess.shift;
    }
  } else if (src.startsWith('GRP_')) {
    const g = getAutoDateGroups()[Number(src.replace('GRP_', ''))];
    if (g) {
      targets = [{ cls: g.cls, subjectCode: g.entries[0].subjectCode }];
      clsLabel = g.cls;
      subjectName = g.entries.map(e => e.subjectName.split('(')[0].trim()).join(' / ');
      subjectCodes = g.entries.map(e => e.subjectCode).filter(Boolean);
      dateLabel = g.entries.map(e => formatDateIN(e.date)).join(', ');
      shift = g.entries[0].shift;
    }
  } else if (src.startsWith('TT_')) {
    const tt = appState.timetable.find(x => x.id === src.replace('TT_', ''));
    if (tt) {
      targets = [{ cls: tt.cls, subjectCode: tt.subjectCode }];
      clsLabel = tt.cls; subjectName = tt.subjectName;
      if (tt.subjectCode) subjectCodes = [tt.subjectCode];
      dateLabel = formatDateIN(tt.date); shift = tt.shift;
    }
  }

  const pools = {}, nsoBySch = {};
  const seenRolls = new Set();
  let totalStudents = 0;

  appState.schools.forEach(sch => {
    nsoBySch[sch.name] = [];
    targets.forEach(tg => {
      const rawList = (tg.cls === '10' ? sch.students10 : sch.students12) || [];
      rawList.filter(st => st.nso).forEach(st => {
        if (!nsoBySch[sch.name].includes(Number(st.roll))) nsoBySch[sch.name].push(Number(st.roll));
      });

      const eligible = rawList.filter(st => {
        if (st.nso || seenRolls.has(st.roll)) return false;
        if (tg.subjectCode && st.subjects && st.subjects.length > 0) return st.subjects.includes(tg.subjectCode);
        return true;
      }).map(st => {
        seenRolls.add(st.roll);
        return { ...st, cls: tg.cls, schId: sch.id, schName: sch.name };
      });

      if (!eligible.length) return;
      totalStudents += eligible.length;

      const subTag = (targets.length > 1 && tg.subjectCode) ? ` [${tg.subjectCode}]` : (targets.length > 1 ? ` (${tg.cls}th)` : '');
      const baseName = `${sch.name}${subTag}`;
      if (splitSeries) {
        const seriesArr = splitIntoSeries(eligible);
        seriesArr.forEach((grp, idx) => {
          const pKey = seriesArr.length > 1 ? `${baseName} S${idx + 1}` : baseName;
          pools[pKey] = grp.map(st => ({ ...st, poolKey: pKey }));
        });
      } else {
        pools[baseName] = (pools[baseName] || []).concat(eligible.map(st => ({ ...st, poolKey: baseName })));
      }
    });
  });

  const alertBox = document.getElementById('seating-alert');
  if (!totalStudents) {
    alertBox.innerHTML = `<div class="badge badge-red" style="padding:10px 14px;border-radius:10px">⚠️ इस कक्षा/विषय के लिए कोई सक्रिय छात्र नहीं मिला।</div>`;
    document.getElementById('seating-visual-container').innerHTML = '';
    return;
  }

  const orderedRooms = [...activeRooms].sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0));
  const allKeys = Object.keys(pools);

  function pickPool(preferList, startIdx, quota) {
    for (let i = 0; i < preferList.length; i++) {
      const k = preferList[(startIdx + i) % preferList.length];
      if (pools[k] && pools[k].length > 0 && (!quota || quota[k] == null || quota[k] > 0)) return k;
    }
    for (let i = 0; i < preferList.length; i++) {
      const k = preferList[(startIdx + i) % preferList.length];
      if (pools[k] && pools[k].length > 0) return k;
    }
    return null;
  }

  const roomsUsed = [];
  let totalSeated = 0;

  for (let rIdx = 0; rIdx < orderedRooms.length; rIdx++) {
    const room = orderedRooms[rIdx];
    const liveKeys = allKeys.filter(k => pools[k] && pools[k].length > 0).sort((a, b) => pools[b].length - pools[a].length);
    const remNow = liveKeys.reduce((acc, k) => acc + pools[k].length, 0);
    if (remNow === 0) break;

    const R = Number(room.rows), B = Number(room.benches);
    const maxSeats = Math.min(R * B, Number(room.maxSeats) || (R * B));

    let roomKeys = liveKeys.slice();
    if (flipRooms && rIdx % 2 === 1 && roomKeys.length >= 2) roomKeys = roomKeys.slice(1).concat(roomKeys[0]);

    let quota = null;
    if (room.mode !== 'MANUAL_ROWS' && mode !== 'sequential' && roomKeys.length >= 2 && remNow > maxSeats) {
      quota = {};
      const target = Math.min(maxSeats, remNow);
      roomKeys.forEach(k => {
        const share = Math.round(target * (pools[k].length / remNow));
        quota[k] = Math.max(Math.min(pools[k].length, B), share);
      });
    }

    let grid = Array.from({ length: B }, () => Array(R).fill(null));
    const seated = [];
    let placed = 0;

    if (room.mode === 'MANUAL_ROWS') {
      for (let r = 0; r < R; r++) {
        const lockedSch = (room.rowSchools && room.rowSchools[r]) || '';
        const matchingKeys = lockedSch ? allKeys.filter(k => k.startsWith(lockedSch) && pools[k].length > 0) : [];
        for (let b = 0; b < B; b++) {
          if (placed >= maxSeats) break;
          const k = (matchingKeys.length && pools[matchingKeys[0]].length > 0) ? matchingKeys[0] : pickPool(roomKeys, r, null);
          if (k) { const st = pools[k].shift(); grid[b][r] = st; seated.push(st); placed++; }
        }
      }
    } else if (mode === 'sequential') {
      for (let r = 0; r < R; r++) {
        for (let b = 0; b < B; b++) {
          if (placed >= maxSeats) break;
          const k = pickPool(roomKeys, 0, null);
          if (k) { const st = pools[k].shift(); grid[b][r] = st; seated.push(st); placed++; }
        }
      }
    } else if (mode === 'checkerboard') {
      let cb = 0;
      for (let b = 0; b < B; b++) {
        for (let r = 0; r < R; r++) {
          if (placed >= maxSeats) break;
          const k = pickPool(roomKeys, cb + b, quota);
          cb++;
          if (k) {
            const st = pools[k].shift();
            if (quota && quota[k] > 0) quota[k]--;
            grid[b][r] = st; seated.push(st); placed++;
          }
        }
      }
    } else {
      for (let r = 0; r < R; r++) {
        const colPool = pickPool(roomKeys, r, quota);
        for (let b = 0; b < B; b++) {
          if (placed >= maxSeats) break;
          let k = (colPool && pools[colPool].length > 0 && (!quota || quota[colPool] > 0)) ? colPool : pickPool(roomKeys, r + 1, quota);
          if (!k) k = pickPool(roomKeys, r, null);
          if (k) {
            const st = pools[k].shift();
            if (quota && quota[k] > 0) quota[k]--;
            grid[b][r] = st; seated.push(st); placed++;
          }
        }
      }
    }

    // Auto-Spread (Gap Seating) if room is sparsely filled (<= 70% of grid)
    let isSpread = false;
    if (autoSpread && room.mode !== 'MANUAL_ROWS' && seated.length > 0 && seated.length <= Math.floor(R * B * 0.70)) {
      const spreadGrid = Array.from({ length: B }, () => Array(R).fill(null));
      const totalCells = R * B;
      const step = totalCells / seated.length;
      for (let i = 0; i < seated.length; i++) {
        const idx = Math.min(totalCells - 1, Math.floor(i * step));
        const bPos = Math.floor(idx / R);
        const rPos = idx % R;
        spreadGrid[bPos][rPos] = seated[i];
      }
      grid = spreadGrid;
      isSpread = true;
    }

    totalSeated += seated.length;

    let clashCount = 0;
    for (let b = 0; b < B; b++) {
      for (let r = 0; r < R - 1; r++) {
        if (grid[b][r] && grid[b][r + 1] && grid[b][r].schName === grid[b][r + 1].schName) clashCount++;
      }
    }

    const bySch = new Map();
    seated.forEach(st => {
      if (!bySch.has(st.schName)) bySch.set(st.schName, []);
      bySch.get(st.schName).push(Number(st.roll));
    });
    const schSummary = [];
    bySch.forEach((rolls, schName) => {
      rolls.sort((a, b) => a - b);
      const minR = rolls[0], maxR = rolls[rolls.length - 1];
      const nsoInside = (nsoBySch[schName] || []).filter(n => n >= minR && n <= maxR);
      schSummary.push({ schName, from: minR, to: maxR, count: rolls.length, nso: nsoInside.join(', ') });
    });

    roomsUsed.push({
      roomName: room.name, rows: R, benches: B, maxSeats, priority: room.priority,
      mode: room.mode || 'AUTO', isSpread, invig: maxSeats > 30 ? 2 : 1,
      count: seated.length, students: seated, grid, schSummary, clashCount
    });
  }

  const unseated = totalStudents - totalSeated;
  const totalInvig = roomsUsed.reduce((a, r) => a + r.invig, 0);
  const hasMath = subjectCodes.includes('009');
  alertBox.innerHTML = (unseated > 0
    ? `<div style="background:var(--danger-soft);color:var(--danger);padding:12px;border-radius:10px;font-weight:700">⚠️ क्षमता कम है! कुल ${totalStudents} में से ${unseated} छात्र बिना सीट के रह गए।</div>`
    : `<div style="background:var(--success-soft);color:var(--success);padding:12px;border-radius:10px;font-weight:700">✅ सीटिंग व ड्यूटी तैयार! कुल ${totalStudents} छात्र • ${roomsUsed.length} कक्ष उपयोग (${orderedRooms.length - roomsUsed.length} खाली कक्ष ऑटो-स्किप) • कुल आवश्यक वीक्षक: ${totalInvig}</div>`)
    + (hasMath ? `<div style="margin-top:8px;background:var(--warning-soft);color:var(--warning);padding:10px 12px;border-radius:10px;font-size:12.5px;font-weight:700">📐 बोर्ड निर्देश (गणित 009): इस दिन सभी परीक्षार्थियों को ग्राफ पेपर अनिवार्यतः वितरित व संलग्न कराना होगा।</div>` : '');

  appState.lastSeating = { cls: clsLabel, subjectCodes, subjectName, dateLabel, shift, mode, totalStudents, roomsUsed };
  saveState(true);
  renderVisualSeating();
  renderDutyPreview();
  showToast('सिनेमा-हॉल सीटिंग और प्रपत्र-22 ड्यूटी रोस्टर तैयार है 🪑', 'success');
}

function renderVisualSeating() {
  const box = document.getElementById('seating-visual-container');
  const data = appState.lastSeating;
  if (!data || !data.roomsUsed.length) { box.innerHTML = ''; return; }

  const colorMap = getSchoolColorMap();
  const legendHtml = `
    <div class="cinema-legend">
      <span style="color:var(--slate-700)">🎨 स्कूल रंग पहचान (Cinema Hall Legend):</span>
      ${appState.schools.map((s, idx) => {
        const pal = SCHOOL_PALETTE[idx % SCHOOL_PALETTE.length];
        return `<span><span class="legend-dot" style="background:${pal.dot}"></span>${escapeHtml(s.name)}</span>`;
      }).join('')}
    </div>`;

  box.innerHTML = legendHtml + data.roomsUsed.map(rm => `
    <div class="cinema-card" style="border-color:${rm.clashCount > 0 ? '#fca5a5' : 'var(--slate-200)'}">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <h3 style="font-size:15px;color:var(--primary)">🚪 ${escapeHtml(rm.roomName)} ${rm.priority ? '♿' : ''} ${rm.mode === 'MANUAL_ROWS' ? '<span class="badge badge-amber">MANUAL</span>' : ''} ${rm.isSpread ? '<span class="badge badge-indigo">↔️ Spread</span>' : ''}</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <span class="badge badge-indigo">सीटें: ${rm.count}/${rm.maxSeats}</span>
          <span class="badge badge-green">👨‍🏫 ${rm.invig} वीक्षक</span>
          ${rm.clashCount > 0 ? `<span class="badge badge-red">⚠️ क्लैश (${rm.clashCount})</span>` : `<span class="badge badge-green">🛡️ 0 क्लैश</span>`}
        </div>
      </div>
      <div class="cinema-screen">🧑‍🏫 ब्लैकबोर्ड / वीक्षक डेस्क (FRONT OF ROOM)</div>
      <div class="bench-grid" style="grid-template-columns: repeat(${rm.rows}, minmax(105px, 1fr));">
        ${Array.from({ length: rm.rows }, (_, r) => `<div style="text-align:center;font-weight:700;font-size:12px;color:var(--slate-500);padding-bottom:4px">पंक्ति ${r + 1} (R${r + 1})</div>`).join('')}
        ${rm.grid.map((rowArr, bIdx) => rowArr.map((cell, rIdx) => {
          if (!cell) return `<div class="bench-cell empty"><span class="seat-tag">R${rIdx+1}-B${bIdx+1}</span>—</div>`;
          const pal = colorMap[cell.schName] || SCHOOL_PALETTE[0];
          return `<div class="bench-cell" style="background:${pal.bg};border-color:${pal.border}">
            <span class="seat-tag" style="color:${pal.dot}">R${rIdx+1}-B${bIdx+1}</span>
            <div class="rno">${cell.roll}</div>
            <div class="sch" title="${escapeHtml(cell.schName)}">${escapeHtml(cell.schName)}</div>
          </div>`;
        }).join('')).join('')}
      </div>
    </div>`).join('');
}

function logCurrentDutyToStaff() {
  const data = appState.lastSeating;
  const roster = buildDutyRosterData();
  if (!data || !roster) { showToast('पहले सीटिंग व ड्यूटी तैयार करें', 'warning'); return; }
  let dStr = (data.dateLabel || '').trim();
  if (!dStr) {
    const today = new Date();
    dStr = String(today.getDate()).padStart(2,'0') + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + today.getFullYear();
  }
  const activeIds = new Set();
  roster.controlRoom.forEach(s => { if (s.id) activeIds.add(s.id); });
  roster.roomDuties.forEach(rd => rd.assigned.forEach(a => { if (a.id) activeIds.add(a.id); }));
  roster.relievers.forEach(s => { if (s.id) activeIds.add(s.id); });
  roster.class4.forEach(s => { if (s.id) activeIds.add(s.id); });

  let updated = 0;
  appState.staff.forEach(s => {
    if (activeIds.has(s.id)) {
      const existing = parseDutyDatesList(s.dutyDates);
      if (!existing.includes(dStr)) {
        existing.push(dStr);
        s.dutyDates = existing.join(', ');
        updated++;
      }
    }
  });
  saveState(true);
  if (updated > 0) showToast(`${updated} कार्मिकों के ऑन-ड्यूटी लॉग में दिनांक (${dStr}) जुड़ गई ✅`, 'success');
  else showToast(`दिनांक (${dStr}) पहले से ही लॉग में दर्ज है`, 'info');
}
