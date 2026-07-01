/* ============================================
   Himmu Typing — app.js
   Core typing engine + UI logic
   ============================================ */

'use strict';

/* ── INTRO SCREEN ── */
(function initIntro() {
  const intro = document.getElementById('intro-screen');
  const enterBtn = document.getElementById('intro-enter');
  let dismissed = false;

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    intro.classList.add('hidden');
    document.removeEventListener('keydown', onEnterKey);
  }
  function onEnterKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopImmediatePropagation();
      dismiss();
    }
  }

  enterBtn.addEventListener('click', dismiss);
  document.addEventListener('keydown', onEnterKey, true);
  const socialLinks = document.getElementById('intro-social');
  if (socialLinks) {
    socialLinks.addEventListener('click', e => e.stopPropagation());
  }
})();

/* ══════════════════════════════════════
   WORD BANKS
══════════════════════════════════════ */
const WORD_BANKS = {
  easy: [
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was',
    'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now',
    'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she',
    'too', 'use', 'big', 'cat', 'dog', 'eat', 'fly', 'fun', 'got', 'hat', 'ice', 'job',
    'key', 'lip', 'map', 'net', 'owl', 'pig', 'run', 'sun', 'top', 'van', 'win', 'yes',
    'zip', 'add', 'age', 'ago', 'aim', 'air', 'arm', 'art', 'ask', 'bag', 'ban', 'bar',
    'bat', 'bay', 'bed', 'bit', 'box', 'bus', 'buy', 'car', 'cut', 'dry', 'due', 'ear',
    'egg', 'eye', 'far', 'fee', 'few', 'fix', 'fog', 'gap', 'gas', 'gig', 'gym', 'hit'
  ],
  medium: [
    'computer', 'keyboard', 'program', 'function', 'variable', 'constant', 'string',
    'boolean', 'integer', 'object', 'method', 'return', 'import', 'export', 'module',
    'library', 'package', 'version', 'release', 'update', 'install', 'configure',
    'terminal', 'console', 'server', 'client', 'request', 'response', 'database',
    'password', 'encrypt', 'decrypt', 'security', 'network', 'browser', 'window',
    'document', 'element', 'attribute', 'property', 'selector', 'stylesheet', 'script',
    'language', 'framework', 'component', 'interface', 'abstract', 'implement',
    'algorithm', 'recursion', 'iteration', 'parameter', 'argument', 'callback',
    'promise', 'async', 'await', 'timeout', 'interval', 'storage', 'session', 'cookie'
  ],
  hard: [
    'authentication', 'authorization', 'polymorphism', 'encapsulation', 'inheritance',
    'abstraction', 'microservices', 'containerization', 'orchestration', 'infrastructure',
    'cryptography', 'asymmetric', 'synchronization', 'parallelization', 'virtualization',
    'deserialize', 'middleware', 'dependency', 'configuration', 'implementation',
    'interpolation', 'concatenation', 'benchmarking', 'optimization', 'obfuscation',
    'idempotency', 'throughput', 'availability', 'reliability', 'scalability',
    'extensibility', 'maintainability', 'documentation', 'vulnerability', 'exploitation',
    'penetration', 'reconnaissance', 'exfiltration', 'decentralized', 'deterministic',
    'probabilistic', 'heuristic', 'refactoring', 'debugging', 'continuous'
  ],
  quotes: [
    'The only way to do great work is to love what you do.',
    'In the middle of every difficulty lies opportunity.',
    'Code is like humor. When you have to explain it, it is bad.',
    'First, solve the problem. Then, write the code.',
    'Simplicity is the soul of efficiency.',
    'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    'Talk is cheap. Show me the code.',
    'The best error message is the one that never shows up.',
    'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.',
    'It is not enough for code to work.'
  ]
};

/* ══════════════════════════════════════
   GRADE SYSTEM
══════════════════════════════════════ */
const GRADES = [
  { min: 100, label: '⚡ Lightning', msg: 'Top 1% typist — phenomenal!' },
  { min: 80, label: '🔥 Expert', msg: 'Blazing fast — impressive speed!' },
  { min: 60, label: '✦ Advanced', msg: 'Well above average. Great work!' },
  { min: 45, label: '▲ Proficient', msg: 'Above average. Keep pushing!' },
  { min: 30, label: '● Intermediate', msg: 'Solid foundation. Practice daily!' },
  { min: 0, label: '○ Beginner', msg: 'You are building muscle memory!' }
];

function getGrade(wpm) {
  return GRADES.find(g => wpm >= g.min) || GRADES[GRADES.length - 1];
}

/* ══════════════════════════════════════
   STATE
══════════════════════════════════════ */
const State = {
  timeLimit: 30,
  mode: 'medium',
  charSpans: [],
  cursorIdx: 0,
  correctChars: 0,
  totalTyped: 0,
  errors: 0,
  running: false,
  started: false,
  done: false,
  timeLeft: 30,
  intervalId: null,
  history: JSON.parse(localStorage.getItem('tm_history') || '[]'),
  isQuoteMode: false,
  quoteText: ''
};

/* ══════════════════════════════════════
   DOM REFS
══════════════════════════════════════ */
const $ = id => document.getElementById(id);

const EL = {
  output: $('text-output'),
  hiddenInput: $('hidden-input'),
  idleOverlay: $('idle-overlay'),
  timerNum: $('timer-num'),
  timerBar: $('timer-bar'),
  wpmVal: $('wpm-val'),
  accVal: $('acc-val'),
  errVal: $('err-val'),
  charVal: $('char-val'),
  wpmCard: $('wpm-card'),
  progressFill: $('progress-fill'),
  progressPct: $('progress-pct'),
  modal: $('result-modal'),
  resWpm: $('res-wpm'),
  resAcc: $('res-acc'),
  resErr: $('res-err'),
  resChars: $('res-chars'),
  resGrade: $('res-grade'),
  histBody: $('hist-body'),
  timeTabs: $('time-tabs'),
  modeTabs: $('mode-tabs'),
  typingCard: $('typing-card'),
};

/* ══════════════════════════════════════
   TEXT GENERATION
══════════════════════════════════════ */
function randomFrom(arr, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(arr[Math.floor(Math.random() * arr.length)]);
  return out;
}

function generateText() {
  if (State.mode === 'quotes') {
    const bank = WORD_BANKS.quotes;
    State.isQuoteMode = true;
    State.quoteText = bank[Math.floor(Math.random() * bank.length)];
    return State.quoteText;
  }
  State.isQuoteMode = false;
  const bank = WORD_BANKS[State.mode] || WORD_BANKS.medium;
  return randomFrom(bank, 80).join(' ');
}

/* ══════════════════════════════════════
   BUILD CHARACTER SPANS
══════════════════════════════════════ */
function buildDisplay(text) {
  EL.output.innerHTML = '';
  State.charSpans = [];

  const words = text.split(' ');

  words.forEach((word, wIdx) => {
    const wordWrap = document.createElement('span');
    wordWrap.classList.add('word');

    word.split('').forEach((ch) => {
      const span = document.createElement('span');
      span.classList.add('ch', 'pending');
      span.textContent = ch;
      span.dataset.char = ch;
      wordWrap.appendChild(span);
      State.charSpans.push(span);
    });

    EL.output.appendChild(wordWrap);

    // Add a breakable space between words (not after the last word)
    if (wIdx < words.length - 1) {
      const spaceSpan = document.createElement('span');
      spaceSpan.classList.add('ch', 'pending', 'space-ch');
      spaceSpan.textContent = ' ';
      spaceSpan.dataset.char = ' ';
      EL.output.appendChild(spaceSpan);
      State.charSpans.push(spaceSpan);
    }
  });

  setCursor(0);
}

function setCursor(idx) {
  State.charSpans.forEach(s => s.classList.remove('cursor'));
  if (idx < State.charSpans.length) {
    State.charSpans[idx].classList.add('cursor');
  }
}

/* ══════════════════════════════════════
   INIT / RESET
══════════════════════════════════════ */
function init() {
  clearInterval(State.intervalId);
  Object.assign(State, {
    cursorIdx: 0,
    correctChars: 0,
    totalTyped: 0,
    errors: 0,
    running: false,
    started: false,
    done: false,
    timeLeft: State.timeLimit
  });

  EL.hiddenInput.value = '';
  EL.idleOverlay.classList.remove('hidden');
  EL.wpmCard.classList.remove('lit');

  buildDisplay(generateText());
  updateTimerUI();
  updateStats();
  updateProgress(0);
  renderHistory();
  focusInput();
}

/* ══════════════════════════════════════
   TIMER
══════════════════════════════════════ */
function startTimer() {
  State.running = true;
  State.started = true;
  EL.idleOverlay.classList.add('hidden');
  EL.wpmCard.classList.add('lit');

  State.intervalId = setInterval(() => {
    State.timeLeft--;
    updateTimerUI();
    updateStats();
    if (State.timeLeft <= 0) finishTest();
  }, 1000);
}

function updateTimerUI() {
  EL.timerNum.textContent = State.timeLeft;
  const pct = (State.timeLeft / State.timeLimit) * 100;
  EL.timerBar.style.width = pct + '%';

  const urgent = State.timeLeft <= Math.ceil(State.timeLimit * 0.2);
  EL.timerNum.classList.toggle('urgent', urgent);
  EL.timerBar.classList.toggle('urgent', urgent);
}

/* ══════════════════════════════════════
   STATS
══════════════════════════════════════ */
function updateStats() {
  const elapsed = Math.max(1, State.timeLimit - State.timeLeft);
  const wpm = Math.round((State.correctChars / 5) / (elapsed / 60));
  const acc = State.totalTyped > 0
    ? Math.round(((State.totalTyped - State.errors) / State.totalTyped) * 100)
    : 100;

  EL.wpmVal.textContent = State.started ? wpm : 0;
  EL.accVal.textContent = acc + '%';
  EL.errVal.textContent = State.errors;
  EL.charVal.textContent = State.totalTyped;
}

function updateProgress(idx) {
  const pct = State.charSpans.length
    ? Math.round((idx / State.charSpans.length) * 100)
    : 0;
  EL.progressFill.style.width = pct + '%';
  EL.progressPct.textContent = pct + '%';
}

/* ══════════════════════════════════════
   TYPING ENGINE
══════════════════════════════════════ */
EL.hiddenInput.addEventListener('keydown', onKeydown);
EL.hiddenInput.addEventListener('input', onInput);

function onKeydown(e) {
  if (State.done) return;

  if (e.key === 'Tab') { e.preventDefault(); init(); return; }
  if (e.key === 'Escape') { e.preventDefault(); init(); return; }

  if (e.key === 'Backspace') {
    e.preventDefault();
    if (State.cursorIdx > 0) {
      State.cursorIdx--;
      const span = State.charSpans[State.cursorIdx];
      span.classList.remove('correct', 'incorrect', 'cursor');
      span.classList.add('pending');
      setCursor(State.cursorIdx);
      updateProgress(State.cursorIdx);
    }
    EL.hiddenInput.value = '';
    return;
  }
}

function onInput(e) {
  if (State.done) return;
  const raw = EL.hiddenInput.value;
  if (!raw) return;
  const ch = raw[raw.length - 1];
  EL.hiddenInput.value = '';

  if (State.cursorIdx >= State.charSpans.length) return;
  if (!State.running) startTimer();

  const expected = State.charSpans[State.cursorIdx].dataset.char;
  State.totalTyped++;

  const span = State.charSpans[State.cursorIdx];
  span.classList.remove('pending', 'cursor');

  if (ch === expected) {
    span.classList.add('correct');
    State.correctChars++;
  } else {
    span.classList.add('incorrect');
    State.errors++;
    flashError();
  }

  State.cursorIdx++;
  setCursor(State.cursorIdx);
  updateProgress(State.cursorIdx);
  updateStats();

  if (State.cursorIdx < State.charSpans.length) {
    State.charSpans[State.cursorIdx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  if (State.cursorIdx >= State.charSpans.length) finishTest();
}

function flashError() {
  EL.typingCard.style.borderColor = 'var(--red-err)';
  setTimeout(() => { EL.typingCard.style.borderColor = ''; }, 160);
}

/* ══════════════════════════════════════
   FINISH
══════════════════════════════════════ */
function finishTest() {
  clearInterval(State.intervalId);
  State.running = false;
  State.done = true;

  const elapsed = Math.max(1, State.timeLimit - State.timeLeft);
  const wpm = Math.round((State.correctChars / 5) / (elapsed / 60));
  const acc = State.totalTyped > 0
    ? Math.round(((State.totalTyped - State.errors) / State.totalTyped) * 100)
    : 100;
  const grade = getGrade(wpm);

  const entry = {
    wpm, acc,
    errors: State.errors,
    chars: State.totalTyped,
    mode: State.mode,
    time: State.timeLimit,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    ts: Date.now()
  };
  State.history.unshift(entry);
  State.history = State.history.slice(0, 10);
  localStorage.setItem('tm_history', JSON.stringify(State.history));

  EL.resWpm.textContent = wpm;
  EL.resAcc.textContent = acc + '%';
  EL.resErr.textContent = State.errors;
  EL.resChars.textContent = State.totalTyped;
  EL.resGrade.innerHTML = `<span>${grade.label}</span><span style="color:var(--text-dim)">${grade.msg}</span>`;

  setTimeout(() => {
    EL.modal.classList.add('show');
    renderHistory();
  }, 500);
}

/* ══════════════════════════════════════
   HISTORY TABLE
══════════════════════════════════════ */
function renderHistory() {
  if (!EL.histBody) return;
  if (State.history.length === 0) {
    EL.histBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-dim);padding:20px">No runs yet — complete a test!</td></tr>`;
    return;
  }

  const sorted = [...State.history].sort((a, b) => b.wpm - a.wpm);
  const rankMap = new Map(sorted.map((e, i) => [e.ts, i + 1]));

  EL.histBody.innerHTML = State.history.slice(0, 8).map(e => {
    const rank = rankMap.get(e.ts);
    const cls = rank <= 3 ? `rank-${rank}` : 'rank-other';
    return `
      <tr>
        <td><span class="rank-badge ${cls}">${rank}</span></td>
        <td style="color:var(--amber);font-weight:700">${e.wpm}</td>
        <td style="color:var(--green-ok)">${e.acc}%</td>
        <td style="color:var(--red-err)">${e.errors}</td>
        <td>${e.mode}</td>
        <td style="color:var(--text-dim)">${e.date}</td>
      </tr>`;
  }).join('');
}

/* ══════════════════════════════════════
   UI CONTROLS
══════════════════════════════════════ */
function focusInput() {
  EL.hiddenInput.focus({ preventScroll: true });
}

EL.timeTabs.querySelectorAll('.pill').forEach(btn => {
  btn.addEventListener('click', () => {
    EL.timeTabs.querySelectorAll('.pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    State.timeLimit = parseInt(btn.dataset.time);
    init();
  });
});

EL.modeTabs.querySelectorAll('.mode-chip').forEach(btn => {
  btn.addEventListener('click', () => {
    EL.modeTabs.querySelectorAll('.mode-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    State.mode = btn.dataset.mode;
    init();
  });
});

EL.typingCard.addEventListener('click', focusInput);

document.addEventListener('keydown', e => {
  const blocked = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Meta', 'Control', 'Alt'];
  if (!blocked.includes(e.key) && document.activeElement !== EL.hiddenInput) {
    focusInput();
  }
});

$('btn-restart').addEventListener('click', init);
$('btn-newtext').addEventListener('click', init);
$('btn-retry').addEventListener('click', () => { closeModal(); init(); });
$('btn-newtext2').addEventListener('click', () => { closeModal(); init(); });
$('modal-close').addEventListener('click', closeModal);
$('btn-clear-hist').addEventListener('click', () => {
  State.history = [];
  localStorage.removeItem('tm_history');
  renderHistory();
});

EL.modal.addEventListener('click', e => {
  if (e.target === EL.modal) closeModal();
});

function closeModal() {
  EL.modal.classList.remove('show');
}

/* ══════════════════════════════════════
   BOOT
══════════════════════════════════════ */
init();
