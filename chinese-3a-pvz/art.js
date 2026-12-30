/**
 * 2D HD 向量繪圖引擎：淡水小鎮夕陽場景、紅毛城、植物英雄與搶鐵蛋小怪
 * 邏輯座標系：1120 x 600
 */
window.TamsuiArt = (() => {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawBackground(ctx, W, H, time, gridCfg) {
    // 1. 淡水夕陽天空漸層
    const skyH = gridCfg.top - 12;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH + 35);
    skyGrad.addColorStop(0, '#3a2d66');
    skyGrad.addColorStop(0.45, '#b64f5a');
    skyGrad.addColorStop(0.82, '#f59249');
    skyGrad.addColorStop(1, '#ffd573');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, skyH + 35);

    // 2. 落日餘暉（〈日落〉、〈小船〉紅紅的夕陽）
    const sunX = W * 0.78;
    const sunY = skyH * 0.42;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 125);
    glow.addColorStop(0, 'rgba(255, 245, 180, 0.95)');
    glow.addColorStop(0.35, 'rgba(255, 185, 84, 0.55)');
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 125, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff1b8';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx.fill();

    // 3. 飄浮晚霞雲朵
    drawCloud(ctx, ((time * 12) % (W + 220)) - 110, 40, 1.0, 'rgba(255, 232, 200, 0.32)');
    drawCloud(ctx, ((time * 8 + 460) % (W + 240)) - 120, 62, 0.85, 'rgba(255, 214, 182, 0.28)');

    // 4. 遠方觀音山輪廓
    ctx.fillStyle = '#4e395e';
    ctx.beginPath();
    ctx.moveTo(0, skyH + 8);
    ctx.quadraticCurveTo(W * 0.22, skyH - 42, W * 0.44, skyH + 4);
    ctx.quadraticCurveTo(W * 0.65, skyH - 58, W * 0.86, skyH - 8);
    ctx.lineTo(W, skyH + 4);
    ctx.lineTo(W, skyH + 30);
    ctx.lineTo(0, skyH + 30);
    ctx.closePath();
    ctx.fill();

    // 5. 淡水河金黃波浪帶
    const riverY = skyH - 4;
    const riverH = 38;
    const riverGrad = ctx.createLinearGradient(0, riverY, 0, riverY + riverH);
    riverGrad.addColorStop(0, '#c86a52');
    riverGrad.addColorStop(0.5, '#f09d51');
    riverGrad.addColorStop(1, '#4f858d');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, riverY, W, riverH);

    // 閃閃發亮金色波紋
    ctx.strokeStyle = 'rgba(255, 240, 165, 0.72)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const rx = ((i * 110 + time * 26) % (W + 80)) - 40;
      const ry = riverY + 8 + (i % 3) * 9;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 18, ry - 3, rx + 36, ry);
      ctx.stroke();
    }

    // 淡水河小船剪影（輕輕搖盪）
    drawLittleBoat(ctx, W * 0.62 + Math.sin(time * 0.7) * 18, riverY + 14 + Math.sin(time * 2.2) * 2.5, time);

    // 6. 草地基礎底色
    const lawnTop = gridCfg.top - 10;
    const lawnGrad = ctx.createLinearGradient(0, lawnTop, 0, H);
    lawnGrad.addColorStop(0, '#5a9c46');
    lawnGrad.addColorStop(1, '#3a7130');
    ctx.fillStyle = lawnGrad;
    ctx.fillRect(0, lawnTop, W, H - lawnTop);

    // 老街河岸石磚圍牆上緣
    ctx.fillStyle = '#8b5a3c';
    ctx.fillRect(0, lawnTop - 8, W, 14);
    ctx.fillStyle = '#b47b56';
    for (let bx = 0; bx < W; bx += 48) {
      ctx.fillRect(bx + 2, lawnTop - 6, 42, 8);
    }

    // 7. 3x6 棋盤格子
    for (let r = 0; r < gridCfg.rows; r++) {
      for (let c = 0; c < gridCfg.cols; c++) {
        const x = gridCfg.left + c * gridCfg.cellW;
        const y = gridCfg.top + r * gridCfg.cellH;
        const isEven = (r + c) % 2 === 0;
        ctx.fillStyle = isEven ? '#73be52' : '#5fad42';
        roundRect(ctx, x + 3, y + 3, gridCfg.cellW - 6, gridCfg.cellH - 6, 14);
        ctx.fill();

        // 頂部細微高光，增加 2D HD 立體感
        ctx.strokeStyle = 'rgba(255, 255, 225, 0.25)';
        ctx.lineWidth = 2;
        roundRect(ctx, x + 4, y + 4, gridCfg.cellW - 8, gridCfg.cellH - 8, 13);
        ctx.stroke();
      }
    }

    // 8. 左側守護基地：紅毛城（紅磚城堡＋老街燈籠）
    drawFortBase(ctx, gridCfg, H, time);

    // 9. 右側老街牌坊與木棧道（怪物出沒處）
    drawRightShore(ctx, W, gridCfg, H, time);
  }

  function drawCloud(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.arc(24, -6, 26, 0, Math.PI * 2);
    ctx.arc(52, 0, 20, 0, Math.PI * 2);
    ctx.arc(24, 8, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLittleBoat(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2.4) * 0.05);
    // 船身
    ctx.fillStyle = '#4e2c1b';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.lineTo(16, 10);
    ctx.lineTo(-16, 10);
    ctx.closePath();
    ctx.fill();
    // 船帆／魚網桿
    ctx.strokeStyle = '#fff3d1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -18);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 195, 0.85)';
    ctx.beginPath();
    ctx.moveTo(1, -17);
    ctx.lineTo(16, -6);
    ctx.lineTo(1, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFortBase(ctx, gridCfg, H, time) {
    const fw = gridCfg.left - 18;
    const topY = gridCfg.top - 12;
    const fortH = H - topY - 10;

    // 紅毛城紅磚牆主體
    const wallGrad = ctx.createLinearGradient(0, topY, fw, topY);
    wallGrad.addColorStop(0, '#7c241b');
    wallGrad.addColorStop(0.7, '#a83628');
    wallGrad.addColorStop(1, '#c44635');
    ctx.fillStyle = wallGrad;
    roundRect(ctx, 8, topY + 12, fw - 44, fortH - 12, 14);
    ctx.fill();

    // 磚塊紋路
    ctx.fillStyle = 'rgba(70, 16, 12, 0.25)';
    for (let y = topY + 26; y < H - 24; y += 22) {
      for (let x = 16; x < fw - 56; x += 26) {
        ctx.fillRect(x + ((y % 44 === 0) ? 8 : 0), y, 18, 8);
      }
    }

    // 城垛
    ctx.fillStyle = '#b93f30';
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 12 + i * 28, topY, 20, 18, 4);
      ctx.fill();
    }

    // 基地小牌子
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = '#6b3416';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 14, topY + 28, 72, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7c241b';
    ctx.font = 'bold 14px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('紅毛城', 50, topY + 43);

    // 搖曳紅燈籠
    const sway = Math.sin(time * 2.5) * 3;
    ctx.strokeStyle = '#3d1c0c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, topY + 22);
    ctx.lineTo(88 + sway, topY + 34);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(88 + sway, topY + 43, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(85 + sway, topY + 33, 6, 3);
    ctx.fillRect(85 + sway, topY + 51, 6, 3);
  }

  function drawRightShore(ctx, W, gridCfg, H, time) {
    const rx = gridCfg.left + gridCfg.cols * gridCfg.cellW + 8;
    const topY = gridCfg.top;
    // 木頭碼頭警示柱
    ctx.fillStyle = '#693d22';
    ctx.fillRect(rx, topY + 8, W - rx - 6, H - topY - 22);
    ctx.fillStyle = '#8b5736';
    for (let y = topY + 14; y < H - 20; y += 26) {
      ctx.fillRect(rx + 4, y, W - rx - 14, 18);
    }
    // 指標牌
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    roundRect(ctx, rx + 6, topY + 18, W - rx - 18, 42, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 12px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('小怪', (rx + W - 6) / 2, topY + 34);
    ctx.fillText('⬅來襲', (rx + W - 6) / 2, topY + 50);
  }

  function drawFerry(ctx, x, y, active, time) {
    ctx.save();
    ctx.translate(x, y + (active ? Math.sin(time * 24) * 2 : Math.sin(time * 3) * 1.5));

    // 水花泡
    if (active) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-28 - i * 8, 16 + (i % 2) * 5, 6 - i, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 渡輪車船體
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.lineTo(24, 4);
    ctx.lineTo(30, -4);
    ctx.lineTo(20, 20);
    ctx.lineTo(-22, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 白色船艙
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -18, -14, 34, 18, 6);
    ctx.fill();
    ctx.stroke();

    // 藍色窗戶
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, -12, -10, 10, 8, 2);
    ctx.fill();
    roundRect(ctx, 2, -10, 10, 8, 2);
    ctx.fill();

    // 小煙囪
    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, -12, -23, 8, 9, 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawPlant(ctx, p, time) {
    ctx.save();
    const bob = Math.sin(time * 4 + p.col * 1.3 + p.row) * 2.5;
    const scaleX = p.animScaleX || 1;
    const scaleY = p.animScaleY || 1;
    ctx.translate(p.x, p.y + 4);
    ctx.scale(scaleX, scaleY);

    // 腳下陰影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.type === 'sunflower') {
      drawSunflower(ctx, bob, p.glowTimer > 0);
    } else if (p.type === 'pea') {
      drawPeaShooter(ctx, bob, p.shootAnim || 0);
    } else if (p.type === 'egg') {
      drawIronEgg(ctx, bob, p.hp / p.maxHp);
    } else if (p.type === 'ice') {
      drawIceFlower(ctx, bob, p.shootAnim || 0);
    } else if (p.type === 'orange') {
      drawSunsetOrange(ctx, p.fuseProgress || 0, time);
    }

    // 植物血量條（僅在受傷時顯示，減少畫面雜訊）
    if (p.hp < p.maxHp && p.type !== 'orange') {
      const bw = 46;
      const ratio = Math.max(0, p.hp / p.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      roundRect(ctx, -bw / 2, -46, bw, 7, 3);
      ctx.fill();
      ctx.fillStyle = ratio > 0.45 ? '#4ade80' : '#f97316';
      roundRect(ctx, -bw / 2 + 1, -45, (bw - 2) * ratio, 5, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSunflower(ctx, bob, glowing) {
    // 莖與葉
    ctx.strokeStyle = '#1f6f35';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.quadraticCurveTo(4, 14, 0, bob);
    ctx.stroke();

    ctx.fillStyle = '#38a169';
    ctx.beginPath();
    ctx.ellipse(-14, 20, 12, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(14, 22, 12, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -10 + bob);
    if (glowing) {
      ctx.fillStyle = 'rgba(255, 230, 80, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
    }
    // 金黃花瓣
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 12);
      ctx.fillStyle = i % 2 === 0 ? '#ffd43b' : '#fab005';
      ctx.strokeStyle = '#9c5a00';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -23, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // 花盤臉
    ctx.fillStyle = '#8b4513';
    ctx.strokeStyle = '#4d2306';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCuteFace(ctx, 0, 2, '#fff', true);
  }

  function drawPeaShooter(ctx, bob, shootAnim) {
    // 葉子底座
    ctx.fillStyle = '#2f855a';
    ctx.beginPath();
    ctx.ellipse(-12, 27, 15, 7, -0.25, 0, Math.PI * 2);
    ctx.ellipse(12, 27, 15, 7, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // 莖
    ctx.strokeStyle = '#276749';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.quadraticCurveTo(-5, 10, 0, -6 + bob);
    ctx.stroke();

    ctx.translate(shootAnim * -4, -10 + bob);
    // 砲口
    ctx.fillStyle = '#48bb78';
    ctx.strokeStyle = '#1c4532';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 8, -10, 22, 16, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e3a29';
    ctx.beginPath();
    ctx.ellipse(29, -2, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 圓圓的頭
    const headGrad = ctx.createRadialGradient(-5, -10, 3, -2, -4, 24);
    headGrad.addColorStop(0, '#9ae6b4');
    headGrad.addColorStop(1, '#2f855a');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(-2, -3, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 頭頂小葉片
    ctx.fillStyle = '#68d391';
    ctx.beginPath();
    ctx.ellipse(-12, -23, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 大眼睛
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(4, -7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a202c';
    ctx.beginPath();
    ctx.arc(6, -7, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(7, -8.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawIronEgg(ctx, bob, hpRatio) {
    ctx.translate(0, bob * 0.5);
    // 又硬又圓、又黑又亮的阿婆鐵蛋
    const eggGrad = ctx.createRadialGradient(-9, -12, 4, 0, 4, 34);
    eggGrad.addColorStop(0, '#7c5340');
    eggGrad.addColorStop(0.55, '#3b2116');
    eggGrad.addColorStop(1, '#1c0e09');
    ctx.fillStyle = eggGrad;
    ctx.strokeStyle = '#140905';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 4, 25, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 油亮反光
    ctx.fillStyle = 'rgba(255, 240, 210, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-10, -10, 6, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // 小斗笠帽
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-27, -14);
    ctx.quadraticCurveTo(0, -35, 27, -14);
    ctx.quadraticCurveTo(0, -10, -27, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 受損裂痕（依然勇敢微笑！）
    if (hpRatio < 0.7) {
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, -6);
      ctx.lineTo(15, 2);
      ctx.lineTo(11, 8);
      ctx.stroke();
    }
    if (hpRatio < 0.35) {
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.lineTo(-9, 12);
      ctx.lineTo(-15, 19);
      ctx.stroke();
    }

    drawCuteFace(ctx, 0, 6, '#fff', hpRatio > 0.35);
  }

  function drawIceFlower(ctx, bob, shootAnim) {
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(-12, 27, 14, 6, -0.25, 0, Math.PI * 2);
    ctx.ellipse(12, 27, 14, 6, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(0, -6 + bob);
    ctx.stroke();

    ctx.translate(shootAnim * -4, -10 + bob);
    // 冰晶領圈
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 6);
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(6, -15);
      ctx.lineTo(-6, -15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#075985';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 8, -10, 22, 16, 6);
    ctx.fill();
    ctx.stroke();

    const iceGrad = ctx.createRadialGradient(-4, -9, 3, -2, -4, 22);
    iceGrad.addColorStop(0, '#e0f2fe');
    iceGrad.addColorStop(1, '#0ea5e9');
    ctx.fillStyle = iceGrad;
    ctx.beginPath();
    ctx.arc(-2, -3, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(4, -7, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.arc(6, -7, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSunsetOrange(ctx, fuse, time) {
    const s = 1 + fuse * 0.35 + Math.sin(time * 22) * 0.05;
    ctx.scale(s, s);
    const og = ctx.createRadialGradient(-6, -10, 4, 0, 0, 28);
    og.addColorStop(0, '#fde047');
    og.addColorStop(0.6, '#f97316');
    og.addColorStop(1, '#c2410c');
    ctx.fillStyle = og;
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 2, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(6, -22, 10, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    drawCuteFace(ctx, 0, 4, '#fff', true);
  }

  function drawCuteFace(ctx, ox, oy, eyeColor, happy) {
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ox - 7, oy - 3, 4.2, 0, Math.PI * 2);
    ctx.arc(ox + 7, oy - 3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(ox - 6.5, oy - 3, 2.2, 0, Math.PI * 2);
    ctx.arc(ox + 7.5, oy - 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // 腮紅
    ctx.fillStyle = 'rgba(255, 120, 140, 0.55)';
    ctx.beginPath();
    ctx.ellipse(ox - 12, oy + 3, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(ox + 12, oy + 3, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // 嘴巴
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (happy) {
      ctx.arc(ox, oy + 2, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.arc(ox, oy + 7, 4.5, 1.15 * Math.PI, 1.85 * Math.PI);
    }
    ctx.stroke();
  }

  function drawEnemy(ctx, e, time) {
    ctx.save();
    const waddle = Math.sin(time * (e.slowTimer > 0 ? 4 : 8) + e.seed) * 3;
    const tilt = Math.sin(time * 5 + e.seed) * 0.06;
    ctx.translate(e.x, e.y + Math.abs(waddle) * 0.4);
    ctx.rotate(tilt);

    // 陰影
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 35, e.type === 'captain' ? 34 : 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 角色顏色（減速變冰藍、受擊閃白）
    let bodyTop = '#818cf8';
    let bodyBot = '#4f46e5';
    if (e.type === 'hat') {
      bodyTop = '#fb923c';
      bodyBot = '#c2410c';
    } else if (e.type === 'pot') {
      bodyTop = '#f472b6';
      bodyBot = '#be185d';
    } else if (e.type === 'captain') {
      bodyTop = '#34d399';
      bodyBot = '#0f766e';
    }
    if (e.slowTimer > 0) {
      bodyTop = '#7dd3fc';
      bodyBot = '#0284c7';
    }
    if (e.hitFlash > 0) {
      bodyTop = '#ffffff';
      bodyBot = '#fef08a';
    }

    const r = e.type === 'captain' ? 28 : 23;
    const grad = ctx.createRadialGradient(-6, -12, 4, 0, 0, r + 8);
    grad.addColorStop(0, bodyTop);
    grad.addColorStop(1, bodyBot);

    // 可愛小腳
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(-9, 30 + waddle * 0.4, 8, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 30 - waddle * 0.4, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 主體
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-r, -r - 4, r * 2, r * 2 + 6, 18);
    ctx.fill();
    ctx.stroke();

    // 小眼睛＋調皮表情
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-8, -4, 6, 0, Math.PI * 2);
    ctx.arc(7, -4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-9.5, -4, 3, 0, Math.PI * 2);
    ctx.arc(5.5, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    // 微笑小虎牙
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-1, 8, 7, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();

    // 裝備：草帽／鐵鍋／船長帽＆紙船
    if (e.type === 'hat' && e.hp > e.maxHp * 0.45) {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -24, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -25, 14, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'pot' && e.hp > e.maxHp * 0.4) {
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -34, 40, 16, [10, 10, 3, 3]);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(18, -28, 12, 5);
    } else if (e.type === 'captain') {
      // 船長帽
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.lineTo(0, -44);
      ctx.lineTo(26, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 迷你紙船底座
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(-34, 18);
      ctx.lineTo(34, 18);
      ctx.lineTo(24, 32);
      ctx.lineTo(-24, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 血條
    const bw = e.type === 'captain' ? 62 : 44;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    roundRect(ctx, -bw / 2, -48, bw, 7, 3);
    ctx.fill();
    ctx.fillStyle = e.slowTimer > 0 ? '#38bdf8' : '#ef4444';
    roundRect(ctx, -bw / 2 + 1, -47, (bw - 2) * ratio, 5, 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSunOrb(ctx, orb, time) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 6 + orb.id) * 0.07;
    ctx.translate(orb.x, orb.y);
    ctx.scale(pulse, pulse);

    const g = ctx.createRadialGradient(0, 0, 5, 0, 0, 28);
    g.addColorStop(0, 'rgba(255, 251, 200, 1)');
    g.addColorStop(0.55, 'rgba(251, 191, 36, 0.92)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+25', 0, 1);

    ctx.restore();
  }

  return {
    drawBackground,
    drawFerry,
    drawPlant,
    drawEnemy,
    drawSunOrb
  };
})();
