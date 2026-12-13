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

// Pilot settings. Put a child-welfare contact's WhatsApp number (country code, digits only, e.g. 919876543210)
// ONLY after they have agreed to receive reports. Leave empty otherwise: the button stays hidden.
const CONFIG = { reportWhatsApp: '919566931443' };

const $ = (id) => document.getElementById(id);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let lang = 'ta', answers = [], busy = false, pending = null;
let ai = null, aiNote = '';
let loc = null, currentRef = '', stamp = null; // map link, report reference, fixed report time

function setStatus(t) { $('status').textContent = t; }
// Progress dots: done / current / upcoming (n = -1 clears them)
function setStep(n) { document.querySelectorAll('#steps i').forEach((d, k) => { d.className = k < n ? 'done' : k === n ? 'now' : ''; }); }

// Find an installed voice for the language (exact match first, then same language).
function pickVoice(code) {
  const vs = speechSynthesis.getVoices();
  const norm = (x) => x.replace('_', '-').toLowerCase();
  return vs.find((v) => norm(v.lang) === code.toLowerCase()) ||
         vs.find((v) => norm(v.lang).startsWith(code.slice(0, 2).toLowerCase())) || null;
}

// Tell the user clearly when this device has no voice for the chosen language.
function checkVoice() {
  const w = $('voicewarn');
  const loaded = window.speechSynthesis && speechSynthesis.getVoices().length > 0;
  const missing = loaded && !pickVoice(L[lang].code);
  w.hidden = !missing;
  if (missing) w.textContent = 'No ' + {en: 'English', ta: 'Tamil', hi: 'Hindi'}[lang] +
    ' voice found on this device, so the app cannot speak. Questions still show on screen and you can type or talk. Try Chrome or Edge, or install this language in your system settings.';
  return !missing;
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = checkVoice;

function speak(text) {
  return new Promise((res) => {
    if (!window.speechSynthesis) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = L[lang].code;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    else if (!checkVoice()) return res(); // no voice: skip speaking instead of waiting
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
  if (/\b(no|not|without)\s+(bleed\w*|blood|hurt|injur\w*|fever|sick)/.test(t)) return false; // "no bleeding"
  return DANGER.some((w) => t.includes(w));
}

function showAlert() {
  const a = $('alert');
  a.textContent = L[lang].urgent + ' (112 / 1098)';
  a.hidden = false;
}

// Rule-based parsing: number of children and each child's age, from messy speech.
const NUMS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  ஒரு: 1, ஒன்று: 1, இரண்டு: 2, மூன்று: 3, நான்கு: 4, ஐந்து: 5, ஆறு: 6, ஏழு: 7, எட்டு: 8, ஒன்பது: 9, பத்து: 10,
  एक: 1, दो: 2, तीन: 3, चार: 4, पाँच: 5, पांच: 5, छह: 6, छः: 6, सात: 7, आठ: 8, नौ: 9, दस: 10 };
const AGE_AFTER = /^(வயது|வயசு|வயதில்|year|years|yr|yrs|old|साल|वर्ष|saal|varsh)$/;
const AND = /^(and|और|மற்றும்|&)$/;
const AGE_BEFORE = /^(about|around|approx|aged|age|ages|சுமார்|लगभग|करीब)$/;

function parseChildren(text) {
  const tok = (text || '').toLowerCase().replace(/(\d+)(?=[\p{L}\p{M}])/gu, '$1 ').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .split(/\s+/).filter(Boolean);
  const ages = []; let count = null; const ageAt = new Set();
  tok.forEach((w, i) => {
    const n = /^\d+$/.test(w) ? Number(w) : (NUMS[w] ?? null);
    if (n === null) return;
    const prev = AND.test(tok[i - 1] || '') ? i - 2 : i - 1; // "4, 6 and 8 years": a list of ages
    const isAge = AGE_AFTER.test(tok[i + 1] || '') || AGE_AFTER.test(tok[i + 2] || '') || AGE_BEFORE.test(tok[i - 1] || '') || ageAt.has(prev);
    if (isAge) { ages.push(n); ageAt.add(i); } else if (count === null && n <= 12) count = n;
  });
  if (count === null && ages.length) count = ages.length;
  return { count, ages };
}

// Rule-based extraction used by the report (kept for older code paths)
function extractChildren(text) {
  const p = parseChildren(text);
  return { count: p.count, age: p.ages.length ? p.ages.join(', ') : null };
}

// Explainable urgency score. Every point has a reason officers can read.
const NOT_SAFE = /\b(no|not|nahi|illa)\b|இல்லை|இல்ல|नहीं|नही/i;
function triage() {
  const reasons = []; let score = 0;
  const ages = parseChildren(answers[1] || '').ages;
  if (answers.some(isDanger) || (ai && ai.urgent)) { score += 3; reasons.push('Injury or illness mentioned'); }
  const young = ages.length ? Math.min(...ages) : null;
  if (young !== null && young <= 5) { score += 2; reasons.push('Child aged ' + young + ' or younger'); }
  else if (young !== null && young <= 10) { score += 1; reasons.push('Young child (about ' + young + ')'); }
  if (NOT_SAFE.test(answers[3] || '')) { score += 2; reasons.push('Children may not be safe right now'); }
  const h = new Date().getHours();
  if (h >= 19 || h < 6) { score += 1; reasons.push('Night time'); }
  if (!answers[0] || Object.values(L).some((x) => x.unclearTag === answers[0])) { score += 1; reasons.push('Location unclear, needs checking'); }
  return { score, level: score >= 4 ? 'High' : score >= 2 ? 'Medium' : 'Low', reasons };
}


async function ask(i) {
  const c = L[lang];
  setStep(i);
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
    if (k === 'Urgency') dd.className = 'urg ' + String(v).split(' ')[0].toLowerCase();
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
  if (answers[4]) rows.push(['Extra detail', answers[4]]);
  rows.push(...aiRows());
  const tri = triage();
  rows.push(['Urgency', tri.level + ' (' + tri.score + ')' + (tri.reasons.length ? ': ' + tri.reasons.join('; ') : '')]);
  rows.push(['Understood by', ai ? 'rules + AI (check it)' : 'rules only']);
  rows.push(['Time', stamp || new Date().toLocaleString('en-IN')]);
  return rows;
}

// AI interviewer: at most ONE follow-up question, only when the server has an AI key.
async function followUp() {
  try {
    const r = await fetch('/api/next', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers, lang }), signal: AbortSignal.timeout(7000) });
    if (!r.ok) return;
    const { question } = await r.json();
    if (!question) return;
    setStatus(question);
    await speak(question);
    const text = await listen();
    if (!text) return; // no answer: skip, never guess
    answers[4] = text;
    const li = document.createElement('li');
    li.textContent = 'Extra: ' + text;
    $('log').appendChild(li);
    if (isDanger(text)) { showAlert(); await speak(L[lang].urgent); }
  } catch (e) { /* no server or no key: continue with the four questions */ }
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
  setStep(4);
  await followUp();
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
  watchStatus(rep.ref);
  $('sent').textContent = c.sent;
  $('guide').textContent = c.guide;
  busy = false;
  await speak(c.done + ref.split('').join(' '));
  await speak(c.guide);
}

// ---- Reports list, duplicate and false-report checks, officer dashboard (demo) ----
let reports = [];
try { reports = JSON.parse(localStorage.getItem('susc_reports') || '[]'); } catch (e) { reports = []; }
let watch = null; // reporter's phone: listens for officer updates on its own report
let live = false, es = null; // live = showing the shared room list from the server
const saveReports = () => { if (live) return; try { localStorage.setItem('susc_reports', JSON.stringify(reports)); } catch (e) { /* ignore */ } };
const words = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2);

// ---- Live sync between devices (needs the server; otherwise this browser only) ----
const getRoom = () => ($('room').value || '').trim();
const post = (url, data) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => {});
function syncReport(r) { const room = getRoom(); if (room) post('/api/report', { room, report: r }); }
function setRemote(r) { const room = getRoom(); if (live && room) post('/api/status', { room, ref: r.ref, status: r.status }); }

// The person who reported hears the officer's updates aloud, in their own language.
function watchStatus(ref) {
  if (watch) { watch.close(); watch = null; }
  const room = getRoom();
  if (!room || !window.EventSource) return;
  let seen = false, last = -1;
  watch = new EventSource('/api/events?room=' + encodeURIComponent(room));
  watch.onmessage = (e) => {
    let list = [];
    try { list = JSON.parse(e.data); } catch (x) { return; }
    const r = list.find((x) => x.ref === ref);
    if (!r || (seen && r.status === last)) return;
    seen = true; last = r.status;
    const msg = STATUS[lang][r.status] || STATUS.en[r.status];
    say('Update: ' + msg);
    speak(msg);
  };
  watch.onerror = () => { /* the app keeps working without live updates */ };
}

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
  const tri = triage();
  const r = { ref: currentRef, t: Date.now(), location: answers[0], count: n, ...tri, urgent: tri.level === 'High', map: loc, status: 0 };
  reports.push(r); saveReports(); syncReport(r);
  return r;
}

function seedReports() {
  const now = Date.now(), u = L.en.unclearTag;
  [['SAMPLE-1', 10, 'Krishnagiri bus stand near forest road', 2, false],
   ['SAMPLE-2', 5, 'Near Krishnagiri bus stand forest road', 2, false],
   ['SAMPLE-3', 3, 'Coimbatore railway station platform two', 1, true],
   ['SAMPLE-4', 1, u, null, false]].forEach(([ref, min, location, count, urgent]) => {
    if (!reports.some((r) => r.ref === ref)) { const r = { ref, t: now - min * 60000, location, count, urgent, score: urgent ? 6 : 1, level: urgent ? 'High' : 'Low', reasons: urgent ? ['Injury or illness mentioned', 'Child aged 5 or younger'] : [], map: null, status: 0 }; reports.push(r); syncReport(r); }
  });
  saveReports(); renderBoard();
}

function renderBoard() {
  const ul = $('boardlist');
  ul.innerHTML = '';
  if (!reports.length) { ul.innerHTML = '<li>No reports yet. Make one, or load sample reports.</li>'; return; }
  [...reports].sort((a, b) => ((b.score || (b.urgent ? 6 : 0)) - (a.score || (a.urgent ? 6 : 0))) || (b.t - a.t)).forEach((r) => {
    const li = document.createElement('li');
    const lvl = r.level || (r.urgent ? 'High' : 'Low');
    if (lvl === 'High') li.className = 'hi';
    const top = document.createElement('div');
    const badge = document.createElement('span');
    badge.className = 'badge' + (lvl === 'High' ? ' high' : '');
    badge.textContent = lvl.toUpperCase() + (r.score ? ' ' + r.score : '');
    top.append(badge, document.createTextNode(`${r.ref}, ${new Date(r.t).toLocaleTimeString('en-IN')}`));
    const body = document.createElement('div');
    body.textContent = `${r.location} | children: ${r.count ?? '?'} | ${STATUS.en[r.status]}` + (r.map ? ' | map added' : '');
    li.append(top, body);
    if (r.reasons && r.reasons.length) { const w = document.createElement('div'); w.className = 'note'; w.textContent = 'Why: ' + r.reasons.join('; '); li.append(w); }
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
  setStep(-1);
  $('official').hidden = true; $('board').hidden = true;
  if (watch) { watch.close(); watch = null; }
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
if (CONFIG.reportWhatsApp) $('sendpilot').hidden = false;
$('sendpilot').onclick = () => window.open('https://wa.me/' + CONFIG.reportWhatsApp + '?text=' + encodeURIComponent(reportText()), '_blank');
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
    speechSynthesis.cancel(); restart(); checkVoice();
  };
});
$('testvoice').onclick = () => { checkVoice(); speak(L[lang].greet); };
setTimeout(checkVoice, 500);

// Reliability: if anything unexpected fails, tell the user and keep the app usable.
const recover = () => { busy = false; setStatus('Something went wrong. Tap the mic again, or call 112 / 1098.'); };
window.addEventListener('error', recover);
window.addEventListener('unhandledrejection', recover);

// Installable app (works offline for the shell; voice itself needs internet)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('install').hidden = false; });
$('install').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('install').hidden = true; };
const OFFLINE_MSG = 'No internet. Voice needs a connection. You can still call 112 or 1098 above.';
window.addEventListener('offline', () => { $('alert').textContent = OFFLINE_MSG; $('alert').hidden = false; });
window.addEventListener('online', () => { if ($('alert').textContent === OFFLINE_MSG) $('alert').hidden = true; });
