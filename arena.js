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
