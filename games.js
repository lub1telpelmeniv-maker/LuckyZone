const GAMES = [
  { id: 'lastround', name: 'LAST ROUND', icon: '⚡', theme: 'theme-lastround' },
  { id: 'roulette', name: 'Рулетка', icon: '🎡', theme: 'theme-roulette' },
  { id: 'coin', name: 'Монетка', icon: '🪙', theme: 'theme-coin' },
  { id: 'dice', name: 'Кубик', icon: '🎲', theme: 'theme-dice' },
  { id: 'wheel', name: 'Колесо Фортуни', icon: '🎯', theme: 'theme-wheel' },
  { id: 'boxes', name: 'Таємничі коробки', icon: '🎁', theme: 'theme-boxes' },
  { id: 'guess', name: 'Вгадай число', icon: '🔢', theme: 'theme-guess' },
  { id: 'rps', name: 'Камінь-Ножиці-Папір', icon: '✂️', theme: 'theme-rps' },
  { id: 'hilow', name: 'Вище чи нижче', icon: '📈', theme: 'theme-hilow' },
  { id: 'ball', name: 'Магічна куля', icon: '🔮', theme: 'theme-ball' },
  { id: 'twodice', name: 'Два кубики', icon: '🎲🎲', theme: 'theme-twodice' },
  { id: 'color', name: 'Вибір кольору', icon: '🎨', theme: 'theme-color' },
  { id: 'reaction', name: 'Перевірка реакції', icon: '⏱️', theme: 'theme-reaction' }
];

document.getElementById('gamesList').innerHTML = GAMES.map(g =>
  `<button class="tile ${g.theme}" style="border-color:var(--game-neon)" onclick="launchGame('${g.id}')">
    ${g.icon}<span>${g.name}</span></button>`
).join('');

function recordResult(gameId, isWin, pts = 100) {
  STATE.stats.games++;
  if (!STATE.stats.playedGames.includes(gameId)) STATE.stats.playedGames.push(gameId);
  if (isWin) {
    STATE.stats.wins++; STATE.balance += pts; sfx.win();
    if (STATE.aiLevel === 'hard') STATE.stats.beatHardAI = true;
  } else {
    STATE.balance = Math.max(0, STATE.balance - Math.floor(pts / 2)); sfx.lose();
  }
  saveState();
}

function aiComment(win) {
  const phrases = {
    easy: win ? ['Ой, ти переміг! 😅', 'Крутий хід!'] : ['Ура, мені пощастило! 🎉', 'Спробуй ще!'],
    medium: win ? ['Гарна гра, визнаю поразку.', 'Непогано зіграно!'] : ['Мій розрахунок був точним.', 'Цього разу я попереду.'],
    hard: win ? ['Неймовірно... Ти обійшов мій алгоритм! 🤖', 'Гідний суперник!'] : ['Алгоритм не помиляється 😎', 'Тобі не обіграти Профі!']
  };
  const arr = phrases[STATE.aiLevel] || phrases.medium;
  return arr[Math.floor(Math.random() * arr.length)];
}

function launchGame(id) {
  const g = GAMES.find(x => x.id === id);
  const stage = document.getElementById('gameStage');
  stage.className = 'game-arena ' + g.theme;
  showScreen('play');

  if (id === 'lastround') return startLastRound(stage);
  if (id === 'roulette') {
    stage.innerHTML = `<h2>🎡 Неонова Рулетка</h2><p>Обери сектор:</p>
      <div class="presets"><button onclick="playRoul('Червоний')">🔴 Червоний</button><button onclick="playRoul('Чорний')">⚫ Чорний</button></div>
      <div id="resBox" style="margin-top:14px;font-weight:700"></div>`;
  } else if (id === 'coin') {
    stage.innerHTML = `<h2>🪙 Неонова Монетка</h2><div class="presets">
      <button onclick="playCoin('Орел')">🦅 Орел</button><button onclick="playCoin('Решка')">👑 Решка</button></div><div id="resBox"></div>`;
  } else if (id === 'dice') {
    stage.innerHTML = `<h2>🎲 Кібер-Кубик (проти AI)</h2><button class="btn-neon" onclick="playDice()">Кинути кубик</button><div id="resBox"></div>`;
  } else if (id === 'wheel') {
    stage.innerHTML = `<h2>🎯 Колесо Фортуни</h2><button class="btn-neon" onclick="playWheel()">Крутити колесо</button><div id="resBox"></div>`;
  } else if (id === 'boxes') {
    stage.innerHTML = `<h2>🎁 Таємничі коробки</h2><p>Відкрий одну з 3 коробок:</p><div class="presets">
      <button onclick="playBox(0)">📦 #1</button><button onclick="playBox(1)">📦 #2</button><button onclick="playBox(2)">📦 #3</button></div><div id="resBox"></div>`;
  } else if (id === 'guess') {
    stage.innerHTML = `<h2>🔢 Вгадай число (1–5)</h2><div class="presets">${[1,2,3,4,5].map(n=>`<button onclick="playGuess(${n})">${n}</button>`).join('')}</div><div id="resBox"></div>`;
  } else if (id === 'rps') {
    stage.innerHTML = `<h2>✂️ Камінь, Ножиці, Папір</h2><div class="presets">
      <button onclick="playRPS('🪨')">🪨 Камінь</button><button onclick="playRPS('✂️')">✂️ Ножиці</button><button onclick="playRPS('📄')">📄 Папір</button></div><div id="resBox"></div>`;
  } else if (id === 'hilow') {
    window.curHi = Math.floor(Math.random()*9)+1;
    stage.innerHTML = `<h2>📈 Вище чи нижче</h2><p>Поточне число: <b id="hiNum">${window.curHi}</b> (від 1 до 10)</p>
      <div class="presets"><button onclick="playHiLow(true)">⬆️ Вище</button><button onclick="playHiLow(false)">⬇️ Нижче</button></div><div id="resBox"></div>`;
  } else if (id === 'ball') {
    stage.innerHTML = `<h2>🔮 Магічна куля</h2><button class="btn-neon" onclick="playBall()">Запитати долю</button><div id="resBox"></div>`;
  } else if (id === 'twodice') {
    stage.innerHTML = `<h2>🎲🎲 Два кубики</h2><button class="btn-neon" onclick="playTwoDice()">Кинути пару</button><div id="resBox"></div>`;
  } else if (id === 'color') {
    stage.innerHTML = `<h2>🎨 Неоновий колір</h2><div class="presets">
      <button onclick="playColor('Неон-Синій')">🔵 Синій</button><button onclick="playColor('Лазер-Рожевий')">🌸 Рожевий</button><button onclick="playColor('Кібер-Зелений')">🟢 Зелений</button></div><div id="resBox"></div>`;
  } else if (id === 'reaction') {
    stage.innerHTML = `<h2>⏱️ Перевірка реакції</h2><button id="reactBtn" class="btn-neon" onclick="startReact()">Старт тесту</button><div id="resBox"></div>`;
  }
}

// Логіка мініігор
function setRes(txt, win) {
  document.getElementById('resBox').innerHTML = `<p style="margin-top:12px">${txt}</p><small style="opacity:0.8">AI: «${aiComment(win)}»</small>`;
}
function playRoul(c) { const r = Math.random()<0.48?'Червоний':'Чорний'; const w = c===r; recordResult('roulette',w,120); setRes(`Випало: <b>${r}</b>. ${w?'+120 💎':'Спробуй ще!'}`,w); }
function playCoin(c) { const r = Math.random()<0.5?'Орел':'Решка'; const w = c===r; recordResult('coin',w,100); setRes(`Монета: <b>${r}</b>! ${w?'Перемога +100 💎':'Програш'}`,w); }
function playDice() { const p=Math.ceil(Math.random()*6), a=Math.ceil(Math.random()*6), w=p>a; recordResult('dice',w,100); setRes(`Ти: <b>${p}</b> | AI: <b>${a}</b> → ${w?'Перемога!':'AI вище'}`,w); }
function playWheel() { const prizes=[50,150,300,0,500]; const p=prizes[Math.floor(Math.random()*prizes.length)]; recordResult('wheel',p>0,p); setRes(p>0?`🎉 Сектор приніс <b>+${p} 💎</b>!`:'Пустий сектор 😅',p>0); }
function playBox() { const prizes=[200,0,350]; const p=prizes[Math.floor(Math.random()*3)]; recordResult('boxes',p>0,p); setRes(p>0?`🎁 У коробці <b>+${p} 💎</b>!`:'Коробка порожня!',p>0); }
function playGuess(n) { const s=Math.ceil(Math.random()*5), w=n===s; recordResult('guess',w,250); setRes(`Загадано: <b>${s}</b>. ${w?'Вгадав +250 💎!':'Не вгадав'}`,w); }
function playRPS(p) { const opts=['🪨','✂️','📄'], a=opts[Math.floor(Math.random()*3)]; const w=(p==='🪨'&&a==='✂️')||(p==='✂️'&&a==='📄')||(p==='📄'&&a==='🪨'); recordResult('rps',w,110); setRes(`Ти ${p} проти AI ${a} → ${p===a?'Нічия':w?'Перемога!':'AI переміг'}`,w); }
function playHiLow(hi) { const next=Math.ceil(Math.random()*10), w=hi?(next>=window.curHi):(next<=window.curHi); window.curHi=next; document.getElementById('hiNum').textContent=next; recordResult('hilow',w,100); setRes(`Нове число: <b>${next}</b>. ${w?'Вірно!':'Помилка'}`,w); }
function playBall() { const ans=['Так, без сумніву! ✨','Зірки кажуть ТАК 🔮','Спробуй пізніше ⏳','Однозначно удача на твоєму боці! 🍀']; recordResult('ball',true,30); setRes(`Куля каже: <b>${ans[Math.floor(Math.random()*ans.length)]}</b> (+30 💎)`,true); }
function playTwoDice() { const p=Math.ceil(Math.random()*6)+Math.ceil(Math.random()*6), a=Math.ceil(Math.random()*6)+Math.ceil(Math.random()*6), w=p>a; recordResult('twodice',w,130); setRes(`Твоя сума: <b>${p}</b> | AI: <b>${a}</b>`,w); }
function playColor(c) { const cols=['Неон-Синій','Лазер-Рожевий','Кібер-Зелений'], r=cols[Math.floor(Math.random()*3)], w=c===r; recordResult('color',w,150); setRes(`Випав: <b>${r}</b>!`,w); }
function startReact() {
  const btn=document.getElementById('reactBtn'); btn.textContent='Чекай зелений...'; btn.style.background='#333';
  setTimeout(()=>{ const t0=Date.now(); btn.textContent='ТИСНИ ЗАРАЗ!'; btn.style.background='#10b981';
    btn.onclick=()=>{ const ms=Date.now()-t0; const w=ms<450; recordResult('reaction',w,150); setRes(`Твій час: <b>${ms} мс</b> (${w?'Блискавка! +150 💎':'Заповільно'})`,w); btn.onclick=startReact; btn.textContent='Ще раз'; };
  }, 1200 + Math.random()*2000);
}

// Флагманська гра LAST ROUND (безпечні енергетичні жетони)
function startLastRound(stage) {
  let pHP = 3, aiHP = 3;
  const tokens = ['⚡ +150 Очок', '🛡️ Енерго-щит (+1 HP)', '💥 Перевантаження (-1 HP)', '💎 Джекпот +300', '⚡ +100 Очок', '💥 Збій системи (-1 HP)'];
  function renderLR(msg = 'Обери таємний жетон на столі!') {
    const shuffled = [...tokens].sort(() => Math.random() - 0.5);
    stage.innerHTML = `<h2>⚡ LAST ROUND</h2>
      <div style="display:flex;justify-content:space-between;margin:10px 0;padding:8px;background:rgba(0,0,0,0.4);border-radius:10px">
        <span>🤖 AI Енергія: <b>${'❤️'.repeat(aiHP)}</b></span>
        <span>${STATE.activeBadge} Ти: <b>${'❤️'.repeat(pHP)}</b></span>
      </div>
      <p style="min-height:42px;margin:10px 0;color:#ff85a2;font-weight:600">${msg}</p>
      <div class="presets" style="grid-template-columns:repeat(3,1fr)">
        ${shuffled.map((t, idx) => `<button style="height:64px;font-size:1.3rem" onclick="pickToken('${t}')">💠</button>`).join('')}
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

