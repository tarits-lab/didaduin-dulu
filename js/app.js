import {
  DICE_STYLE, buildDieSvg, pickRandom, shuffle,
  rollDice, sum, countValues, totalOutcomes, computeDerived,
  sampleCombos, formatPct, formatPctHuman, formatTinyPct, isTinyProb,
  formatRelativeTime, isOldTimestamp, decorateNumbers,
} from './math.js';

import {
  TYTO_GREETINGS, TYTO_REACTIONS, GENERAL_ODDS, SPECIFIC_BY_DICE,
} from './dialog.js';

const STORAGE_KEY = 'dadu-dulu-history-v18';

let diceCount = 3;
let currentRoll = null;
let history = loadHistory();
let selectedHistoryId = null;
let isRolling = false;
let oddsIndex = 0;
let oddsList = [];

/* ===== LOCALSTORAGE ===== */
function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(item => item && Array.isArray(item.dice) && typeof item.timestamp === 'number');
  } catch { return []; }
}
function saveHistory() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch {}
}

/* ===== SVG TYTO ===== */
let tytoCounter = 0;
function buildTytoSvg(mood = 'happy', cropHead = false) {
  tytoCounter++;
  const p = `dp-${tytoCounter}`;
  const c = `sc-${tytoCounter}`;
  const vb = cropHead ? '44 36 152 142' : '0 0 240 285';
  return `
    <svg viewBox="${vb}" class="tyto-svg mood-${mood}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="${p}" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#3D5A73"/>
          <rect x="2" y="6" width="10" height="10" fill="#FF2E88" stroke="#2C3E50" stroke-width="1"/>
          <rect x="5" y="9" width="2" height="2" fill="#F7F4D5"/>
          <rect x="9" y="13" width="2" height="2" fill="#F7F4D5"/>
          <rect x="13" y="2" width="9" height="9" fill="#B8FF2E" stroke="#2C3E50" stroke-width="1"/>
          <rect x="16" y="5" width="2" height="2" fill="#2C3E50"/>
          <rect x="19" y="8" width="2" height="2" fill="#2C3E50"/>
          <rect x="12" y="14" width="10" height="10" fill="#00E5FF" stroke="#2C3E50" stroke-width="1"/>
          <rect x="15" y="17" width="2" height="2" fill="#2C3E50"/>
          <rect x="19" y="21" width="2" height="2" fill="#2C3E50"/>
        </pattern>
        <clipPath id="${c}">
          <path d="M44 146 L60 168 L180 168 L196 146 L192 192 L178 206 L62 206 L48 192 Z"/>
        </clipPath>
      </defs>

      ${cropHead ? `
      <path d="M52 126 C30 142 30 166 46 180 C58 174 66 156 68 138 Z" fill="#3D5A73" stroke="#2C3E50" stroke-width="4"/>
      <path d="M188 126 C210 142 210 166 194 180 C182 174 174 156 172 138 Z" fill="#3D5A73" stroke="#2C3E50" stroke-width="4"/>
      ` : `
      <g>
        <rect x="88" y="220" width="11" height="26" fill="#A0B4C4" stroke="#2C3E50" stroke-width="3"/>
        <rect x="141" y="220" width="11" height="26" fill="#A0B4C4" stroke="#2C3E50" stroke-width="3"/>
        <rect x="76" y="246" width="16" height="9" fill="#F5C754" stroke="#2C3E50" stroke-width="3"/>
        <rect x="93" y="246" width="16" height="9" fill="#F5C754" stroke="#2C3E50" stroke-width="3"/>
        <rect x="131" y="246" width="16" height="9" fill="#F5C754" stroke="#2C3E50" stroke-width="3"/>
        <rect x="148" y="246" width="16" height="9" fill="#F5C754" stroke="#2C3E50" stroke-width="3"/>
      </g>
      <g class="wing-left">
        <path d="M66 118 C24 132 16 184 42 212 C60 218 78 196 80 166 C82 142 76 126 66 118 Z" fill="#3D5A73" stroke="#2C3E50" stroke-width="4"/>
        <line x1="34" y1="156" x2="56" y2="164" stroke="#B8D4E3" stroke-width="3"/>
        <line x1="30" y1="176" x2="54" y2="182" stroke="#B8D4E3" stroke-width="3"/>
      </g>
      <g class="wing-right">
        <path d="M174 118 C216 132 224 184 198 212 C180 218 162 196 160 166 C158 142 164 126 174 118 Z" fill="#3D5A73" stroke="#2C3E50" stroke-width="4"/>
        <line x1="206" y1="156" x2="184" y2="164" stroke="#B8D4E3" stroke-width="3"/>
        <line x1="210" y1="176" x2="186" y2="182" stroke="#B8D4E3" stroke-width="3"/>
      </g>
      <ellipse cx="120" cy="154" rx="60" ry="76" fill="#6B8BA4" stroke="#2C3E50" stroke-width="4"/>
      <ellipse cx="120" cy="172" rx="38" ry="46" fill="#E8F0F5" stroke="#2C3E50" stroke-width="3"/>
      <path d="M44 146 L60 168 L180 168 L196 146 L192 192 L178 206 L62 206 L48 192 Z" fill="#3D5A73" stroke="#2C3E50" stroke-width="4"/>
      <path d="M44 146 L60 168 L180 168 L196 146 L192 192 L178 206 L62 206 L48 192 Z" fill="url(#${p})" opacity="0.9" clip-path="url(#${c})"/>
      <path d="M44 146 L60 168 L180 168 L196 146 L192 192 L178 206 L62 206 L48 192 Z" fill="none" stroke="#2C3E50" stroke-width="4"/>
      <g stroke="#FF2E88" stroke-width="5">
        <line x1="60" y1="204" x2="58" y2="220"/>
        <line x1="74" y1="206" x2="72" y2="222"/>
        <line x1="88" y1="207" x2="87" y2="223"/>
        <line x1="102" y1="208" x2="101" y2="224"/>
      </g>`}

      <path d="M120 48 C156 48 182 72 182 100 C182 128 148 144 120 144 C92 144 58 128 58 100 C58 72 84 48 120 48 Z" fill="#E8F0F5" stroke="#2C3E50" stroke-width="4"/>
      <path d="M74 64 L64 42 L88 54 Z" fill="#6B8BA4" stroke="#2C3E50" stroke-width="3.5"/>
      <path d="M166 64 L176 42 L152 54 Z" fill="#6B8BA4" stroke="#2C3E50" stroke-width="3.5"/>

      <rect x="76" y="82" width="40" height="40" fill="#FDFBF0" stroke="#2C3E50" stroke-width="3.5"/>
      <g class="eye-right-group">
        <rect x="124" y="82" width="40" height="40" fill="#FDFBF0" stroke="#2C3E50" stroke-width="3.5"/>
      </g>
      <path class="wink-line" d="M129 102 L138 94 L147 102 L155 94 L161 102" fill="none" stroke="#2C3E50" stroke-width="5.5" stroke-linecap="square"/>
      <rect class="eye-pupil" x="91" y="97" width="14" height="14" fill="#2C3E50"/>
      <rect class="eye-pupil" x="139" y="97" width="14" height="14" fill="#2C3E50"/>
      <rect x="94" y="100" width="5" height="5" fill="#FFFFFF"/>
      <rect x="142" y="100" width="5" height="5" fill="#FFFFFF"/>

      <g class="brow-left"><rect x="78" y="64" width="36" height="9" fill="#2C3E50"/></g>
      <g class="brow-right"><rect x="126" y="64" width="36" height="9" fill="#2C3E50"/></g>

      <rect x="64" y="112" width="22" height="15" fill="#B8D4E3" opacity="0.95"/>
      <rect x="154" y="112" width="22" height="15" fill="#B8D4E3" opacity="0.95"/>
      <path d="M113 116 L120 130 L127 116 Z" fill="#F5C754" stroke="#2C3E50" stroke-width="3"/>

      <rect class="mouth-neutral" x="110" y="136" width="20" height="5" fill="#2C3E50"/>
      <path class="mouth-smile" d="M104 134 Q120 148 136 134" fill="none" stroke="#2C3E50" stroke-width="4.5" stroke-linecap="square"/>
      <rect class="mouth-open" x="110" y="133" width="20" height="16" fill="#2C3E50"/>
      <circle class="mouth-o" cx="120" cy="141" r="7" fill="#2C3E50"/>

      <rect x="68" y="74" width="56" height="56" fill="none" stroke="#2C3E50" stroke-width="5.5"/>
      <rect x="116" y="74" width="56" height="56" fill="none" stroke="#2C3E50" stroke-width="5.5"/>
      <line x1="124" y1="102" x2="116" y2="102" stroke="#2C3E50" stroke-width="5.5"/>
      <line x1="68" y1="102" x2="48" y2="94" stroke="#2C3E50" stroke-width="5.5"/>
      <line x1="172" y1="102" x2="192" y2="94" stroke="#2C3E50" stroke-width="5.5"/>
      <line x1="76" y1="84" x2="90" y2="84" stroke="#FFFFFF" stroke-width="4.5"/>
      <line x1="124" y1="84" x2="138" y2="84" stroke="#FFFFFF" stroke-width="4.5"/>
    </svg>`;
}

function tytoMiniSvg(mood = 'happy', dialogText = '') {
  return `
    <div class="card-tyto" data-dialog="${dialogText.replace(/"/g, '&quot;')}" onclick="toggleCardBubble(this)">
      <div class="card-tyto-bubble">${decorateNumbers(dialogText)}</div>
      ${buildTytoSvg(mood, false)}
    </div>`;
}

function tytoSay(text, duration = 3800) {
  const bubble = document.getElementById('tyto-bubble');
  bubble.innerHTML = decorateNumbers(text);
  bubble.classList.add('show');
  clearTimeout(window.__bubbleTimer);
  window.__bubbleTimer = setTimeout(() => bubble.classList.remove('show'), duration);
}

function tytoReact(category, extra = {}) {
  const list = TYTO_REACTIONS[category];
  if (!list) return;
  let msg = pickRandom(list);
  Object.keys(extra).forEach(k => {
    msg = msg.replace(new RegExp(`\\{${k}\\}`, 'g'), extra[k]);
  });
  tytoSay(msg);
}

function renderHeaderTyto(mood = 'happy') {
  document.getElementById('tyto-header-slot').innerHTML = buildTytoSvg(mood, false);
}
renderHeaderTyto('happy');

/* ===== LOGO DADU & TYTO HEADER ===== */
const logoDieEl = document.getElementById('logo-die');
logoDieEl.innerHTML = buildDieSvg(6);
logoDieEl.addEventListener('click', () => {
  renderHeaderTyto('grumpy');
  tytoSay('Eh, salah dadu! Pencet yang di bawah, bukan dadu itu! 😤');
});

document.getElementById('tyto-main-wrap').addEventListener('click', () => {
  renderHeaderTyto(pickRandom(['happy', 'wink', 'curious', 'thinking']));
  tytoSay(pickRandom(TYTO_GREETINGS));
});

/* ===== TOGGLE BUBBLE TYTO KARTU ===== */
function toggleCardBubble(el) {
  const bubble = el.querySelector('.card-tyto-bubble');
  if (!bubble) return;
  const isOpen = bubble.classList.contains('show');
  document.querySelectorAll('.card-tyto-bubble.show').forEach(b => {
    b.classList.remove('show');
    clearTimeout(b.__timer);
  });
  if (isOpen) return;
  bubble.classList.add('show');
  clearTimeout(bubble.__timer);
  bubble.__timer = setTimeout(() => bubble.classList.remove('show'), 4800);
}
window.toggleCardBubble = toggleCardBubble;

/* ===== ODDS BOX ===== */
const PEEK_MOODS = ['happy', 'curious', 'amazed', 'wink', 'surprised', 'thinking'];
function openOddsBox() {
  tytoReact('odds_open');
  renderHeaderTyto('thinking');
  oddsList = buildOddsList();
  oddsIndex = 0;
  renderOdds();
  document.getElementById('odds-overlay').classList.add('show');
}
function closeOddsBox() {
  document.getElementById('odds-overlay').classList.remove('show');
}
function buildOddsList() {
  const list = [];
  GENERAL_ODDS.funfact.forEach(text => list.push({ category: 'FUN FACT (GENERAL)', text }));
  GENERAL_ODDS.tmi.forEach(text => list.push({ category: 'TMI (GENERAL)', text }));
  return shuffle(list);
}
function setPeek(peekEl) {
  if (!peekEl) return;
  const mood = pickRandom(PEEK_MOODS);
  peekEl.innerHTML = buildTytoSvg(mood, true);
  peekEl.style.right = pickRandom([-6, 0, 6]) + 'px';
  peekEl.style.top = pickRandom([-58, -64, -68]) + 'px';
}
function renderOdds() {
  if (!oddsList.length) return;
  const item = oddsList[oddsIndex];
  document.getElementById('odds-category').textContent = item.category;
  document.getElementById('odds-text').innerHTML = decorateNumbers(item.text);
  document.getElementById('odds-counter').textContent = `${oddsIndex + 1} / ${oddsList.length}`;
  setPeek(document.getElementById('odds-peek'));
}
document.getElementById('odds-trigger').onclick = openOddsBox;
document.getElementById('odds-close').onclick = closeOddsBox;
document.getElementById('odds-overlay').onclick = (e) => {
  if (e.target.id === 'odds-overlay') closeOddsBox();
};
document.getElementById('odds-prev').onclick = () => {
  oddsIndex = (oddsIndex - 1 + oddsList.length) % oddsList.length;
  renderOdds();
};
document.getElementById('odds-next').onclick = () => {
  oddsIndex = (oddsIndex + 1) % oddsList.length;
  renderOdds();
};

/* ===== MODAL RIWAYAT ===== */
function updateHistoryBadge() {
  document.getElementById('history-count').textContent = history.length;
}
function openHistoryModal() {
  renderHistoryList();
  setPeek(document.getElementById('history-peek'));
  document.getElementById('history-overlay').classList.add('show');
  tytoReact('history_open');
  renderHeaderTyto('curious');
}
function closeHistoryModal() {
  document.getElementById('history-overlay').classList.remove('show');
}
function renderHistoryList() {
  const listEl = document.getElementById('history-list');
  const noteEl = document.getElementById('history-note');
  const clearBtn = document.getElementById('btn-clear-history');
  listEl.innerHTML = '';

  if (history.length === 0) {
    listEl.innerHTML = '<div class="empty-history-msg">Belum ada riwayat lemparan.<br>Tekan LEMPAR dulu, yuk! 🎲</div>';
    noteEl.textContent = 'Riwayat masih kosong.';
    clearBtn.style.display = 'none';
    return;
  }
  clearBtn.style.display = 'inline-block';
  noteEl.textContent = `${history.length} lemparan tersimpan di browser ini.`;
  const now = Date.now();

  const sorted = [...history].sort((a, b) => b.timestamp - a.timestamp);
  sorted.forEach((h) => {
    const item = document.createElement('div');
    item.className = 'history-item' + (h.id === selectedHistoryId ? ' selected' : '');

    const diceHtml = h.dice.map(v =>
      `<span class="hist-die" style="background:${DICE_STYLE[v].bg}">${buildDieSvg(v)}</span>`
    ).join('');

    const total = h.dice.reduce((a, b) => a + b, 0);
    const rel = formatRelativeTime(h.timestamp, now);
    const old = isOldTimestamp(h.timestamp, now);

    item.innerHTML = `
      <div class="history-left">
        <div class="history-dice-row">${diceHtml}</div>
        <div class="history-meta">
          <span>${h.dice.length} dadu · total <span class="num">${total}</span></span>
          <span class="time-pill ${old ? 'old' : ''}" title="${new Date(h.timestamp).toLocaleString('id-ID')}">${rel}</span>
        </div>
      </div>
      <div class="history-open-btn">LIHAT ▸</div>
    `;
    item.onclick = () => {
      selectedHistoryId = h.id;
      currentRoll = h.dice;
      diceCount = h.dice.length;
      renderPills();
      renderDice();
      renderResult();
      updateHistoryBadge();
      closeHistoryModal();
      renderHeaderTyto('happy');
      tytoReact('history_click', { combo: h.dice.join('-') });
    };
    listEl.appendChild(item);
  });
}

document.getElementById('btn-history').onclick = openHistoryModal;
document.getElementById('history-close').onclick = closeHistoryModal;
document.getElementById('history-overlay').onclick = (e) => {
  if (e.target.id === 'history-overlay') closeHistoryModal();
};
document.getElementById('btn-clear-history').onclick = () => {
  if (isRolling) return;
  if (!confirm('Hapus semua riwayat lemparan?')) return;
  history = [];
  selectedHistoryId = null;
  saveHistory();
  updateHistoryBadge();
  renderHistoryList();
  renderHeaderTyto('wink');
  tytoReact('history_clear');
};

/* ===== PILLS & STAGE ===== */
function renderPills() {
  const pills = document.getElementById('pills');
  pills.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const btn = document.createElement('button');
    btn.className = 'dice-pill' + (i === diceCount ? ' active' : '');
    btn.textContent = i;
    btn.onclick = () => {
      if (isRolling) return;
      diceCount = i;
      currentRoll = null;
      selectedHistoryId = null;
      renderHeaderTyto('curious');
      tytoReact('dice_select', { n: i, outcomes: totalOutcomes(i).toLocaleString('id-ID') });
      renderPills();
      renderDice();
      renderResult();
    };
    pills.appendChild(btn);
  }
}

function renderDice() {
  const stage = document.getElementById('dice-stage');
  stage.innerHTML = '';
  const dice = currentRoll || Array.from({ length: diceCount }, () => null);
  dice.forEach((val) => {
    const d = document.createElement('div');
    d.className = 'die' + (isRolling ? ' rolling' : '');
    if (val) {
      d.style.background = DICE_STYLE[val].bg;
      d.innerHTML = buildDieSvg(val);
    } else {
      d.style.background = '#FDFBF0';
      d.innerHTML = '<span class="die-q">?</span>';
    }
    stage.appendChild(d);
  });
}

function showPeekHead(mood = 'surprised') {
  const head = document.getElementById('tyto-peek-head');
  head.innerHTML = buildTytoSvg(mood, true);
  head.classList.add('pop');
  clearTimeout(window.__peekTimer);
  window.__peekTimer = setTimeout(() => head.classList.remove('pop'), 1300);
}

function pickSpecificDialog(n, kind) {
  const bucket = SPECIFIC_BY_DICE[n] || SPECIFIC_BY_DICE[10];
  return pickRandom(bucket[kind]);
}

function chatPanel(mood, label, htmlText) {
  return `
    <div class="tyto-chat-panel">
      <div class="tyto-chat-avatar">${buildTytoSvg(mood, true)}</div>
      <div class="tyto-chat-bubble">
        <div class="tyto-chat-name">${label}</div>
        <div>${htmlText}</div>
      </div>
    </div>`;
}

function buildComboHtml(sample, roll, altStyle = false) {
  const badges = sample.items.map(c => {
    const match = roll && c.join('-') === roll.join('-');
    return `<span class="combo-badge${altStyle ? ' alt' : ''}${match ? ' match' : ''}">${
      altStyle ? `{${c.join(',')}}` : c.join('-')
    }</span>`;
  }).join('');

  const dots = sample.truncated
    ? `<span class="combo-dots">... <span class="num">+${sample.total - sample.items.length}</span> lagi</span>`
    : '';

  const tytoLine = sample.truncated ? `
    <div class="combo-more-tyto">
      <div class="combo-more-avatar">${buildTytoSvg('curious', true)}</div>
      <div class="combo-more-bubble">
        <div class="combo-more-name">TYTO</div>
        <div>Dan masih banyak lagi! Totalnya ada <strong><span class="num">${sample.total}</span> cara</strong>. Aku cuma nampilin <span class="num">${sample.items.length}</span> contoh acak biar gak pusing.</div>
      </div>
    </div>` : '';

  return `<div class="combo-row">${badges}${dots}</div>${tytoLine}`;
}

/* ===== RENDER HASIL ===== */
function renderResult(rollOverride) {
  const area = document.getElementById('result-area');
  const roll = rollOverride ?? currentRoll;
  if (!roll) {
    area.innerHTML = '<p class="empty-hint">Tekan LEMPAR buat mulai</p>';
    return;
  }
  const d = computeDerived(roll);
  const n = roll.length;
  const tiny = isTinyProb(d.exactProbability);
  const tinyStr = tiny ? formatTinyPct(d.exactProbability) : null;
  const counts = countValues(roll);
  const maxCount = Math.max(...Object.values(counts));

  let html = `<div class="result-summary">KAMU DAPAT: ${roll.map(v => `<span class="big-number" style="color:${DICE_STYLE[v].bg}; text-shadow: 2px 2px 0 var(--ink);">${v}</span>`).join(' · ')} — TOTAL <span class="num">${d.total}</span></div>`;

  let chatA = '';
  if (tiny) {
    chatA = chatPanel(
      'surprised',
      'TYTO KAGET: HAMPIR NOL!',
      `HAMPIR NOL! Bukan berarti mustahil, lho! Peluang aslinya <span class="tyto-chat-highlight">${tinyStr}</span> — itu sekitar <span class="num">1</span> banding <span class="num">${d.totalOutcomes.toLocaleString('id-ID')}</span>. Bayangin nyari satu keping pasir tertentu di seluruh pantai! Kecil banget, tapi <em>tetap ada di ruang sampel</em>.`
    );
  } else if (n >= 6) {
    chatA = chatPanel(
      'amazed',
      'TYTO NGELUH',
      `Total ada <span class="num">${d.totalOutcomes.toLocaleString('id-ID')}</span> kemungkinan! Kalau kamu lempar sekali per detik tanpa henti, butuh ratusan hari cuma buat nyoba semua kombinasi. Gila sih!`
    );
  }

  let chatB = '';
  if (d.hasDuplicates) {
    if (maxCount >= 3) {
      chatB = chatPanel(
        'surprised',
        'TYTO OVEREXPLAIN',
        `Ada <span class="num">${maxCount}</span> angka kembar! Ini bikin susunannya meledak jadi <span class="num">${d.multisetPermutations}</span> cara. Rumusnya <span class="num">${n}!</span> dibagi faktorial angka yang sama — jangan lupa dibagi, kalau lupa bakal dihitung dobel!`
      );
    } else {
      chatB = chatPanel(
        'curious',
        'TYTO OVEREXPLAIN',
        `Kembar <span class="num">2</span> aja udah bikin susunan naik dari <span class="num">1</span> jadi <span class="num">${d.multisetPermutations}</span>! Makanya kalau main poker dadu, angka kembar itu peluangnya lebih besar daripada kombinasi unik.`
      );
    }
  }

  let chatC = '';
  const minTotal = n;
  const maxTotal = 6 * n;
  if (d.total === minTotal || d.total === maxTotal) {
    chatC = chatPanel(
      'amazed',
      'TYTO OVEREXPLAIN',
      `Total <span class="num">${d.total}</span> itu ujung paling ekstrem! Cuma ada <span class="num">${d.sameTotalCount}</span> cara dari <span class="num">${d.totalOutcomes.toLocaleString('id-ID')}</span> kemungkinan. Praktis cuma satu jalan bener, sisanya jalan buntu.`
    );
  } else if (d.sameTotalCount > d.totalOutcomes / 10) {
    chatC = chatPanel(
      'happy',
      'TYTO OVEREXPLAIN',
      `Ini zona paling rame! Ada <span class="num">${d.sameTotalCount}</span> cara menuju total <span class="num">${d.total}</span>. Di sekitar tengah, banyak jalur bertemu — makanya bentuk distribusinya kayak gunung.`
    );
  }

  let chatD = '';
  if (n >= 3) {
    if (n >= 6) {
      chatD = chatPanel(
        'wink',
        'TYTO OVEREXPLAIN',
        `Peluang minimal satu 6 udah <span class="num">${formatPct(d.atLeastOneSixProb)}</span>! Hampir <span class="num">7</span> dari <span class="num">10</span> kali lempar bakal muncul 6. Makin banyak dadu, makin susah ngindarin angka 6.`
      );
    } else if (n === 3) {
      chatD = chatPanel(
        'thinking',
        'TYTO OVEREXPLAIN',
        `Belum setengah, tapi hampir! <span class="num">42%</span> itu lumayan sering. Kuncinya dihitung dari kebalikannya: peluang tidak ada 6 sama sekali cuma <span class="num">(5/6)</span> pangkat <span class="num">3</span>.`
      );
    }
  }

  html += `
    <section class="story-card">
      ${tytoMiniSvg(tiny ? 'surprised' : 'happy', pickSpecificDialog(n, 'funfact'))}
      <span class="concept-tag">ruang sampel &amp; kejadian</span>
      <h3>KOMBINASI INI</h3>
      <div class="point-list">
        <div class="point"><span class="bullet"></span><span>Kamu dapat <strong>${roll.join('-')}</strong> — satu kejadian spesifik.</span></div>
        <div class="point"><span class="bullet b2"></span><span>Semua kemungkinan dari <span class="num">${n}</span> dadu: <strong>6<sup>${n}</sup> = ${d.totalOutcomes.toLocaleString('id-ID')}</strong>.</span></div>
        <div class="point"><span class="bullet b3"></span><span>Kejadian yang kamu dapat cuma <strong>1</strong> — ya itu tadi, ${roll.join('-')}.</span></div>
        <div class="point"><span class="bullet b4"></span><span>Jadi peluangnya ≈ <strong>${formatPctHuman(d.exactProbability)}</strong>.</span></div>
      </div>
      <div class="formula-box">P = 1 / 6<sup>${n}</sup> = 1 / ${d.totalOutcomes.toLocaleString('id-ID')} ≈ ${formatPct(d.exactProbability)}</div>
      ${chatA}
    </section>`;

  if (d.hasDuplicates) {
    html += `
      <section class="story-card">
        ${tytoMiniSvg('curious', pickSpecificDialog(n, 'tmi'))}
        <span class="concept-tag">permutasi &amp; multiset</span>
        <h3>ADA ANGKA YANG SAMA</h3>
        <div class="point-list">
          <div class="point"><span class="bullet b1"></span><span>Kamu dapat ${roll.join('-')}. Ada angka kembar, jadi susunannya bisa lebih dari satu.</span></div>
          <div class="point"><span class="bullet b2"></span><span>Total ada <strong>${d.multisetPermutations} cara susunan</strong> yang hasilnya sama persis.</span></div>
          <div class="point"><span class="bullet b3"></span><span>Peluang pola ini (urutan gak penting) ≈ <strong>${formatPctHuman(d.multisetProbability)}</strong>.</span></div>
        </div>
        <div class="formula-box">P = ${d.multisetPermutations} / ${d.totalOutcomes.toLocaleString('id-ID')} ≈ ${formatPct(d.multisetProbability)}</div>
        ${chatB}
      </section>`;
  }

  const orderedSample = sampleCombos(d.sameTotalOrdered, roll, 10);
  const multisetSample = sampleCombos(d.sameTotalMultisets, null, 10);
  const orderedHtml = buildComboHtml(orderedSample, roll, false);
  const multisetHtml = buildComboHtml(multisetSample, null, true);
  const btnLabel = d.sameTotalCount > 10
    ? `LIHAT ${Math.min(10, d.sameTotalCount)} CONTOH CARA (DARI ${d.sameTotalCount}) ▾`
    : `LIHAT ${d.sameTotalCount} CARANYA ▾`;

  html += `
    <section class="story-card">
      ${tytoMiniSvg('amazed', pickSpecificDialog(n, 'quiz'))}
      <span class="concept-tag">distribusi &amp; penjumlahan kejadian</span>
      <h3>TOTAL SAMA, JALAN BEDA</h3>
      <div class="point-list">
        <div class="point"><span class="bullet b1"></span><span>Total dadumu = <strong>${d.total}</strong>.</span></div>
        <div class="point"><span class="bullet b2"></span><span>Ada <strong>${d.sameTotalCount} cara lain</strong> dengan jumlah dadu sama yang totalnya juga ${d.total}.</span></div>
        <div class="point"><span class="bullet b3"></span><span>Urutan penting: ${d.sameTotalCount} cara → peluang <strong>${formatPctHuman(d.sameTotalProbability)}</strong>.</span></div>
        <div class="point"><span class="bullet b4"></span><span>Urutan gak penting: cuma <strong>${d.sameTotalMultisets.length} pola</strong>.</span></div>
      </div>
      <button class="expand-btn" id="expand-btn">${btnLabel}</button>
      <div class="combo-list" id="combo-list">
        <p>Urutan penting (contoh acak, maks. 10):</p>
        ${orderedHtml}
        <p>Urutan gak penting (${d.sameTotalMultisets.length} pola${d.sameTotalMultisets.length > 10 ? ', tampil 10 acak' : ''}):</p>
        ${multisetHtml}
      </div>
      <div class="formula-box">P(total = ${d.total}) = ${d.sameTotalCount} / ${d.totalOutcomes.toLocaleString('id-ID')} ≈ ${formatPct(d.sameTotalProbability)}</div>
      ${chatC}
    </section>`;

  if (n >= 3) {
    html += `
      <section class="story-card">
        ${tytoMiniSvg('wink', pickSpecificDialog(n, 'funfact'))}
        <span class="concept-tag">komplemen</span>
        <h3>SETIDAKNYA SATU</h3>
        <div class="point-list">
          <div class="point"><span class="bullet b1"></span><span>Kamu lempar <span class="num">${n}</span> dadu. Peluang dapat minimal satu angka 6?</span></div>
          <div class="point"><span class="bullet b2"></span><span>Gampangnya dihitung dari kebalikannya: peluang TIDAK dapat 6 = <strong>(5/6)<sup>${n}</sup></strong>.</span></div>
          <div class="point"><span class="bullet b3"></span><span>Jadi peluang dapat minimal satu 6 ≈ <strong>${formatPctHuman(d.atLeastOneSixProb)}</strong>.</span></div>
        </div>
        <div class="formula-box">P = 1 − (5/6)<sup>${n}</sup> ≈ ${formatPct(d.atLeastOneSixProb)}</div>
        ${chatD}
      </section>`;
  }

  area.innerHTML = html;
  const expandBtn = document.getElementById('expand-btn');
  if (expandBtn) {
    expandBtn.onclick = () => {
      const list = document.getElementById('combo-list');
      list.classList.toggle('open');
      expandBtn.textContent = list.classList.contains('open')
        ? 'SEMBUNYIKAN ▴'
        : btnLabel;
    };
  }
}

/* ===== LEMPAR ===== */
document.getElementById('roll-btn').onclick = () => {
  if (isRolling) return;
  isRolling = true;
  currentRoll = null;
  selectedHistoryId = null;
  tytoReact('rolling');
  renderHeaderTyto('amazed');
  showPeekHead('surprised');
  renderDice();
  document.getElementById('roll-btn').disabled = true;
  document.getElementById('roll-btn').textContent = 'MENGGULING...';
  document.getElementById('result-area').innerHTML = '';

  setTimeout(() => {
    const result = rollDice(diceCount);
    currentRoll = result;
    const rec = {
      id: 'r-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      dice: result,
      timestamp: Date.now(),
    };
    history.push(rec);
    saveHistory();
    updateHistoryBadge();
    isRolling = false;

    const derived = computeDerived(result);
    const tiny = isTinyProb(derived.exactProbability);
    const allSame = new Set(result).size === 1;

    if (tiny) {
      renderHeaderTyto('surprised');
      tytoSay(`Hampir nol! Tapi bukan nol — ${formatTinyPct(derived.exactProbability)}!`);
    } else if (allSame && result[0] === 6) {
      renderHeaderTyto('amazed');
      tytoSay('Wah, hoki banget!');
    } else if (derived.hasDuplicates) {
      renderHeaderTyto('curious');
      tytoSay('Ada yang kembar, tuh.');
    } else {
      renderHeaderTyto('happy');
      tytoSay('Unik banget, nih.');
    }

    document.getElementById('roll-btn').disabled = false;
    document.getElementById('roll-btn').textContent = 'LEMPAR!';
    renderDice();
    renderResult();
  }, 750);
};

/* ===== TOMBOL BALIK KE ATAS ===== */
const btnToTop = document.getElementById('btn-to-top');

window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    btnToTop.classList.add('show');
  } else {
    btnToTop.classList.remove('show');
  }
}, { passive: true });

btnToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderHeaderTyto('happy');
  tytoSay('Wus! Balik ke atas, yuk!');
});

/* ===== INIT ===== */
renderPills();
renderDice();
updateHistoryBadge();
