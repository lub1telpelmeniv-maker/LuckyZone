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
window.curBet = 100;
function setBet(val) {
  sfx.click();
  window.curBet = val === 'all' ? Math.max(50, STATE.balance) : val;
  document.querySelectorAll('.bet-btn').forEach(b => b.style.borderColor = 'rgba(255,255,255,0.2)');
  const active = document.getElementById('bet-' + val);
  if (active) active.style.borderColor = 'var(--game-neon)';
}

function getBetBonus(stake) {
  if (stake >= 500) return 2.0;
  if (stake >= 250) return 1.5;
  if (stake >= 100) return 1.2;
  return 1.0;
}

function recordResult(id, win, basePts = 100) {
  const mult = basePts / 100;
  const stake = Math.min(window.curBet, Math.max(50, STATE.balance));
  const riskBonus = getBetBonus(stake);
  STATE.stats.games++;
  if (!STATE.stats.playedGames.includes(id)) STATE.stats.playedGames.push(id);
  if (win) {
    const prize = Math.round(stake * mult * riskBonus);
    STATE.stats.wins++; STATE.balance += prize; sfx.win();
    if (STATE.aiLevel === 'hard') STATE.stats.beatHardAI = true;
  } else {
    STATE.balance = Math.max(0, STATE.balance - stake); sfx.lose();
  }
  if (STATE.balance < 50) { STATE.balance += 200; alert('🎁 Бонус підтримки клубу: +200 💎!'); }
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
  document.getElementById('resBox').innerHTML = `<div class="anim-pop"><p style="margin-top:12px">${txt}</p><small style="opacity:0.8">AI: «${aiComment(win)}»</small></div>`;
}



function launchGame(id) {
  const g = GAMES.find(x => x.id === id);
  const stage = document.getElementById('gameStage');
  stage.className = 'game-arena ' + g.theme;
  showScreen('play');
    const betBar = `<div style="display:flex;gap:6px;justify-content:center;margin-bottom:14px">
    ${new Array(50, 100, 250, 500).map(v => `<button id="bet-${v}" class="bet-btn" onclick="setBet(${v})" style="padding:6px 8px;border-radius:8px;background:rgba(0,0,0,0.5);color:#fff;font-size:0.82rem;border:1.5px solid ${window.curBet===v?'var(--game-neon)':'rgba(255,255,255,0.2)'}">${v}💎 x${getBetBonus(v)}</button>`).join('')}
  </div>`;
  
  
  
  if (id === 'lastround') return startLastRound(stage);
  if (id === 'roulette') stage.innerHTML = `<h2>🎡 Неонова Рулетка</h2><div class="wheel-wrap"><div class="wheel-pointer"></div><div id="roulDisc" class="wheel-disc roul-bg"></div></div><div class="presets"><button onclick="playRoul('Червоний')">🔴 Червоний</button><button onclick="playRoul('Чорний')">⚫ Чорний</button></div><div id="resBox"></div>`;
  if (id === 'coin') stage.innerHTML = `<h2>🪙 3D Монетка</h2><div id="coinDisc" class="coin-3d">🦅</div><div class="presets"><button onclick="playCoin('Орел')">🦅 Орел</button><button onclick="playCoin('Решка')">👑 Решка</button></div><div id="resBox"></div>`;
  if (id === 'dice') stage.innerHTML = `<h2>🎲 Кібер-Кубик</h2><div id="diceBox" class="dice-box">🎲</div><button class="btn-neon" onclick="playDice()">Кинути кубик</button><div id="resBox"></div>`;
  if (id === 'wheel') stage.innerHTML = `<h2>🎯 Колесо Фортуни</h2><div class="wheel-wrap"><div class="wheel-pointer"></div><div id="wheelDisc" class="whwindow.spinDeg = 0;
  if (id === 'boxes') stage.innerHTML = `<h2>🎁 Таємничі коробки</h2><div class="presets"><button onclick="playBox()">📦 #1</button><button onclick="playBox()">📦 #2</button><button onclick="playBox()">📦 #3</button></div><div id="resBox"></div>`;
  if (id === 'guess') stage.innerHTML = `<h2>🔢 Вгадай число (1–5)</h2><div class="presets">${new Array(1,2,3,4,5).map(n=>`<button onclick="playGuess(${n})">${n}</button>`).join('')}</div><div id="resBox"></div>`;
  if (id === 'rps') stage.innerHTML = `<h2>✂️ КНП</h2><div class="presets"><button onclick="playRPS('🪨')">🪨</button><button onclick="playRPS('✂️')">✂️</button><button onclick="playRPS('📄')">📄</button></div><div id="resBox"></div>`;
  if (id === 'hilow') { window.curHi = Math.floor(Math.random()*9)+1; stage.innerHTML = `<h2>📈 Вище чи нижче</h2><p>Число: <b id="hiNum">${window.curHi}</b> (1–10)</p><div class="presets"><button onclick="playHiLow(true)">⬆️ Вище</button><button onclick="playHiLow(false)">⬇️ Нижче</button></div><div id="resBox"></div>`; }
  if (id === 'ball') stage.innerHTML = `<h2>🔮 Магічна куля</h2><button class="btn-neon" onclick="playBall()">Запитати долю</button><div id="resBox"></div>`;
  if (id === 'twodice') stage.innerHTML = `<h2>🎲🎲 Два кубики</h2><button class="btn-neon" onclick="playTwoDice()">Кинути пару</button><div id="resBox"></div>`;
  if (id === 'color') stage.innerHTML = `<h2>🎨 Вибір кольору</h2><div class="presets"><button onclick="playColor('Синій')">🔵 Синій</button><button onclick="playColor('Рожевий')">🌸 Рожевий</button><button onclick="playColor('Зелений')">🟢 Зелений</button></div><div id="resBox"></div>`;
  if (id === 'reaction') stage.innerHTML = `<h2>⏱️ Реакція</h2><button id="reactBtn" class="btn-neon" onclick="startReact()">Старт</button><div id="resBox"></div>`;
  if (id !== 'lastround') stage.innerHTML = betBar + stage.innerHTML;
}

window.spinDeg = 0;
function playRoul(c) {
  sfx.click(); const isRed = Math.random() < 0.48, r = isRed ? 'Червоний' : 'Чорний', w = c === r;
  window.spinDeg += 1440 + (isRed ? 15 : 45) - (window.spinDeg % 360);
  document.getElementById('roulDisc').style.transform = `rotate(${window.spinDeg}deg)`;
  setTimeout(() => { recordResult('roulette', w, 120); setRes(`Стрілка вказала на: <b>${r}</b>! ${w ? 'Виграш! 💎' : 'Спробуй ще!'}`, w); }, 2450);
}
function playCoin(c) {
  sfx.click(); const r = Math.random() < 0.5 ? 'Орел' : 'Решка', w = c === r;
  const el = document.getElementById('coinDisc');
  el.style.transform = 'rotateY(1800deg) translateY(-28px) scale(1.2)';
  setTimeout(() => { el.textContent = r === 'Орел' ? '🦅' : '👑'; el.style.transform = 'rotateY(0deg) translateY(0) scale(1)'; recordResult('coin', w, 100); setRes(`Монета впала: <b>${r}</b>! ${w ? 'Перемога! 💎' : 'Програш'}`, w); }, 1350);
}
function playDice() {
  sfx.click(); const box = document.getElementById('diceBox');
  let t = setInterval(() => { box.textContent = Math.ceil(Math.random()*6); }, 80);
  setTimeout(() => { clearInterval(t); const p = Math.ceil(Math.random()*6), a = Math.ceil(Math.random()*6), w = p > a; box.textContent = p; recordResult('dice', w, 100); setRes(`Твій кубик: <b>${p}</b> | AI: <b>${a}</b>`, w); }, 950);
}
function playWheel() {
  sfx.click(); const sectors = new Array(
    { name: 'Смарагд +500 💎', pts: 500, deg: 324 },
    { name: 'Синій +300 💎', pts: 300, deg: 252 },
    { name: 'Золото +150 💎', pts: 150, deg: 180 },
    { name: 'Сірий сектор (Пусто)', pts: 0, deg: 108 },
    { name: 'Рожевий +200 💎', pts: 200, deg: 36 }
  );
  const pick = sectors[Math.floor(Math.random() * sectors.length)];
  window.spinDeg += 1800 + pick.deg - (window.spinDeg % 360);
  document.getElementById('wheelDisc').style.transform = `rotate(${window.spinDeg}deg)`;
  setTimeout(() => { recordResult('wheel', pick.pts > 0, pick.pts); setRes(pick.pts > 0 ? `🎉 Стрілка на секторі: <b>${pick.name}</b>!` : `😅 Випав <b>${pick.name}</b>`, pick.pts > 0); }, 2450);
}

function playBox() { animRun('🎁', 'anim-shake', () => { const pr = new Array(200, 0, 350), p = pr[Math.floor(Math.random()*3)]; recordResult('boxes', p > 0, p); setRes(p > 0 ? `🎁 У коробці приз! 💎` : 'Коробка порожня!', p > 0); }); }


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
function startLastRound(stage) {
  let pHP = 3, aiHP = 3;
  const tokens = new Array('⚡ +150 Очок', '🛡️ Енерго-щит (+1 HP)', '💥 Перевантаження (-1 HP)', '💎 Джекпот +300', '⚡ +100 Очок', '💥 Збій (-1 HP)');
  function renderLR(msg = 'Обери таємний жетон на столі!') {
    const sh = tokens.slice().sort(() => Math.random() - 0.5);
    stage.innerHTML = `<h2>⚡ LAST ROUND</h2>
      <div style="display:flex;justify-content:space-between;margin:10px 0;padding:8px;background:rgba(0,0,0,0.4);border-radius:10px">
        <span>🤖 AI: <b>${'❤️'.repeat(aiHP)}</b></span>
        <span>${STATE.activeBadge} Ти: <b>${'❤️'.repeat(pHP)}</b></span>
      </div>
      <p style="min-height:42px;margin:10px 0;color:#ff85a2;font-weight:600">${msg}</p>
      <div class="presets" style="grid-template-columns:repeat(3,1fr)">
        ${sh.map(t => `<button style="height:64px;font-size:1.3rem" onclick="pickToken('${t}')">💠</button>`).join('')}
      </div>`;
  }
  window.pickToken = (tok) => {
    sfx.click();
    let log = `Ти відкрив: <b>${tok}</b>. `;
    if (tok.includes('-1 HP')) pHP--;
    if (tok.includes('+1 HP') && pHP < 4) pHP++;
    if (tok.includes('+150')) STATE.balance += 150;
    if (tok.includes('+300')) STATE.balance += 300;
    if (tok.includes('+100')) STATE.balance += 100;
    if (pHP <= 0) { recordResult('lastround', false, 200); return stage.innerHTML = `<h2>💔 Енергія вичерпана!</h2><p>AI переміг у LAST ROUND.</p><button class="btn-neon" onclick="launchGame('lastround')">Реванш</button>`; }

    const aiTok = tokens[Math.floor(Math.random() * tokens.length)];
    log += `<br>AI обрав: <b>${aiTok}</b>.`;
    if (aiTok.includes('-1 HP')) aiHP--;
    if (aiTok.includes('+1 HP') && aiHP < 4) aiHP++;
    if (aiHP <= 0) { recordResult('lastround', true, 400); return stage.innerHTML = `<h2>🏆 ПЕРЕМОГА У LAST ROUND!</h2><p>Ти виграв дуель (+400 💎)!</p><button class="btn-neon" onclick="launchGame('lastround')">Грати ще</button>`; }
    saveState(); renderLR(log);
  };
  renderLR();
}

function renderFriendLobby() {
  document.getElementById('screen-online').innerHTML = `<div class="hero-card"><h2>👥 Гра з другом</h2>
    <button class="btn-neon" onclick="createRoom()">➕ Створити кімнату</button>
    <div style="margin:14px 0;display:flex;gap:8px">
      <input id="joinCodeInput" maxlength="6" placeholder="ID (6 символів)" style="flex:1;padding:12px;border-radius:10px;border:1px solid var(--neon);background:#0b0e17;color:#fff;text-transform:uppercase;text-align:center;font-weight:700">
      <button class="btn-neon" onclick="joinRoom()">Увійти</button>
    </div></div><button class="btn-back" onclick="showScreen('home')">← Назад</button>`;
}

let roomPoll = null;
function createRoom() { enterRoom(Math.random().toString(36).substring(2, 8).toUpperCase(), true); }
function joinRoom() {
  const c = document.getElementById('joinCodeInput').value.trim().toUpperCase();
  if (c.length !== 6) return alert('Введи 6 символів ID!');
  enterRoom(c, false);
}
function enterRoom(code, isHost) {
  const topic = 'luckyzone_room_' + code, me = isHost ? 'P1' : 'P2';
  let rMe = false, rPeer = false, joined = !isHost;
  const send = (d) => fetch('https://ntfy.sh' + topic, { method: 'POST', body: JSON.stringify({ s: me, ...d }) });
  if (!isHost) send({ t: 'join' });

  const draw = () => {
    document.getElementById('screen-online').innerHTML = `<div class="hero-card"><h2>🔑 Кімната: <span style="color:var(--neon)">${code}</span></h2>
      <button class="btn-neon" onclick="navigator.clipboard.writeText('${code}');alert('ID ${code} скопійовано!')">📋 Скопіювати ID</button>
      <p style="margin:12px 0"><b>${joined ? '🟢 Обидва гравці в кімнаті!' : '⏳ Очікуємо друга...'}</b></p>
      <p>Ти: ${rMe ? '✅ Готовий' : '⏳ Ні'} | Друг: ${rPeer ? '✅ Готовий' : '⏳ Ні'}</p>
      <button class="btn-neon" style="margin-top:12px" onclick="togR()">${rMe ? 'Скасувати' : '✅ Готовий!'}</button>
      </div><button class="btn-back" onclick="leaveR()">🚪 Вийти</button>`;
  };
  window.togR = () => { rMe = !rMe; send({ t: 'ready', v: rMe }); draw(); chk(); };
  window.leaveR = () => { send({ t: 'leave' }); clearInterval(roomPoll); showScreen('home'); };
  const chk = () => { if (rMe && rPeer) { clearInterval(roomPoll); STATE.stats.beatFriend = true; saveState(); launchGame('lastround'); } };

  let ts = Math.floor(Date.now() / 1000) - 2;
  roomPoll = setInterval(async () => {
    try {
      const res = await fetch(`https://ntfy.sh{topic}/json?poll=1&since=${ts}`);
      (await res.text()).trim().split('\n').forEach(l => {
        if (!l) return;
        const ev = JSON.parse(l); if (ev.time) ts = ev.time + 1; if (!ev.message) return;
        const m = JSON.parse(ev.message); if (m.s === me) return;
        if (m.t === 'join') { joined = true; send({ t: 'here', v: rMe }); draw(); }
        if (m.t === 'here') { joined = true; rPeer = m.v; draw(); }
        if (m.t === 'ready') { joined = true; rPeer = m.v; draw(); chk(); }
        if (m.t === 'leave') { alert('Друг вийшов із кімнати!'); clearInterval(roomPoll); showScreen('home'); }
      });
    } catch (e) {}
  }, 2000);
  draw();
  }
            
