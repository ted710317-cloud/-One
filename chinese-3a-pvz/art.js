/**
 * 2D HD 37° 俯瞰透視繪圖引擎（32°–42° 立體舞台視角）
 * 結合 19 張 512×512 透明背景角色 PNG（assets/）與淡水夕陽河岸立體景觀
 * 邏輯座標系：1120 x 620
 */
window.TamsuiArt = (() => {
  const W = 1120;
  const H = 620;

  // 37° 透視棋盤參數（3 列 × 6 行梯形透視網格）
  const PERSP = {
    rows: 3,
    cols: 6,
    rowYs: [198, 304, 426, 566], // 逐列近大遠小：106, 122, 140
    leftTop: 248,
    rightTop: 980,
    leftBot: 158,
    rightBot: 1070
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
    return [0.90, 1.0, 1.10][r] || 1.0;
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

  // ===== 19 張角色 PNG 預載器 =====
  const ASSET_MANIFEST = {
    sunflower_1: './assets/sunflower.png',
    sunflower_2: './assets/sunflower_lv2.png',
    sunflower_3: './assets/sunflower_lv3.png',
    pea_1: './assets/peashooter.png',
    pea_2: './assets/peashooter_lv2.png',
    pea_3: './assets/peashooter_lv3.png',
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
    enemy_captain: './assets/captain.png'
  };

  const IMAGES = {};
  let loadedCount = 0;
  let totalCount = Object.keys(ASSET_MANIFEST).length;
  let allReady = false;

  function preloadImages(onProgress, onComplete) {
    if (allReady) {
      if (onComplete) onComplete();
      return;
    }
    Object.entries(ASSET_MANIFEST).forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        loadedCount += 1;
        if (onProgress) onProgress(loadedCount, totalCount);
        if (loadedCount >= totalCount && !allReady) {
          allReady = true;
          if (onComplete) onComplete();
        }
      };
      img.onerror = () => {
        loadedCount += 1;
        if (onProgress) onProgress(loadedCount, totalCount);
        if (loadedCount >= totalCount && !allReady) {
          allReady = true;
          if (onComplete) onComplete();
        }
      };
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

  // ===== 2D HD 37° 淡水夕陽立體景觀背景 =====
  function drawBackground(ctx, canvasW, canvasH, time) {
    const horizonY = 128;

    // 1. 夕陽暮光天空（豐富色彩漸層）
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    skyGrad.addColorStop(0, '#281d4c');
    skyGrad.addColorStop(0.38, '#903b58');
    skyGrad.addColorStop(0.75, '#ea7b45');
    skyGrad.addColorStop(1, '#ffd978');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvasW, horizonY + 12);

    // 落日餘暉與太陽
    const sunX = canvasW * 0.77;
    const sunY = 66;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
    sunGlow.addColorStop(0, 'rgba(255, 250, 200, 0.96)');
    sunGlow.addColorStop(0.35, 'rgba(255, 190, 90, 0.55)');
    sunGlow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // 夕陽晚霞雲朵（帶底緣受光高光）
    drawPaintedCloud(ctx, ((time * 10) % (canvasW + 260)) - 130, 34, 1.05);
    drawPaintedCloud(ctx, ((time * 7 + 520) % (canvasW + 260)) - 130, 56, 0.85);

    // 2. 層巒遠景：觀音山與對岸老街屋簷剪影
    const farHillGrad = ctx.createLinearGradient(0, 74, 0, horizonY + 4);
    farHillGrad.addColorStop(0, '#593b66');
    farHillGrad.addColorStop(1, '#3d284d');
    ctx.fillStyle = farHillGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    ctx.lineTo(0, 106);
    ctx.quadraticCurveTo(180, 68, 370, 104);
    ctx.quadraticCurveTo(590, 58, 790, 96);
    ctx.quadraticCurveTo(960, 72, canvasW, 98);
    ctx.lineTo(canvasW, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // 對岸矮屋剪影
    ctx.fillStyle = '#482940';
    for (let hx = 280; hx < 920; hx += 46) {
      const hh = 10 + (hx % 13);
      ctx.fillRect(hx, horizonY - hh, 34, hh + 2);
      ctx.beginPath();
      ctx.moveTo(hx - 3, horizonY - hh);
      ctx.lineTo(hx + 17, horizonY - hh - 7);
      ctx.lineTo(hx + 37, horizonY - hh);
      ctx.closePath();
      ctx.fill();
    }

    // 3. 37° 透視淡水河面（金色夕陽反光帶＋小船）
    const riverTop = horizonY - 2;
    const riverBot = 182;
    const riverGrad = ctx.createLinearGradient(0, riverTop, 0, riverBot);
    riverGrad.addColorStop(0, '#d8704e');
    riverGrad.addColorStop(0.42, '#ef9c54');
    riverGrad.addColorStop(0.76, '#5c939c');
    riverGrad.addColorStop(1, '#3a6f7a');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, riverTop, canvasW, riverBot - riverTop);

    // 太陽在水面的閃爍反光柱
    for (let i = 0; i < 6; i++) {
      const wy = riverTop + 6 + i * 7;
      const ww = 65 + i * 18 + Math.sin(time * 3 + i) * 10;
      ctx.fillStyle = `rgba(255, 240, 175, ${0.55 - i * 0.06})`;
      roundRect(ctx, sunX - ww / 2 + Math.sin(time * 2 + i) * 6, wy, ww, 3.2, 2);
      ctx.fill();
    }

    // 河面細碎波紋
    ctx.strokeStyle = 'rgba(255, 244, 198, 0.45)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 10; i++) {
      const rx = ((i * 125 + time * 20) % (canvasW + 80)) - 40;
      const ry = riverTop + 12 + (i % 3) * 12;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 18, ry - 2.5, rx + 36, ry);
      ctx.stroke();
    }

    // 搖曳小船
    drawLittleBoat(ctx, canvasW * 0.60 + Math.sin(time * 0.6) * 20, riverTop + 26 + Math.sin(time * 2.1) * 2, time);

    // 4. 上方石磚河堤步道（立體頂面 + 前立面，營造 37° 地形落差）
    ctx.fillStyle = '#c4966c';
    ctx.fillRect(0, 176, canvasW, 12);
    ctx.fillStyle = '#73482d';
    ctx.fillRect(0, 188, canvasW, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 196, canvasW, 5);
    // 河堤磚縫與暖光路燈
    ctx.fillStyle = '#a3754f';
    for (let bx = 0; bx < canvasW; bx += 52) {
      ctx.fillRect(bx + 2, 177, 46, 8);
    }
    for (let lx = 260; lx <= 980; lx += 180) {
      drawEmbankmentLamp(ctx, lx, 180, time);
    }

    // 5. 周圍基礎綠地背景（涵蓋透視平台兩側與後方）
    const outerBg = ctx.createLinearGradient(0, 196, 0, canvasH);
    outerBg.addColorStop(0, '#447e36');
    outerBg.addColorStop(1, '#264d1f');
    ctx.fillStyle = outerBg;
    ctx.fillRect(0, 196, canvasW, canvasH - 196);

    // 6. 主體 3×6 透視草坪平台（立體斜切梯形！）
    const topSpan = rowSpanAtY(PERSP.rowYs[0]);
    const botSpan = rowSpanAtY(PERSP.rowYs[PERSP.rows]);

    // 平台外框石緣底座（3D 厚實邊界）
    ctx.fillStyle = '#6b4228';
    ctx.beginPath();
    ctx.moveTo(topSpan.left - 12, PERSP.rowYs[0] - 2);
    ctx.lineTo(topSpan.right + 12, PERSP.rowYs[0] - 2);
    ctx.lineTo(botSpan.right + 16, PERSP.rowYs[PERSP.rows] + 6);
    ctx.lineTo(botSpan.left - 16, PERSP.rowYs[PERSP.rows] + 6);
    ctx.closePath();
    ctx.fill();

    // 逐格繪製 2D HD 梯形立體草坪方塊
    for (let r = 0; r < PERSP.rows; r++) {
      for (let c = 0; c < PERSP.cols; c++) {
        const q = cellQuad(r, c);
        const isEven = (r + c) % 2 === 0;
        const g = ctx.createLinearGradient(0, q.tl.y, 0, q.bl.y);
        if (isEven) {
          g.addColorStop(0, '#86d65e');
          g.addColorStop(0.7, '#67bb45');
          g.addColorStop(1, '#55a337');
        } else {
          g.addColorStop(0, '#72c24f');
          g.addColorStop(0.7, '#54a637');
          g.addColorStop(1, '#448d2b');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(q.tl.x + 2, q.tl.y + 2);
        ctx.lineTo(q.tr.x - 2, q.tr.y + 2);
        ctx.lineTo(q.br.x - 2, q.br.y - 2);
        ctx.lineTo(q.bl.x + 2, q.bl.y - 2);
        ctx.closePath();
        ctx.fill();

        // 頂緣受光線 + 邊框高光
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

        // 細膩小草叢點綴（增加 2D HD 手繪質感）
        const cx = (q.tl.x + q.tr.x + q.bl.x + q.br.x) * 0.25;
        const cy = (q.tl.y + q.bl.y) * 0.5;
        drawGrassTuft(ctx, cx - 22, cy + 16, isEven ? '#9be870' : '#7dd455');
        drawGrassTuft(ctx, cx + 26, cy - 12, isEven ? '#9be870' : '#7dd455');
      }
    }

    // 7. 底部 3D 立體石塊擋土牆（y: 566 -> 620，強化 37° 舞台立體厚度）
    const cliffY = PERSP.rowYs[PERSP.rows];
    const cliffGrad = ctx.createLinearGradient(0, cliffY, 0, canvasH);
    cliffGrad.addColorStop(0, '#8d5b3a');
    cliffGrad.addColorStop(0.22, '#6d4128');
    cliffGrad.addColorStop(1, '#3d2214');
    ctx.fillStyle = cliffGrad;
    ctx.fillRect(0, cliffY, canvasW, canvasH - cliffY);

    // 頂緣草皮垂邊
    ctx.fillStyle = '#488d2f';
    for (let gx = 0; gx < canvasW; gx += 34) {
      ctx.beginPath();
      ctx.ellipse(gx + 17, cliffY + 2, 18, 7, 0, 0, Math.PI);
      ctx.fill();
    }
    // 砌石紋路
    ctx.fillStyle = 'rgba(255, 224, 180, 0.12)';
    for (let bx = 10; bx < canvasW; bx += 68) {
      roundRect(ctx, bx, cliffY + 14, 56, 16, 5);
      ctx.fill();
      roundRect(ctx, bx + 32, cliffY + 34, 56, 16, 5);
      ctx.fill();
    }

    // 8. 左側 2.5D 透視紅毛城（含頂面城垛＋正面磚牆＋右側透視斜面）
    drawFort3D(ctx, time);

    // 9. 右側 2.5D 透視淡水老街碼頭木棧道
    drawPier3D(ctx, canvasW);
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
    ctx.fillStyle = 'rgba(255, 184, 120, 0.25)';
    ctx.beginPath();
    ctx.ellipse(28, 13, 38, 8, 0, 0, Math.PI * 2);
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

  function drawFort3D(ctx, time) {
    // 沿左側斜邊建構 3D 紅毛城堡壘（正面＋頂面斜角）
    const topL = PERSP.leftTop - 16;
    const botL = PERSP.leftBot - 16;

    // 城堡地面投射陰影（打在草地左側）
    ctx.fillStyle = 'rgba(18, 38, 12, 0.32)';
    ctx.beginPath();
    ctx.moveTo(topL, PERSP.rowYs[0]);
    ctx.lineTo(topL + 28, PERSP.rowYs[0] + 6);
    ctx.lineTo(botL + 36, PERSP.rowYs[PERSP.rows]);
    ctx.lineTo(botL, PERSP.rowYs[PERSP.rows]);
    ctx.closePath();
    ctx.fill();

    // 3D 右側斜磚壁面（面對戰場）
    const wallGrad = ctx.createLinearGradient(0, 175, 0, 566);
    wallGrad.addColorStop(0, '#c84b3a');
    wallGrad.addColorStop(1, '#842419');
    ctx.fillStyle = wallGrad;
    ctx.strokeStyle = '#4a120c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(topL - 36, 178);
    ctx.lineTo(topL, 198);
    ctx.lineTo(botL, 566);
    ctx.lineTo(12, 566);
    ctx.lineTo(12, 178);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 城牆上方立體走道頂面
    ctx.fillStyle = '#e06753';
    ctx.beginPath();
    ctx.moveTo(12, 178);
    ctx.lineTo(topL - 36, 178);
    ctx.lineTo(topL - 12, 194);
    ctx.lineTo(12, 194);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 城垛
    ctx.fillStyle = '#d15240';
    for (let i = 0; i < 4; i++) {
      roundRect(ctx, 18 + i * 44, 162, 26, 20, 4);
      ctx.fill();
      ctx.stroke();
    }

    // 磚塊肌理
    ctx.fillStyle = 'rgba(70, 14, 10, 0.24)';
    for (let y = 212; y < 548; y += 26) {
      const sp = rowSpanAtY(y);
      const maxX = sp.left - 34;
      for (let x = 22; x < maxX; x += 30) {
        ctx.fillRect(x + ((y % 52 === 0) ? 10 : 0), y, 20, 9);
      }
    }

    // 紅毛城匾額與紅燈籠
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = '#6b3416';
    ctx.lineWidth = 2.6;
    roundRect(ctx, 20, 212, 86, 34, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7c241b';
    ctx.font = 'bold 16px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('紅毛城', 63, 229);

    const sway = Math.sin(time * 2.5) * 3;
    ctx.strokeStyle = '#3d1c0c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 198);
    ctx.lineTo(120 + sway, 214);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(120 + sway, 224, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(117 + sway, 213, 6, 3);
    ctx.fillRect(117 + sway, 233, 6, 3);
  }

  function drawPier3D(ctx, canvasW) {
    // 沿右側斜邊建構立體木棧碼頭
    const topR = PERSP.rightTop + 12;
    const botR = PERSP.rightBot + 16;

    const deckGrad = ctx.createLinearGradient(topR, 198, canvasW, 566);
    deckGrad.addColorStop(0, '#9c6641');
    deckGrad.addColorStop(1, '#6f4225');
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

    // 透視木板橫縫
    ctx.strokeStyle = 'rgba(46, 24, 10, 0.45)';
    ctx.lineWidth = 2;
    for (let y = 216; y < 560; y += 28) {
      const sp = rowSpanAtY(y);
      ctx.beginPath();
      ctx.moveTo(sp.right + 14, y);
      ctx.lineTo(canvasW - 6, y);
      ctx.stroke();
    }

    // 碼頭木樁與「殭屍來襲」立牌
    ctx.fillStyle = '#4f2c17';
    roundRect(ctx, 1030, 212, 16, 48, 4);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.2;
    roundRect(ctx, 1012, 210, 88, 44, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 13px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('殭屍碼頭', 1056, 227);
    ctx.fillText('⬅ 來襲', 1056, 244);
  }

  // ===== 2.5D 透視淡水渡輪護衛 =====
  function drawFerry(ctx, x, footY, row, active, time) {
    ctx.save();
    const sc = depthScale(row) * 0.96;
    ctx.translate(x, footY - 12 + (active ? Math.sin(time * 24) * 2 : Math.sin(time * 3) * 1.5));
    ctx.scale(sc, sc);

    // 水花陰影
    ctx.fillStyle = 'rgba(10, 28, 36, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (active) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-28 - i * 8, 8 + (i % 2) * 5, 6 - i, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const hullGrad = ctx.createLinearGradient(0, -6, 0, 16);
    hullGrad.addColorStop(0, '#ef4444');
    hullGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.lineTo(24, 0);
    ctx.lineTo(31, -7);
    ctx.lineTo(20, 15);
    ctx.lineTo(-22, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -18, -16, 34, 16, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, -12, -12, 10, 7, 2);
    ctx.fill();
    roundRect(ctx, 2, -12, 10, 7, 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, -12, -24, 8, 8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ===== PNG 角色繪製：植物（依 heroTier 選圖，無多餘疊加皇冠/光暈） =====
  function drawPlant(ctx, p, time, heroTier = 1) {
    const key = `${p.type}_${Math.min(3, Math.max(1, heroTier))}`;
    const img = IMAGES[key];
    const dScale = depthScale(p.row || 0);
    const baseH = p.type === 'egg' ? 98 : 104;
    const drawH = baseH * dScale;
    const drawW = drawH; // 512x512 1:1

    const bob = Math.sin(time * 3.8 + (p.col || 0) * 1.3 + (p.row || 0)) * 2.0;
    const sx = p.animScaleX || 1;
    const sy = p.animScaleY || 1;
    const shootOffset = (p.shootAnim || 0) * -5;
    const fuseScale = p.type === 'orange' ? 1 + (p.fuseProgress || 0) * 0.28 : 1;

    ctx.save();
    ctx.translate(p.x + shootOffset, p.footY);

    // 37° 地面接觸陰影
    const shGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, 34 * dScale);
    shGrad.addColorStop(0, 'rgba(10, 24, 8, 0.45)');
    shGrad.addColorStop(1, 'rgba(10, 24, 8, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 34 * dScale, 11 * dScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(sx * fuseScale, sy * fuseScale);

    if (img && img.complete && img.naturalWidth > 0) {
      // 下緣留 24/512 ≈ 4.7% 透明邊距，底部置中對齊腳底座標
      const bottomPad = drawH * (24 / 512);
      ctx.drawImage(img, -drawW / 2, -drawH + bottomPad + bob, drawW, drawH);
    }

    // 受傷血條（依進化高度微調，避免擋到 Lv.3 皇冠頂端）
    if (p.hp < p.maxHp && p.type !== 'orange') {
      const bw = 50 * dScale;
      const barY = -drawH - (heroTier >= 3 ? 6 : 0);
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

  // ===== PNG 角色繪製：殭屍（面向左、無翻轉、依透視行縮放） =====
  function drawEnemy(ctx, e, time) {
    const img = IMAGES[`enemy_${e.type}`];
    const dScale = depthScale(e.row || 0);
    const heights = { mist: 114, hat: 124, pot: 126, captain: 142 };
    const drawH = (heights[e.type] || 118) * dScale;
    const drawW = drawH;

    const spdFactor = e.slowTimer > 0 ? 4 : 8;
    const walkBob = Math.abs(Math.sin(time * spdFactor + e.seed)) * 3.5;
    const tilt = Math.sin(time * 4.5 + e.seed) * 0.035;

    ctx.save();
    ctx.translate(e.x, e.footY);

    // 37° 地面接觸陰影
    const shGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, 34 * dScale);
    shGrad.addColorStop(0, 'rgba(10, 14, 24, 0.48)');
    shGrad.addColorStop(1, 'rgba(10, 14, 24, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 34 * dScale, 11 * dScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -walkBob);
    ctx.rotate(tilt);

    if (img && img.complete && img.naturalWidth > 0) {
      const bottomPad = drawH * (24 / 512);
      if (e.hitFlash > 0) {
        ctx.filter = 'brightness(1.9) contrast(1.15)';
      } else if (e.slowTimer > 0) {
        ctx.filter = 'hue-rotate(140deg) saturate(1.35) brightness(1.12)';
      }
      ctx.drawImage(img, -drawW / 2, -drawH + bottomPad, drawW, drawH);
      ctx.filter = 'none';
    }
    ctx.restore();

    // 頭頂血條
    const bw = (e.type === 'captain' ? 62 : 48) * dScale;
    const hpY = -drawH + 2;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    roundRect(ctx, -bw / 2, hpY, bw, 7, 3);
    ctx.fill();
    ctx.fillStyle = e.slowTimer > 0 ? '#38bdf8' : '#ef4444';
    roundRect(ctx, -bw / 2 + 1, hpY + 1, (bw - 2) * ratio, 5, 2);
    ctx.fill();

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

  // ===== 種子卡肖像（依 spec：使用同一張 base PNG 縮小顯示） =====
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
    drawSunOrb,
    drawSeedPortrait
  };
})();
