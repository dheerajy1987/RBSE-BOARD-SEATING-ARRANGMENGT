// =========================================================================
// PRINT.JS: Official A4 Print Desk (10 Reports incl. गोप. प्रपत्र-22) & Boot
// =========================================================================
function toggleBWMode() {
  document.body.classList.toggle('bw-mode', document.getElementById('print-color-mode').value === 'bw');
}

function printHeaderHTML(reportTitle, roomLabel = '') {
  const c = appState.centre;
  const s = appState.lastSeating || {};
  return `
    <div class="print-header-flex">
      <img src="${getActiveRBSELogo()}" class="print-logo" alt="RBSE Logo" />
      <div class="print-header-text">
        <h2>माध्यमिक शिक्षा बोर्ड, राजस्थान, अजमेर (RBSE)</h2>
        <h3>${escapeHtml(c.exam || 'बोर्ड परीक्षा 2027')} — ${reportTitle}</h3>
        <div style="font-size:13px;font-weight:700;margin-top:4px">
          परीक्षा केंद्र: ${escapeHtml(c.name || '____________________')} | केंद्र कोड: <span class="mono">${escapeHtml(c.code || '______')}</span>
        </div>
        </div>
      </div>
    </div>
    <div class="print-meta">
      <span>कक्षा: ${s.cls || '10/12'}</span>
      <span>दिनांक: ${escapeHtml(s.dateLabel || '____/____/2027')}</span>
      <span>समय: ${escapeHtml(s.shift || c.time || '08:30 - 11:45 AM')}</span>
      <span>विषय: ${escapeHtml(s.subjectName || 'सभी')}</span>
      ${roomLabel ? `<span>कक्ष: ${escapeHtml(roomLabel)}</span>` : ''}
    </div>`;
}

function signBlockHTML() {
  const c = appState.centre;
  return `
    <div class="sign-block">
      <div>हस्ताक्षर परीक्षा प्रभारी<br><span style="font-weight:400">${escapeHtml(c.inc || '')}</span></div>
      <div style="text-align:right">हस्ताक्षर व मोहर केंद्राधीक्षक<br><span style="font-weight:400">${escapeHtml(c.sup || '')}</span></div>
    </div>`;
}

function renderPrintReport(type) {
  const out = document.getElementById('print-output');

  // Report #11: On-Duty / Relieving Certificate (Works directly from Staff Master Auto+Manual dates!)
  if (type === 'onduty') {
    const c = appState.centre;
    const eligibleStaff = appState.staff.filter(s => parseDutyDatesList(s.dutyDates).length > 0);
    const listToPrint = eligibleStaff.length ? eligibleStaff : appState.staff;
    if (!listToPrint.length) {
      showToast('कृपया पहले "केंद्र, कक्ष व स्टाफ" टैब में स्टाफ जोड़ें', 'warning');
      return;
    }

    // Page 1: Consolidated On-Duty Summary (for Remuneration Bill)
    let html = `<div class="print-page">
      <div class="print-header-flex">
        <img src="${getActiveRBSELogo()}" class="print-logo" alt="RBSE Logo" />
        <div class="print-header-text">
          <h2>माध्यमिक शिक्षा बोर्ड, राजस्थान, अजमेर (RBSE)</h2>
          <h3>${escapeHtml(c.exam || 'बोर्ड परीक्षा 2027')} — समेकित वीक्षक ऑन-ड्यूटी विवरण (Remuneration Summary)</h3>
          <div style="font-size:13px;font-weight:700;margin-top:4px">
            परीक्षा केंद्र: ${escapeHtml(c.name || '____________________')} | केंद्र कोड: <span class="mono">${escapeHtml(c.code || '______')}</span>
          </div>
        </div>
      </div>
      <table class="print-table">
        <thead><tr><th>क्र.</th><th>Emp ID</th><th>कार्मिक का नाम व पद</th><th>मूल विद्यालय</th><th>ड्यूटी दिनांक (Dates)</th><th>कुल दिन</th></tr></thead>
        <tbody>
          ${listToPrint.map((s, i) => {
            const dList = parseDutyDatesList(s.dutyDates);
            return `<tr>
              <td>${i + 1}</td>
              <td class="mono">${escapeHtml(s.empId || '—')}</td>
              <td style="text-align:left"><b>${escapeHtml(s.name)}</b> (${escapeHtml(s.post)})</td>
              <td style="text-align:left">${escapeHtml(s.posting || '—')}</td>
              <td class="mono" style="font-size:11px;text-align:left">${escapeHtml(dList.join(', ') || '__________________')}</td>
              <td><b>${dList.length || '___'}</b></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      ${signBlockHTML()}
    </div>`;

    // Following Pages: 2-up Individual On-Duty / Relieving Certificates
    for (let i = 0; i < listToPrint.length; i += 2) {
      const pair = listToPrint.slice(i, i + 2);
      html += `<div class="print-page">`;
      pair.forEach(s => {
        const dList = parseDutyDatesList(s.dutyDates);
        html += `<div class="onduty-cert">
          <div class="print-header-flex" style="margin-bottom:6px;padding-bottom:6px">
            <img src="${getActiveRBSELogo()}" class="print-logo" style="width:52px;height:52px" alt="RBSE Logo" />
            <div class="print-header-text">
              <h2 style="font-size:15px">कार्यालय केन्द्राधीक्षक, माध्यमिक शिक्षा बोर्ड परीक्षा केन्द्र</h2>
              <div style="font-size:12.5px;font-weight:700">${escapeHtml(c.name || '____________________')} | केंद्र कोड: <span class="mono">${escapeHtml(c.code || '______')}</span></div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700">
            <span>क्रमांक: ${escapeHtml(c.orderNo || 'RBSE/EXAM/2027/OD')}</span>
            <span>दिनांक: ${new Date().toLocaleDateString('hi-IN')}</span>
          </div>
          <div class="cert-title">उपस्थिति एवं कार्यमुक्ति प्रमाण-पत्र (ON-DUTY CERTIFICATE)</div>
          <p style="font-size:12.5px;line-height:1.7;text-align:justify;margin-bottom:10px">
            प्रमाणित किया जाता है कि श्री/श्रीमती/सुश्री <b>${escapeHtml(s.name)}</b> (पद: <b>${escapeHtml(s.post)}</b>, Employee ID: <b class="mono">${escapeHtml(s.empId || '____________')}</b>), मूल पदस्थापन विद्यालय: <b>${escapeHtml(s.posting || '______________________')}</b> ने इस परीक्षा केंद्र पर आयोजित <b>${escapeHtml(c.exam || 'बोर्ड परीक्षा 2027')}</b> में निम्नांकित दिनांकों को बोर्ड परीक्षा ड्यूटी का सफल संपादन किया है:
          </p>
          <div style="border:1px solid #334155;padding:8px 10px;border-radius:6px;background:#f8fafc;font-size:12px;margin-bottom:12px">
            <b>ड्यूटी दिनांक (Duty Dates):</b> <span class="mono">${escapeHtml(dList.join(', ') || '__________________________________________________')}</span><br>
            <b>कुल ड्यूटी दिवस (Total Days):</b> <b>${dList.length ? dList.length + ' दिवस' : '______ दिवस'}</b>
          </div>
          <p style="font-size:12px;margin-bottom:22px">अतः इन्हें आज दिनांक <b>${new Date().toLocaleDateString('hi-IN')}</b> को मध्याह्न पश्चात् अपने मूल विद्यालय में कार्यग्रहण करने हेतु कार्यमुक्त किया जाता है।</p>
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700">
            <span>हस्ताक्षर कार्मिक</span>
            <span style="text-align:right">हस्ताक्षर व मोहर केन्द्राधीक्षक<br><span style="font-weight:400">${escapeHtml(c.sup || '')}</span></span>
          </div>
        </div>`;
      });
      html += `</div>`;
    }

    out.innerHTML = html;
    showToast('ऑन-ड्यूटी प्रमाण-पत्र (2-up A4) व समेकित सूची तैयार है 🎓', 'success');
    return;
  }

  // Report #10: गोप. प्रपत्र-22 Receipt Sheet (works even before generating seating!)
  if (type === 'receipt22') {
    const c = appState.centre;
    const allStaff = appState.staff.length ? appState.staff : Array.from({ length: 8 }, () => ({ name: '', post: '', posting: '', mobile: '', email: '' }));
    out.innerHTML = `<div class="print-page">
      <div style="font-size:11px;font-weight:700;text-align:right;margin-bottom:2px">गोप. प्रपत्र - 22 (पावती अभिलेख)</div>
      <div class="print-header-flex">
        <img src="${getActiveRBSELogo()}" class="print-logo" alt="RBSE Logo" />
        <div class="print-header-text">
        <h2>माध्यमिक शिक्षा बोर्ड, राजस्थान, अजमेर (RBSE)</h2>
        <h3>वीक्षकों के लिए अनुदेश (गोप. प्रपत्र-22) वितरण एवं पावती रसीद</h3>
        <div style="font-size:13px;font-weight:700;margin-top:4px">
          परीक्षा केंद्र: ${escapeHtml(c.name || '____________________')} | केंद्र कोड: <span class="mono">${escapeHtml(c.code || '______')}</span>
        </div>
        </div>
      </div>
      <div class="print-note-box">
        <b>बोर्ड नोट (गोप. प्रपत्र-22):</b> केन्द्राधीक्षक आवश्यक रूप से सभी वीक्षकों को अनुदेशों की प्रति वितरित कर उनसे पावती लें जिसमें नाम, पद, पदस्थापन, मोबाइल नं. व ई-मेल अंकित हो। <b>इसे परीक्षा केन्द्र पर ही रिकार्ड में सुरक्षित रखें, बोर्ड को नहीं भेजें।</b> न्यायिक प्रकरणों के होने पर बोर्ड यह प्रति मंगवा सकता है।
      </div>
      <table class="print-table">
        <thead><tr><th>क्र.</th><th>Emp ID</th><th>वीक्षक का नाम</th><th>पद (Post)</th><th>पदस्थापन स्थान</th><th>मोबाइल नं.</th><th>ई-मेल (Email)</th><th>पावती हस्ताक्षर</th></tr></thead>
        <tbody>
          ${allStaff.map((s, i) => `<tr style="height:30px">
            <td>${i + 1}</td>
            <td class="mono" style="font-size:10.5px">${escapeHtml(s.empId || '')}</td>
            <td style="text-align:left"><b>${escapeHtml(s.name)}</b></td>
            <td>${escapeHtml(s.post)}</td>
            <td style="text-align:left">${escapeHtml(s.posting || '')}</td>
            <td class="mono">${escapeHtml(s.mobile || '')}</td>
            <td style="font-size:10.5px">${escapeHtml(s.email || '')}</td>
            <td style="width:95px"></td>
          </tr>`).join('')}
        </tbody>
      </table>
      ${signBlockHTML()}
    </div>`;
    showToast('गोप. प्रपत्र-22 पावती शीट तैयार है 🖨️', 'success');
    return;
  }

  const data = appState.lastSeating;
  if (!data || !data.roomsUsed.length) { showToast('कृपया पहले "सीटिंग व ड्यूटी" टैब से सीटिंग तैयार करें', 'warning'); return; }
  const hasMath = Array.isArray(data.subjectCodes) && data.subjectCodes.includes('009');
  const mathNoteHTML = hasMath ? `<div class="print-note-box"><b>⚠️ विशेष बोर्ड निर्देश (गणित 009 — प्रपत्र-22):</b> माध्यमिक गणित परीक्षा में प्रत्येक परीक्षार्थी को ग्राफ पेपर अनिवार्यतः वितरित करें। ग्राफ पेपर को अंतिम हल किए गए पृष्ठ के ठीक बाद संलग्न कराएं। रिक्त ग्राफ पेपर भी उत्तर-पुस्तिका के साथ संलग्न करना अनिवार्य है।</div>` : '';

  if (type === 'duty') {
    const roster = buildDutyRosterData();
    const c = appState.centre;
    out.innerHTML = `<div class="print-page">
      ${printHeaderHTML('आधिकारिक वीक्षक ड्यूटी आदेश (Invigilator Duty Order)')}
      <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin-bottom:8px">
        <span>क्रमांक: ${escapeHtml(c.orderNo || 'RBSE/EXAM/2027/01')}</span>
        <span>दिनांक: ${escapeHtml(data.dateLabel || new Date().toLocaleDateString('hi-IN'))}</span>
      </div>
      ${mathNoteHTML}
      ${roster.controlRoom.length ? `
        <div style="font-weight:700;font-size:12px;margin-bottom:4px">1. परीक्षा नियंत्रण कक्ष एवं आंतरिक उड़नदस्ता:</div>
        <table class="print-table">
          <thead><tr><th>क्र.</th><th>कार्मिक का नाम</th><th>पद</th><th>दायित्व</th><th>हस्ताक्षर</th></tr></thead>
          <tbody>${roster.controlRoom.map((s, i) => `<tr><td>${i+1}</td><td style="text-align:left"><b>${escapeHtml(s.name)}</b></td><td>${escapeHtml(s.post)}</td><td>${s.role === 'EXEMPT_CS' ? 'केंद्राधीक्षक' : (s.role === 'FLYING' ? 'आंतरिक उड़नदस्ता' : 'परीक्षा प्रभारी')}</td><td></td></tr>`).join('')}</tbody>
        </table>` : ''}
      <div style="font-weight:700;font-size:12px;margin-bottom:4px">2. कक्ष-वार वीक्षक ड्यूटी तालिका:</div>
      <table class="print-table">
        <thead><tr><th>क्र.</th><th>कक्ष संख्या</th><th>कुल छात्र</th><th>नियुक्त वीक्षक का नाम व पद</th><th>हस्ताक्षर</th></tr></thead>
        <tbody>${roster.roomDuties.map((rd, i) => `<tr><td>${i+1}</td><td><b>${escapeHtml(rd.roomName)}</b></td><td>${rd.count}</td><td style="text-align:left">${rd.assigned.map(a => `<b>${escapeHtml(a.name)}</b> ${a.post ? `(${escapeHtml(a.post)})` : ''}`).join('<br>')}</td><td style="width:105px"></td></tr>`).join('')}</tbody>
      </table>
      ${roster.relievers.length ? `<div style="font-size:12px;margin-bottom:6px"><b>3. आरक्षित / रिलीवर वीक्षक:</b> ${roster.relievers.map(r => `${escapeHtml(r.name)} (${escapeHtml(r.post)})`).join(', ')}</div>` : ''}
      ${roster.class4.length ? `<div style="font-size:12px;margin-bottom:6px"><b>4. चतुर्थ श्रेणी कर्मचारी:</b> ${roster.class4.map(r => escapeHtml(r.name)).join(', ')}</div>` : ''}
      ${roster.autoExempted.length ? `<div style="font-size:11.5px;margin-bottom:8px"><b>5. प्रपत्र-22 (बिंदु 1-ब) के तहत इस सत्र हेतु मुक्त:</b> ${roster.autoExempted.map(e => `${escapeHtml(e.name)} (${escapeHtml(e.reason)})`).join('; ')}</div>` : ''}
      <div class="print-note-box">
        <b>वीक्षकों हेतु मुख्य बोर्ड अनुदेश (गोप. प्रपत्र-22):</b> (1) परीक्षारम्भ से 30 मिनट पूर्व उपस्थित हों। (2) परीक्षार्थी केवल मुख पृष्ठ पर ही अंग्रेजी अंकों (1,2,3...) में नामांक लिखें, अंतिम प्रश्न के बाद <b>"समाप्त"</b> लिखें व रिक्त पृष्ठ तिरछी लाइन से काटें। (3) अनुपस्थित परीक्षार्थी का प्रश्न-पत्र 30 मिनट में केन्द्राधीक्षक को लौटाएं। (4) परीक्षा समाप्ति से 5 मिनट पूर्व कक्ष के द्वार व खिड़कियाँ बंद कर दें व सभी उत्तर-पुस्तिकाएं गिनकर ही छात्रों को बाहर जाने दें।
      </div>
      ${signBlockHTML()}
    </div>`;
  }
  else if (type === 'master') {
    let rowsHtml = '', grandTotal = 0;
    data.roomsUsed.forEach((rm, idx) => {
      grandTotal += rm.count;
      rm.schSummary.forEach((sc, sIdx) => {
        rowsHtml += `<tr>
          ${sIdx === 0 ? `<td rowspan="${rm.schSummary.length}">${idx + 1}</td><td rowspan="${rm.schSummary.length}"><b>${escapeHtml(rm.roomName)}</b></td>` : ''}
          <td style="text-align:left">${escapeHtml(sc.schName)}</td>
          <td class="mono">${sc.from}</td><td class="mono">${sc.to}</td>
          <td class="mono">${sc.nso || '—'}</td><td>${sc.count}</td>
          ${sIdx === 0 ? `<td rowspan="${rm.schSummary.length}"><b>${rm.count}</b></td>` : ''}
        </tr>`;
      });
    });
    out.innerHTML = `<div class="print-page">
      ${printHeaderHTML('समेकित बैठक व्यवस्था (Consolidated Master Chart)')}
      <table class="print-table">
        <thead><tr><th>क्र.</th><th>कक्ष संख्या</th><th>विद्यालय का नाम</th><th>रोल नं. से</th><th>रोल नं. तक</th><th>NSO</th><th>स्कूल योग</th><th>कक्ष कुल योग</th></tr></thead>
        <tbody>${rowsHtml}<tr><td colspan="7" style="text-align:right"><b>महायोग (Grand Total)</b></td><td><b>${grandTotal}</b></td></tr></tbody>
      </table>
      ${signBlockHTML()}
    </div>`;
  }
  else if (type === 'door') {
    out.innerHTML = data.roomsUsed.map(rm => `
      <div class="print-page">
        ${printHeaderHTML('कक्ष-वार बैठक व्यवस्था (Room Door Slip)', rm.roomName)}
        <table class="print-table">
          <thead><tr>${Array.from({ length: rm.rows }, (_, i) => `<th>पंक्ति-${i + 1} (Row-${i + 1})</th>`).join('')}</tr></thead>
          <tbody>${rm.grid.map(row => `<tr>${row.map(c => c ? `<td class="mono" style="font-size:14px;font-weight:800">${c.roll}</td>` : `<td>—</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        <table class="print-table" style="margin-top:12px">
          <thead><tr><th>विद्यालय का नाम</th><th>रोल नं. से</th><th>रोल नं. तक</th><th>NSO</th><th>कुल छात्र</th></tr></thead>
          <tbody>
            ${rm.schSummary.map(sc => `<tr><td style="text-align:left">${escapeHtml(sc.schName)}</td><td class="mono">${sc.from}</td><td class="mono">${sc.to}</td><td class="mono">${sc.nso || '—'}</td><td>${sc.count}</td></tr>`).join('')}
            <tr><td colspan="4" style="text-align:right"><b>कक्ष में कुल परीक्षार्थी</b></td><td><b>${rm.count}</b></td></tr>
          </tbody>
        </table>
        ${signBlockHTML()}
      </div>`).join('');
  }
  else if (type === 'sign') {
    const dates = appState.timetable.filter(t => data.cls.includes(t.cls)).slice(0, 5);
    const cols = dates.length ? dates : [{ date: '', subjectName: data.subjectName || 'विषय-1' }, { date: '', subjectName: 'विषय-2' }, { date: '', subjectName: 'विषय-3' }];
    out.innerHTML = data.roomsUsed.map(rm => `
      <div class="print-page">
        ${printHeaderHTML('दैनिक हस्ताक्षर एवं उत्तर-पुस्तिका क्रमांक शीट (Daily Sign Sheet)', rm.roomName)}
        <table class="print-table" style="font-size:11px">
          <thead>
            <tr><th rowspan="2">क्र.</th><th rowspan="2">नामांक</th><th rowspan="2">परीक्षार्थी का नाम</th>${cols.map(c => `<th colspan="2">${escapeHtml(c.subjectName)}<br>${c.date ? formatDateIN(c.date) : ''}</th>`).join('')}</tr>
            <tr>${cols.map(() => `<th>उ.पु. क्र.</th><th>हस्ताक्षर</th>`).join('')}</tr>
          </thead>
          <tbody>${rm.students.map((st, idx) => `<tr><td>${idx + 1}</td><td class="mono"><b>${st.roll}</b></td><td style="text-align:left">${escapeHtml(st.name)}</td>${cols.map(() => `<td></td><td></td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        <div style="margin-top:24px;display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>वीक्षक के हस्ताक्षर</span><span>केंद्राधीक्षक हस्ताक्षर</span></div>
      </div>`).join('');
  }
  else if (type === 'stickers') {
    const all = [];
    data.roomsUsed.forEach(rm => rm.students.forEach(st => all.push({ roll: st.roll, room: rm.roomName })));
    out.innerHTML = `<div class="print-page">
      <div style="text-align:center;font-weight:700;margin-bottom:10px;font-size:13px">डेस्क रोल नंबर स्टिकर (Cut-Ready Stickers) — केंद्र कोड: ${escapeHtml(appState.centre.code || '____')}</div>
      <div class="sticker-grid">${all.map(x => `<div class="sticker-item"><div class="s-rno">${x.roll}</div><div class="s-meta">${escapeHtml(x.room)} | कक्षा ${data.cls}</div></div>`).join('')}</div>
    </div>`;
  }
  else if (type === 'answerbook') {
    const rows = appState.timetable.filter(t => data.cls.includes(t.cls)).length ? appState.timetable.filter(t => data.cls.includes(t.cls)) : Array(6).fill({ date: '', subjectName: '' });
    out.innerHTML = data.roomsUsed.map(rm => `
      <div class="print-page">
        ${printHeaderHTML('उत्तर-पुस्तिका लेखा-जोखा प्रपत्र (Answer Book Account)', rm.roomName)}
        ${mathNoteHTML}
        <table class="print-table">
          <thead>
            <tr><th rowspan="2">दिनांक</th><th rowspan="2">विषय</th><th colspan="3">मुख्य उत्तर-पुस्तिका</th><th colspan="3">पूरक कॉपी</th><th rowspan="2">अनुपस्थित रोल नं.</th><th rowspan="2">वीक्षक हस्ताक्षर</th></tr>
            <tr><th>प्राप्त</th><th>प्रयुक्त</th><th>वापस</th><th>प्राप्त</th><th>प्रयुक्त</th><th>वापस</th></tr>
          </thead>
          <tbody>${rows.map(r => `<tr style="height:34px"><td class="mono">${r.date ? formatDateIN(r.date) : ''}</td><td>${escapeHtml(r.subjectName)}</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
        </table>
        ${signBlockHTML()}
      </div>`).join('');
  }
  else if (type === 'absentee') {
    const rows = appState.timetable.filter(t => data.cls.includes(t.cls)).length ? appState.timetable.filter(t => data.cls.includes(t.cls)) : Array(6).fill({ date: '', subjectName: '' });
    out.innerHTML = data.roomsUsed.map(rm => `
      <div class="print-page">
        ${printHeaderHTML('अनुपस्थित परीक्षार्थियों की समेकित सूची (Absentee Statement)', rm.roomName)}
        <table class="print-table">
          <thead><tr><th>दिनांक</th><th>विषय</th><th>अनुपस्थित परीक्षार्थियों के नामांक</th><th>कुल अनुपस्थित</th><th>प्रयुक्त वर्ण मुद्रा (Seal)</th><th>वीक्षक हस्ताक्षर</th></tr></thead>
          <tbody>${rows.map(r => `<tr style="height:38px"><td class="mono">${r.date ? formatDateIN(r.date) : ''}</td><td>${escapeHtml(r.subjectName)}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
        </table>
        ${signBlockHTML()}
      </div>`).join('');
  }
  else if (type === 'toilet') {
    out.innerHTML = data.roomsUsed.map(rm => `
      <div class="print-page">
        ${printHeaderHTML('कक्ष से बाहर (पानी/शौचालय) जाने का रजिस्टर (Out-Pass Log)', rm.roomName)}
        <div class="print-note-box">
          <b>बोर्ड नियम (गोप. प्रपत्र-22, बिंदु 10):</b> लघुशंका/शौच हेतु परीक्षा प्रारंभ के <b>30 मिनट पश्चात्</b> तथा समाप्ति के <b>30 मिनट पूर्व</b> ही आरक्ष की अधीनता में बाहर जाने की आज्ञा दी जा सकती है। प्रश्न-पत्र व उत्तर-पुस्तिका मेज पर ही रहेंगे। पानी पिलाने का प्रबंध कमरे में ही होगा।
        </div>
        <table class="print-table">
          <thead><tr><th>क्र.</th><th>दिनांक</th><th>विषय</th><th>छात्र का रोल नं.</th><th>जाने का समय</th><th>वापस आने का समय</th><th>वीक्षक हस्ताक्षर</th></tr></thead>
          <tbody>${Array.from({ length: 13 }, (_, i) => `<tr style="height:28px"><td>${i + 1}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
        </table>
      </div>`).join('');
  }
  else if (type === 'admit') {
    out.innerHTML = data.roomsUsed.map(rm => `
      <div class="print-page">
        ${printHeaderHTML('प्रवेश-पत्र न लाने वाले परीक्षार्थियों का विवरण (Without Admit Card Log)', rm.roomName)}
        <table class="print-table">
          <thead><tr><th>क्र.</th><th>दिनांक</th><th>विषय</th><th>परीक्षार्थी का नामांक व नाम</th><th>प्रवेश-पत्र न लाने का कारण</th><th>वीक्षक हस्ताक्षर</th><th>केंद्राधीक्षक हस्ताक्षर</th></tr></thead>
          <tbody>${Array.from({ length: 10 }, (_, i) => `<tr style="height:34px"><td>${i + 1}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
        </table>
      </div>`).join('');
  }
  showToast('प्रिंट प्रीव्यू तैयार है—अब Print A4 दबाएं 🖨️', 'success');
}

function initUI() {
  loadCentreInputs(); renderSchools(); renderRooms(); renderStaff(); renderTimetable();
  populateSubjectsDatalist(); populateSeatingSources(); updateDashboardStats();
  if (appState.lastSeating) { renderVisualSeating(); renderDutyPreview(); }
}

loadState();
initUI();
