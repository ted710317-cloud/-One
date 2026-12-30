/**
 * 康軒國語三上 第七課《淡水小鎮》— 植物大戰殭屍風格 2D HD 教學遊戲引擎
 */
(() => {
  const W = 1120;
  const H = 600;
  const GRID = {
    rows: 3,
    cols: 6,
    left: 210,
    top: 145,
    cellW: 132,
    cellH: 136
  };

  const PLANT_DEFS = [
    { id: 'sunflower', name: '太陽花英雄', cost: 50, cd: 5, role: '產陽光', hp: 125 },
    { id: 'pea', name: '豌豆砲手', cost: 100, cd: 4, role: '單線連射', hp: 125 },
    { id: 'egg', name: '鐵甲堅果', cost: 50, cd: 10, role: '高防盾牌', hp: 500 },
    { id: 'ice', name: '寒冰射手', cost: 150, cd: 6, role: '冰凍減速', hp: 135 },
    { id: 'orange', name: '雙星爆爆', cost: 150, cd: 14, role: '範圍爆破', hp: 999 }
  ];

  const ENEMY_TYPES = {
    mist: { name: '經典小殭屍', hp: 110, speed: 24, dps: 22 },
    hat: { name: '路障先鋒殭屍', hp: 205, speed: 22, dps: 26 },
    pot: { name: '鐵桶重裝殭屍', hp: 320, speed: 20, dps: 30 },
    captain: { name: '海盜船長王', hp: 540, speed: 18, dps: 38 }
  };

  const WAVE_SCRIPT = [
    // 第一波：循序漸進（共 6 隻）
    { time: 4, row: 1, type: 'mist', wave: 1 },
    { time: 13, row: 0, type: 'mist', wave: 1 },
    { time: 22, row: 2, type: 'hat', wave: 1 },
    { time: 30, row: 1, type: 'mist', wave: 1 },
    { time: 38, row: 0, type: 'hat', wave: 1 },
    { time: 44, row: 2, type: 'mist', wave: 1 },
    // 第二波：一大波來襲＋波浪船長（共 8 隻）
    { time: 54, row: 1, type: 'mist', wave: 2, banner: true },
    { time: 56, row: 0, type: 'hat', wave: 2 },
    { time: 62, row: 2, type: 'pot', wave: 2 },
    { time: 68, row: 1, type: 'hat', wave: 2 },
    { time: 74, row: 0, type: 'pot', wave: 2 },
    { time: 79, row: 2, type: 'mist', wave: 2 },
    { time: 84, row: 1, type: 'captain', wave: 2 },
    { time: 88, row: 0, type: 'hat', wave: 2 }
  ];

  // DOM
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const stageFrame = document.getElementById('stageFrame');
  const sunCountEl = document.getElementById('sunCount');
  const seedCardsEl = document.getElementById('seedCards');
  const btnQuizSun = document.getElementById('btnQuizSun');
  const btnShovel = document.getElementById('btnShovel');
  const btnPause = document.getElementById('btnPause');
  const btnSpeed = document.getElementById('btnSpeed');
  const btnSound = document.getElementById('btnSound');
  const btnNotes = document.getElementById('btnNotes');
  const hudHintEl = document.getElementById('hudHint');
  const heroTierPillEl = document.getElementById('heroTierPill');
  const waveLabelEl = document.getElementById('waveLabel');
  const waveBarFillEl = document.getElementById('waveBarFill');
  const waveBannerEl = document.getElementById('waveBanner');

  // Modals
  const introModal = document.getElementById('introModal');
  const quizModal = document.getElementById('quizModal');
  const notesModal = document.getElementById('notesModal');
  const resultModal = document.getElementById('resultModal');

  // Game State
  let state = null;
  let lastFrame = 0;
  let quizPool = [];
  let quizIndex = 0;

  function initState() {
    state = {
      running: false,
      pausedByUser: false,
      pausedByModal: true,
      speed: 1,
      time: 0,
      battleTime: 0,
      sun: 150,
      selectedCard: null,
      shovelMode: false,
      hoverCell: null,
      cooldowns: { sunflower: 0, pea: 0, egg: 0, ice: 0, orange: 0 },
      plants: [],
      enemies: [],
      bullets: [],
      sunOrbs: [],
      particles: [],
      floats: [],
      ferries: [
        { row: 0, x: GRID.left - 34, active: false, used: false },
        { row: 1, x: GRID.left - 34, active: false, used: false },
        { row: 2, x: GRID.left - 34, active: false, used: false }
      ],
      spawnIndex: 0,
      skySunTimer: 6,
      wave2Announced: false,
      defeatedCount: 0,
      quizAsked: 0,
      quizCorrect: 0,
      streak: 0,
      heroTier: 1,
      wrongLog: [],
      ended: false
    };
    shuffleQuizPool();
    renderSeedCards();
    updateUI();
  }

  function shuffleQuizPool() {
    quizPool = [...window.LESSON7_DATA.questions];
    for (let i = quizPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [quizPool[i], quizPool[j]] = [quizPool[j], quizPool[i]];
    }
    quizIndex = 0;
  }

  function nextQuestion() {
    if (quizIndex >= quizPool.length) shuffleQuizPool();
    return quizPool[quizIndex++];
  }

  // ===== Canvas HiDPI 響應式調整 =====
  function resizeCanvas() {
    const rect = stageFrame.getBoundingClientRect();
    const targetRatio = W / H;
    let cw = rect.width;
    let ch = rect.width / targetRatio;
    if (ch > rect.height) {
      ch = rect.height;
      cw = ch * targetRatio;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(cw)}px`;
    canvas.style.height = `${Math.floor(ch)}px`;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);

  // ===== Seed Cards UI =====
  function renderSeedCards() {
    seedCardsEl.innerHTML = '';
    PLANT_DEFS.forEach((def) => {
      const card = document.createElement('button');
      card.className = 'seed-card';
      card.type = 'button';
      card.dataset.id = def.id;
      card.innerHTML = `
        <div class="seed-card-top">
          <canvas class="seed-thumb" width="76" height="76" data-thumb="${def.id}"></canvas>
          <div class="seed-meta">
            <span class="seed-name">${def.name}</span>
            <span class="seed-role">${def.role}</span>
          </div>
        </div>
        <div class="seed-card-bottom">
          <span>☀️${def.cost}</span>
          <span>${state.heroTier >= 3 ? '👑傳說' : state.heroTier >= 2 ? '🔥覺醒' : '⭐守衛'}</span>
        </div>
        <div class="cooldown-mask" id="cd-${def.id}"></div>
      `;
      card.addEventListener('click', () => selectCard(def.id));
      seedCardsEl.appendChild(card);
    });
    refreshSeedPortraits();
  }

  function refreshSeedPortraits() {
    seedCardsEl.querySelectorAll('canvas[data-thumb]').forEach((cv) => {
      window.TamsuiArt.drawSeedPortrait(cv, cv.dataset.thumb, state.heroTier);
    });
  }

  function selectCard(id) {
    if (!state.running || state.ended) return;
    const def = PLANT_DEFS.find((p) => p.id === id);
    if (!def) return;
    if (state.cooldowns[id] > 0 || state.sun < def.cost) {
      window.gameAudio.playWrong();
      hudHintEl.textContent = state.sun < def.cost
        ? `☀️ 陽光不夠種「${def.name}」囉！點橘色「答題補陽光」按鈕就能拿 +75☀️！`
        : `⏳ 「${def.name}」還在冷卻中，稍等一下下喔！`;
      return;
    }
    window.gameAudio.playSelect();
    state.shovelMode = false;
    state.selectedCard = state.selectedCard === id ? null : id;
    hudHintEl.textContent = state.selectedCard
      ? `🌱 請點選草地上的空格，種下「${def.name}」！`
      : '💡 點選上方植物卡片再點草地種植；陽光不夠時點「答題補陽光」！';
    updateUI();
  }

  btnShovel.addEventListener('click', () => {
    if (!state.running || state.ended) return;
    window.gameAudio.playSelect();
    state.selectedCard = null;
    state.shovelMode = !state.shovelMode;
    hudHintEl.textContent = state.shovelMode
      ? '🪴 鏟除模式：點擊草地上不需要的植物即可移除'
      : '💡 點選上方植物卡片再點草地種植；陽光不夠時點「答題補陽光」！';
    updateUI();
  });

  function updateUI() {
    sunCountEl.textContent = state.sun;
    btnShovel.classList.toggle('selected', state.shovelMode);

    PLANT_DEFS.forEach((def) => {
      const card = seedCardsEl.querySelector(`[data-id="${def.id}"]`);
      if (!card) return;
      const cdLeft = state.cooldowns[def.id] || 0;
      const mask = document.getElementById(`cd-${def.id}`);
      if (mask) mask.style.height = `${Math.min(100, (cdLeft / def.cd) * 100)}%`;
      const isDisabled = state.sun < def.cost || cdLeft > 0;
      card.classList.toggle('disabled', isDisabled);
      card.classList.toggle('selected', state.selectedCard === def.id);
    });

    const total = WAVE_SCRIPT.length;
    const progress = ((state.spawnIndex + state.defeatedCount) / (total * 2)) * 100;
    waveBarFillEl.style.width = `${Math.min(100, Math.round(progress))}%`;
    waveLabelEl.textContent = state.wave2Announced ? '第 2 波 / 共 2 波' : '第 1 波 / 共 2 波';

    if (heroTierPillEl) {
      heroTierPillEl.classList.toggle('lv3', state.heroTier >= 3);
      if (state.heroTier === 1) {
        const left = Math.max(1, 2 - state.quizCorrect);
        heroTierPillEl.textContent = `⭐ Lv.1 守衛・再對 ${left} 題覺醒`;
      } else if (state.heroTier === 2) {
        const left = Math.max(1, 4 - state.quizCorrect);
        heroTierPillEl.textContent = `🔥 Lv.2 英雄覺醒・再對 ${left} 題雙發`;
      } else {
        heroTierPillEl.textContent = '👑 Lv.3 傳說雙發型態已解鎖！';
      }
    }
  }

  // ===== Pointer Events on Canvas =====
  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  function findCell(x, y) {
    const c = Math.floor((x - GRID.left) / GRID.cellW);
    const r = Math.floor((y - GRID.top) / GRID.cellH);
    if (r >= 0 && r < GRID.rows && c >= 0 && c < GRID.cols) {
      return { r, c };
    }
    return null;
  }

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    state.hoverCell = findCell(x, y);
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoverCell = null;
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.running || state.pausedByModal || state.pausedByUser || state.ended) return;
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);

    // 1. 先檢查是否點到陽光球（加大點擊熱區方便三年級學生）
    for (let i = state.sunOrbs.length - 1; i >= 0; i--) {
      const orb = state.sunOrbs[i];
      if (Math.hypot(x - orb.x, y - orb.y) <= 38) {
        collectSun(i);
        return;
      }
    }

    const cell = findCell(x, y);
    if (!cell) return;

    const existingIdx = state.plants.findIndex((p) => p.row === cell.r && p.col === cell.c);

    // 2. 鏟除模式
    if (state.shovelMode) {
      if (existingIdx !== -1) {
        const removed = state.plants.splice(existingIdx, 1)[0];
        window.gameAudio.playShovel();
        addParticles(removed.x, removed.y, '#86efac', 8);
        state.shovelMode = false;
        hudHintEl.textContent = '✅ 已移除植物，可以種新的植物夥伴囉！';
        updateUI();
      }
      return;
    }

    // 3. 種植植物
    if (state.selectedCard) {
      if (existingIdx !== -1) {
        window.gameAudio.playWrong();
        hudHintEl.textContent = '⚠️ 這一格已經有植物囉，請選其他空格！';
        return;
      }
      const def = PLANT_DEFS.find((p) => p.id === state.selectedCard);
      if (!def || state.sun < def.cost || state.cooldowns[def.id] > 0) return;

      state.sun -= def.cost;
      state.cooldowns[def.id] = def.cd;
      const px = GRID.left + cell.c * GRID.cellW + GRID.cellW / 2;
      const py = GRID.top + cell.r * GRID.cellH + GRID.cellH / 2;

      state.plants.push({
        id: Math.random(),
        type: def.id,
        row: cell.r,
        col: cell.c,
        x: px,
        y: py,
        hp: def.hp,
        maxHp: def.hp,
        timer: def.id === 'sunflower' ? 5.5 : 0.6,
        glowTimer: 0,
        shootAnim: 0,
        fuseProgress: 0,
        animScaleX: 1.25,
        animScaleY: 0.78
      });

      window.gameAudio.playPlant();
      addParticles(px, py + 14, '#bbf7d0', 10);
      state.selectedCard = null;
      hudHintEl.textContent = `🌟 成功種下「${def.name}」！繼續努力守護紅毛城！`;
      updateUI();
    }
  });

  function collectSun(index) {
    const orb = state.sunOrbs.splice(index, 1)[0];
    const sunVal = orb.val || 25;
    state.sun += sunVal;
    window.gameAudio.playSun();
    addFloatText(orb.x, orb.y - 10, `+${sunVal}☀️`, '#fde047');
    addParticles(orb.x, orb.y, '#fef08a', 8);
    updateUI();
  }

  // ===== Quiz Modal System =====
  function openQuiz() {
    if (!state.running || state.ended) return;
    state.pausedByModal = true;
    window.gameAudio.playSelect();

    const q = nextQuestion();
    const catEl = document.getElementById('quizCategory');
    const streakEl = document.getElementById('quizStreak');
    const qEl = document.getElementById('quizQuestion');
    const optsEl = document.getElementById('quizOptions');
    const fbEl = document.getElementById('quizFeedback');
    const contBtn = document.getElementById('btnQuizContinue');

    const bonus = Math.min(25, state.streak * 10);
    const reward = 75 + bonus;
    const nextHint = state.heroTier === 1
      ? `再對 ${Math.max(1, 2 - state.quizCorrect)} 題解鎖英雄覺醒`
      : state.heroTier === 2
        ? `再對 ${Math.max(1, 4 - state.quizCorrect)} 題解鎖傳說雙發`
        : '傳說雙發強化中';
    catEl.textContent = `第七課・${q.category}`;
    streakEl.textContent = `連對 ${state.streak} 題・+${reward}☀️（${nextHint}）`;
    qEl.textContent = q.prompt;

    fbEl.className = 'quiz-feedback';
    fbEl.textContent = '';
    contBtn.style.display = 'none';

    const labels = ['A', 'B', 'C', 'D'];
    optsEl.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.innerHTML = `<span class="opt-tag">${labels[idx]}</span><span>${optText}</span>`;
      btn.addEventListener('click', () => handleAnswer(q, idx, reward, optsEl, fbEl, contBtn));
      optsEl.appendChild(btn);
    });

    quizModal.classList.add('open');
  }

  function handleAnswer(q, chosenIdx, reward, optsEl, fbEl, contBtn) {
    const buttons = Array.from(optsEl.querySelectorAll('.quiz-opt-btn'));
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === chosenIdx) b.classList.add('wrong');
    });

    state.quizAsked += 1;
    if (chosenIdx === q.answer) {
      state.quizCorrect += 1;
      state.streak += 1;
      state.sun += reward;

      const prevTier = state.heroTier;
      if (state.quizCorrect >= 4) state.heroTier = 3;
      else if (state.quizCorrect >= 2) state.heroTier = 2;

      let evoMsg = '';
      if (state.heroTier > prevTier) {
        window.gameAudio.playVictory();
        renderSeedCards();
        state.plants.forEach((pl) => {
          addParticles(pl.x, pl.y, '#fde047', 14);
        });
        evoMsg = state.heroTier === 2
          ? '<br>🔥 <b>【Lv.2 英雄覺醒】解鎖！</b>全體植物換上帥氣頭帶／護目鏡，攻速與威力提升！'
          : '<br>👑 <b>【Lv.3 傳說進化】解鎖！</b>全體植物戴上黃金皇冠，射手發射雙連發強化砲彈！';
      } else {
        window.gameAudio.playCorrect();
      }
      fbEl.className = 'quiz-feedback show is-ok';
      fbEl.innerHTML = `<strong>🎉 答對了！獲得 +${reward}☀️ 陽光！</strong>${evoMsg}<br>${q.explanation}`;
    } else {
      state.streak = 0;
      const consolation = 15;
      state.sun += consolation;
      state.wrongLog.push({
        prompt: q.prompt,
        correctText: q.options[q.answer],
        explanation: q.explanation
      });
      window.gameAudio.playWrong();
      fbEl.className = 'quiz-feedback show is-err';
      fbEl.innerHTML = `<strong>💡 差一點點！正確答案是「${q.options[q.answer]}」</strong>（送你加油陽光 +${consolation}☀️）<br>${q.explanation}`;
    }

    updateUI();
    contBtn.style.display = 'inline-flex';
  }

  document.getElementById('btnQuizContinue').addEventListener('click', () => {
    quizModal.classList.remove('open');
    state.pausedByModal = false;
  });

  btnQuizSun.addEventListener('click', openQuiz);

  // ===== Notes Modal =====
  function renderNotes() {
    const body = document.getElementById('notesBody');
    body.innerHTML = window.LESSON7_DATA.notes.map((sec) => `
      <div class="notes-section">
        <h3>${sec.title}</h3>
        <ul>${sec.items.map((it) => `<li>${it}</li>`).join('')}</ul>
      </div>
    `).join('');
  }

  function openNotes() {
    state.pausedByModal = true;
    notesModal.classList.add('open');
  }
  btnNotes.addEventListener('click', openNotes);
  document.getElementById('btnIntroNotes').addEventListener('click', () => {
    notesModal.classList.add('open');
  });
  document.getElementById('btnCloseNotes').addEventListener('click', () => {
    notesModal.classList.remove('open');
    if (state.running && !introModal.classList.contains('open') && !quizModal.classList.contains('open')) {
      state.pausedByModal = false;
    }
  });

  // ===== Top Controls =====
  btnSpeed.addEventListener('click', () => {
    state.speed = state.speed === 1 ? 1.5 : 1;
    btnSpeed.textContent = `⏩ ${state.speed}x`;
    btnSpeed.classList.toggle('active', state.speed > 1);
  });

  btnSound.addEventListener('click', () => {
    window.gameAudio.enabled = !window.gameAudio.enabled;
    btnSound.textContent = window.gameAudio.enabled ? '🔊' : '🔇';
  });

  btnPause.addEventListener('click', () => {
    if (!state.running || state.ended) return;
    state.pausedByUser = !state.pausedByUser;
    btnPause.textContent = state.pausedByUser ? '▶️' : '⏸️';
    btnPause.classList.toggle('active', state.pausedByUser);
    hudHintEl.textContent = state.pausedByUser
      ? '⏸️ 遊戲已暫停，再按一次右上角 ▶️ 繼續！'
      : '💡 點選上方植物卡片再點草地種植；陽光不夠時點「答題補陽光」！';
  });

  document.getElementById('btnStartGame').addEventListener('click', () => {
    introModal.classList.remove('open');
    state.running = true;
    state.pausedByModal = false;
    window.gameAudio.playSelect();
  });

  document.getElementById('btnReplay').addEventListener('click', () => {
    resultModal.classList.remove('open');
    initState();
    state.running = true;
    state.pausedByModal = false;
  });

  // ===== Game Update Loop =====
  function spawnEnemy(item) {
    const def = ENEMY_TYPES[item.type];
    const y = GRID.top + item.row * GRID.cellH + GRID.cellH / 2;
    state.enemies.push({
      id: Math.random(),
      seed: Math.random() * 10,
      type: item.type,
      row: item.row,
      x: GRID.left + GRID.cols * GRID.cellW + 26,
      y,
      hp: def.hp,
      maxHp: def.hp,
      speed: def.speed,
      dps: def.dps,
      slowTimer: 0,
      hitFlash: 0
    });
  }

  function showWaveBanner(msg) {
    waveBannerEl.textContent = msg;
    waveBannerEl.classList.add('show');
    window.gameAudio.playWave();
    setTimeout(() => waveBannerEl.classList.remove('show'), 2800);
  }

  function addParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 30,
        r: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25
      });
    }
  }

  function addFloatText(x, y, text, color) {
    state.floats.push({ x, y, text, color, life: 1.0 });
  }

  function update(dt) {
    state.time += dt;
    if (!state.running || state.pausedByModal || state.pausedByUser || state.ended) return;

    const bdt = dt * state.speed;
    state.battleTime += bdt;

    // 1. 卡片冷卻
    let uiDirty = false;
    for (const k of Object.keys(state.cooldowns)) {
      if (state.cooldowns[k] > 0) {
        state.cooldowns[k] = Math.max(0, state.cooldowns[k] - bdt);
        uiDirty = true;
      }
    }

    // 2. 天降陽光
    state.skySunTimer -= bdt;
    if (state.skySunTimer <= 0) {
      state.skySunTimer = 9;
      state.sunOrbs.push({
        id: Math.random(),
        x: GRID.left + 50 + Math.random() * (GRID.cols * GRID.cellW - 100),
        y: 40,
        targetY: GRID.top + 40 + Math.random() * (GRID.rows * GRID.cellH - 80),
        life: 10
      });
    }

    // 3. 波次出怪
    while (
      state.spawnIndex < WAVE_SCRIPT.length &&
      state.battleTime >= WAVE_SCRIPT[state.spawnIndex].time
    ) {
      const item = WAVE_SCRIPT[state.spawnIndex];
      if (item.banner && !state.wave2Announced) {
        state.wave2Announced = true;
        showWaveBanner('⚠️ 第二波！波浪船長帶著小怪來襲啦！');
      }
      spawnEnemy(item);
      state.spawnIndex += 1;
      uiDirty = true;
    }

    // 4. 更新植物行為
    for (let i = state.plants.length - 1; i >= 0; i--) {
      const p = state.plants[i];
      p.animScaleX += (1 - p.animScaleX) * Math.min(1, dt * 10);
      p.animScaleY += (1 - p.animScaleY) * Math.min(1, dt * 10);
      if (p.shootAnim > 0) p.shootAnim = Math.max(0, p.shootAnim - bdt * 4);
      if (p.glowTimer > 0) p.glowTimer = Math.max(0, p.glowTimer - bdt);

      if (p.type === 'sunflower') {
        p.timer -= bdt;
        if (p.timer <= 0) {
          p.timer = state.heroTier >= 2 ? 9 : 10;
          p.glowTimer = 0.85;
          state.sunOrbs.push({
            id: Math.random(),
            x: p.x + (Math.random() * 26 - 13),
            y: p.y - 12,
            targetY: p.y + 18,
            val: state.heroTier >= 3 ? 35 : (state.heroTier >= 2 ? 30 : 25),
            life: 11
          });
        }
      } else if (p.type === 'egg' && state.heroTier >= 3 && p.hp < p.maxHp) {
        p.hp = Math.min(p.maxHp, p.hp + 6 * bdt);
      } else if (p.type === 'pea' || p.type === 'ice') {
        p.timer -= bdt;
        const hasTarget = state.enemies.some((e) => e.row === p.row && e.x > p.x - 10);
        if (hasTarget && p.timer <= 0) {
          const baseCd = p.type === 'ice' ? 1.55 : 1.35;
          p.timer = state.heroTier >= 2 ? baseCd * 0.82 : baseCd;
          p.shootAnim = 1;
          p.animScaleX = 0.86;
          p.animScaleY = 1.14;
          const dmgBoost = state.heroTier >= 2 ? 1.25 : 1.0;
          const baseDmg = Math.round((p.type === 'ice' ? 24 : 26) * dmgBoost);
          state.bullets.push({
            row: p.row,
            x: p.x + 28,
            y: p.y - 10,
            vx: 380,
            dmg: baseDmg,
            ice: p.type === 'ice',
            hero: state.heroTier >= 2
          });
          if (state.heroTier >= 3) {
            state.bullets.push({
              row: p.row,
              x: p.x + 8,
              y: p.y - 10,
              vx: 380,
              dmg: Math.round(baseDmg * 0.75),
              ice: p.type === 'ice',
              hero: true
            });
          }
          window.gameAudio.playShoot(p.type === 'ice');
        }
      } else if (p.type === 'orange') {
        p.fuseProgress += bdt / 0.85;
        if (p.fuseProgress >= 1) {
          // 3x3 範圍爆破
          window.gameAudio.playBoom();
          addParticles(p.x, p.y, '#fb923c', 24);
          addParticles(p.x, p.y, '#fde047', 16);
          addFloatText(p.x, p.y - 24, '夕陽大爆發!', '#fde047');
          for (let j = state.enemies.length - 1; j >= 0; j--) {
            const e = state.enemies[j];
            if (Math.abs(e.row - p.row) <= 1 && Math.abs(e.x - p.x) <= GRID.cellW * 1.35) {
              e.hp -= 280;
              e.hitFlash = 0.2;
              if (e.hp <= 0) {
                defeatEnemy(j);
              }
            }
          }
          state.plants.splice(i, 1);
          uiDirty = true;
        }
      }
    }

    // 5. 更新子彈
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * bdt;
      if (b.x > W + 40) {
        state.bullets.splice(i, 1);
        continue;
      }
      let hitIdx = -1;
      for (let j = 0; j < state.enemies.length; j++) {
        const e = state.enemies[j];
        if (e.row === b.row && Math.abs(e.x - b.x) < 28) {
          hitIdx = j;
          break;
        }
      }
      if (hitIdx !== -1) {
        const e = state.enemies[hitIdx];
        e.hp -= b.dmg;
        e.hitFlash = 0.12;
        if (b.ice) e.slowTimer = 3.2;
        window.gameAudio.playHit(e.type === 'pot' && e.hp > e.maxHp * 0.4);
        addParticles(b.x, b.y, b.ice ? '#7dd3fc' : '#86efac', 5);
        state.bullets.splice(i, 1);
        if (e.hp <= 0) {
          defeatEnemy(hitIdx);
          uiDirty = true;
        }
      }
    }

    // 6. 更新敵人移動與啃食
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - bdt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - bdt);

      const blocking = state.plants.find(
        (p) => p.row === e.row && p.type !== 'orange' && e.x - p.x < 44 && e.x - p.x > -12
      );
      if (blocking) {
        blocking.hp -= e.dps * bdt;
        if (blocking.hp <= 0) {
          const idx = state.plants.indexOf(blocking);
          if (idx !== -1) state.plants.splice(idx, 1);
          addParticles(blocking.x, blocking.y, '#fca5a5', 10);
        }
      } else {
        const spd = e.slowTimer > 0 ? e.speed * 0.52 : e.speed;
        e.x -= spd * bdt;
      }

      // 檢查是否到達紅毛城左側防線（觸發渡輪或敗北）
      if (e.x <= GRID.left - 16) {
        const ferry = state.ferries[e.row];
        if (!ferry.used) {
          ferry.used = true;
          ferry.active = true;
          window.gameAudio.playFerry();
          addFloatText(ferry.x + 20, GRID.top + e.row * GRID.cellH + 40, '⛴️ 淡水渡輪出動！', '#38bdf8');
        } else if (!ferry.active && e.x <= GRID.left - 58) {
          endGame(false);
          return;
        }
      }
    }

    // 7. 更新淡水渡輪護衛
    state.ferries.forEach((f) => {
      if (!f.active) return;
      f.x += 520 * bdt;
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (e.row === f.row && Math.abs(e.x - f.x) < 42) {
          defeatEnemy(j);
          uiDirty = true;
        }
      }
      if (f.x > W + 60) f.active = false;
    });

    // 8. 更新陽光球
    for (let i = state.sunOrbs.length - 1; i >= 0; i--) {
      const orb = state.sunOrbs[i];
      if (orb.y < orb.targetY) {
        orb.y = Math.min(orb.targetY, orb.y + 72 * bdt);
      } else {
        orb.life -= bdt;
        if (orb.life <= 0) state.sunOrbs.splice(i, 1);
      }
    }

    // 9. 更新粒子與飄字
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const fl = state.floats[i];
      fl.y -= 28 * dt;
      fl.life -= dt;
      if (fl.life <= 0) state.floats.splice(i, 1);
    }

    // 10. 勝利判定
    if (state.spawnIndex >= WAVE_SCRIPT.length && state.enemies.length === 0) {
      endGame(true);
      return;
    }

    if (uiDirty) updateUI();
  }

  function defeatEnemy(idx) {
    const e = state.enemies.splice(idx, 1)[0];
    state.defeatedCount += 1;
    addParticles(e.x, e.y, '#c4b5fd', 12);
    addFloatText(e.x, e.y - 24, '擊退!', '#fef08a');
  }

  function endGame(victory) {
    state.ended = true;
    state.running = false;
    state.pausedByModal = true;
    if (victory) window.gameAudio.playVictory();
    else window.gameAudio.playDefeat();

    const acc = state.quizAsked > 0 ? Math.round((state.quizCorrect / state.quizAsked) * 100) : 100;
    document.getElementById('resultBadge').textContent = victory ? '🎉 闖關成功！' : '💪 差一點點！';
    document.getElementById('resultTitle').textContent = victory
      ? '太棒了！你成功守護了紅毛城與阿婆鐵蛋！'
      : '小怪衝進紅毛城了，再試一次一定沒問題！';
    document.getElementById('resultDesc').textContent = victory
      ? '你已經熟練運用第七課《淡水小鎮》的國語知識擊退全部小怪！'
      : '建議把阿婆鐵蛋盾擺在中間擋怪，搭配「答題補陽光」很快就能穩住防線喔！';
    document.getElementById('statCorrect').textContent = `${state.quizCorrect} / ${state.quizAsked}`;
    document.getElementById('statAccuracy').textContent = `${acc}%`;
    document.getElementById('statDefeated').textContent = `${state.defeatedCount}`;

    const wrongBox = document.getElementById('wrongReviewBox');
    if (state.wrongLog.length === 0) {
      wrongBox.innerHTML = `<div class="quiz-feedback show is-ok">🌟 本次作答完全零失誤，超強的《淡水小鎮》小專家！</div>`;
    } else {
      wrongBox.innerHTML = `
        <p style="font-weight:900;color:#7c2d12;margin-top:6px;">📝 錯題小複習（共 ${state.wrongLog.length} 題）：</p>
        <div class="wrong-list">
          ${state.wrongLog.map((w) => `
            <div class="wrong-item">
              <div><b>題目：</b>${w.prompt}</div>
              <div><strong>正確答案：${w.correctText}</strong></div>
              <div>${w.explanation}</div>
            </div>
          `).join('')}
        </div>
      `;
    }
    updateUI();
    resultModal.classList.add('open');
  }

  // ===== Render Loop =====
  function render() {
    ctx.clearRect(0, 0, W, H);
    window.TamsuiArt.drawBackground(ctx, W, H, state.time, GRID);

    // 格子預覽高亮
    if (state.hoverCell && (state.selectedCard || state.shovelMode)) {
      const hx = GRID.left + state.hoverCell.c * GRID.cellW;
      const hy = GRID.top + state.hoverCell.r * GRID.cellH;
      ctx.save();
      ctx.strokeStyle = state.shovelMode ? '#fb923c' : '#fde047';
      ctx.fillStyle = state.shovelMode ? 'rgba(251, 146, 60, 0.22)' : 'rgba(253, 224, 71, 0.24)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(hx + 4, hy + 4, GRID.cellW - 8, GRID.cellH - 8, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 渡輪護衛
    state.ferries.forEach((f) => {
      if (f.used && !f.active) return;
      const fy = GRID.top + f.row * GRID.cellH + GRID.cellH / 2;
      window.TamsuiArt.drawFerry(ctx, f.x, fy, f.active, state.time);
    });

    // 植物
    state.plants.forEach((p) => window.TamsuiArt.drawPlant(ctx, p, state.time, state.heroTier));

    // 子彈（覺醒後帶金色光暈尾跡）
    state.bullets.forEach((b) => {
      ctx.save();
      if (b.hero) {
        ctx.fillStyle = b.ice ? 'rgba(125, 211, 252, 0.35)' : 'rgba(250, 204, 21, 0.4)';
        ctx.beginPath();
        ctx.ellipse(b.x - 10, b.y, 14, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = b.ice ? '#38bdf8' : '#4ade80';
      ctx.strokeStyle = b.hero ? '#fde047' : (b.ice ? '#075985' : '#14532d');
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.hero ? 10 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(b.x - 3, b.y - 3, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 敵人（依 y 軸微排避免重疊遮擋）
    const sortedEnemies = [...state.enemies].sort((a, b) => a.row - b.row);
    sortedEnemies.forEach((e) => window.TamsuiArt.drawEnemy(ctx, e, state.time));

    // 陽光球
    state.sunOrbs.forEach((orb) => window.TamsuiArt.drawSunOrb(ctx, orb, state.time));

    // 粒子
    state.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 飄浮文字
    state.floats.forEach((fl) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.font = 'bold 18px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    });
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Boot
  renderNotes();
  initState();
  resizeCanvas();
  requestAnimationFrame(loop);
})();
