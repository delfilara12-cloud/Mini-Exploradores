/* =============================================
   MINI EXPLORADORES – script.js
   ============================================= */

// ---- Smooth scroll helper ----
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ---- Active nav link ----
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
      if (active) active.classList.add('active');
      
      // Música de fondo al entrar/salir de la sección de juegos
      if (e.target.id === 'juegos') {
        playBgMusic();
      } else {
        pauseBgMusic();
      }
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => navObserver.observe(s));

// ---- Fade-in on scroll ----
const fadeEls = document.querySelectorAll(
  '.animal-card, .juego-card, .curio-card, .mapa-legend, .stat, .proy-animal'
);
fadeEls.forEach(el => el.classList.add('fade-in'));

const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      fadeObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

fadeEls.forEach(el => fadeObserver.observe(el));

// ---- Game Modal & Timer ----
let gameTimerInterval = null;
let gameSeconds = 0;

// ---- Background Music ----
const bgMusic = new Audio('audio/audio-juegos.mp3.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.15;
let musicMuted = false;

function playBgMusic() {
  if (!musicMuted && document.getElementById('juegos')) {
    bgMusic.play().catch(err => console.log("Bg music playback blocked:", err));
  }
}

function pauseBgMusic() {
  bgMusic.pause();
}

function toggleMusica() {
  const btn = document.getElementById('btn-musica');
  if (bgMusic.paused) {
    musicMuted = false;
    playBgMusic();
    if (btn) {
      btn.textContent = '🎵';
      btn.classList.remove('muted');
    }
  } else {
    musicMuted = true;
    pauseBgMusic();
    if (btn) {
      btn.textContent = '🔇';
      btn.classList.add('muted');
    }
  }
}

// ---- Sobre Mí Modal ----
function openSobreMi() {
  const modal = document.getElementById('sobremi-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeSobreMi() {
  const modal = document.getElementById('sobremi-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

document.getElementById('sobremi-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('sobremi-modal')) closeSobreMi();
});

// ---- Animal Sounds on Click (local files) ----
let currentAnimalAudio = null;

document.addEventListener('click', function(e) {
  const btn = e.target.closest('.btn-sonido-animal');
  if (!btn) return;
  
  e.stopPropagation();
  const soundFile = btn.dataset.sonido;
  if (!soundFile) return;
  
  // Stop any currently playing animal sound
  if (currentAnimalAudio) {
    currentAnimalAudio.pause();
    currentAnimalAudio.currentTime = 0;
    currentAnimalAudio = null;
  }
  
  // If the same button is clicked while playing, just stop
  if (btn.classList.contains('playing')) {
    btn.classList.remove('playing');
    btn.textContent = '\uD83D\uDD0A Escuchar';
    return;
  }
  
  // Reset all other buttons
  document.querySelectorAll('.btn-sonido-animal.playing').forEach(b => {
    b.classList.remove('playing');
    b.textContent = '\uD83D\uDD0A Escuchar';
  });
  
  currentAnimalAudio = new Audio(soundFile);
  currentAnimalAudio.volume = 0.7;
  btn.classList.add('playing');
  btn.textContent = '\u23F9 Detener';
  
  currentAnimalAudio.play().catch(err => console.log('Animal sound error:', err));
  
  currentAnimalAudio.addEventListener('ended', () => {
    btn.classList.remove('playing');
    btn.textContent = '\uD83D\uDD0A Escuchar';
    currentAnimalAudio = null;
  });
});

function startGameTimer(timerEl) {
  clearInterval(gameTimerInterval);
  gameSeconds = 0;
  timerEl.textContent = "0:00";
  gameTimerInterval = setInterval(() => {
    gameSeconds++;
    const mins = Math.floor(gameSeconds / 60);
    const secs = gameSeconds % 60;
    timerEl.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }, 1000);
}

function stopGameTimer() {
  clearInterval(gameTimerInterval);
  return gameSeconds;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Celebration Screen Helper
function renderWinScreen(container, icon, title, desc, stats, onRestart) {
  container.innerHTML = `
    <div class="win-screen">
      <span class="win-icon">${icon}</span>
      <h2 class="win-title">${title}</h2>
      <p class="win-desc">${desc}</p>
      <div class="win-stats">
        ${stats.map(s => `
          <div class="win-stat-box">
            <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.8;">${s.label}</div>
            <div style="font-size: 1.4rem; margin-top: 0.2rem; font-weight: 800;">${s.value}</div>
          </div>
        `).join('')}
      </div>
      <button class="memo-reset" id="win-btn-restart">🔄 Jugar de nuevo</button>
    </div>
  `;

  const winScreen = container.querySelector('.win-screen');
  const colors = ['#ffd166', '#ff9a3c', '#4caf50', '#a8e063', '#9b5de5', '#ef233c'];
  const confettiContainer = document.createElement('div');
  confettiContainer.className = 'confetti-container';
  winScreen.appendChild(confettiContainer);

  for (let i = 0; i < 35; i++) {
    const dot = document.createElement('div');
    dot.className = 'confetti-dot';
    dot.style.left = Math.random() * 100 + '%';
    dot.style.top = -10 - Math.random() * 20 + 'px';
    dot.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    dot.style.width = 6 + Math.random() * 8 + 'px';
    dot.style.height = dot.style.width;
    dot.style.animationDelay = Math.random() * 2.5 + 's';
    dot.style.animationDuration = 2 + Math.random() * 2 + 's';
    confettiContainer.appendChild(dot);
  }

  container.querySelector('#win-btn-restart').addEventListener('click', onRestart);
}

function openGame(type) {
  const modal   = document.getElementById('game-modal');
  const gameArea = document.getElementById('game-area');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  if (type === 'trivia') renderTrivia(gameArea);
  if (type === 'memo')   renderMemo(gameArea);
  if (type === 'puzzle') renderPuzzle(gameArea);
}

function closeGame() {
  document.getElementById('game-modal').classList.remove('active');
  document.body.style.overflow = '';
  stopGameTimer();
}

document.getElementById('game-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('game-modal')) closeGame();
});

/* =============================================
   TRIVIA GAME
   ============================================= */
const TRIVIA_QUESTIONS = [
  {
    q: '¿Dónde vive el Cóndor Andino?',
    opts: ['En el mar 🌊', 'En las cumbres de las sierras ⛰️', 'En la selva 🌴'],
    ans: 1,
    fact: '¡Correcto! El cóndor prefiere volar muy alto en las montañas y sierras de Córdoba.'
  },
  {
    q: '¿Qué tipo de animal es el Puma?',
    opts: ['Un pez de colores 🐠', 'Un gran felino carnívoro 🦁', 'Un pájaro cantor 🐦'],
    ans: 1,
    fact: '¡Muy bien! El puma es un gran felino carnívoro que habita en nuestras sierras.'
  },
  {
    q: '¿De qué color es el pelaje del Zorro Gris?',
    opts: ['Verde brillante 🟢', 'Gris con tonos café 🦊', 'Azul y blanco 🔵'],
    ans: 1,
    fact: '¡Correcto! El zorro gris tiene un pelaje grisáceo que le sirve para camuflarse en el monte.'
  },
  {
    q: '¿Qué usa el Tatú Carreta para protegerse como si fuera un escudo?',
    opts: ['Su fuerte caparazón 🛡️', 'Grandes alas 🦅', 'Una cola con espinas 🦔'],
    ans: 0,
    fact: '¡Exacto! El tatú carreta tiene un caparazón de placas duras que lo protege de los peligros.'
  },
  {
    q: '¿Qué come la Corzuela Parda (el venadito de Córdoba)?',
    opts: ['Hojas y plantas del bosque 🌿', 'Peces de río 🐟', 'Hamburguesas 🍔'],
    ans: 0,
    fact: '¡Excelente! La corzuela parda es un animal herbívoro, es decir, come plantitas y hojas.'
  },
  {
    q: '¿Qué hace la Lechuza Vizcachera cuando tiene nido?',
    opts: ['Canta ópera 🎶', 'Vive en cuevas en el suelo 🦉', 'Nada bajo el agua 🐳'],
    ans: 1,
    fact: '¡Correcto! A diferencia de otras lechuzas, la lechuza vizcachera hace su nido en cuevas en el suelo.'
  }
];

function renderTrivia(container) {
  let currentQ = 0;
  let score = 0;

  function showQuestion() {
    if (currentQ >= TRIVIA_QUESTIONS.length) {
      showResult();
      return;
    }
    const q = TRIVIA_QUESTIONS[currentQ];
    const progressPct = (currentQ / TRIVIA_QUESTIONS.length) * 100;

    container.innerHTML = `
      <div class="trivia-container">
        <h2 class="trivia-title">❓ Trivia Animal</h2>
        <p class="trivia-score">Pregunta ${currentQ + 1} de ${TRIVIA_QUESTIONS.length}</p>
        
        <div class="trivia-progress-bar">
          <div class="trivia-progress-fill" style="width: ${progressPct}%"></div>
        </div>

        <div class="trivia-question">${q.q}</div>
        <div class="trivia-options" id="trivia-options-box">
          ${q.opts.map((opt, i) => `
            <button class="trivia-btn" data-index="${i}">${opt}</button>
          `).join('')}
        </div>
        <div class="trivia-feedback" id="trivia-feedback"></div>
        <button class="trivia-next" id="trivia-next">Siguiente →</button>
      </div>
    `;

    const optionsBox = container.querySelector('#trivia-options-box');
    const feedback = container.querySelector('#trivia-feedback');
    const nextBtn = container.querySelector('#trivia-next');
    const progressFill = container.querySelector('.trivia-progress-fill');

    optionsBox.addEventListener('click', e => {
      const btn = e.target.closest('.trivia-btn');
      if (!btn || btn.disabled) return;

      const idx = parseInt(btn.dataset.index);
      const btns = optionsBox.querySelectorAll('.trivia-btn');
      btns.forEach(b => b.disabled = true);

      // Smooth progress bar update
      progressFill.style.width = ((currentQ + 1) / TRIVIA_QUESTIONS.length) * 100 + '%';

      if (idx === q.ans) {
        btn.classList.add('correct');
        feedback.innerHTML = `✅ ${q.fact}`;
        feedback.style.color = '#2d7a3a';
        score++;
      } else {
        btn.classList.add('wrong');
        btns[q.ans].classList.add('correct');
        feedback.innerHTML = `❌ ${q.fact}`;
        feedback.style.color = '#ef233c';
      }
      nextBtn.style.display = 'inline-block';
    });

    nextBtn.addEventListener('click', () => {
      currentQ++;
      showQuestion();
    });
  }

  function showResult() {
    const pct = Math.round((score / TRIVIA_QUESTIONS.length) * 100);
    const emoji = pct >= 80 ? '🏆' : pct >= 50 ? '⭐' : '📚';
    const msg = pct >= 80 ? '¡Sos un verdadero Mini Explorador! 🌿' :
                pct >= 50 ? '¡Muy bien! Seguí aprendiendo sobre la fauna cordobesa 🦊' :
                            '¡No te rindas! Visitá la sección de curiosidades y volvé a intentarlo 🦌';

    renderWinScreen(container, emoji, '¡Trivia Completada!', msg, [
      { label: 'Puntaje', value: `${score}/${TRIVIA_QUESTIONS.length}` },
      { label: 'Efectividad', value: `${pct}%` }
    ], () => renderTrivia(container));
  }

  showQuestion();
}

/* =============================================
   MEMOTEST GAME
   ============================================= */
const MEMO_EMOJIS = ['🦁', '🦅', '🦌', '🦊', '🦎', '🛡️', '🐹', '🦉'];

function renderMemo(container) {
  const pairs = [...MEMO_EMOJIS, ...MEMO_EMOJIS];
  const shuffled = pairs.sort(() => Math.random() - 0.5);
  let flipped  = [];
  let matched  = 0;
  let moves    = 0;
  let locked   = false;

  container.innerHTML = `
    <div class="memo-container">
      <h2 class="memo-title">🃏 Memotest Animal</h2>
      <p class="memo-info">Encontrá los pares de animales</p>
      
      <div class="game-hud">
        <span>⏱️ Tiempo: <strong id="memo-timer">0:00</strong></span>
        <span>🐾 Movimientos: <strong id="memo-moves">0</strong></span>
      </div>

      <div class="memo-grid" id="memo-grid"></div>
      <button class="memo-reset" id="memo-btn-reset">🔄 Nueva partida</button>
    </div>
  `;

  const grid = container.querySelector('#memo-grid');
  const movesVal = container.querySelector('#memo-moves');
  const timerEl = container.querySelector('#memo-timer');

  startGameTimer(timerEl);

  shuffled.forEach((emoji, idx) => {
    const card = document.createElement('div');
    card.className = 'memo-card';
    card.dataset.emoji = emoji;
    card.innerHTML = `
      <div class="memo-card-inner">
        <div class="memo-card-back">🐾</div>
        <div class="memo-card-front">${emoji}</div>
      </div>
    `;

    card.addEventListener('click', () => {
      if (locked) return;
      if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

      card.classList.add('flipped');
      flipped.push(card);

      if (flipped.length === 2) {
        locked = true;
        moves++;
        movesVal.textContent = moves;

        if (flipped[0].dataset.emoji === flipped[1].dataset.emoji) {
          flipped.forEach(c => {
            c.classList.remove('flipped');
            c.classList.add('matched');
          });
          matched++;
          flipped = [];
          locked  = false;

          if (matched === MEMO_EMOJIS.length) {
            const totalSecs = stopGameTimer();
            setTimeout(() => {
              renderWinScreen(container, '🏆', '¡Excelente Memoria!', 'Encontraste todos los pares de animales cordobeses.', [
                { label: 'Movimientos', value: moves },
                { label: 'Tiempo', value: formatTime(totalSecs) }
              ], () => renderMemo(container));
            }, 800);
          }
        } else {
          setTimeout(() => {
            flipped.forEach(c => c.classList.remove('flipped'));
            flipped = [];
            locked  = false;
          }, 1000);
        }
      }
    });

    grid.appendChild(card);
  });

  container.querySelector('#memo-btn-reset').addEventListener('click', () => {
    stopGameTimer();
    renderMemo(container);
  });
}

/* =============================================
   PUZZLE GAME (sliding)
   ============================================= */
const PUZZLE_SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];

// Shuffle algorithm for swap puzzle (Fisher-Yates)
function getShuffledPuzzle() {
  let tiles = [...PUZZLE_SOLVED];
  for (let i = tiles.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  // Make sure it's not solved at start
  const solved = tiles.every((t, i) => t === i);
  if (solved) return getShuffledPuzzle();
  return tiles;
}

function renderPuzzle(container) {
  let tiles = getShuffledPuzzle();
  let moves = 0;
  let draggedIdx = null;
  let selectedIdx = null;

  container.innerHTML = `
    <div class="puzzle-container">
      <h2 class="puzzle-title">🧩 Rompecabezas</h2>
      <p class="puzzle-info">Arrastrá las piezas o hacé clic en dos de ellas para intercambiarlas</p>
      
      <div class="game-hud">
        <span>⏱️ Tiempo: <strong id="puzzle-timer">0:00</strong></span>
        <span>🐾 Movimientos: <strong id="puzzle-moves">0</strong></span>
      </div>

      <div class="puzzle-board" id="puzzle-board"></div>
      <button class="puzzle-reset" id="puzzle-btn-reset">🔄 Barajar</button>
    </div>
  `;

  const board = container.querySelector('#puzzle-board');
  const movesVal = container.querySelector('#puzzle-moves');
  const timerEl = container.querySelector('#puzzle-timer');

  startGameTimer(timerEl);
  renderBoard();

  function renderBoard() {
    board.innerHTML = '';
    tiles.forEach((tileValue, idx) => {
      const piece = document.createElement('div');
      piece.className = 'puzzle-piece';
      piece.draggable = true;
      piece.dataset.index = idx;
      
      const r = Math.floor(tileValue / 3);
      const c = tileValue % 3;
      const posX = (c / 2) * 100;
      const posY = (r / 2) * 100;
      
      piece.style.backgroundImage = "url('rompecabezas.png.png')";
      piece.style.backgroundSize = "300% 300%";
      piece.style.backgroundPosition = `${posX}% ${posY}%`;
      
      // Selection highlight fallback for clicks (mobile/desktop)
      if (selectedIdx === idx) {
        piece.classList.add('selected');
      }
      
      // Click selection to swap
      piece.addEventListener('click', () => {
        if (selectedIdx === null) {
          selectedIdx = idx;
          renderBoard();
        } else {
          if (selectedIdx !== idx) {
            // Swap pieces in array
            const temp = tiles[selectedIdx];
            tiles[selectedIdx] = tiles[idx];
            tiles[idx] = temp;
            moves++;
            movesVal.textContent = moves;
          }
          selectedIdx = null;
          renderBoard();
        }
      });
      
      // HTML5 Drag and Drop events
      piece.addEventListener('dragstart', (e) => {
        draggedIdx = idx;
        e.target.style.opacity = '0.4';
        e.dataTransfer.setData('text/plain', idx);
        e.dataTransfer.effectAllowed = 'move';
      });
      
      piece.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });
      
      piece.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetPiece = e.target.closest('.puzzle-piece');
        if (!targetPiece) return;
        
        const targetIdx = parseInt(targetPiece.dataset.index);
        if (draggedIdx !== null && draggedIdx !== targetIdx) {
          // Swap pieces in array
          const temp = tiles[draggedIdx];
          tiles[draggedIdx] = tiles[targetIdx];
          tiles[targetIdx] = temp;
          moves++;
          movesVal.textContent = moves;
        }
        renderBoard();
      });
      
      piece.addEventListener('dragend', (e) => {
        e.target.style.opacity = '1';
        draggedIdx = null;
      });
      
      board.appendChild(piece);
    });
    
    checkWin();
  }

  function checkWin() {
    const solved = tiles.every((t, i) => t === i);
    if (solved) {
      const totalSecs = stopGameTimer();
      
      // Make pieces unclickable/undraggable
      const pieces = board.querySelectorAll('.puzzle-piece');
      pieces.forEach(p => {
        p.draggable = false;
        p.style.pointerEvents = 'none';
      });

      setTimeout(() => {
        renderWinScreen(container, '🏆', '¡Rompecabezas Armado!', 'Ordenaste todas las piezas del rompecabezas cordobés.', [
          { label: 'Movimientos', value: moves },
          { label: 'Tiempo', value: formatTime(totalSecs) }
        ], () => renderPuzzle(container));
      }, 1200);
    }
  }

  container.querySelector('#puzzle-btn-reset').addEventListener('click', () => {
    stopGameTimer();
    renderPuzzle(container);
  });
}

// ---- Nav logo click → home ----
document.querySelector('.nav-logo').addEventListener('click', () => scrollToSection('inicio'));