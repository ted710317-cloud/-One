/**
 * 2D HD 37° 俯瞰透視繪圖引擎（支援元素靈石法陣、雙植物合體特效、元素彈幕與 19 張 PNG 角色）
 * 邏輯座標系：1120 x 620
 */
window.TamsuiArt = (() => {
  const W = 1120;
  const H = 640;

  // 8 欄 × 5 列（40 格）37° 俯視透視棋盤參數
  const PERSP = {
    rows: 5,
    cols: 8,
    rowYs: [152, 228, 310, 399, 496, 602], // 5 列近大遠小：76, 82, 89, 97, 106（共 450px）
    leftTop: 250,
    rightTop: 1002,
    leftBot: 166,
    rightBot: 1086
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rowSpanAtY(y) {
    const y0 = PERSP.rowYs[0];
    const y1 = PERSP.rowYs[PERSP.rows];
    const t = Math.max(-0.2, Math.min(1.2, (y - y0) / (y1 - y0)));
    const left = lerp(PERSP.leftTop, PERSP.leftBot, t);
    const right = lerp(PERSP.rightTop, PERSP.rightBot, t);
    return { left, right, width: right - left, t };
  }

  function rowFootY(r) {
    const top = PERSP.rowYs[r];
    const bot = PERSP.rowYs[r + 1];
    return top + (bot - top) * 0.78;
  }

  function depthScale(r) {
    return [0.72, 0.78, 0.85, 0.92, 1.00][r] || 0.85;
  }

  function cellQuad(r, c) {
    const yTop = PERSP.rowYs[r];
    const yBot = PERSP.rowYs[r + 1];
    const sTop = rowSpanAtY(yTop);
    const sBot = rowSpanAtY(yBot);
    const cwTop = sTop.width / PERSP.cols;
    const cwBot = sBot.width / PERSP.cols;
    return {
      tl: { x: sTop.left + c * cwTop, y: yTop },
      tr: { x: sTop.left + (c + 1) * cwTop, y: yTop },
      br: { x: sBot.left + (c + 1) * cwBot, y: yBot },
      bl: { x: sBot.left + c * cwBot, y: yBot }
    };
  }

  function cellAnchor(r, c) {
    const fy = rowFootY(r);
    const span = rowSpanAtY(fy);
    const cw = span.width / PERSP.cols;
    return {
      x: span.left + (c + 0.5) * cw,
      y: fy,
      cellW: cw
    };
  }

  function findCell(px, py) {
    let r = -1;
    for (let i = 0; i < PERSP.rows; i++) {
      if (py >= PERSP.rowYs[i] && py < PERSP.rowYs[i + 1]) {
        r = i;
        break;
      }
    }
    if (r === -1) return null;
    const span = rowSpanAtY(py);
    const c = Math.floor(((px - span.left) / span.width) * PERSP.cols);
    if (c < 0 || c >= PERSP.cols) return null;
    return { r, c };
  }

  const ASSET_MANIFEST = {
    sunflower_1: './assets/sunflower.png',
    sunflower_2: './assets/sunflower_lv2.png',
    sunflower_3: './assets/sunflower_lv3.png',
    pea_1: './assets/peashooter.png',
    pea_2: './assets/peashooter_lv2.png',
    pea_3: './assets/peashooter_lv3.png',
    pea_saiyan: './assets/pea_saiyan.png?v=20270101a',
    sunflower_saiyan: './assets/sunflower_saiyan.png?v=20270101a',
    egg_saiyan: './assets/walnut_saiyan.png?v=20270101a',
    ice_saiyan: './assets/ice_saiyan.png?v=20270101a',
    egg_1: './assets/walnut.png',
    egg_2: './assets/walnut_lv2.png',
    egg_3: './assets/walnut_lv3.png',
    ice_1: './assets/ice.png',
    ice_2: './assets/ice_lv2.png',
    ice_3: './assets/ice_lv3.png',
    orange_1: './assets/cherry.png',
    orange_2: './assets/cherry_lv2.png',
    orange_3: './assets/cherry_lv3.png',
    enemy_mist: './assets/mist.png',
    enemy_hat: './assets/hat.png',
    enemy_pot: './assets/pot.png',
    enemy_brute: './assets/brute.png',
    enemy_captain: './assets/captain.png',
    bg_harbor: './assets/bg_harbor.jpg',
    bg_fort: './assets/fort_hongmaocheng.png',
    bg_junk: './assets/junk_ship.png',
    fort_grand: './assets/map_grand_book.png',
    bg_lesson6: './assets/bg_lesson6_hd.png',
    bg_lesson7: './assets/bg_lesson7_hd.png',
    bg_lesson8: './assets/bg_lesson8_hd.png',
    bg_lesson9: './assets/bg_lesson9_hd.png',
    bg_lesson10: './assets/bg_lesson10_hd.png',
    bg_lesson11: './assets/bg_lesson11_hd.png',
    bg_lesson12: './assets/bg_lesson12_hd.png',
    fort_l6: './assets/landmark_lesson6.png',
    fort_l7: './assets/landmark_lesson7.png',
    fort_l8: './assets/landmark_lesson8.png',
    fort_l9: './assets/landmark_lesson9.png',
    fort_l10: './assets/landmark_lesson10.png',
    fort_l11: './assets/landmark_lesson11.png',
    fort_l12: './assets/landmark_lesson12.png',
    rescue_l6: './assets/vehicle_lesson6.png',
    rescue_l7: './assets/vehicle_lesson7.png',
    rescue_l8: './assets/vehicle_lesson8.png',
    rescue_l9: './assets/vehicle_lesson9.png',
    rescue_l10: './assets/vehicle_lesson10.png',
    rescue_l11: './assets/vehicle_lesson11.png',
    rescue_l12: './assets/vehicle_lesson12.png',
    lesson6_1: './assets/lesson6_1.png',
    lesson6_2: './assets/lesson6_2.png',
    lesson6_3: './assets/lesson6_3.png',
    lesson6_4: './assets/lesson6_4.png',
    lesson6_5: './assets/lesson6_5.png',
    lesson7_1: './assets/lesson7_1.png',
    lesson7_2: './assets/lesson7_2.png',
    lesson7_3: './assets/lesson7_3.png',
    lesson7_4: './assets/lesson7_4.png',
    lesson7_5: './assets/lesson7_5.png',
    lesson8_1: './assets/lesson8_1.png',
    lesson8_2: './assets/lesson8_2.png',
    lesson8_3: './assets/lesson8_3.png',
    lesson8_4: './assets/lesson8_4.png',
    lesson8_5: './assets/lesson8_5.png',
    lesson9_1: './assets/lesson9_1.png',
    lesson9_2: './assets/lesson9_2.png',
    lesson9_3: './assets/lesson9_3.png',
    lesson9_4: './assets/lesson9_4.png',
    lesson9_5: './assets/lesson9_5.png',
    lesson10_1: './assets/lesson10_1.png',
    lesson10_2: './assets/lesson10_2.png',
    lesson10_3: './assets/lesson10_3.png',
    lesson10_4: './assets/lesson10_4.png',
    lesson10_5: './assets/lesson10_5.png',
    lesson11_1: './assets/lesson11_1.png',
    lesson11_2: './assets/lesson11_2.png',
    lesson11_3: './assets/lesson11_3.png',
    lesson11_4: './assets/lesson11_4.png',
    lesson11_5: './assets/lesson11_5.png',
    lesson12_1: './assets/lesson12_1.png',
    lesson12_2: './assets/lesson12_2.png',
    lesson12_3: './assets/lesson12_3.png',
    lesson12_4: './assets/lesson12_4.png',
    lesson12_5: './assets/lesson12_5.png'
  };

  const IMAGES = {};
  let loadedCount = 0;
  const totalCount = Object.keys(ASSET_MANIFEST).length;
  let allReady = false;

  function preloadImages(onProgress, onComplete) {
    if (allReady) {
      if (onComplete) onComplete();
      return;
    }
    Object.entries(ASSET_MANIFEST).forEach(([key, src]) => {
      const img = new Image();
      const done = () => {
        loadedCount += 1;
        if (onProgress) onProgress(loadedCount, totalCount);
        if (loadedCount >= totalCount && !allReady) {
          allReady = true;
          if (onComplete) onComplete();
        }
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
      IMAGES[key] = img;
    });
  }

  function isReady() {
    return allReady;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  // ===== 2D HD 37° 立體戰場場景（依關卡切換六上第 6～12 課 7 大主題舞台） =====
  function getStageVisualTheme(stageId) {
    const map = {
      lesson6: {
        bgKey: 'bg_lesson6', fortKey: 'fort_l6', unitKey: 'rescue_l6',
        cropTopSky: false, ripples: false, rippleColor: '',
        skyTop: '#450a0a', skyMid: '#b45309', skyBot: '#fde047',
        railTop: '#d97706', railBot: '#7c2d12', railBrick: '#b45309',
        outerTop: '#4d7c32', outerBot: '#264719', borderFill: '#7c2d12',
        even: ['#8fd65b', '#6ebd42', '#56a332'], odd: ['#7ac34b', '#5aa634', '#468a27'],
        cliff: ['#9a3412', '#7c2d12', '#431407'], cliffGrass: '#5ca338', cliffBrick: 'rgba(254, 215, 170, 0.16)',
        fortGrad: ['#b91c1c', '#7f1d1d'], fortStroke: '#450a0a', brickGrid: true, brickStroke: 'rgba(69, 10, 10, 0.35)',
        pierGrad: ['#92400e', '#5c260a'], signTitle: '笑場後臺', trailColor: 'rgba(253, 224, 71, 0.88)', flatBob: true
      },
      lesson7: {
        bgKey: 'bg_lesson7', fortKey: 'fort_l7', unitKey: 'rescue_l7',
        cropTopSky: false, ripples: true, rippleColor: 'rgba(186, 230, 253, 0.52)',
        skyTop: '#0284c7', skyMid: '#7dd3fc', skyBot: '#bae6fd',
        railTop: '#cbd5e1', railBot: '#475569', railBrick: '#94a3b8',
        outerTop: '#3b823c', outerBot: '#1f4d22', borderFill: '#475569',
        even: ['#86efac', '#4ade80', '#22c55e'], odd: ['#6ee7b7', '#34d399', '#16a34a'],
        cliff: ['#64748b', '#475569', '#1e293b'], cliffGrass: '#4ade80', cliffBrick: 'rgba(226, 232, 240, 0.18)',
        fortGrad: ['#64748b', '#334155'], fortStroke: '#1e293b', brickGrid: true, brickStroke: 'rgba(30, 41, 59, 0.35)',
        pierGrad: ['#64748b', '#334155'], signTitle: '藝術廣場', trailColor: 'rgba(244, 114, 182, 0.88)', flatBob: true
      },
      lesson8: {
        bgKey: 'bg_lesson8', fortKey: 'fort_l8', unitKey: 'rescue_l8',
        cropTopSky: false, ripples: false, rippleColor: '',
        skyTop: '#1e3a5f', skyMid: '#f59e0b', skyBot: '#3b82a6',
        railTop: '#d97757', railBot: '#8b3722', railBrick: '#b4533a',
        outerTop: '#4d7c32', outerBot: '#284719', borderFill: '#7c3422',
        even: ['#95d959', '#72ba41', '#5da132'], odd: ['#7fc44b', '#5ea634', '#4c8b26'],
        cliff: ['#a84730', '#81311f', '#47180d'], cliffGrass: '#5ca338', cliffBrick: 'rgba(255, 200, 175, 0.16)',
        fortGrad: ['#b95c41', '#7c3422'], fortStroke: '#4a1b10', brickGrid: true, brickStroke: 'rgba(65, 22, 12, 0.36)',
        pierGrad: ['#a87d52', '#754e2e'], signTitle: '街頭巷口', trailColor: 'rgba(251, 146, 60, 0.88)', flatBob: true
      },
      lesson9: {
        bgKey: 'bg_lesson9', fortKey: 'fort_l9', unitKey: 'rescue_l9',
        cropTopSky: false, ripples: false, rippleColor: '',
        skyTop: '#7f1d1d', skyMid: '#dc2626', skyBot: '#f59e0b',
        railTop: '#eab308', railBot: '#7f1d1d', railBrick: '#ca8a04',
        outerTop: '#15803d', outerBot: '#064e3b', borderFill: '#7f1d1d',
        even: ['#86d65e', '#67bb45', '#55a337'], odd: ['#72c24f', '#54a637', '#448d2b'],
        cliff: ['#991b1b', '#7f1d1d', '#450a0a'], cliffGrass: '#488d2f', cliffBrick: 'rgba(253, 224, 71, 0.16)',
        fortGrad: ['#b91c1c', '#7f1d1d'], fortStroke: '#450a0a', brickGrid: false, brickStroke: 'rgba(253, 224, 71, 0.25)',
        pierGrad: ['#991b1b', '#450a0a'], signTitle: '梨園後臺', trailColor: 'rgba(250, 204, 21, 0.90)', flatBob: true
      },
      lesson10: {
        bgKey: 'bg_lesson10', fortKey: 'fort_l10', unitKey: 'rescue_l10',
        cropTopSky: false, ripples: false, rippleColor: '',
        skyTop: '#0369a1', skyMid: '#fde047', skyBot: '#4ade80',
        railTop: '#b45309', railBot: '#78350f', railBrick: '#92400e',
        outerTop: '#4d7c0f', outerBot: '#365314', borderFill: '#854d0e',
        even: ['#a3e635', '#84cc16', '#65a30d'], odd: ['#84cc16', '#65a30d', '#4d7c0f'],
        cliff: ['#9a3412', '#7c2d12', '#431407'], cliffGrass: '#84cc16', cliffBrick: 'rgba(255, 224, 180, 0.12)',
        fortGrad: ['#a16207', '#451a03'], fortStroke: '#3b2e26', brickGrid: false, brickStroke: 'rgba(42, 34, 28, 0.32)',
        pierGrad: ['#854d0e', '#422006'], signTitle: '田園小徑', trailColor: 'rgba(250, 204, 21, 0.88)', flatBob: true
      },
      lesson11: {
        bgKey: 'bg_lesson11', fortKey: 'fort_l11', unitKey: 'rescue_l11',
        cropTopSky: false, ripples: false, rippleColor: '',
        skyTop: '#312e81', skyMid: '#f97316', skyBot: '#fde047',
        railTop: '#d97706', railBot: '#78350f', railBrick: '#b45309',
        outerTop: '#3f6212', outerBot: '#1a2e05', borderFill: '#78350f',
        even: ['#95d959', '#72ba41', '#5da132'], odd: ['#7fc44b', '#5ea634', '#4c8b26'],
        cliff: ['#8d5b3a', '#6d4128', '#3d2214'], cliffGrass: '#5ca338', cliffBrick: 'rgba(254, 215, 170, 0.15)',
        fortGrad: ['#b45309', '#78350f'], fortStroke: '#3b2e26', brickGrid: true, brickStroke: 'rgba(42, 34, 28, 0.32)',
        pierGrad: ['#a16207', '#713f12'], signTitle: '小吃街口', trailColor: 'rgba(251, 146, 60, 0.90)', flatBob: true
      },
      lesson12: {
        bgKey: 'bg_lesson12', fortKey: 'fort_l12', unitKey: 'rescue_l12',
        cropTopSky: false, ripples: false, rippleColor: '',
        skyTop: '#1e3a8a', skyMid: '#f97316', skyBot: '#fde047',
        railTop: '#94a3b8', railBot: '#334155', railBrick: '#64748b',
        outerTop: '#447e36', outerBot: '#264d1f', borderFill: '#475569',
        even: ['#86d65e', '#67bb45', '#55a337'], odd: ['#72c24f', '#54a637', '#448d2b'],
        cliff: ['#64748b', '#475569', '#1e293b'], cliffGrass: '#488d2f', cliffBrick: 'rgba(226, 232, 240, 0.16)',
        fortGrad: ['#64748b', '#334155'], fortStroke: '#1e293b', brickGrid: true, brickStroke: 'rgba(30, 41, 59, 0.35)',
        pierGrad: ['#64748b', '#334155'], signTitle: '羅達月臺', trailColor: 'rgba(56, 189, 248, 0.88)', flatBob: true
      }
    };
    return map[stageId] || null;
  }

  function drawBackground(ctx, canvasW, canvasH, time, stageId = 'lesson6', opts = null) {
    const bgStageId = (stageId === 'final_review' && opts?.cycleStageId) ? opts.cycleStageId : stageId;
    const th = getStageVisualTheme(bgStageId);
    const harborImg = th ? IMAGES[th.bgKey] : IMAGES.bg_harbor;
    const junkImg = IMAGES.bg_junk;

    // 1. 上方 2D HD 遠景天空與山水（y: 0 ~ 153）
    if (th) {
      if (harborImg && harborImg.complete && harborImg.naturalWidth > 0) {
        if (th.cropTopSky) {
          ctx.drawImage(harborImg, 0, 0, 1120, 152, 0, 0, canvasW, 138);
        } else {
          ctx.drawImage(harborImg, 0, 0, harborImg.naturalWidth, harborImg.naturalHeight, 0, 0, canvasW, 138);
        }
      } else {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 155);
        skyGrad.addColorStop(0, th.skyTop);
        skyGrad.addColorStop(0.55, th.skyMid);
        skyGrad.addColorStop(1, th.skyBot);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvasW, 155);
      }
      if (th.ripples) {
        ctx.save();
        ctx.strokeStyle = th.rippleColor;
        ctx.lineWidth = 2;
        for (let wi = 0; wi < 6; wi++) {
          const wx = 340 + wi * 115 + Math.sin(time * 2 + wi) * 8;
          const wy = 114 + (wi % 2) * 7;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 28, wy);
          ctx.stroke();
        }
        ctx.restore();
      }
    } else {
      if (harborImg && harborImg.complete && harborImg.naturalWidth > 0) {
        ctx.drawImage(harborImg, 0, 105, 1280, 330, 0, 0, canvasW, 134);
        ctx.drawImage(harborImg, 0, 485, 1280, 195, 0, 88, canvasW, 62);
      } else {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 150);
        skyGrad.addColorStop(0, '#281d4c');
        skyGrad.addColorStop(0.5, '#ea7b45');
        skyGrad.addColorStop(1, '#4f858d');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvasW, 150);
      }

      // 2. 淡水河上航行的傳統戎克帆船
      if (junkImg && junkImg.complete && junkImg.naturalWidth > 0) {
        const ship1X = 320 + ((time * 10) % 740);
        const ship1Y = 112 + Math.sin(time * 2.1) * 2;
        drawWaterRipple(ctx, ship1X, ship1Y + 3, 66);
        ctx.save();
        ctx.translate(ship1X, ship1Y);
        ctx.rotate(Math.sin(time * 2.1) * 0.03);
        ctx.drawImage(junkImg, -38, -70, 76, 79);
        ctx.restore();

        const ship2X = 770 + Math.sin(time * 0.35) * 35;
        const ship2Y = 102 + Math.sin(time * 2.5 + 1.4) * 1.6;
        drawWaterRipple(ctx, ship2X, ship2Y + 2, 50);
        ctx.save();
        ctx.translate(ship2X, ship2Y);
        ctx.rotate(Math.sin(time * 2.5 + 1.4) * 0.025);
        ctx.drawImage(junkImg, -29, -54, 58, 60);
        ctx.restore();
      }
    }

    // 3. 上方石磚／紅磚／竹籬／花牆河堤步道（y: 135 ~ 153）
    ctx.fillStyle = th ? th.railTop : '#c4966c';
    ctx.fillRect(0, 135, canvasW, 9);
    ctx.fillStyle = th ? th.railBot : '#73482d';
    ctx.fillRect(0, 144, canvasW, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 151, canvasW, 4);
    ctx.fillStyle = th ? th.railBrick : '#a3754f';
    for (let bx = 0; bx < canvasW; bx += 48) {
      ctx.fillRect(bx + 2, 136, 42, 6);
    }
    for (let lx = 290; lx <= 1010; lx += 180) {
      drawEmbankmentLamp(ctx, lx, 138, time);
    }

    // 4. 周圍基礎綠地背景
    const outerBg = ctx.createLinearGradient(0, 152, 0, canvasH);
    outerBg.addColorStop(0, th ? th.outerTop : '#447e36');
    outerBg.addColorStop(1, th ? th.outerBot : '#264d1f');
    ctx.fillStyle = outerBg;
    ctx.fillRect(0, 152, canvasW, canvasH - 152);

    // 5. 主體 8×5 透視草坪平台
    const topSpan = rowSpanAtY(PERSP.rowYs[0]);
    const botSpan = rowSpanAtY(PERSP.rowYs[PERSP.rows]);

    ctx.fillStyle = th ? th.borderFill : '#6b4228';
    ctx.beginPath();
    ctx.moveTo(topSpan.left - 12, PERSP.rowYs[0] - 2);
    ctx.lineTo(topSpan.right + 12, PERSP.rowYs[0] - 2);
    ctx.lineTo(botSpan.right + 16, PERSP.rowYs[PERSP.rows] + 6);
    ctx.lineTo(botSpan.left - 16, PERSP.rowYs[PERSP.rows] + 6);
    ctx.closePath();
    ctx.fill();

    for (let r = 0; r < PERSP.rows; r++) {
      for (let c = 0; c < PERSP.cols; c++) {
        const q = cellQuad(r, c);
        const isEven = (r + c) % 2 === 0;
        const g = ctx.createLinearGradient(0, q.tl.y, 0, q.bl.y);
        const stops = th ? (isEven ? th.even : th.odd) : (isEven ? ['#86d65e', '#67bb45', '#55a337'] : ['#72c24f', '#54a637', '#448d2b']);
        g.addColorStop(0, stops[0]);
        g.addColorStop(0.7, stops[1]);
        g.addColorStop(1, stops[2]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(q.tl.x + 2, q.tl.y + 2);
        ctx.lineTo(q.tr.x - 2, q.tr.y + 2);
        ctx.lineTo(q.br.x - 2, q.br.y - 2);
        ctx.lineTo(q.bl.x + 2, q.bl.y - 2);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 218, 0.34)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(q.tl.x + 4, q.tl.y + 3);
        ctx.lineTo(q.tr.x - 4, q.tr.y + 3);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(25, 65, 16, 0.25)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(q.bl.x + 3, q.bl.y - 2);
        ctx.lineTo(q.br.x - 3, q.br.y - 2);
        ctx.stroke();

        const cx = (q.tl.x + q.tr.x + q.bl.x + q.br.x) * 0.25;
        const cy = (q.tl.y + q.bl.y) * 0.5;
        drawGrassTuft(ctx, cx - 22, cy + 16, isEven ? '#9be870' : '#7dd455');
        drawGrassTuft(ctx, cx + 26, cy - 12, isEven ? '#9be870' : '#7dd455');
      }
    }

    // 6. 底部 3D 擋土牆
    const cliffY = PERSP.rowYs[PERSP.rows];
    const cliffStops = th ? th.cliff : ['#8d5b3a', '#6d4128', '#3d2214'];
    const cliffGrad = ctx.createLinearGradient(0, cliffY, 0, canvasH);
    cliffGrad.addColorStop(0, cliffStops[0]);
    cliffGrad.addColorStop(0.22, cliffStops[1]);
    cliffGrad.addColorStop(1, cliffStops[2]);
    ctx.fillStyle = cliffGrad;
    ctx.fillRect(0, cliffY, canvasW, canvasH - cliffY);

    ctx.fillStyle = th ? th.cliffGrass : '#488d2f';
    for (let gx = 0; gx < canvasW; gx += 34) {
      ctx.beginPath();
      ctx.ellipse(gx + 17, cliffY + 2, 18, 7, 0, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = th ? th.cliffBrick : 'rgba(255, 224, 180, 0.12)';
    for (let bx = 10; bx < canvasW; bx += 68) {
      roundRect(ctx, bx, cliffY + 14, 56, 16, 5);
      ctx.fill();
      roundRect(ctx, bx + 32, cliffY + 34, 56, 16, 5);
      ctx.fill();
    }

    // 7. 左側 2D HD 城堡壘防線（一般關卡地標或總複習奇幻大立體書）
    drawFort3D(ctx, time, stageId, opts);

    // 8. 右側 2.5D 透視碼頭／登陸岸
    drawPier3D(ctx, canvasW, stageId, opts);
  }

  function drawWaterRipple(ctx, x, y, w) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 230, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPaintedCloud(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255, 228, 200, 0.36)';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.arc(28, -8, 28, 0, Math.PI * 2);
    ctx.arc(58, -2, 22, 0, Math.PI * 2);
    ctx.arc(28, 8, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLittleBoat(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2.2) * 0.04);
    ctx.fillStyle = '#4e2c1b';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(17, 11);
    ctx.lineTo(-17, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff3d1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -19);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 242, 200, 0.88)';
    ctx.beginPath();
    ctx.moveTo(1, -18);
    ctx.lineTo(17, -6);
    ctx.lineTo(1, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawEmbankmentLamp(ctx, x, y, time) {
    ctx.save();
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(x - 2.5, y - 24, 5, 24);
    const glow = 0.45 + Math.sin(time * 3 + x) * 0.1;
    const g = ctx.createRadialGradient(x, y - 26, 2, x, y - 26, 22);
    g.addColorStop(0, `rgba(255, 238, 160, ${glow + 0.35})`);
    g.addColorStop(1, 'rgba(255, 190, 70, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 26, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x, y - 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGrassTuft(ctx, x, y, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 6);
    ctx.moveTo(x + 2, y);
    ctx.lineTo(x + 2, y - 7);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 8, y - 5);
    ctx.stroke();
  }

  function drawFort3D(ctx, time, stageId = 'lesson6', opts = null) {
    const isGrand = stageId === 'final_review';
    const visId = (isGrand && opts?.cycleStageId) ? opts.cycleStageId : stageId;
    const th = getStageVisualTheme(visId);
    const topL = PERSP.leftTop - 16;
    const botL = PERSP.leftBot - 16;

    ctx.fillStyle = 'rgba(18, 38, 12, 0.30)';
    ctx.beginPath();
    ctx.moveTo(topL, PERSP.rowYs[0]);
    ctx.lineTo(topL + 24, PERSP.rowYs[0] + 6);
    ctx.lineTo(botL + 32, PERSP.rowYs[PERSP.rows]);
    ctx.lineTo(botL, PERSP.rowYs[PERSP.rows]);
    ctx.closePath();
    ctx.fill();

    const fGrad = th ? th.fortGrad : ['#9a8c7e', '#5c5147'];
    const baseGrad = ctx.createLinearGradient(0, 210, 0, 602);
    baseGrad.addColorStop(0, fGrad[0]);
    baseGrad.addColorStop(1, fGrad[1]);
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = th ? th.fortStroke : '#3b2e26';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8, 210);
    ctx.lineTo(topL - 14, 210);
    ctx.lineTo(botL, 602);
    ctx.lineTo(8, 602);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = th ? th.brickStroke : 'rgba(42, 34, 28, 0.32)';
    ctx.lineWidth = 1.4;
    for (let y = 230; y < 592; y += 26) {
      const sp = rowSpanAtY(y);
      const maxX = sp.left - 24;
      for (let x = 20; x < maxX; x += 26) {
        if (th && th.brickGrid) {
          ctx.strokeRect(x - 10, y - 6, 20, 12);
        } else {
          ctx.beginPath();
          ctx.moveTo(x, y - 10);
          ctx.lineTo(x + 11, y);
          ctx.lineTo(x, y + 10);
          ctx.lineTo(x - 11, y);
          ctx.closePath();
          ctx.stroke();
        }
      }
    }

    const fortImg = isGrand
      ? IMAGES.fort_grand
      : (th ? IMAGES[th.fortKey] : IMAGES.bg_fort);
    if (fortImg && fortImg.complete && fortImg.naturalWidth > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(20, 12, 8, 0.45)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      if (isGrand || (th && th.fortKey !== 'bg_fort')) {
        const fw = fortImg.naturalWidth || 216;
        const fh = fortImg.naturalHeight || 202;
        const fitScale = Math.min(220 / fw, 204 / fh);
        const dw = fw * fitScale;
        const dh = fh * fitScale;
        ctx.drawImage(fortImg, 110 - dw * 0.5, 223 - dh, dw, dh);
      } else {
        ctx.drawImage(fortImg, -10, 38, 256, 176);
      }
      ctx.restore();
    }
  }

  function drawPier3D(ctx, canvasW, stageId = 'lesson6', opts = null) {
    const visId = (stageId === 'final_review' && opts?.cycleStageId) ? opts.cycleStageId : stageId;
    const th = getStageVisualTheme(visId);
    const topR = PERSP.rightTop + 12;
    const botR = PERSP.rightBot + 16;

    const pGrad = th ? th.pierGrad : ['#9c6641', '#6f4225'];
    const deckGrad = ctx.createLinearGradient(topR, PERSP.rowYs[0], canvasW, PERSP.rowYs[PERSP.rows]);
    deckGrad.addColorStop(0, pGrad[0]);
    deckGrad.addColorStop(1, pGrad[1]);
    ctx.fillStyle = deckGrad;
    ctx.strokeStyle = '#3d2211';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(topR, PERSP.rowYs[0] - 2);
    ctx.lineTo(canvasW - 4, PERSP.rowYs[0] - 2);
    ctx.lineTo(canvasW - 4, PERSP.rowYs[PERSP.rows] + 6);
    ctx.lineTo(botR, PERSP.rowYs[PERSP.rows] + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(46, 24, 10, 0.45)';
    ctx.lineWidth = 2;
    for (let y = 170; y < 596; y += 28) {
      const sp = rowSpanAtY(y);
      ctx.beginPath();
      ctx.moveTo(sp.right + 14, y);
      ctx.lineTo(canvasW - 6, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#4f2c17';
    roundRect(ctx, 1034, 166, 14, 46, 4);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.2;
    roundRect(ctx, 1018, 164, 86, 42, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 13px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    const signTitle = stageId === 'final_review' ? '無限總複習' : (th ? th.signTitle : '殭屍碼頭');
    ctx.fillText(signTitle, 1061, 180);
    ctx.fillText('⬅ 來襲', 1061, 196);
  }

  function drawFerry(ctx, x, footY, row, active, time, stageId = 'lesson6', customUnitKey = null) {
    const th = getStageVisualTheme(stageId);
    const unitKey = customUnitKey || (th ? th.unitKey : 'bg_junk');
    const unitImg = IMAGES[unitKey] || IMAGES.bg_junk;
    ctx.save();
    const sc = depthScale(row) * 0.94;
    const bob = (th && th.flatBob)
      ? (active ? Math.sin(time * 28) * 1.5 : 0)
      : (active ? Math.sin(time * 24) * 2.5 : Math.sin(time * 3) * 1.5);
    ctx.translate(x, footY - 4 + bob);
    ctx.scale(sc, sc);

    ctx.fillStyle = 'rgba(10, 28, 36, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (active) {
      ctx.fillStyle = th ? th.trailColor : 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-30 - i * 10, ((th && th.flatBob) ? -10 : 2) + (i % 2) * 5, 7 - i, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (unitImg && unitImg.complete && unitImg.naturalWidth > 0) {
      if (th && unitKey !== 'bg_junk') {
        ctx.drawImage(unitImg, -39, -71, 78, 78);
      } else {
        ctx.drawImage(unitImg, -31, -59, 62, 65);
      }
    }
    ctx.restore();
  }

  // ===== 元素法陣特效（支援單屬性發光／雙屬性雙層光芒！） =====
  const ELEM_COLORS = {
    water: { ring: '#38bdf8', glow: 'rgba(56, 189, 248, 0.42)', hex: '#38bdf8', icon: '💧' },
    lightning: { ring: '#facc15', glow: 'rgba(250, 204, 21, 0.44)', hex: '#facc15', icon: '⚡' },
    earth: { ring: '#fb923c', glow: 'rgba(251, 146, 60, 0.42)', hex: '#fb923c', icon: '🪨' },
    wind: { ring: '#4ade80', glow: 'rgba(74, 222, 128, 0.42)', hex: '#4ade80', icon: '🌪️' }
  };

  function drawElementAuraLayer(ctx, elem, elemLv, dScale, time, scaleMult, reverseSpin) {
    const cfg = ELEM_COLORS[elem];
    if (!cfg) return;

    const rX = (elemLv >= 2 ? 44 : 38) * dScale * scaleMult;
    const rY = (elemLv >= 2 ? 15 : 13) * dScale * scaleMult;

    ctx.save();
    ctx.fillStyle = cfg.glow;
    ctx.beginPath();
    ctx.ellipse(0, 1, rX, rY, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = cfg.ring;
    ctx.lineWidth = (reverseSpin ? 2.8 : 2.5) + (elemLv >= 2 ? 0.6 : 0);
    ctx.setLineDash(reverseSpin ? [11, 6] : [8, 5]);
    ctx.lineDashOffset = (reverseSpin ? 1 : -1) * time * 28;
    ctx.beginPath();
    ctx.ellipse(0, 1, rX, rY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 岩刺盾（土系專屬外觀）
    if (elem === 'earth' && !reverseSpin) {
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      [-28, 28].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx * dScale - 6, 4);
        ctx.lineTo(sx * dScale + (sx > 0 ? 8 : -8), -14 * dScale);
        ctx.lineTo(sx * dScale + 6, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    // 環繞元素光點
    const orbCount = elemLv >= 2 ? 4 : 3;
    for (let i = 0; i < orbCount; i++) {
      const dir = reverseSpin ? -1 : 1;
      const ang = dir * time * 3.2 + (i * Math.PI * 2) / orbCount;
      const ox = Math.cos(ang) * rX * 0.92;
      const oy = Math.sin(ang) * rY * 0.92 - (reverseSpin ? 26 : 14) * dScale;
      ctx.fillStyle = cfg.ring;
      ctx.beginPath();
      ctx.arc(ox, oy, (reverseSpin ? 4.2 : 3.6) * dScale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSaiyanAura(ctx, dScale, time, giantScale) {
    ctx.save();
    // 1. 腳底黃金裂光陣與上升賽亞氣焰
    const pulse = 1 + Math.sin(time * 12) * 0.08;
    const auraW = 54 * dScale * giantScale * pulse;
    const auraH = 128 * dScale * giantScale;

    const baseGlow = ctx.createRadialGradient(0, -14 * dScale, 6, 0, -24 * dScale, auraW * 1.15);
    baseGlow.addColorStop(0, 'rgba(255, 251, 210, 0.72)');
    baseGlow.addColorStop(0.45, 'rgba(250, 204, 21, 0.44)');
    baseGlow.addColorStop(0.78, 'rgba(245, 158, 11, 0.18)');
    baseGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = baseGlow;
    ctx.beginPath();
    ctx.ellipse(0, -26 * dScale, auraW * 1.05, auraH * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 衝天黃金氣焰舌（7 道動態向上竄升）
    for (let i = 0; i < 7; i++) {
      const side = (i - 3) * 14 * dScale * giantScale;
      const wave = Math.sin(time * 15 + i * 1.7);
      const fh = (72 + (3 - Math.abs(i - 3)) * 18 + wave * 14) * dScale * giantScale;
      const fw = (14 + wave * 2.5) * dScale * giantScale;
      const fGrad = ctx.createLinearGradient(side, 6, side, -fh);
      fGrad.addColorStop(0, 'rgba(253, 224, 71, 0.78)');
      fGrad.addColorStop(0.55, 'rgba(250, 204, 21, 0.42)');
      fGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(side - fw, 4);
      ctx.quadraticCurveTo(side - fw * 0.65, -fh * 0.55, side + wave * 5, -fh);
      ctx.quadraticCurveTo(side + fw * 0.65, -fh * 0.55, side + fw, 4);
      ctx.closePath();
      ctx.fill();
    }

    // 3. 環繞金色閃耀電弧
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2 * dScale;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 10;
    for (let s = 0; s < 3; s++) {
      const ang = time * 5.2 + s * 2.1;
      const rx = Math.cos(ang) * 42 * dScale * giantScale;
      const ry = -32 * dScale + Math.sin(ang * 1.7) * 34 * dScale;
      const nx = Math.cos(ang + 0.55) * 46 * dScale * giantScale;
      const ny = ry - 22 * dScale;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo((rx + nx) * 0.5 + Math.sin(time * 28 + s) * 8, (ry + ny) * 0.5);
      ctx.lineTo(nx, ny);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawSpiritBombCharge(ctx, x, y, progress, dScale, time) {
    const p = Math.max(0, Math.min(1, progress));
    const r = (10 + p * 34) * dScale;
    ctx.save();
    ctx.translate(x, y);

    // 聚氣：向內吸收的藍金能量流光點
    for (let i = 0; i < 12; i++) {
      const streamT = ((time * 2.4 + i / 12) % 1);
      const dist = (1 - streamT) * (96 * dScale) + r * 0.4;
      const ang = i * (Math.PI * 2 / 12) + time * 1.4;
      const px = Math.cos(ang) * dist;
      const py = Math.sin(ang) * dist;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.88)' : 'rgba(253, 224, 71, 0.9)';
      ctx.lineWidth = (2.2 + (1 - streamT) * 1.5) * dScale;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px * 0.72, py * 0.72);
      ctx.stroke();
    }

    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.1);
    aura.addColorStop(0, '#ffffff');
    aura.addColorStop(0.35, '#bae6fd');
    aura.addColorStop(0.68, 'rgba(56, 189, 248, 0.75)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.4 * dScale;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.42, time * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawKamehamehaCharge(ctx, x, y, progress, dScale, time) {
    const p = Math.max(0, Math.min(1, progress));
    const r = (6 + p * 18) * dScale;
    ctx.save();
    ctx.translate(x, y);

    for (let i = 0; i < 8; i++) {
      const streamT = (time * 3.4 + i / 8) % 1;
      const dist = (1 - streamT) * (54 * dScale);
      const ang = i * (Math.PI * 2 / 8) - time * 3;
      ctx.fillStyle = i % 2 === 0 ? '#7dd3fc' : '#fde047';
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, 2.8 * dScale, 0, Math.PI * 2);
      ctx.fill();
    }

    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, '#7dd3fc');
    g.addColorStop(0.75, 'rgba(250, 204, 21, 0.55)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlant(ctx, p, time, heroTier = 1, feverActive = false) {
    const dScale = depthScale(p.row || 0);
    const baseH = p.type === 'egg' ? 84 : 88;
    const drawH = baseH * dScale;
    const drawW = drawH;

    const bob = Math.sin(time * 3.8 + (p.col || 0) * 1.3 + (p.row || 0)) * 2.0;
    const sx = p.animScaleX || 1;
    const sy = p.animScaleY || 1;
    const shootOffset = (p.shootAnim || 0) * -5;
    const fuseScale = p.type === 'orange' ? 1 + (p.fuseProgress || 0) * 0.28 : 1;

    const elems = (p.elements && p.elements.length > 0) ? p.elements : (p.element ? [p.element] : []);
    const isSaiyan = !!p.saiyan;
    const giantScale = isSaiyan ? 1.54 : (elems.length >= 3 ? 1.38 : (elems.length === 2 ? 1.10 : 1.0));

    ctx.save();
    ctx.translate(p.x + shootOffset, p.footY);

    if (isSaiyan && p.type !== 'orange') {
      drawSaiyanAura(ctx, dScale, time, giantScale);
    }

    if (feverActive && p.type !== 'orange') {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.26)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 56 * dScale * giantScale, 20 * dScale * giantScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 三層／雙層／單層發光光環 ＋ 4/5 賽亞蓄氣金環（先畫最外層，再逐層往內疊加！）
    if (elems.length >= 4 && !isSaiyan) {
      const glowA = 0.35 + Math.sin(time * 9) * 0.16;
      ctx.strokeStyle = `rgba(253, 224, 71, ${glowA + 0.35})`;
      ctx.lineWidth = 3 * dScale;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.ellipse(0, 1, 56 * dScale * giantScale, 20 * dScale * giantScale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (elems.length >= 3) {
      drawElementAuraLayer(ctx, elems[2], p.elemLv || 1, dScale, time, 1.65, false);
    }
    if (elems.length >= 2) {
      drawElementAuraLayer(ctx, elems[1], p.elemLv || 1, dScale, time, 1.34, true);
    }
    if (elems.length >= 1) {
      drawElementAuraLayer(ctx, elems[0], p.elemLv || 1, dScale, time, 1.04, false);
    }

    const shGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, 34 * dScale * giantScale);
    shGrad.addColorStop(0, 'rgba(10, 24, 8, 0.45)');
    shGrad.addColorStop(1, 'rgba(10, 24, 8, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 34 * dScale * giantScale, 11 * dScale * giantScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(sx * fuseScale * giantScale, sy * fuseScale * giantScale);

    // 砲台本體發光變色效果（超級賽亞人金耀閃電 / 3系霓虹 / 2系 / 1系）
    if (isSaiyan) {
      ctx.filter = 'drop-shadow(0 0 10px #fde047) drop-shadow(0 0 22px #f59e0b) brightness(1.14)';
    } else if (elems.length >= 3) {
      const c1 = ELEM_COLORS[elems[0]].hex;
      const c2 = ELEM_COLORS[elems[1]].hex;
      const c3 = ELEM_COLORS[elems[2]].hex;
      ctx.filter = `drop-shadow(0 0 6px ${c1}) drop-shadow(0 0 12px ${c2}) drop-shadow(0 0 20px ${c3}) brightness(1.16)`;
    } else if (elems.length === 2) {
      const c1 = ELEM_COLORS[elems[0]].hex;
      const c2 = ELEM_COLORS[elems[1]].hex;
      ctx.filter = `drop-shadow(0 0 7px ${c1}) drop-shadow(0 0 15px ${c2}) brightness(1.12)`;
    } else if (elems.length === 1) {
      const c1 = ELEM_COLORS[elems[0]].hex;
      ctx.filter = `drop-shadow(0 0 11px ${c1}) brightness(1.08)`;
    }

    if (p.fusion === 'sun_pea') {
      const sunImg = isSaiyan ? (IMAGES.sunflower_saiyan || IMAGES.sunflower_2) : IMAGES.sunflower_2;
      const peaImg = isSaiyan ? (IMAGES.pea_saiyan || IMAGES.pea_3) : IMAGES.pea_3;
      const pad = drawH * (24 / 512);
      if (sunImg && sunImg.complete) {
        ctx.drawImage(sunImg, -drawW * 0.56, -drawH * 0.72 + pad + bob, drawW * 0.68, drawH * 0.68);
      }
      if (peaImg && peaImg.complete) {
        ctx.drawImage(peaImg, -drawW * 0.36, -drawH + pad + bob, drawW, drawH);
      }
    } else if (p.fusion === 'wall_bomb') {
      const wallImg = isSaiyan ? (IMAGES.egg_saiyan || IMAGES.egg_3) : IMAGES.egg_3;
      const cherryImg = IMAGES.orange_2;
      const pad = drawH * (24 / 512);
      if (wallImg && wallImg.complete) {
        ctx.drawImage(wallImg, -drawW / 2, -drawH + pad + bob, drawW, drawH);
      }
      if (cherryImg && cherryImg.complete) {
        ctx.drawImage(cherryImg, -drawW * 0.54, -drawH * 0.65 + pad + bob, drawW * 0.54, drawH * 0.54);
      }
    } else {
      const key = isSaiyan ? `${p.type}_saiyan` : `${p.type}_${Math.min(3, Math.max(1, heroTier))}`;
      const img = IMAGES[key] || IMAGES[`${p.type}_${Math.min(3, Math.max(1, heroTier))}`];
      if (img && img.complete && img.naturalWidth > 0) {
        const bottomPad = drawH * (24 / 512);
        ctx.drawImage(img, -drawW / 2, -drawH + bottomPad + bob, drawW, drawH);
      }
    }
    ctx.filter = 'none';
    ctx.restore();

    // 賽亞蓄力動畫（頭頂元氣球 ／ 砲口龜派氣功聚能球）
    if (p.spiritCharge > 0) {
      drawSpiritBombCharge(ctx, 4 * dScale, -drawH * giantScale - 34 * dScale, p.spiritCharge, dScale, time);
    }
    if (p.kameCharge > 0) {
      drawKamehamehaCharge(ctx, 44 * dScale * giantScale, -46 * dScale * giantScale, p.kameCharge, dScale, time);
    }

    // 元素徽章 / 巨化進度徽章 / 超級賽亞人徽章 / 合體徽章
    if (elems.length > 0 || p.fusion || isSaiyan) {
      const uniqElems = [...new Set(elems)];
      const iconStr = uniqElems.map((id) => ELEM_COLORS[id]?.icon || '').join('');
      const stoneCnt = elems.length;
      let prefix = '';
      if (isSaiyan) {
        prefix = '⚡賽亞';
      } else if (stoneCnt >= 4) {
        prefix = `⚡${stoneCnt}/5・`;
      } else if (stoneCnt >= 3) {
        prefix = `👑${stoneCnt}/5・`;
      } else if (stoneCnt > 0) {
        prefix = `${stoneCnt}/5・`;
      }
      const label = p.fusion
        ? (p.fusion === 'sun_pea'
          ? (isSaiyan ? `⚡賽亞機槍${iconStr}` : `✨合體${stoneCnt > 0 ? stoneCnt + '/5' : ''}${iconStr}`)
          : (isSaiyan ? `⚡神盾炸甲${iconStr}` : `💥爆盾${stoneCnt > 0 ? stoneCnt + '/5' : ''}${iconStr}`))
        : `${prefix}${iconStr}`;
      ctx.fillStyle = isSaiyan
        ? 'rgba(69, 26, 3, 0.94)'
        : (stoneCnt >= 4 ? 'rgba(82, 41, 6, 0.93)' : (stoneCnt >= 3 ? 'rgba(66, 20, 48, 0.92)' : 'rgba(24, 14, 10, 0.88)'));
      ctx.strokeStyle = isSaiyan
        ? '#fde047'
        : (stoneCnt >= 4 ? '#facc15' : (stoneCnt >= 3 ? '#f472b6' : (p.fusion ? '#f472b6' : (stoneCnt >= 2 ? '#38bdf8' : '#fde047'))));
      ctx.lineWidth = (isSaiyan || stoneCnt >= 3) ? 2.2 : 1.8;
      const bw = Math.max(42, 14 + label.length * 10);
      roundRect(ctx, 10 * dScale * giantScale, -22 * dScale, bw, 20, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isSaiyan ? '#fef08a' : '#fff9eb';
      ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 10 * dScale * giantScale + bw / 2, -12 * dScale);
    }

    // 受傷血條（依巨化與進化高度微調，避免擋住皇冠）
    if (p.hp < p.maxHp && p.type !== 'orange') {
      const bw = 50 * dScale * giantScale;
      const barY = -(drawH * giantScale) - (heroTier >= 3 ? 6 : 0);
      const ratio = Math.max(0, p.hp / p.maxHp);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      roundRect(ctx, -bw / 2, barY, bw, 7, 3);
      ctx.fill();
      ctx.fillStyle = ratio > 0.45 ? '#4ade80' : '#f97316';
      roundRect(ctx, -bw / 2 + 1, barY + 1, (bw - 2) * ratio, 5, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawEnemy(ctx, e, time) {
    const themeNumMap = {
      l6: 'lesson6_',
      l7: 'lesson7_',
      l8: 'lesson8_',
      l9: 'lesson9_',
      l10: 'lesson10_',
      l11: 'lesson11_',
      l12: 'lesson12_'
    };
    const slotNumMap = { mist: '1', hat: '2', pot: '3', brute: '4', captain: '5' };
    const themePrefix = themeNumMap[e.theme];
    const imgKey = themePrefix ? `${themePrefix}${slotNumMap[e.type] || '1'}` : `enemy_${e.type}`;
    const img = IMAGES[imgKey] || IMAGES[`enemy_${e.type}`];
    const isBoss = e.type === 'captain';
    const isBrute = e.type === 'brute';
    const dScale = isBoss ? Math.max(0.84, depthScale(e.row || 3) + 0.04) : depthScale(e.row || 0);
    // 5 排棋盤比例：一般 90–100px（1x）➔ 巨力水手 138px（約 2 倍體積）➔ Boss 206px（約 4 倍體積）
    const heights = { mist: 90, hat: 98, pot: 100, brute: 138, captain: 206 };
    const drawH = (heights[e.type] || 94) * dScale;
    const drawW = drawH;

    const frozen = !isBoss && e.stunTimer > 0;
    const isEnraged = isBoss && (e.revivedOnce || e.enraged);
    const spdFactor = frozen ? 0 : (isEnraged ? 12 : ((e.slowTimer > 0 || e.wetTimer > 0) ? 5 : 8));
    const walkBob = frozen ? 0 : Math.abs(Math.sin(time * spdFactor + e.seed)) * (isBoss ? 5 : (isBrute ? 4 : 3.5));
    const tilt = frozen ? (Math.sin(time * 38) * 0.05) : Math.sin(time * 4.5 + e.seed) * (isBoss ? 0.025 : 0.035);

    ctx.save();
    ctx.translate(e.x, e.footY);

    // 巨型 Boss 佔據 4 格（2×2）紅色警示威壓光圈（復活第2階段進入雙層紅金狂暴特效！）
    if (isBoss) {
      const pulse = (isEnraged ? 0.50 : 0.26) + Math.sin(time * (isEnraged ? 9 : 4)) * 0.1;
      ctx.fillStyle = isEnraged ? `rgba(220, 38, 38, ${pulse})` : `rgba(220, 38, 38, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(0, -14, isEnraged ? 134 : 122, isEnraged ? 46 : 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isEnraged ? '#fde047' : 'rgba(254, 202, 202, 0.78)';
      ctx.lineWidth = isEnraged ? 4.5 : 3;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.ellipse(0, -14, isEnraged ? 134 : 122, isEnraged ? 46 : 42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (isEnraged) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -14, 144 + Math.sin(time * 8) * 5, 50, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (e.reviveAnim > 0) {
        const ringR = (1.4 - e.reviveAnim) * 180;
        ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0, e.reviveAnim / 1.4)})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, -80, ringR, ringR * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 濕潤 / 感電地面水環
    if (e.wetTimer > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, (isBoss ? 96 : (isBrute ? 54 : 30)) * dScale, (isBoss ? 26 : (isBrute ? 16 : 10)) * dScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const shGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, (isBoss ? 110 : (isBrute ? 56 : 34)) * dScale);
    shGrad.addColorStop(0, 'rgba(10, 14, 24, 0.52)');
    shGrad.addColorStop(1, 'rgba(10, 14, 24, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, (isBoss ? 110 : (isBrute ? 56 : 34)) * dScale, (isBoss ? 32 : (isBrute ? 18 : 11)) * dScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -walkBob);
    ctx.rotate(tilt);

    if (img && img.complete && img.naturalWidth > 0) {
      const bottomPad = drawH * (24 / 512);
      if (e.hitFlash > 0) {
        ctx.filter = 'brightness(1.9) contrast(1.15)';
      } else if (isEnraged) {
        ctx.filter = 'drop-shadow(0 0 18px #ef4444) drop-shadow(0 0 8px #f97316) saturate(1.45)';
      } else if (!isBoss && e.stunTimer > 0) {
        ctx.filter = 'brightness(1.4) saturate(1.8) drop-shadow(0 0 8px #fde047)';
      } else if (e.slowTimer > 0 || e.wetTimer > 0) {
        ctx.filter = isBoss
          ? 'drop-shadow(0 0 10px #38bdf8) saturate(1.18)'
          : 'hue-rotate(140deg) saturate(1.35) brightness(1.12)';
      } else if (isBoss) {
        ctx.filter = 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.7))';
      }
      if (imgKey === 'lesson9_2' && !e.hitFlash) {
        ctx.globalAlpha = 0.88 + Math.sin(time * 4 + e.seed) * 0.06;
      }
      ctx.drawImage(img, -drawW / 2, -drawH + bottomPad, drawW, drawH);
      ctx.filter = 'none';
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 狀態圖示（💧濕潤 / ⚡麻痺）
    if (e.stunTimer > 0 || e.wetTimer > 0) {
      ctx.font = `bold ${isBoss ? 26 : (isBrute ? 20 : 16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(e.stunTimer > 0 ? '⚡' : '💧', (isBoss ? 56 : (isBrute ? 34 : 22)) * dScale, -drawH * 0.74);
    }

    // 頭頂血條
    const bw = (isBoss ? 136 : (isBrute ? 74 : 48)) * dScale;
    const hpY = -drawH + 2;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    roundRect(ctx, -bw / 2, hpY, bw, isBoss ? 10 : 7, 4);
    ctx.fill();
    ctx.fillStyle = isEnraged ? '#f97316' : ((!isBoss && e.stunTimer > 0) ? '#fde047' : ((e.slowTimer > 0 || e.wetTimer > 0) ? '#38bdf8' : '#ef4444'));
    roundRect(ctx, -bw / 2 + 1, hpY + 1, (bw - 2) * ratio, isBoss ? 8 : 5, 3);
    ctx.fill();

    if (isBoss) {
      ctx.font = 'bold 12.5px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      const tagText = isEnraged ? '🔥 狂暴×1.6・半霸體' : '🛡️ 半霸體・抗擊退抗暈';
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineWidth = 3.5;
      ctx.strokeText(tagText, 0, hpY - 6);
      ctx.fillStyle = isEnraged ? '#fde047' : '#fecaca';
      ctx.fillText(tagText, 0, hpY - 6);
    }

    ctx.restore();
  }

  // ===== 4 種專屬元素攻擊視覺：噴水柱、射閃電、丟石頭、射龍捲風！ =====
  function drawBullet(ctx, b, time) {
    const sc = depthScale(b.row) * (b.giant ? 1.35 : 1.0);
    ctx.save();
    if (b.elem === 'water') {
      // 💧 高壓噴射水柱（長條急流水柱＋白沫噴濺！）
      const jetLen = 68 * sc;
      const jetGrad = ctx.createLinearGradient(b.x - jetLen, b.y, b.x + 16 * sc, b.y);
      jetGrad.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
      jetGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.78)');
      jetGrad.addColorStop(0.85, '#e0f2fe');
      jetGrad.addColorStop(1, '#ffffff');
      ctx.fillStyle = jetGrad;
      roundRect(ctx, b.x - jetLen, b.y - 9 * sc, jetLen + 14 * sc, 18 * sc, 9 * sc);
      ctx.fill();

      // 水柱內部急流紋路與噴濺水花
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      ctx.moveTo(b.x - jetLen * 0.7, b.y - 3 * sc);
      ctx.lineTo(b.x + 6 * sc, b.y - 2 * sc);
      ctx.moveTo(b.x - jetLen * 0.5, b.y + 4 * sc);
      ctx.lineTo(b.x + 4 * sc, b.y + 3 * sc);
      ctx.stroke();

      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(b.x + 12 * sc, b.y - 8 * sc, 4 * sc, 0, Math.PI * 2);
      ctx.arc(b.x + 10 * sc, b.y + 9 * sc, 3.5 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.elem === 'lightning') {
      // ⚡ 射出尖銳閃電光束（鋸齒電矛＋電暈！）
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 7 * sc;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x - 32 * sc, b.y);
      ctx.lineTo(b.x - 16 * sc, b.y - 8 * sc);
      ctx.lineTo(b.x - 4 * sc, b.y + 7 * sc);
      ctx.lineTo(b.x + 10 * sc, b.y - 6 * sc);
      ctx.lineTo(b.x + 24 * sc, b.y + 1 * sc);
      ctx.stroke();

      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 3.2 * sc;
      ctx.stroke();
    } else if (b.elem === 'earth') {
      // 🪨 丟出厚重石頭（立體切削岩塊＋滾動高光！）
      ctx.translate(b.x, b.y);
      ctx.rotate(time * 10);
      const rockGrad = ctx.createRadialGradient(-4 * sc, -5 * sc, 2, 0, 0, 16 * sc);
      rockGrad.addColorStop(0, '#d6d3d1');
      rockGrad.addColorStop(0.55, '#92400e');
      rockGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = rockGrad;
      ctx.strokeStyle = '#291509';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14 * sc, -5 * sc);
      ctx.lineTo(-4 * sc, -15 * sc);
      ctx.lineTo(11 * sc, -11 * sc);
      ctx.lineTo(16 * sc, 3 * sc);
      ctx.lineTo(5 * sc, 15 * sc);
      ctx.lineTo(-11 * sc, 11 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 石塊裂紋高光
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6 * sc, -7 * sc);
      ctx.lineTo(4 * sc, -3 * sc);
      ctx.lineTo(8 * sc, 5 * sc);
      ctx.stroke();
    } else if (b.elem === 'wind') {
      // 🌪️ 射出旋轉龍捲風（多層漏斗氣旋＋飛舞葉片！）
      ctx.translate(b.x, b.y);
      const sway = Math.sin(time * 24) * 3 * sc;
      // 由下往上的漏斗氣旋圈
      const rings = [
        { y: 14 * sc, rx: 6 * sc, c: 'rgba(134, 239, 172, 0.85)' },
        { y: 5 * sc, rx: 11 * sc, c: 'rgba(74, 222, 128, 0.82)' },
        { y: -5 * sc, rx: 16 * sc, c: 'rgba(187, 247, 208, 0.88)' },
        { y: -15 * sc, rx: 21 * sc, c: 'rgba(240, 253, 244, 0.92)' }
      ];
      rings.forEach((rg, idx) => {
        ctx.strokeStyle = rg.c;
        ctx.lineWidth = 3.2 * sc;
        ctx.beginPath();
        ctx.ellipse(sway * (idx - 1) * 0.4, rg.y, rg.rx, 4.5 * sc, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      // 小綠葉旋轉
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(Math.cos(time * 16) * 16 * sc, -8 * sc, 5 * sc, 2.5 * sc, time * 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      if (b.hero) {
        ctx.fillStyle = b.ice ? 'rgba(125, 211, 252, 0.38)' : 'rgba(250, 204, 21, 0.42)';
        ctx.beginPath();
        ctx.ellipse(b.x - 10 * sc, b.y, 14 * sc, 7 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = b.ice ? '#38bdf8' : '#4ade80';
      ctx.strokeStyle = b.hero ? '#fde047' : (b.ice ? '#075985' : '#14532d');
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, (b.hero ? 10 : 9) * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.arc(b.x - 3 * sc, b.y - 3 * sc, 3.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLightningArc(ctx, arc) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, arc.life / 0.25);
    ctx.strokeStyle = arc.color || '#fef08a';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(arc.x1, arc.y1);
    const mx = (arc.x1 + arc.x2) / 2 + (Math.random() * 24 - 12);
    const my = (arc.y1 + arc.y2) / 2 + (Math.random() * 24 - 12);
    ctx.lineTo(mx, my);
    ctx.lineTo(arc.x2, arc.y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawSunOrb(ctx, orb, time) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 6 + orb.id) * 0.08;
    ctx.translate(orb.x, orb.y);
    ctx.scale(pulse, pulse);

    const g = ctx.createRadialGradient(0, 0, 5, 0, 0, 30);
    g.addColorStop(0, 'rgba(255, 252, 210, 1)');
    g.addColorStop(0.55, 'rgba(251, 191, 36, 0.92)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`+${orb.val || 25}`, 0, 1);

    ctx.restore();
  }

  function drawSeedPortrait(canvasEl, type) {
    const ctx = canvasEl.getContext('2d');
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);
    const img = IMAGES[`${type}_1`];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 2, 2, w - 4, h - 4);
    }
  }

  // ===== 超級賽亞人必殺技：高拋落地大爆炸元氣彈 ＆ 貫穿極光龜派氣功波 =====
  function drawSpiritBomb(ctx, sb, time) {
    const t = Math.max(0, Math.min(1, sb.t || 0));
    const sx = sb.startX;
    const sy = sb.startY;
    const tx = sb.targetX;
    const ty = sb.targetY;
    const curX = sx + (tx - sx) * t;
    const arcPeak = 195 * depthScale(sb.row || 2);
    const curY = sy + (ty - sy) * t - Math.sin(Math.PI * t) * arcPeak;
    const sc = depthScale(sb.row || 2);
    const r = (32 + Math.sin(time * 18) * 3) * sc;

    // 地面動態鎖定標記（讓孩子預見元氣彈落點！）
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.45 + t * 0.45})`;
    ctx.fillStyle = `rgba(56, 189, 248, ${0.14 + t * 0.24})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(tx, ty, (30 + (1 - t) * 26) * sc, (12 + (1 - t) * 9) * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 拋物線流星光尾
    ctx.save();
    for (let k = 1; k <= 5; k++) {
      const pt = Math.max(0, t - k * 0.035);
      const px = sx + (tx - sx) * pt;
      const py = sy + (ty - sy) * pt - Math.sin(Math.PI * pt) * arcPeak;
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.34 - k * 0.055)})`;
      ctx.beginPath();
      ctx.arc(px, py, r * (1 - k * 0.13), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(curX, curY);
    const aura = ctx.createRadialGradient(0, 0, r * 0.18, 0, 0, r * 2.1);
    aura.addColorStop(0, '#ffffff');
    aura.addColorStop(0.32, '#e0f2fe');
    aura.addColorStop(0.65, 'rgba(56, 189, 248, 0.82)');
    aura.addColorStop(0.86, 'rgba(250, 204, 21, 0.42)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // 核心電漿球與高速旋轉光環
    ctx.fillStyle = '#f0f9ff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3 * sc;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.18, r * 0.36, time * 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.1, r * 0.34, -time * 6 + 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawSpiritExplosion(ctx, exp, time) {
    const p = Math.max(0, Math.min(1, exp.p || 0));
    const sc = depthScale(exp.row || 2);
    const fade = Math.max(0, 1 - p * 0.95);
    ctx.save();
    ctx.translate(exp.x, exp.y);

    // 1. 衝天藍金光柱（前段爆發）
    if (p < 0.72) {
      const colW = (92 * (1 - p * 0.6)) * sc;
      const colH = (360 * Math.min(1, p * 3.5)) * sc;
      const pGrad = ctx.createLinearGradient(0, 0, 0, -colH);
      pGrad.addColorStop(0, `rgba(255, 255, 255, ${0.88 * fade})`);
      pGrad.addColorStop(0.35, `rgba(56, 189, 248, ${0.72 * fade})`);
      pGrad.addColorStop(0.75, `rgba(250, 204, 21, ${0.42 * fade})`);
      pGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = pGrad;
      roundRect(ctx, -colW / 2, -colH, colW, colH + 14, colW * 0.45);
      ctx.fill();
    }

    // 2. 超巨大藍白金半球閃光穹頂
    const domeR = (45 + Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5) * 145) * sc;
    const domeG = ctx.createRadialGradient(0, -10, 4, 0, -10, domeR);
    domeG.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
    domeG.addColorStop(0.42, `rgba(125, 211, 252, ${0.82 * fade})`);
    domeG.addColorStop(0.75, `rgba(250, 204, 21, ${0.52 * fade})`);
    domeG.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = domeG;
    ctx.beginPath();
    ctx.arc(0, -10, domeR, Math.PI, Math.PI * 2);
    ctx.lineTo(domeR, 18);
    ctx.ellipse(0, 18, domeR, domeR * 0.28, 0, 0, Math.PI);
    ctx.fill();

    // 3. 三層擴散地面震波衝擊環
    [
      { delay: 0, color: '#ffffff', w: 5.5 },
      { delay: 0.12, color: '#38bdf8', w: 4.5 },
      { delay: 0.24, color: '#fde047', w: 4.0 }
    ].forEach((rw) => {
      const rp = Math.max(0, p - rw.delay);
      if (rp <= 0) return;
      const rx = (40 + rp * 210) * sc;
      const ry = (14 + rp * 74) * sc;
      ctx.strokeStyle = rw.color;
      ctx.globalAlpha = Math.max(0, (1 - rp) * 0.92);
      ctx.lineWidth = rw.w * (1 - rp * 0.5);
      ctx.beginPath();
      ctx.ellipse(0, 4, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 4. 飛散爆裂電漿碎片
    ctx.globalAlpha = fade;
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2 + 0.3;
      const dist = (26 + p * 175) * sc;
      const sx = Math.cos(ang) * dist;
      const sy = Math.sin(ang) * dist * 0.48 - p * 44 * sc;
      ctx.fillStyle = k % 2 === 0 ? '#fde047' : '#7dd3fc';
      ctx.beginPath();
      ctx.arc(sx, sy, (7 - p * 4) * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKamehameha(ctx, beam, time) {
    const p = Math.max(0, Math.min(1, beam.p || 0)); // 0 -> 1 生命週期
    const sc = depthScale(beam.row || 2);
    const x0 = beam.x;
    const y0 = beam.y;
    const xEnd = beam.endX || (W + 40);
    // 前 0.14 秒高速伸展到最右側，之後維持滿長高壓射擊並逐漸收束
    const reachRatio = Math.min(1, p / 0.14);
    const curEnd = x0 + (xEnd - x0) * reachRatio;
    const len = Math.max(20, curEnd - x0);
    const strength = p < 0.72 ? 1.0 : Math.max(0, (1 - p) / 0.28);
    const pulse = 1 + Math.sin(time * 42) * 0.12;
    const halfH = 26 * sc * strength * pulse;

    ctx.save();
    // 1. 砲口巨大藍金光球爆發源
    const muzzleR = 42 * sc * strength * pulse;
    const mGrad = ctx.createRadialGradient(x0 + 8, y0, 4, x0 + 8, y0, muzzleR * 1.45);
    mGrad.addColorStop(0, '#ffffff');
    mGrad.addColorStop(0.35, '#bae6fd');
    mGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.85)');
    mGrad.addColorStop(0.9, 'rgba(250, 204, 21, 0.45)');
    mGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(x0 + 8, y0, muzzleR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // 2. 外層黃金冰霜光暈＋電漿主光柱＋核心純白雷射
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 18 * strength;
    const outerGrad = ctx.createLinearGradient(0, y0 - halfH * 1.4, 0, y0 + halfH * 1.4);
    outerGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
    outerGrad.addColorStop(0.18, 'rgba(250, 204, 21, 0.55)');
    outerGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.92)');
    outerGrad.addColorStop(0.5, '#ffffff');
    outerGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.92)');
    outerGrad.addColorStop(0.82, 'rgba(250, 204, 21, 0.55)');
    outerGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = outerGrad;
    roundRect(ctx, x0, y0 - halfH * 1.35, len, halfH * 2.7, halfH);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x0 + 6, y0 - halfH * 0.42, Math.max(10, len - 6), halfH * 0.84, halfH * 0.4);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 3. 沿光柱高速推進的氣壓衝擊環
    const ringCount = 6;
    for (let i = 0; i < ringCount; i++) {
      const rt = (time * 3.8 + i / ringCount) % 1;
      const rx = x0 + 24 + rt * (len - 30);
      if (rx > curEnd) continue;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(253, 224, 71, 0.88)';
      ctx.lineWidth = 3 * sc * strength;
      ctx.beginPath();
      ctx.ellipse(rx, y0, 9 * sc, halfH * 1.15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. 沿光束劈啪跳躍的高壓閃電
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.4 * sc * strength;
    ctx.beginPath();
    const segs = 12;
    for (let s = 0; s <= segs; s++) {
      const bx = x0 + (len * s) / segs;
      const by = y0 + Math.sin(time * 45 + s * 2.3) * halfH * 0.9;
      if (s === 0) ctx.moveTo(bx, by);
      else ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // 5. 光束前端爆裂冰晶閃電星芒
    if (reachRatio > 0.15) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(curEnd, y0, halfH * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return {
    W,
    H,
    PERSP,
    rowSpanAtY,
    rowFootY,
    depthScale,
    cellQuad,
    cellAnchor,
    findCell,
    preloadImages,
    isReady,
    drawBackground,
    drawFerry,
    drawPlant,
    drawEnemy,
    drawBullet,
    drawSaiyanAura,
    drawSpiritBomb,
    drawSpiritExplosion,
    drawKamehameha,
    drawLightningArc,
    drawSunOrb,
    drawSeedPortrait
  };
})();
