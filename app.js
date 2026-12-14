const slides = Array.from(document.querySelectorAll('.slide'));
let currentIdx = 0;

const POLL_CONFIG = {
  poll1: {
    storageKey: 'ptd_san_poll1_v1',
    items: [
      { id: 'hp', label: 'HP / Tablet', color: '#ffb800', sample: 24 },
      { id: 'laptop', label: 'Laptop', color: '#22a956', sample: 16 },
      { id: 'pc', label: 'Komputer Meja', color: '#0ea5e9', sample: 9 },
      { id: 'watch', label: 'Jam Pintar', color: '#f97316', sample: 6 },
    ],
  },
  poll2: {
    storageKey: 'ptd_san_poll2_v1',
    items: [
      { id: 'game', label: 'Game & Coding', color: '#f97316', sample: 18 },
      { id: 'ai', label: 'Robot & AI', color: '#8b5cf6', sample: 22 },
      { id: 'vr', label: 'Kacamata VR', color: '#0ea5e9', sample: 25 },
      { id: 'video', label: 'Video Belajar', color: '#22a956', sample: 14 },
    ],
  },
};

const pollState = {
  poll1: loadPoll('poll1'),
  poll2: loadPoll('poll2'),
};

function loadPoll(key) {
  const cfg = POLL_CONFIG[key];
  try {
    const raw = localStorage.getItem(cfg.storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (_) {}
  // Start with 0 so live polling in class can be filled directly!
  const init = {};
  cfg.items.forEach((it) => { init[it.id] = 0; });
  return init;
}

function savePoll(key) {
  try {
    localStorage.setItem(POLL_CONFIG[key].storageKey, JSON.stringify(pollState[key]));
  } catch (_) {}
}

function updatePollValue(key, id, deltaOrVal, isAbsolute = false) {
  const cur = Number(pollState[key][id] || 0);
  const next = isAbsolute ? Math.max(0, Number(deltaOrVal) || 0) : Math.max(0, cur + deltaOrVal);
  pollState[key][id] = next;
  savePoll(key);
  if (key === 'poll1') renderPoll1();
  else renderPoll2();
}

function resetPoll(key) {
  POLL_CONFIG[key].items.forEach((it) => { pollState[key][it.id] = 0; });
  savePoll(key);
  if (key === 'poll1') renderPoll1();
  else renderPoll2();
}

function samplePoll(key) {
  POLL_CONFIG[key].items.forEach((it) => { pollState[key][it.id] = it.sample; });
  savePoll(key);
  if (key === 'poll1') renderPoll1();
  else renderPoll2();
}

function renderPoll1() {
  const container = document.getElementById('poll1-container');
  if (!container) return;
  const items = POLL_CONFIG.poll1.items;
  const maxVal = Math.max(10, ...items.map((it) => pollState.poll1[it.id] || 0));

  container.innerHTML = items.map((it) => {
    const val = pollState.poll1[it.id] || 0;
    const pct = Math.min(100, Math.round((val / maxVal) * 100));
    return `
      <div class="poll-row">
        <div class="poll-label">${it.label}</div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${Math.max(pct, 8)}%; background:${it.color};">
            ${val}
          </div>
        </div>
        <div class="poll-ctrl">
          <button class="btn-step btn-minus" onclick="updatePollValue('poll1','${it.id}',-1)" aria-label="Kurangi ${it.label}">-</button>
          <input class="poll-input" type="number" min="0" value="${val}"
            onchange="updatePollValue('poll1','${it.id}',this.value,true)" aria-label="Jumlah ${it.label}" />
          <button class="btn-step btn-plus" onclick="updatePollValue('poll1','${it.id}',1)" aria-label="Tambah ${it.label}">+</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderPoll2() {
  const chart = document.getElementById('poll2-chart');
  const ctrls = document.getElementById('poll2-controls');
  if (!chart || !ctrls) return;

  const items = POLL_CONFIG.poll2.items;
  const maxVal = Math.max(10, ...items.map((it) => pollState.poll2[it.id] || 0));

  chart.innerHTML = items.map((it) => {
    const val = pollState.poll2[it.id] || 0;
    const pct = Math.min(100, Math.round((val / maxVal) * 100));
    return `
      <div class="col-item">
        <div class="col-val" style="color:${it.color};">${val}</div>
        <div class="col-bar-wrap">
          <div class="col-bar" style="height:${Math.max(pct, 4)}%; background:${it.color};"></div>
        </div>
        <div class="col-name">${it.label}</div>
      </div>
    `;
  }).join('');

  ctrls.innerHTML = items.map((it) => {
    const val = pollState.poll2[it.id] || 0;
    return `
      <div class="poll-row" style="grid-template-columns: 1fr auto;">
        <div class="poll-label" style="display:flex; align-items:center; gap:8px;">
          <span class="legend-dot" style="background:${it.color};"></span>
          ${it.label}
        </div>
        <div class="poll-ctrl">
          <button class="btn-step btn-minus" onclick="updatePollValue('poll2','${it.id}',-1)">-</button>
          <input class="poll-input" type="number" min="0" value="${val}"
            onchange="updatePollValue('poll2','${it.id}',this.value,true)" />
          <button class="btn-step btn-plus" onclick="updatePollValue('poll2','${it.id}',1)">+</button>
        </div>
      </div>
    `;
  }).join('');
}

function showSlide(index) {
  if (index < 0 || index >= slides.length) return;
  stopAllSpecVideos();
  stopCloudVideo();
  slides.forEach((s, i) => {
    s.classList.remove('active', 'prev');
    if (i === index) s.classList.add('active');
    else if (i < index) s.classList.add('prev');
  });
  currentIdx = index;
  document.getElementById('slide-counter').textContent = `${index + 1} / ${slides.length}`;
  document.getElementById('prev-btn').disabled = index === 0;
  document.getElementById('next-btn').disabled = index === slides.length - 1;
  renderOverview();
}

function nextSlide() {
  if (currentIdx < slides.length - 1) showSlide(currentIdx + 1);
}

function prevSlide() {
  if (currentIdx > 0) showSlide(currentIdx - 1);
}

function toggleOverview() {
  const modal = document.getElementById('overview-modal');
  modal.classList.toggle('open');
  renderOverview();
}

function renderOverview() {
  const grid = document.getElementById('overview-grid');
  if (!grid) return;
  grid.innerHTML = slides.map((s, i) => `
    <div class="overview-card ${i === currentIdx ? 'current' : ''}" onclick="showSlide(${i}); toggleOverview();">
      <div class="overview-num">SLIDE ${i + 1}</div>
      <div class="overview-title">${s.dataset.title || `Slide ${i + 1}`}</div>
    </div>
  `).join('');
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

document.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
    e.preventDefault();
    nextSlide();
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    prevSlide();
  } else if (e.key.toLowerCase() === 'f') {
    toggleFullscreen();
  } else if (e.key.toLowerCase() === 'g') {
    toggleOverview();
  } else if (e.key === 'Escape') {
    document.getElementById('overview-modal').classList.remove('open');
  }
});

// Touch swipe support
let touchStartX = 0;
document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });
document.addEventListener('touchend', (e) => {
  const diff = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(diff) > 60) {
    if (diff < 0) nextSlide();
    else prevSlide();
  }
}, { passive: true });

// Cheerful Confetti
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#22a956', '#ffb800', '#0ea5e9', '#f97316', '#8b5cf6', '#ec4899'];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height * 0.5,
    w: 8 + Math.random() * 8,
    h: 6 + Math.random() * 8,
    vx: (Math.random() - 0.5) * 4,
    vy: 3 + Math.random() * 5,
    rot: Math.random() * 360,
    vrot: (Math.random() - 0.5) * 10,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 160) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  tick();
}

// Slide 2: Interactive Guru vs Dosen & Hierarchy
function selectEduRole(role) {
  const cardGuru = document.getElementById('role-card-guru');
  const cardDosen = document.getElementById('role-card-dosen');
  const img = document.getElementById('edu-role-img');
  const caption = document.getElementById('edu-role-caption');
  const stepSd = document.getElementById('step-sd');
  const stepSmp = document.getElementById('step-smp');
  const stepSma = document.getElementById('step-sma');
  const stepKampus = document.getElementById('step-kampus');
  const pinFuture = document.getElementById('pin-future');
  const ladderTitle = document.getElementById('ladder-title');
  const ladderBanner = document.getElementById('ladder-banner');
  const ladderIcon = document.getElementById('ladder-icon');

  if (!cardGuru || !cardDosen) return;

  // Retrigger zoom animation on image
  img.style.animation = 'none';
  void img.offsetWidth;
  img.style.animation = 'zoomReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1)';

  if (role === 'guru') {
    cardGuru.classList.add('is-selected');
    cardDosen.classList.remove('is-selected');
    img.src = 'assets/images/guru_sd.jpg';
    img.alt = 'Ilustrasi Guru SD';
    caption.textContent = 'Bapak / Ibu Guru (Miss) mengajar dari SD, SMP, sampai SMA!';
    ladderTitle.textContent = 'Sekarang adik-adik di SD (Kelas 2) belajar bersama GURU!';
    ladderIcon.textContent = '🏫';
    ladderBanner.classList.remove('is-dosen');

    stepSd.classList.add('lit-guru');
    stepSmp.classList.add('lit-guru');
    stepSma.classList.add('lit-guru');
    stepKampus.classList.remove('lit-dosen');
    pinFuture.style.display = 'none';
  } else {
    cardDosen.classList.add('is-selected');
    cardGuru.classList.remove('is-selected');
    img.src = 'assets/images/dosen_kampus.jpg';
    img.alt = 'Ilustrasi Dosen di Kampus';
    caption.textContent = 'Nanti setelah lulus SMA (~10 tahun lagi), kakak-kakak kuliah diajar DOSEN!';
    ladderTitle.textContent = 'Setelah SD ➔ SMP ➔ SMA, baru ketemu DOSEN di Kampus!';
    ladderIcon.textContent = '🎓';
    ladderBanner.classList.add('is-dosen');

    stepSd.classList.remove('lit-guru');
    stepSmp.classList.remove('lit-guru');
    stepSma.classList.remove('lit-guru');
    stepKampus.classList.add('lit-dosen');
    pinFuture.style.display = 'inline-block';
  }
}

function stopAllSpecVideos() {
  document.querySelectorAll('.spec-card').forEach((c) => {
    c.classList.remove('is-playing');
    const vid = c.querySelector('video');
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
    const tag = c.querySelector('.spec-play-tag');
    if (tag) tag.textContent = '▶ Putar Video';
  });
}

// Slide 3: Toggle video playback on lecturer cards
function toggleSpecMotion(cardEl) {
  const wasPlaying = cardEl.classList.contains('is-playing');
  stopAllSpecVideos();
  if (!wasPlaying) {
    cardEl.classList.add('is-playing');
    const vid = cardEl.querySelector('video');
    if (vid) {
      vid.muted = false;
      vid.volume = 1.0;
      vid.currentTime = 0;
      vid.play().catch(() => {});
    }
    const tag = cardEl.querySelector('.spec-play-tag');
    if (tag) tag.textContent = '❚❚ Sedang Diputar';
  }
}

// Slide 4: Interactive Computer Parts
let currentCompPart = null;
function selectCompPart(part) {
  const media = document.getElementById('comp-stage-media');
  const caption = document.getElementById('comp-caption');
  const stage = document.getElementById('comp-stage');
  if (!media || !caption || !stage) return;

  document.querySelectorAll('.comp-card').forEach((c) => c.classList.remove('is-selected'));

  if (currentCompPart === part) {
    currentCompPart = null;
    stage.style.borderColor = 'var(--green-bright)';
    media.innerHTML = '<img src="assets/images/komputer_pintar.jpg" alt="Komputer pintar ramah anak" />';
    caption.textContent = 'Klik salah satu kartu di kanan untuk melihat bagiannya!';
    return;
  }

  currentCompPart = part;
  const activeCard = document.getElementById(`comp-card-${part}`);
  if (activeCard) activeCard.classList.add('is-selected');

  if (part === 'input') {
    stage.style.borderColor = 'var(--blue)';
    media.innerHTML = '<img src="assets/images/komputer_input.jpg" alt="Keyboard, Mouse, dan Kamera" />';
    caption.textContent = 'Keyboard untuk mengetik, Mouse untuk mengklik, Kamera untuk melihat!';
  } else if (part === 'monitor') {
    stage.style.borderColor = 'var(--orange)';
    media.innerHTML = '<img src="assets/images/komputer_monitor.jpg" alt="Layar Monitor Komputer" />';
    caption.textContent = 'Layar Monitor menampilkan gambar, kartun, dan game seru!';
  } else if (part === 'cpu') {
    stage.style.borderColor = 'var(--yellow)';
    media.innerHTML = `
      <div class="svg-scene" style="background: #fffbeb;">
        <svg viewBox="0 0 360 280" width="90%" height="90%" aria-label="Animasi Otak CPU">
          <g class="spin-slow" style="transform-origin: 75px 75px;">
            <circle cx="75" cy="75" r="28" fill="#fbbf24" stroke="#f59e0b" stroke-width="5" stroke-dasharray="10 6"/>
            <circle cx="75" cy="75" r="10" fill="#fffbeb"/>
          </g>
          <g class="spin-slow" style="transform-origin: 285px 205px;">
            <circle cx="285" cy="205" r="24" fill="#38bdf8" stroke="#0284c7" stroke-width="5" stroke-dasharray="9 5"/>
            <circle cx="285" cy="205" r="9" fill="#fffbeb"/>
          </g>
          <g class="pulse-beat" style="transform-origin: 180px 140px;">
            <rect x="110" y="70" width="140" height="140" rx="24" fill="#3b82f6" stroke="#1d4ed8" stroke-width="6"/>
            <rect x="130" y="90" width="100" height="100" rx="16" fill="#eff6ff"/>
            <path d="M180 105 C160 105 150 120 155 135 C148 142 152 160 168 162 L180 162 L180 105 Z" fill="#f472b6"/>
            <path d="M180 105 C200 105 210 120 205 135 C212 142 208 160 192 162 L180 162 L180 105 Z" fill="#ec4899"/>
            <path d="M175 122 L185 122 L179 138 L190 138 L173 160 L177 143 L168 143 Z" fill="#facc15"/>
          </g>
        </svg>
      </div>`;
    caption.textContent = 'CPU adalah Otak Komputer yang berpikir jutaan kali per detik!';
  } else if (part === 'speaker') {
    stage.style.borderColor = 'var(--purple)';
    media.innerHTML = `
      <div class="svg-scene" style="background: #f5f3ff;">
        <svg viewBox="0 0 360 280" width="90%" height="90%" aria-label="Animasi Speaker">
          <g class="note-float" style="animation-delay: 0s;">
            <text x="65" y="75" font-size="38" fill="#ec4899">&#9835;</text>
          </g>
          <g class="note-float" style="animation-delay: 0.6s;">
            <text x="265" y="70" font-size="42" fill="#0ea5e9">&#9834;</text>
          </g>
          <g class="note-float" style="animation-delay: 1.1s;">
            <text x="168" y="55" font-size="34" fill="#f97316">&#9835;</text>
          </g>
          <g class="pulse-beat" style="transform-origin: 120px 160px;">
            <rect x="75" y="95" width="90" height="135" rx="18" fill="#8b5cf6" stroke="#6d28d9" stroke-width="5"/>
            <circle cx="120" cy="132" r="18" fill="#ddd6fe"/>
            <circle cx="120" cy="185" r="28" fill="#4c1d95" stroke="#ddd6fe" stroke-width="5"/>
            <circle cx="120" cy="185" r="11" fill="#facc15"/>
          </g>
          <g class="pulse-beat" style="transform-origin: 240px 160px;">
            <rect x="195" y="95" width="90" height="135" rx="18" fill="#8b5cf6" stroke="#6d28d9" stroke-width="5"/>
            <circle cx="240" cy="132" r="18" fill="#ddd6fe"/>
            <circle cx="240" cy="185" r="28" fill="#4c1d95" stroke="#ddd6fe" stroke-width="5"/>
            <circle cx="240" cy="185" r="11" fill="#facc15"/>
          </g>
        </svg>
      </div>`;
    caption.textContent = 'Speaker mengeluarkan suara musik, cerita, & video call!';
  }
}

// Slide 6: Interactive Internet & Cloud Videos
let currentCloudKind = null;
function stopCloudVideo() {
  const media = document.getElementById('cloud-stage-media');
  const caption = document.getElementById('cloud-caption');
  const stage = document.getElementById('cloud-stage');
  if (!media) return;
  const oldVid = media.querySelector('video');
  if (oldVid) {
    oldVid.pause();
    oldVid.currentTime = 0;
  }
  currentCloudKind = null;
  document.querySelectorAll('.cloud-card').forEach((c) => c.classList.remove('is-selected'));
  if (stage) stage.style.borderColor = 'var(--blue)';
  media.innerHTML = '<img src="assets/images/internet_cloud.jpg" alt="Anak-anak terhubung ke awan digital" />';
  if (caption) caption.textContent = 'Klik salah satu kartu di kanan untuk memutar video penjelas!';
}

function toggleCloudVideo(kind) {
  const media = document.getElementById('cloud-stage-media');
  const caption = document.getElementById('cloud-caption');
  const stage = document.getElementById('cloud-stage');
  if (!media || !caption || !stage) return;

  if (currentCloudKind === kind) {
    stopCloudVideo();
    return;
  }

  stopCloudVideo();
  currentCloudKind = kind;
  const card = document.getElementById(`cloud-card-${kind}`);
  if (card) card.classList.add('is-selected');

  const src = kind === 'internet'
    ? 'assets/videos/Internet_explanation_for_kids_d1ba2350.mp4'
    : 'assets/videos/ilustrasi_khas_anak-anak_yang_menjelaskan_a6f5c055.mp4';

  stage.style.borderColor = kind === 'internet' ? 'var(--blue)' : 'var(--purple)';
  caption.textContent = kind === 'internet'
    ? 'Video: Bagaimana Internet menghubungkan kita semua!'
    : 'Video: Bagaimana Cloud menyimpan foto & buku di awan digital!';

  media.innerHTML = `<video src="${src}" controls playsinline loop style="width:100%;height:100%;object-fit:cover;border-radius:16px;"></video>`;
  const vid = media.querySelector('video');
  if (vid) {
    vid.muted = false;
    vid.volume = 1.0;
    vid.play().catch(() => {});
  }
}

// Slide 7: Coding for Kids Interactive Game
const CODING_LEVELS = {
  1: {
    cols: 5,
    rows: 4,
    start: { x: 0, y: 3 },
    goal: { x: 4, y: 0 },
    walls: [
      { x: 1, y: 3 }, { x: 1, y: 2 },
      { x: 3, y: 1 }, { x: 3, y: 2 },
    ],
  },
  2: {
    cols: 5,
    rows: 4,
    start: { x: 0, y: 0 },
    goal: { x: 4, y: 3 },
    walls: [
      { x: 1, y: 0 }, { x: 1, y: 1 },
      { x: 3, y: 1 }, { x: 3, y: 2 },
      { x: 1, y: 3 },
    ],
  },
};

const CMD_META = {
  up: { label: '⬆️ Atas', color: '#0ea5e9', dx: 0, dy: -1 },
  down: { label: '⬇️ Bawah', color: '#8b5cf6', dx: 0, dy: 1 },
  left: { label: '⬅️ Kiri', color: '#f97316', dx: -1, dy: 0 },
  right: { label: '➡️ Kanan', color: '#22a956', dx: 1, dy: 0 },
};

let codingLevel = 1;
let codeBlocks = [];
let robotPos = { ...CODING_LEVELS[1].start };
let visitedCells = new Set();
let isRunningCode = false;
let runningStepIdx = -1;

function setCodingLevel(lvl) {
  if (isRunningCode) return;
  codingLevel = lvl;
  document.getElementById('lvl1-btn').classList.toggle('accent', lvl === 1);
  document.getElementById('lvl2-btn').classList.toggle('accent', lvl === 2);
  codeBlocks = [];
  resetRobotPos();
  renderCodeQueue();
}

function addCodeBlock(cmd) {
  if (isRunningCode) return;
  if (codeBlocks.length >= 20) return;
  codeBlocks.push(cmd);
  renderCodeQueue();
}

function removeCodeBlock(idx) {
  if (isRunningCode) return;
  codeBlocks.splice(idx, 1);
  renderCodeQueue();
}

function popCodeBlock() {
  if (isRunningCode || codeBlocks.length === 0) return;
  codeBlocks.pop();
  renderCodeQueue();
}

function clearCodeBlocks() {
  if (isRunningCode) return;
  codeBlocks = [];
  resetRobotPos();
  renderCodeQueue();
}

function resetRobotPos() {
  if (isRunningCode) return;
  const lvl = CODING_LEVELS[codingLevel];
  robotPos = { ...lvl.start };
  visitedCells = new Set([`${robotPos.x},${robotPos.y}`]);
  runningStepIdx = -1;
  setCodeStatus('Susun blok arah di kiri, lalu tekan PLAY!', '');
  renderMaze();
  renderCodeQueue();
}

function setCodeStatus(msg, cls) {
  const el = document.getElementById('code-status');
  if (!el) return;
  el.textContent = msg;
  el.className = `code-status ${cls || ''}`.trim();
}

function renderCodeQueue() {
  const box = document.getElementById('code-queue');
  const countEl = document.getElementById('code-count');
  if (!box) return;
  if (countEl) countEl.textContent = codeBlocks.length;

  if (codeBlocks.length === 0) {
    box.innerHTML = '<span style="color:#94a3b8; font-weight:700; font-size:clamp(12px,1.15vw,16px); margin:auto;">Belum ada blok. Klik tombol arah di atas ya!</span>';
    return;
  }

  box.innerHTML = codeBlocks.map((cmd, idx) => {
    const meta = CMD_META[cmd];
    const activeCls = idx === runningStepIdx ? 'is-running' : '';
    return `<span class="queue-chip ${activeCls}" style="background:${meta.color};" onclick="removeCodeBlock(${idx})" title="Klik untuk hapus">${idx + 1}. ${meta.label}</span>`;
  }).join('');
}

function renderMaze(hitWall = false) {
  const grid = document.getElementById('maze-grid');
  if (!grid) return;
  const lvl = CODING_LEVELS[codingLevel];
  const cells = [];

  for (let y = 0; y < lvl.rows; y++) {
    for (let x = 0; x < lvl.cols; x++) {
      const isStart = x === lvl.start.x && y === lvl.start.y;
      const isGoal = x === lvl.goal.x && y === lvl.goal.y;
      const isWall = lvl.walls.some((w) => w.x === x && w.y === y);
      const isRobot = x === robotPos.x && y === robotPos.y;
      const isVisited = visitedCells.has(`${x},${y}`);

      let cls = 'maze-cell';
      if (isStart) cls += ' is-start';
      if (isGoal) cls += ' is-goal';
      if (isWall) cls += ' is-wall';
      else if (isVisited) cls += ' is-visited';

      let content = '';
      if (isRobot) {
        content = `<span class="robot-token ${hitWall ? 'shake' : ''}">🤖</span>`;
      } else if (isGoal) {
        content = '⭐';
      } else if (isWall) {
        content = '🪨';
      } else if (isStart) {
        content = '<span style="font-size:clamp(10px,1vw,14px); font-family:var(--font-head); color:#0369a1;">START</span>';
      }
      cells.push(`<div class="${cls}">${content}</div>`);
    }
  }
  grid.innerHTML = cells.join('');
}

async function runCodeBlocks() {
  if (isRunningCode) return;
  if (codeBlocks.length === 0) {
    setCodeStatus('Tambahkan minimal 1 blok perintah dulu ya!', 'oops');
    return;
  }

  const lvl = CODING_LEVELS[codingLevel];
  isRunningCode = true;
  document.getElementById('play-code-btn').disabled = true;
  robotPos = { ...lvl.start };
  visitedCells = new Set([`${robotPos.x},${robotPos.y}`]);
  runningStepIdx = -1;
  renderMaze();
  setCodeStatus('Robot mulai berjalan...', '');

  for (let i = 0; i < codeBlocks.length; i++) {
    runningStepIdx = i;
    renderCodeQueue();
    await new Promise((r) => setTimeout(r, 450));

    const step = CMD_META[codeBlocks[i]];
    const nx = robotPos.x + step.dx;
    const ny = robotPos.y + step.dy;

    const outOfBounds = nx < 0 || nx >= lvl.cols || ny < 0 || ny >= lvl.rows;
    const hitRock = lvl.walls.some((w) => w.x === nx && w.y === ny);

    if (outOfBounds || hitRock) {
      renderMaze(true);
      setCodeStatus('Ups! Nabrak rintangan 🪨! Coba ubah bloknya ya!', 'oops');
      isRunningCode = false;
      runningStepIdx = -1;
      renderCodeQueue();
      document.getElementById('play-code-btn').disabled = false;
      return;
    }

    robotPos = { x: nx, y: ny };
    visitedCells.add(`${nx},${ny}`);
    renderMaze();

    if (nx === lvl.goal.x && ny === lvl.goal.y) {
      setCodeStatus('HOREE! Robot sampai ke Bintang! 🎉⭐', 'win');
      launchConfetti();
      isRunningCode = false;
      runningStepIdx = -1;
      renderCodeQueue();
      document.getElementById('play-code-btn').disabled = false;
      return;
    }
  }

  setCodeStatus('Hampir sampai! Tambah blok lagi agar sampai ke ⭐!', 'oops');
  isRunningCode = false;
  runningStepIdx = -1;
  renderCodeQueue();
  document.getElementById('play-code-btn').disabled = false;
}

// Slide 8: AI Voice Mimic & Robot Speech Game
let aiRecorder = null;
let aiAudioChunks = [];
let aiRecordedUrl = null;
let aiIsRecording = false;
let aiActiveAudio = null;

function setAiStatus(msg, mode = '') {
  const stage = document.getElementById('ai-stage');
  const status = document.getElementById('ai-status');
  if (stage) {
    stage.classList.remove('is-recording', 'is-speaking');
    if (mode === 'recording') stage.classList.add('is-recording');
    if (mode === 'speaking') stage.classList.add('is-speaking');
  }
  if (status) status.textContent = msg;
}

async function toggleAiRecord() {
  const recBtn = document.getElementById('ai-rec-btn');
  if (aiIsRecording && aiRecorder) {
    aiRecorder.stop();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setAiStatus('Mikrofon butuh HTTPS (Vercel) atau localhost ya, Pak!');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    aiAudioChunks = [];
    aiRecorder = new MediaRecorder(stream);

    aiRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) aiAudioChunks.push(e.data);
    };

    aiRecorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      aiIsRecording = false;
      if (recBtn) {
        recBtn.classList.remove('recording');
        recBtn.textContent = '🎤 Rekam Lagi';
      }
      const blob = new Blob(aiAudioChunks, { type: aiRecorder.mimeType || 'audio/webm' });
      if (aiRecordedUrl) URL.revokeObjectURL(aiRecordedUrl);
      aiRecordedUrl = URL.createObjectURL(blob);

      ['ai-play-cute', 'ai-play-giant', 'ai-play-norm'].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.disabled = false;
      });
      setAiStatus('Suara tersimpan! Pilih gaya Robot untuk memutar!');
    };

    aiRecorder.start();
    aiIsRecording = true;
    if (recBtn) {
      recBtn.classList.add('recording');
      recBtn.textContent = '⏹️ Stop Rekam';
    }
    setAiStatus('Sedang merekam... Ayo sapa Robotnya!', 'recording');
  } catch (err) {
    setAiStatus('Izin mikrofon ditolak/tidak tersedia. Cek izin browser ya!');
  }
}

function playAiMimic(rate) {
  if (!aiRecordedUrl) return;
  if (aiActiveAudio) {
    aiActiveAudio.pause();
    aiActiveAudio = null;
  }
  const audio = new Audio(aiRecordedUrl);
  audio.playbackRate = rate;
  if ('preservesPitch' in audio) audio.preservesPitch = false;
  if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = false;
  aiActiveAudio = audio;

  const label = rate > 1.1 ? 'Robot Imut' : rate < 0.9 ? 'Robot Besar' : 'Suara Asli';
  setAiStatus(`🤖 Memutar suara ala ${label}...`, 'speaking');
  audio.onended = () => setAiStatus('Selesai! Mau coba rekam suara anak lain?');
  audio.play().catch(() => setAiStatus('Gagal memutar audio.'));
}

function robotSpeak(text) {
  if (!('speechSynthesis' in window)) {
    setAiStatus(`🤖 Robot berkata: "${text}"`);
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'id-ID';
  utter.pitch = 1.15;
  utter.rate = 0.98;
  utter.onstart = () => setAiStatus(`🤖 "${text}"`, 'speaking');
  utter.onend = () => setAiStatus('Ayo rekam suaramu atau tanya Robot lagi!');
  window.speechSynthesis.speak(utter);
}

// Slide 9: Interactive VR Magic Goggles Portal
let currentVrWorld = null;

function exitVrWorld() {
  const media = document.getElementById('vr-stage-media');
  const caption = document.getElementById('vr-caption');
  const stage = document.getElementById('vr-stage');
  currentVrWorld = null;
  document.querySelectorAll('.vr-card').forEach((c) => c.classList.remove('is-selected'));
  if (stage) stage.style.borderColor = 'var(--blue)';
  if (media) media.innerHTML = '<img src="assets/images/vr_dunia.jpg" alt="Anak-anak memakai kacamata VR" />';
  if (caption) caption.textContent = 'Klik salah satu tujuan di kiri untuk memakai Kacamata VR!';
}

function enterVrWorld(world) {
  if (currentVrWorld === world) {
    exitVrWorld();
    return;
  }
  currentVrWorld = world;
  document.querySelectorAll('.vr-card').forEach((c) => c.classList.remove('is-selected'));
  const card = document.getElementById(`vr-card-${world}`);
  if (card) card.classList.add('is-selected');

  const media = document.getElementById('vr-stage-media');
  const caption = document.getElementById('vr-caption');
  const stage = document.getElementById('vr-stage');
  if (!media || !caption || !stage) return;

  const worlds = {
    dino: {
      border: 'var(--green-bright)',
      bg: 'linear-gradient(180deg, #7dd3fc 0%, #bbf7d0 58%, #15803d 100%)',
      title: 'VR: Hutan Dinosaurus (Toleh Kiri & Kanan!)',
      cap: 'Ayo toleh kiri & kanan! Ada Bayi Dino di kiri dan T-Rex di kanan!',
      say: 'Wuuush! Selamat datang di Hutan Dinosaurus! Ayo toleh ke kiri dan ke kanan!',
      l1: '<span class="vr-obj" style="top:14%;left:18%;font-size:52px;">☁️</span><span class="vr-obj" style="top:12%;left:48%;font-size:54px;">☀️</span><span class="vr-obj" style="top:16%;right:16%;font-size:74px;">🌋</span>',
      l2: '<span class="vr-obj" style="bottom:20%;left:12%;font-size:66px;">🌴</span><span class="vr-obj" style="bottom:22%;left:48%;font-size:56px;">🌿</span><span class="vr-obj" style="bottom:18%;right:12%;font-size:68px;">🌴</span><span class="vr-obj vr-float-slow" style="top:28%;left:46%;font-size:38px;">🦋</span><span class="vr-obj vr-float-slow" style="top:26%;right:22%;font-size:44px;">🦜</span>',
      l3: '<span class="vr-obj vr-float-slow" style="bottom:16%;left:16%;font-size:72px;">🥚🦕</span><span class="vr-obj vr-swim" style="bottom:16%;left:44%;font-size:105px;">🦕</span><span class="vr-obj vr-float-slow" style="bottom:15%;right:15%;font-size:96px;">🦖</span>',
    },
    space: {
      border: 'var(--purple)',
      bg: 'radial-gradient(circle at 50% 35%, #312e81 0%, #0f172a 70%, #020617 100%)',
      title: 'VR: Luar Angkasa (Toleh Kiri & Kanan!)',
      cap: 'Ayo toleh kiri ada Alien UFO, tengah ada Saturnus, kanan ada Bumi & Roket!',
      say: 'Wuuush! Kita meluncur ke Luar Angkasa! Coba toleh ke kiri dan ke kanan!',
      l1: '<span class="vr-obj" style="top:16%;left:18%;font-size:30px;">✨</span><span class="vr-obj" style="top:20%;left:50%;font-size:28px;">⭐</span><span class="vr-obj" style="top:18%;right:18%;font-size:30px;">🌟</span><span class="vr-obj" style="bottom:22%;left:28%;font-size:26px;">✨</span>',
      l2: '<span class="vr-obj" style="bottom:22%;left:16%;font-size:56px;">🌕</span><span class="vr-obj vr-float-slow" style="top:22%;left:44%;font-size:116px;">🪐</span><span class="vr-obj vr-float-slow" style="bottom:24%;right:16%;font-size:72px;">🌍</span>',
      l3: '<span class="vr-obj vr-swim" style="top:28%;left:14%;font-size:76px;">🛸👾</span><span class="vr-obj vr-float-slow" style="bottom:18%;left:47%;font-size:76px;">👨‍🚀</span><span class="vr-obj vr-swim" style="top:26%;right:15%;font-size:82px;">🚀</span>',
    },
    ocean: {
      border: 'var(--orange)',
      bg: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 48%, #0c4a6e 100%)',
      title: 'VR: Bawah Laut (Toleh Kiri & Kanan!)',
      cap: 'Toleh kiri ada Gurita & Kepiting, tengah Ikan Paus, kanan Lumba-lumba!',
      say: 'Byuuur! Ayo menyelam di bawah laut! Coba toleh ke kiri dan ke kanan!',
      l1: '<span class="vr-obj" style="top:14%;left:18%;font-size:32px;">🫧</span><span class="vr-obj" style="top:22%;left:48%;font-size:36px;">🫧</span><span class="vr-obj" style="top:16%;right:20%;font-size:32px;">🫧</span><span class="vr-obj" style="bottom:10%;left:14%;font-size:54px;">🪸</span><span class="vr-obj" style="bottom:10%;right:14%;font-size:58px;">🪸</span>',
      l2: '<span class="vr-obj vr-swim" style="bottom:18%;left:15%;font-size:66px;">🐙🦀</span><span class="vr-obj vr-swim" style="top:26%;left:26%;font-size:50px;">🐠</span><span class="vr-obj vr-float-slow" style="top:26%;right:24%;font-size:52px;">🪼</span>',
      l3: '<span class="vr-obj vr-swim" style="top:38%;left:42%;font-size:115px;">🐋</span><span class="vr-obj vr-swim" style="bottom:20%;right:14%;font-size:86px;">🐬</span>',
    },
  };

  const w = worlds[world];
  stage.style.borderColor = w.border;
  caption.textContent = w.cap;

  media.innerHTML = `
    <div class="vr-goggles" id="vr-goggles" style="background:${w.bg};">
      <div class="vr-visor-hud">
        <span class="vr-hud-pill">${w.title}</span>
        <div class="vr-hud-actions">
          <button class="vr-fs-btn" id="vr-fs-btn" onclick="event.stopPropagation(); toggleVrFullscreen();">&#9974; Layar Penuh VR</button>
          <button class="vr-exit-btn" onclick="event.stopPropagation(); if(document.fullscreenElement) document.exitFullscreen(); exitVrWorld();">Keluar VR</button>
        </div>
      </div>
      <div class="vr-layer" data-depth="75">${w.l1}</div>
      <div class="vr-layer" data-depth="150">${w.l2}</div>
      <div class="vr-layer" data-depth="230">${w.l3}</div>
    </div>
  `;

  const goggles = document.getElementById('vr-goggles');
  const moveLayers = (clientX, clientY) => {
    const rect = goggles.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
    goggles.querySelectorAll('.vr-layer').forEach((layer) => {
      const depth = Number(layer.dataset.depth || 120);
      layer.style.transform = `translate(${-nx * depth}px, ${-ny * (depth * 0.45)}px)`;
    });
  };
  goggles.addEventListener('mousemove', (e) => moveLayers(e.clientX, e.clientY));
  goggles.addEventListener('touchmove', (e) => {
    if (e.touches[0]) moveLayers(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(w.say);
    u.lang = 'id-ID';
    u.pitch = 1.15;
    window.speechSynthesis.speak(u);
  }
}

function toggleVrFullscreen() {
  const goggles = document.getElementById('vr-goggles');
  const btn = document.getElementById('vr-fs-btn');
  if (!goggles) return;
  if (!document.fullscreenElement) {
    goggles.requestFullscreen().then(() => {
      if (btn) btn.textContent = '✕ Tutup Layar Penuh';
    }).catch(() => {});
  } else {
    document.exitFullscreen().then(() => {
      if (btn) btn.textContent = '⛶ Layar Penuh VR';
    }).catch(() => {});
  }
}

// Initialize
renderPoll1();
renderPoll2();
selectEduRole('guru');
setCodingLevel(1);
showSlide(0);
