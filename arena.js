const GAMES = [
  { id: 'lastround', name: 'LAST ROUND', icon: '⚡', theme: 'theme-lastround' },
  { id: 'roulette', name: 'Рулетка', icon: '🎡', theme: 'theme-roulette' },
  { id: 'coin', name: 'Монетка', icon: '🪙', theme: 'theme-coin' },
  { id: 'dice', name: 'Кубик', icon: '🎲', theme: 'theme-dice' },
  { id: 'wheel', name: 'Колесо Фортуни', icon: '🎯', theme: 'theme-wheel' },
  { id: 'boxes', name: 'Коробки', icon: '🎁', theme: 'theme-boxes' },
  { id: 'guess', name: 'Вгадай число', icon: '🔢', theme: 'theme-guess' },
  { id: 'rps', name: 'КНП', icon: '✂️', theme: 'theme-rps' },
  { id: 'hilow', name: 'Вище/Нижче', icon: '📈', theme: 'theme-hilow' },
  { id: 'ball', name: 'Магічна куля', icon: '🔮', theme: 'theme-ball' },
  { id: 'twodice', name: 'Два кубики', icon: '🎲🎲', theme: 'theme-twodice' },
  { id: 'color', name: 'Колір', icon: '🎨', theme: 'theme-color' },
  { id: 'reaction', name: 'Реакція', icon: '⏱️', theme: 'theme-reaction' }
];

document.getElementById('gamesList').innerHTML = GAMES.map(g =>
  `<button class="tile ${g.theme}" style="border-color:var(--game-neon)" onclick="launchGame('${g.id}')">${g.icon}<span>${g.name}</span></button>`
).join('');

function recordResult(id, win, pts = 100) {
  STATE.stats.games++;
  if (!STATE.stats.playedGames.includes(id)) STATE.stats.playedGames.push(id);
  if (win) {
    STATE.stats.wins++; STATE.balance += pts; sfx.win();
    if (STATE.aiLevel === 'hard') STATE.stats.beatHardAI = true;
  } else {
    STATE.balance = Math.max(0, STATE.balance - 50); sfx.lose();
  }
  saveState();
}
function aiComment(win) {
  const p = {
    easy: win ? ['Ой, ти переміг! 😅', 'Крутий хід!'] : ['Ура, мені пощастило! 🎉', 'Спробуй ще!'],
    medium: win ? ['Гарна гра, визнаю поразку.', 'Непогано зіграно!'] : ['Мій розрахунок був точним.', 'Я попереду.'],
    hard: win ? ['Неймовірно... Ти обійшов алгоритм! 🤖'] : ['Алгоритм не помиляється 😎', 'Профі не здається!']
  }[STATE.aiLevel || 'medium'];
  return p[Math.floor(Math.random() * p.length)];
}

function setRes(txt, win) {
  document.getElementById('resBox').innerHTML = `<p style="margin-top:12px">${txt}</p><small style="opacity:0.8">AI: «${aiComment(win)}»</small>`;
}

function launchGame(id) {
  const g = GAMES.find(x => x.id === id);
  const stage = document.getElementById('gameStage');
  stage.className = 'game-arena ' + g.theme;
  showScreen('play');

  if (id === 'lastround') return startLastRound(stage);
  if (id === 'roulette') stage.innerHTML = `<h2>🎡 Неонова Рулетка</h2><div class="presets"><button onclick="playRoul('Червоний')">🔴 Червоний</button><button onclick="playRoul('Чорний')">⚫ Чорний</button></div><div id="resBox"></div>`;
  if (id === 'coin') stage.innerHTML = `<h2>🪙 Неонова Монетка</h2><div class="presets"><button onclick="playCoin('Орел')">🦅 Орел</button><button onclick="playCoin('Решка')">👑 Решка</button></div><div id="resBox"></div>`;
  if (id === 'dice') stage.innerHTML = `<h2>🎲 Кібер-Кубик</h2><button class="btn-neon" onclick="playDice()">Кинути кубик</button><div id="resBox"></div>`;
  if (id === 'wheel') stage.innerHTML = `<h2>🎯 Колесо Фортуни</h2><button class="btn-neon" onclick="playWheel()">Крутити колесо</button><div id="resBox"></div>`;
  if (id === 'boxes') stage.innerHTML = `<h2>🎁 Таємничі коробки</h2><div class="presets"><button onclick="playBox()">📦 #1</button><button onclick="playBox()">📦 #2</button><button onclick="playBox()">📦 #3</button></div><div id="resBox"></div>`;
  if (id === 'guess') stage.innerHTML = `<h2>🔢 Вгадай число (1–5)</h2><div class="presets">${[1,2,3,4,5].map(n=>`<button onclick="playGuess(${n})">${n}</button>`).join('')}</div><div id="resBox"></div>`;
  if (id === 'rps') stage.innerHTML = `<h2>✂️ КНП</h2><div class="presets"><button onclick="playRPS('🪨')">🪨</button><button onclick="playRPS('✂️')">✂️</button><button onclick="playRPS('📄')">📄</button></div><div id="resBox"></div>`;
  if (id === 'hilow') { window.curHi = Math.floor(Math.random()*9)+1; stage.innerHTML = `<h2>📈 Вище чи нижче</h2><p>Число: <b id="hiNum">${window.curHi}</b> (1–10)</p><div class="presets"><button onclick="playHiLow(true)">⬆️ Вище</button><button onclick="playHiLow(false)">⬇️ Нижче</button></div><div id="resBox"></div>`; }
  if (id === 'ball') stage.innerHTML = `<h2>🔮 Магічна куля</h2><button class="btn-neon" onclick="playBall()">Запитати долю</button><div id="resBox"></div>`;
  if (id === 'twodice') stage.innerHTML = `<h2>🎲🎲 Два кубики</h2><button class="btn-neon" onclick="playTwoDice()">Кинути пару</button><div id="resBox"></div>`;
  if (id === 'color') stage.innerHTML = `<h2>🎨 Вибір кольору</h2><div class="presets"><button onclick="playColor('Синій')">🔵 Синій</button><button onclick="playColor('Рожевий')">🌸 Рожевий</button><button onclick="playColor('Зелений')">🟢 Зелений</button></div><div id="resBox"></div>`;
  if (id === 'reaction') stage.innerHTML = `<h2>⏱️ Реакція</h2><button id="reactBtn" class="btn-neon" onclick="startReact()">Старт</button><div id="resBox"></div>`;
                 }
function playRoul(c) { const r = Math.random() < 0.48 ? 'Червоний' : 'Чорний', w = c === r; recordResult('roulette', w, 120); setRes(`Випало: <b>${r}</b>. ${w ? '+120 💎' : 'Спробуй ще!'}`, w); }
function playCoin(c) { const r = Math.random() < 0.5 ? 'Орел' : 'Решка', w = c === r; recordResult('coin', w, 100); setRes(`Монета: <b>${r}</b>! ${w ? '+100 💎' : 'Програш'}`, w); }
function playDice() { const p = Math.ceil(Math.random()*6), a = Math.ceil(Math.random()*6), w = p > a; recordResult('dice', w, 100); setRes(`Ти: <b>${p}</b> | AI: <b>${a}</b>`, w); }
function playWheel() { const pr =, p = pr[Math.floor(Math.random()*pr.length)]; recordResult('wheel', p > 0, p); setRes(p > 0 ? `🎉 Виграш <b>+${p} 💎</b>!` : 'Пустий сектор 😅', p > 0); }
function playBox() { const pr =, p = pr[Math.floor(Math.random()*3)]; recordResult('boxes', p > 0, p); setRes(p > 0 ? `🎁 У коробці <b>+${p} 💎</b>!` : 'Коробка порожня!', p > 0); }
function playGuess(n) { const s = Math.ceil(Math.random()*5), w = n === s; recordResult('guess', w, 250); setRes(`Загадано: <b>${s}</b>. ${w ? '+250 💎!' : 'Не вгадав'}`, w); }
function playRPS(p) { const o = ['🪨','✂️','📄'], a = o[Math.floor(Math.random()*3)], w = (p==='🪨'&&a==='✂️')||(p==='✂️'&&a==='📄')||(p==='📄'&&a==='🪨'); recordResult('rps', w, 110); setRes(`Ти ${p} проти ${a}`, w); }
function playHiLow(hi) { const n = Math.ceil(Math.random()*10), w = hi ? (n >= window.curHi) : (n <= window.curHi); window.curHi = n; document.getElementById('hiNum').textContent = n; recordResult('hilow', w, 100); setRes(`Число: <b>${n}</b>. ${w ? 'Вірно!' : 'Помилка'}`, w); }
function playBall() { const a = ['Так, без сумніву! ✨', 'Зірки кажуть ТАК 🔮', 'Спробуй пізніше ⏳', 'Удача поруч! 🍀']; recordResult('ball', true, 30); setRes(`<b>${a[Math.floor(Math.random()*a.length)]}</b> (+30 💎)`, true); }
function playTwoDice() { const p = Math.ceil(Math.random()*6)+Math.ceil(Math.random()*6), a = Math.ceil(Math.random()*6)+Math.ceil(Math.random()*6), w = p > a; recordResult('twodice', w, 130); setRes(`Ти: <b>${p}</b> | AI: <b>${a}</b>`, w); }
function playColor(c) { const cols = ['Синій','Рожевий','Зелений'], r = cols[Math.floor(Math.random()*3)], w = c === r; recordResult('color', w, 150); setRes(`Випав: <b>${r}</b>!`, w); }
function startReact() {
  const b = document.getElementById('reactBtn'); b.textContent = 'Чекай зелений...'; b.style.background = '#333';
  setTimeout(() => { const t0 = Date.now(); b.textContent = 'ТИСНИ ЗАРАЗ!'; b.style.background = '#10b981';
    b.onclick = () => { const ms = Date.now() - t0, w = ms < 450; recordResult('reaction', w, 150); setRes(`Час: <b>${ms} мс</b> (${w ? '+150 💎' : 'Повільно'})`, w); b.onclick = startReact; b.textContent = 'Ще раз'; };
  }, 1200 + Math.random()*2000);
                                                                                                              }
      
