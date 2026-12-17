const STATE = JSON.parse(localStorage.getItem('lz_state')) || {
  balance: 1000, table: 'neon-glass', neon: '#a855f7', bright: 100,
  sound: true, music: true, aiLevel: 'medium',
  stats: { wins: 0, games: 0, beatHardAI: false, beatFriend: false, playedGames: [] },
  ownedItems: ['default'], activeBadge: '🎲'
};

function saveState() {
  localStorage.setItem('lz_state', JSON.stringify(STATE));
  document.getElementById('balanceVal').textContent = STATE.balance;
}

// Звуковий синтезатор (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type = 'sine', dur = 0.12) {
  if (!STATE.sound) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + dur);
}
const sfx = {
  click: () => playTone(520, 'triangle', 0.08),
  win: () => { playTone(587, 'sine', 0.12); setTimeout(() => playTone(880, 'sine', 0.25), 110); },
  lose: () => { playTone(260, 'sawtooth', 0.18); setTimeout(() => playTone(190, 'sawtooth', 0.28), 150); }
};

function showScreen(id) {
  sfx.click();
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  if (id === 'stats') renderStats();
  if (id === 'shop') renderShop();
  if (id === 'settings') renderSettings();
}

// Налаштування столу та кольорів
function setTableStyle(style) {
  sfx.click(); STATE.table = style;
  document.body.className = 'table-' + style;
}
function previewNeon(hex) {
  STATE.neon = hex;
  document.documentElement.style.setProperty('--neon', hex);
}
function previewBright(val) {
  STATE.bright = val;
  document.documentElement.style.setProperty('--bright', val + '%');
}
function saveTheme() { sfx.win(); saveState(); alert('Оформлення столу збережено!'); }

// Вибір режиму (AI або Друг)
function openMode(mode) {
  sfx.click();
  const el = document.getElementById('screen-online');
  if (mode === 'ai') {
    el.innerHTML = `<div class="hero-card"><h2>🤖 Гра з AI</h2><p>Обери рівень суперника:</p>
      <div class="main-actions">
        <button class="btn-neon" onclick="startAI('easy')">🟢 Легка складність</button>
        <button class="btn-neon" onclick="startAI('medium')">🟡 Середня складність</button>
        <button class="btn-neon" onclick="startAI('hard')">🔴 Складна (Профі)</button>
      </div></div><button class="btn-back" onclick="showScreen('home')">← Назад</button>`;
  } else {
    renderFriendLobby();
  }
  showScreen('online');
}

function startAI(lvl) { STATE.aiLevel = lvl; saveState(); showScreen('games'); }

// Магазин косметики
const SHOP_ITEMS = [
  { id: 'crown', name: '👑 Неонова Корона', price: 500 },
  { id: 'diamond', name: '💠 Кібер-Діамант', price: 1200 },
  { id: 'dragon', name: '🐉 Золотий Дракон', price: 2500 }
];
function renderShop() {
  document.getElementById('screen-shop').innerHTML = `<h2>🛍️ Магазин стилю</h2>` +
    SHOP_ITEMS.map(i => `<div class="hero-card"><b>${i.name}</b><p>Ціна: ${i.price} 💎</p>
      <button class="btn-neon" onclick="buyItem('${i.id}',${i.price},'${i.name.split(' ')[0]}')">
      ${STATE.ownedItems.includes(i.id) ? '✅ Обрати' : 'Купити'}</button></div>`).join('') +
    `<button class="btn-back" onclick="showScreen('home')">← Назад</button>`;
}
function buyItem(id, price, badge) {
  if (STATE.ownedItems.includes(id)) { STATE.activeBadge = badge; sfx.click(); saveState(); alert('Значок активовано!'); return; }
  if (STATE.balance < price) return alert('Недостатньо віртуальних очок!');
  STATE.balance -= price; STATE.ownedItems.push(id); STATE.activeBadge = badge;
  sfx.win(); saveState(); renderShop();
}

// Статистика та досягнення
function renderStats() {
  const s = STATE.stats;
  const ach = [
    ['🏅 Перша перемога', s.wins >= 1],
    ['🔥 10 перемог', s.wins >= 10],
    ['🎮 50 зіграних ігор', s.games >= 50],
    ['🧠 Перемога над складним AI', s.beatHardAI],
    ['🤝 Перемога над другом', s.beatFriend],
    ['🌟 Відкрито всі 13 ігор', s.playedGames.length >= 13]
  ];
  document.getElementById('screen-stats').innerHTML = `<div class="hero-card"><h2>🏆 Статистика</h2>
    <p>Ігор зіграно: <b>${s.games}</b> | Перемог: <b>${s.wins}</b></p></div>
    ${ach.map(([t, ok]) => `<div class="tile" style="margin-bottom:8px;opacity:${ok?1:0.45}">${t} — ${ok?'✅ Отримано':'🔒 Закрито'}</div>`).join('')}
    <button class="btn-back" onclick="showScreen('home')">← Назад</button>`;
}

// Налаштування звуку
function renderSettings() {
  document.getElementById('screen-settings').innerHTML = `<div class="hero-card"><h2>⚙️ Налаштування</h2>
    <button class="btn-neon" onclick="STATE.sound=!STATE.sound;saveState();renderSettings()">
      Звукові ефекти: ${STATE.sound ? '🔊 УВІМК' : '🔇 ВИМК'}</button>
    <p style="margin-top:12px;font-size:0.85rem;opacity:0.8">Усі очки є віртуальними та слугують лише для розваги.</p>
    </div><button class="btn-back" onclick="showScreen('home')">← Назад</button>`;
}

// Ініціалізація при запуску
setTableStyle(STATE.table); previewNeon(STATE.neon); previewBright(STATE.bright); saveState();
                  
