// Speak Up, Safe Child - voice-first child reporting prototype.
// No keys needed: browser speech recognition + synthesis, rule-based extraction.

const L = {
  en: {
    code: 'en-IN',
    greet: 'Tap the microphone. I will ask four short questions.',
    q: ['Where are you? Say the place or a landmark.',
        'How many children are there, and about how old?',
        'Is any child hurt or unwell?',
        'Are the children safe right now?'],
    fields: ['Location', 'Children', 'Condition', 'Safe now'],
    unclear: 'Sorry, I did not catch that. Please say it again.',
    unclearTag: 'unclear',
    urgent: 'This sounds urgent. Please call 112 or 1098 right now.',
    confirm: 'Please check the summary. Is it correct? Say yes or no.',
    yes: ['yes', 'correct', 'right', 'yeah'],
    no: ['no', 'wrong', 'not'],
    done: 'Your report is ready. Reference number: ',
    sent: 'Simulated: sent to Childline 1098 / District Child Protection Office',
    guide: 'Stay with the children. Keep them warm and calm. Do not take them far or give medicine. Wait for officials.',
    heard: 'Heard',
  },
  ta: {
    code: 'ta-IN',
    greet: 'மைக்கை தட்டுங்கள். நான் நான்கு சிறிய கேள்விகள் கேட்பேன்.',
    q: ['நீங்கள் எங்கே இருக்கிறீர்கள்? இடம் அல்லது அடையாளத்தைச் சொல்லுங்கள்.',
        'எத்தனை குழந்தைகள் இருக்கிறார்கள்? எத்தனை வயது இருக்கும்?',
        'ஏதாவது குழந்தைக்கு அடிபட்டதா அல்லது உடல்நலம் சரியில்லையா?',
        'குழந்தைகள் இப்போது பாதுகாப்பாக இருக்கிறார்களா?'],
    fields: ['இடம்', 'குழந்தைகள்', 'நிலை', 'பாதுகாப்பு'],
    unclear: 'மன்னிக்கவும், புரியவில்லை. மீண்டும் சொல்லுங்கள்.',
    unclearTag: 'தெளிவில்லை',
    urgent: 'இது அவசரம் போல் தெரிகிறது. உடனே 112 அல்லது 1098 அழையுங்கள்.',
    confirm: 'சுருக்கத்தைப் பாருங்கள். சரியா? ஆம் அல்லது இல்லை என்று சொல்லுங்கள்.',
    yes: ['ஆம்', 'ஆமா', 'சரி', 'yes'],
    no: ['இல்லை', 'தவறு', 'no'],
    done: 'உங்கள் அறிக்கை தயார். குறிப்பு எண்: ',
    sent: 'மாதிரி: சைல்டுலைன் 1098 / மாவட்ட குழந்தை பாதுகாப்பு அலுவலகத்திற்கு அனுப்பப்பட்டது',
    guide: 'குழந்தைகளுடன் இருங்கள். அவர்களை சூடாகவும் அமைதியாகவும் வைத்திருங்கள். தொலைவில் அழைத்துச் செல்லாதீர்கள். மருந்து கொடுக்காதீர்கள். அதிகாரிகள் வரும் வரை காத்திருங்கள்.',
    heard: 'கேட்டது',
  },
  hi: {
    code: 'hi-IN',
    greet: 'माइक दबाइए। मैं चार छोटे सवाल पूछूँगा।',
    q: ['आप कहाँ हैं? जगह या कोई पहचान बताइए।',
        'कितने बच्चे हैं और उम्र लगभग कितनी है?',
        'क्या किसी बच्चे को चोट लगी है या तबीयत ठीक नहीं है?',
        'क्या बच्चे अभी सुरक्षित हैं?'],
    fields: ['जगह', 'बच्चे', 'हालत', 'सुरक्षित'],
    unclear: 'माफ़ कीजिए, समझ नहीं आया। फिर से बोलिए।',
    unclearTag: 'अस्पष्ट',
    urgent: 'यह जरूरी लग रहा है। अभी 112 या 1098 पर कॉल कीजिए।',
    confirm: 'सारांश देखिए। क्या सही है? हाँ या नहीं बोलिए।',
    yes: ['हाँ', 'हां', 'सही', 'yes'],
    no: ['नहीं', 'गलत', 'no'],
    done: 'आपकी रिपोर्ट तैयार है। संदर्भ संख्या: ',
    sent: 'नकली: चाइल्डलाइन 1098 / जिला बाल संरक्षण कार्यालय को भेजा गया',
    guide: 'बच्चों के साथ रुकिए। उन्हें गर्म और शांत रखिए। दूर मत ले जाइए, दवा मत दीजिए। अधिकारियों का इंतज़ार कीजिए।',
    heard: 'सुना',
  },
};

// Words that suggest injury or danger (all three languages) -> show emergency banner.
const DANGER = ['hurt', 'blood', 'bleed', 'injur', 'unconscious', 'sick', 'fever', 'cold',
  'அடி', 'இரத்த', 'ரத்த', 'காயம்', 'மயங்க', 'காய்ச்சல்', 'சுயநினைவு',
  'चोट', 'खून', 'बेहोश', 'बुखार', 'घायल'];
const NUMWORDS = { one: 1, two: 2, three: 3, four: 4, ஒரு: 1, ஒன்று: 1, இரண்டு: 2, மூன்று: 3, நான்கு: 4,
  एक: 1, दो: 2, तीन: 3, चार: 4 };

// Status messages for the demo officer screen (index 0-4). Reporter hears their own language.
const STATUS = {
  en: ['Report received', 'Report seen by officer', 'Officer is on the way',
       'Officer has reached the child', 'Marked invalid, under review'],
  ta: ['அறிக்கை பெறப்பட்டது', 'அதிகாரி அறிக்கையைப் பார்த்தார்', 'அதிகாரி வந்துகொண்டிருக்கிறார்',
       'அதிகாரி குழந்தையை அடைந்துவிட்டார்', 'தவறானது எனக் குறிக்கப்பட்டது, பரிசீலனையில்'],
  hi: ['रिपोर्ट मिल गई', 'अधिकारी ने रिपोर्ट देखी', 'अधिकारी रास्ते में हैं',
       'अधिकारी बच्चे तक पहुँच गए', 'अमान्य चिह्नित, समीक्षा में'],
};

const $ = (id) => document.getElementById(id);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let lang = 'ta', answers = [], busy = false, pending = null;
let ai = null, aiNote = '';
let loc = null, currentRef = '', stamp = null; // map link, report reference, fixed report time

function setStatus(t) { $('status').textContent = t; }

function speak(text) {
  return new Promise((res) => {
    if (!window.speechSynthesis) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = L[lang].code;
    u.rate = 0.9;
    u.onend = res; u.onerror = res;
    speechSynthesis.speak(u);
  });
}

// Listen once. Resolves with text, or '' if nothing was heard. Typed input also resolves it.
function listen() {
  return new Promise((res) => {
    pending = res;
    if (!SR) { setStatus('Speech recognition not supported. Use Chrome, or type below.'); return; }
    const r = new SR();
    r.lang = L[lang].code;
    r.interimResults = false;
    r.onresult = (e) => res(e.results[0][0].transcript.trim());
    r.onerror = () => res('');
    r.onend = () => { $('mic').classList.remove('live'); res(''); };
    $('mic').classList.add('live');
    try { r.start(); } catch (e) { res(''); }
  });
}

function addLog(i, text) {
  const li = document.createElement('li');
  li.textContent = `${L[lang].fields[i]}: ${text}`;
  $('log').appendChild(li);
}

function isDanger(text) {
  const t = text.toLowerCase();
  return DANGER.some((w) => t.includes(w));
}

function showAlert() {
  const a = $('alert');
  a.textContent = L[lang].urgent + ' (112 / 1098)';
  a.hidden = false;
}

// Rule-based extraction: number of children and approximate age from free speech.
function extractChildren(text) {
  const t = text.toLowerCase();
  const nums = (t.match(/\d+/g) || []).map(Number);
  let count = null, age = null;
  for (const w in NUMWORDS) if (t.includes(w) && count === null) count = NUMWORDS[w];
  if (nums.length) { count = count ?? nums[0]; age = nums.length > 1 ? nums.slice(1).join(', ') : null; }
  return { count, age };
}

async function ask(i) {
  const c = L[lang];
  for (let tries = 0; tries < 2; tries++) {
    setStatus(c.q[i]);
    await speak(c.q[i]);
    const text = await listen();
    if (text) return text;
    setStatus(c.unclear);
    await speak(c.unclear);
  }
  return c.unclearTag; // never guess
}

function renderList(dl, rows) {
  dl.innerHTML = '';
  rows.forEach(([k, v]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    dl.append(dt, dd);
  });
}

// Optional AI understanding of messy speech. Falls back silently to basic mode.
async function extractAI() {
  ai = null; aiNote = 'Basic mode (rule-based)';
  try {
    const r = await fetch('/api/extract', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }), signal: AbortSignal.timeout(9000) });
    const d = await r.json();
    if (r.ok) { ai = d; aiNote = 'AI summary on. Please check it.'; }
    else if (d.error === 'key_not_set') aiNote = 'AI key not set: basic mode';
  } catch (e) { /* offline or no server: basic mode */ }
  if (ai && ai.urgent) showAlert();
}

function aiRows() {
  if (!ai) return [];
  const kids = ai.children.map((k) => [k.gender, k.age && '~' + k.age].filter(Boolean).join(' ')).filter(Boolean);
  const rows = [];
  if (ai.location) rows.push(['AI: place', ai.location]);
  if (ai.count !== null) rows.push(['AI: children', ai.count + (kids.length ? ' (' + kids.join('; ') + ')' : '')]);
  if (ai.injury) rows.push(['AI: injury', ai.injury]);
  return rows;
}

function summaryRows() {
  const c = L[lang];
  const ch = extractChildren(answers[1] || '');
  const rows = [[c.fields[0], answers[0]], [c.fields[1], answers[1]]];
  if (ch.count) rows.push(['≈ count', String(ch.count)]);
  if (ch.age) rows.push(['≈ age', ch.age]);
  rows.push([c.fields[2], answers[2]], [c.fields[3], answers[3]]);
  rows.push(...aiRows());
  rows.push(['Time', stamp || new Date().toLocaleString('en-IN')]);
  return rows;
}

async function startFlow() {
  if (busy) return;
  busy = true; answers = [];
  $('log').innerHTML = ''; $('alert').hidden = true;
  const c = L[lang];
  await speak(c.greet);
  for (let i = 0; i < 4; i++) {
    const a = await ask(i);
    answers.push(a); addLog(i, a);
    if (isDanger(a)) { showAlert(); await speak(c.urgent); }
  }
  await confirmStep();
  busy = false;
}

async function confirmStep(useVoice = true) {
  const c = L[lang];
  $('talk').hidden = true; $('confirm').hidden = false;
  setStatus('...');
  await extractAI();
  renderList($('summary'), summaryRows());
  setStatus(aiNote);
  if (!useVoice) return; // demo mode: use the buttons
  // Hands-free: ask, listen, and retry up to 3 times. Buttons always work too.
  for (let t = 0; t < 3; t++) {
    await speak(t ? c.unclear + ' ' + c.confirm : c.confirm);
    if ($('confirm').hidden) return; // a button was pressed meanwhile
    $('cstatus').textContent = '🎤 ' + c.confirm;
    const reply = (await listen()).toLowerCase();
    $('cstatus').textContent = '';
    if ($('confirm').hidden) return;
    if (c.yes.some((w) => reply.includes(w))) return finish();
    if (c.no.some((w) => reply.includes(w))) return restart();
  }
  setStatus(c.confirm); // still unclear: wait for the buttons, never guess
}

async function finish() {
  if (!$('report').hidden) return;
  const c = L[lang];
  const ref = 'SUSC-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' +
    Math.floor(1000 + Math.random() * 9000);
  currentRef = ref; stamp = new Date().toLocaleString('en-IN');
  $('confirm').hidden = true; $('report').hidden = false;
  renderList($('final'), finalRows());
  const rep = addReport();
  const dup = flagsFor(rep).find((f) => f.startsWith('Possible'));
  if (dup) say(dup + '. An officer will check.');
  $('sent').textContent = c.sent;
  $('guide').textContent = c.guide;
  busy = false;
  await speak(c.done + ref.split('').join(' '));
  await speak(c.guide);
}

// ---- Reports list, duplicate and false-report checks, officer dashboard (demo) ----
let reports = [];
try { reports = JSON.parse(localStorage.getItem('susc_reports') || '[]'); } catch (e) { reports = []; }
let live = false, es = null; // live = showing the shared room list from the server
const saveReports = () => { if (live) return; try { localStorage.setItem('susc_reports', JSON.stringify(reports)); } catch (e) { /* ignore */ } };
const words = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2);

// ---- Live sync between devices (needs the server; otherwise this browser only) ----
const getRoom = () => ($('room').value || '').trim();
const post = (url, data) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => {});
function syncReport(r) { const room = getRoom(); if (room) post('/api/report', { room, report: r }); }
function setRemote(r) { const room = getRoom(); if (live && room) post('/api/status', { room, ref: r.ref, status: r.status }); }

function connectLive() {
  if (es) { es.close(); es = null; }
  live = false; $('livestate').textContent = '';
  const room = getRoom();
  if (!room || !window.EventSource) return;
  es = new EventSource('/api/events?room=' + encodeURIComponent(room));
  es.onmessage = (e) => {
    live = true;
    try { reports = JSON.parse(e.data); } catch (x) { /* keep old list */ }
    $('livestate').textContent = 'Live: room ' + room + ' connected. New reports appear here by themselves.';
    renderBoard();
  };
  es.onerror = () => { live = false; $('livestate').textContent = 'Live connection not available. Showing this browser only.'; };
}

function similar(a, b) { // share at least half of their words
  const A = new Set(words(a)), B = new Set(words(b));
  if (!A.size || !B.size) return false;
  let n = 0; A.forEach((w) => { if (B.has(w)) n++; });
  return n / (A.size + B.size - n) >= 0.5;
}

function flagsFor(r) {
  const f = [];
  const dup = reports.find((o) => o.ref !== r.ref && o.t < r.t && r.t - o.t < 30 * 60000 && similar(o.location, r.location));
  if (dup) f.push('Possible duplicate of ' + dup.ref);
  if (!r.location || Object.values(L).some((x) => x.unclearTag === r.location) || !words(r.location).length) f.push('No usable location');
  return f;
}

function addReport() {
  const n = (ai && ai.count !== null && ai.count !== undefined) ? ai.count : extractChildren(answers[1] || '').count;
  const r = { ref: currentRef, t: Date.now(), location: answers[0], count: n, urgent: answers.some(isDanger) || !!(ai && ai.urgent), map: loc, status: 0 };
  reports.push(r); saveReports(); syncReport(r);
  return r;
}

function seedReports() {
  const now = Date.now(), u = L.en.unclearTag;
  [['SAMPLE-1', 10, 'Krishnagiri bus stand near forest road', 2, false],
   ['SAMPLE-2', 5, 'Near Krishnagiri bus stand forest road', 2, false],
   ['SAMPLE-3', 3, 'Coimbatore railway station platform two', 1, true],
   ['SAMPLE-4', 1, u, null, false]].forEach(([ref, min, location, count, urgent]) => {
    if (!reports.some((r) => r.ref === ref)) { const r = { ref, t: now - min * 60000, location, count, urgent, map: null, status: 0 }; reports.push(r); syncReport(r); }
  });
  saveReports(); renderBoard();
}

function renderBoard() {
  const ul = $('boardlist');
  ul.innerHTML = '';
  if (!reports.length) { ul.innerHTML = '<li>No reports yet. Make one, or load sample reports.</li>'; return; }
  [...reports].sort((a, b) => (b.urgent - a.urgent) || (b.t - a.t)).forEach((r) => {
    const li = document.createElement('li');
    if (r.urgent) li.className = 'hi';
    const top = document.createElement('div');
    const badge = document.createElement('span');
    badge.className = 'badge' + (r.urgent ? ' high' : '');
    badge.textContent = r.urgent ? 'URGENT' : 'Normal';
    top.append(badge, document.createTextNode(`${r.ref}, ${new Date(r.t).toLocaleTimeString('en-IN')}`));
    const body = document.createElement('div');
    body.textContent = `${r.location} | children: ${r.count ?? '?'} | ${STATUS.en[r.status]}` + (r.map ? ' | map added' : '');
    li.append(top, body);
    flagsFor(r).forEach((f) => { const p = document.createElement('div'); p.className = 'flag'; p.textContent = '⚠ ' + f; li.append(p); });
    [['On the way', 2], ['Mark invalid', 4]].forEach(([name, st]) => {
      const b = document.createElement('button'); b.textContent = name;
      b.onclick = () => { r.status = st; saveReports(); renderBoard(); setRemote(r); };
      li.append(b);
    });
    ul.append(li);
  });
}

function openBoard() {
  ['talk', 'confirm', 'report', 'official'].forEach((id) => { $(id).hidden = true; });
  $('board').hidden = false; renderBoard(); connectLive();
}

function finalRows() {
  const rows = [['Reference', currentRef], ...summaryRows()];
  if (loc) rows.push(['Map', loc]);
  return rows;
}

// Plain-text report for WhatsApp / SMS. Location is included only if the user added it.
function reportText() {
  const lines = finalRows().map(([k, v]) => `${k}: ${v}`);
  return ['Child found alone - report', ...lines, 'Call 112 or Childline 1098.',
    'Made with Speak Up, Safe Child (prototype)'].join('\n');
}

function say(msg) { $('actmsg').textContent = msg; }

function addLocation() {
  if (!navigator.geolocation) return say('Location is not supported on this device.');
  say('Getting location...');
  navigator.geolocation.getCurrentPosition((p) => {
    loc = `https://www.google.com/maps?q=${p.coords.latitude},${p.coords.longitude}`;
    renderList($('final'), finalRows());
    const r = reports.find((x) => x.ref === currentRef);
    if (r) { r.map = loc; saveReports(); syncReport(r); }
    say('Location added to the report.');
  }, () => say('Could not get location. Please allow location access.'),
  { enableHighAccuracy: true, timeout: 10000 });
}

async function copyReport() {
  try { await navigator.clipboard.writeText(reportText()); say('Report copied.'); }
  catch (e) { say('Could not copy. Please select the text manually.'); }
}

// Demo only: shows the officer's side and what the reporter would hear back.
function showOfficial() {
  $('report').hidden = true; $('official').hidden = false;
  renderList($('offrep'), finalRows());
  const box = $('statusbtns');
  box.innerHTML = '';
  STATUS.en.forEach((name, i) => {
    const b = document.createElement('button');
    b.textContent = i === 4 ? 'Mark invalid' : name;
    b.onclick = () => setStatusIdx(i);
    box.appendChild(b);
  });
  setStatusIdx(0);
}

function setStatusIdx(i) {
  $('offstate').textContent = 'Status: ' + STATUS.en[i];
  $('reporter').textContent = STATUS[lang][i];
  [...$('statusbtns').children].forEach((b, k) => b.classList.toggle('on', k === i));
  speak(STATUS[lang][i]);
}

function restart() {
  $('official').hidden = true; $('board').hidden = true;
  if (es) { es.close(); es = null; }
  if (live) { live = false; try { reports = JSON.parse(localStorage.getItem('susc_reports') || '[]'); } catch (e) { reports = []; } }
  $('report').hidden = true; $('confirm').hidden = true; $('talk').hidden = false;
  $('log').innerHTML = ''; $('alert').hidden = true; busy = false;
  loc = null; stamp = null; $('actmsg').textContent = '';
  setStatus('Tap once. After that, just talk. No more touching.');
}

function demo() {
  const demos = {
    en: ['Near the forest road past Krishnagiri bus stand', 'Two children, a boy about 10 and a girl about 5',
         'They are cold and tired, no bleeding', 'Yes, I am staying with them'],
    ta: ['கிருஷ்ணகிரி பேருந்து நிலையம் தாண்டி காடு சாலை அருகில்', 'இரண்டு குழந்தைகள், பையன் 10 வயது, பாப்பா 5 வயது',
         'குளிரில் சோர்வாக இருக்கிறார்கள்', 'ஆம், நான் அவர்களுடன் இருக்கிறேன்'],
    hi: ['कृष्णगिरि बस स्टैंड के पास जंगल की सड़क', 'दो बच्चे, लड़का 10 साल और लड़की 5 साल',
         'ठंड में थके हुए हैं', 'हाँ, मैं उनके साथ हूँ'],
  };
  speechSynthesis.cancel();
  answers = demos[lang].slice();
  $('talk').hidden = true; $('alert').hidden = true;
  if (answers.some(isDanger)) showAlert();
  confirmStep(false);
}

// Wire up the controls
$('mic').onclick = startFlow;
$('demo').onclick = demo;
$('yes').onclick = () => { speechSynthesis.cancel(); finish(); };
$('no').onclick = () => { speechSynthesis.cancel(); restart(); };
$('again').onclick = restart;
$('loc').onclick = addLocation;
$('openboard').onclick = openBoard;
$('seed').onclick = seedReports;
$('clearboard').onclick = () => { reports = []; saveReports(); renderBoard(); };
$('boardback').onclick = restart;
$('off').onclick = showOfficial;
$('back').onclick = () => { speechSynthesis.cancel(); $('official').hidden = true; $('report').hidden = false; };
$('copy').onclick = copyReport;
$('wa').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(reportText()), '_blank');
$('send').onclick = () => {
  const v = $('typed').value.trim();
  if (v && pending) { pending(v); $('typed').value = ''; }
};
$('typed').onkeydown = (e) => { if (e.key === 'Enter') $('send').click(); };
document.querySelectorAll('.lang').forEach((b) => {
  b.onclick = () => {
    lang = b.dataset.l;
    document.querySelectorAll('.lang').forEach((x) => x.classList.toggle('on', x === b));
    speechSynthesis.cancel(); restart();
  };
});
