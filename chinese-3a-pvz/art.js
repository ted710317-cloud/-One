/**
 * 2.5D HD 立體向量繪圖引擎：參考《植物大戰殭屍》經典輪廓 × 淡水小鎮夕陽場景
 * 支援植物英雄 3 階段「答題覺醒進化」外觀（Lv.1 守衛 → Lv.2 覺醒眼鏡/頭帶 → Lv.3 傳說雙管/皇冠光環）
 * 邏輯座標系：1120 x 600
 */
window.TamsuiArt = (() => {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawBackground(ctx, W, H, time, gridCfg) {
    const skyH = gridCfg.top - 12;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH + 35);
    skyGrad.addColorStop(0, '#2a1f4d');
    skyGrad.addColorStop(0.45, '#b64855');
    skyGrad.addColorStop(0.82, '#f59249');
    skyGrad.addColorStop(1, '#ffd97a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, skyH + 35);

    // 落日餘暉
    const sunX = W * 0.78;
    const sunY = skyH * 0.42;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 130);
    glow.addColorStop(0, 'rgba(255, 248, 195, 0.96)');
    glow.addColorStop(0.35, 'rgba(255, 185, 84, 0.55)');
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff4c2';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(ctx, ((time * 12) % (W + 220)) - 110, 40, 1.0, 'rgba(255, 232, 200, 0.34)');
    drawCloud(ctx, ((time * 8 + 460) % (W + 240)) - 120, 62, 0.85, 'rgba(255, 214, 182, 0.28)');

    // 觀音山剪影
    ctx.fillStyle = '#4a345c';
    ctx.beginPath();
    ctx.moveTo(0, skyH + 8);
    ctx.quadraticCurveTo(W * 0.22, skyH - 42, W * 0.44, skyH + 4);
    ctx.quadraticCurveTo(W * 0.65, skyH - 58, W * 0.86, skyH - 8);
    ctx.lineTo(W, skyH + 4);
    ctx.lineTo(W, skyH + 30);
    ctx.lineTo(0, skyH + 30);
    ctx.closePath();
    ctx.fill();

    // 淡水河金色波浪與小船
    const riverY = skyH - 4;
    const riverH = 38;
    const riverGrad = ctx.createLinearGradient(0, riverY, 0, riverY + riverH);
    riverGrad.addColorStop(0, '#c86a52');
    riverGrad.addColorStop(0.5, '#f09d51');
    riverGrad.addColorStop(1, '#4f858d');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, riverY, W, riverH);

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

    drawLittleBoat(ctx, W * 0.62 + Math.sin(time * 0.7) * 18, riverY + 14 + Math.sin(time * 2.2) * 2.5, time);

    // 草地立體底色
    const lawnTop = gridCfg.top - 10;
    const lawnGrad = ctx.createLinearGradient(0, lawnTop, 0, H);
    lawnGrad.addColorStop(0, '#589b44');
    lawnGrad.addColorStop(1, '#326629');
    ctx.fillStyle = lawnGrad;
    ctx.fillRect(0, lawnTop, W, H - lawnTop);

    ctx.fillStyle = '#8b5a3c';
    ctx.fillRect(0, lawnTop - 8, W, 14);
    ctx.fillStyle = '#b47b56';
    for (let bx = 0; bx < W; bx += 48) {
      ctx.fillRect(bx + 2, lawnTop - 6, 42, 8);
    }

    // 3x6 立體草坪棋盤
    for (let r = 0; r < gridCfg.rows; r++) {
      for (let c = 0; c < gridCfg.cols; c++) {
        const x = gridCfg.left + c * gridCfg.cellW;
        const y = gridCfg.top + r * gridCfg.cellH;
        const isEven = (r + c) % 2 === 0;
        const tileGrad = ctx.createLinearGradient(x, y, x, y + gridCfg.cellH);
        if (isEven) {
          tileGrad.addColorStop(0, '#7ed05b');
          tileGrad.addColorStop(1, '#5eb340');
        } else {
          tileGrad.addColorStop(0, '#69bd4a');
          tileGrad.addColorStop(1, '#4c9c33');
        }
        ctx.fillStyle = tileGrad;
        roundRect(ctx, x + 3, y + 3, gridCfg.cellW - 6, gridCfg.cellH - 6, 14);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 225, 0.28)';
        ctx.lineWidth = 2;
        roundRect(ctx, x + 4, y + 4, gridCfg.cellW - 8, gridCfg.cellH - 8, 13);
        ctx.stroke();
      }
    }

    drawFortBase(ctx, gridCfg, H, time);
    drawRightShore(ctx, W, gridCfg, H);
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
    ctx.fillStyle = '#4e2c1b';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.lineTo(16, 10);
    ctx.lineTo(-16, 10);
    ctx.closePath();
    ctx.fill();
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

    const wallGrad = ctx.createLinearGradient(0, topY, fw, topY);
    wallGrad.addColorStop(0, '#6e1e16');
    wallGrad.addColorStop(0.7, '#a83628');
    wallGrad.addColorStop(1, '#c94c3a');
    ctx.fillStyle = wallGrad;
    roundRect(ctx, 8, topY + 12, fw - 44, fortH - 12, 14);
    ctx.fill();

    ctx.fillStyle = 'rgba(60, 12, 8, 0.25)';
    for (let y = topY + 26; y < H - 24; y += 22) {
      for (let x = 16; x < fw - 56; x += 26) {
        ctx.fillRect(x + ((y % 44 === 0) ? 8 : 0), y, 18, 8);
      }
    }

    ctx.fillStyle = '#c04434';
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 12 + i * 28, topY, 20, 18, 4);
      ctx.fill();
    }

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

  function drawRightShore(ctx, W, gridCfg, H) {
    const rx = gridCfg.left + gridCfg.cols * gridCfg.cellW + 8;
    const topY = gridCfg.top;
    ctx.fillStyle = '#693d22';
    ctx.fillRect(rx, topY + 8, W - rx - 6, H - topY - 22);
    ctx.fillStyle = '#8b5736';
    for (let y = topY + 14; y < H - 20; y += 26) {
      ctx.fillRect(rx + 4, y, W - rx - 14, 18);
    }
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    roundRect(ctx, rx + 6, topY + 18, W - rx - 18, 42, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 12px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('殭屍', (rx + W - 6) / 2, topY + 34);
    ctx.fillText('⬅來襲', (rx + W - 6) / 2, topY + 50);
  }

  function drawFerry(ctx, x, y, active, time) {
    ctx.save();
    ctx.translate(x, y + (active ? Math.sin(time * 24) * 2 : Math.sin(time * 3) * 1.5));

    if (active) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-28 - i * 8, 16 + (i % 2) * 5, 6 - i, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const hullGrad = ctx.createLinearGradient(0, -4, 0, 20);
    hullGrad.addColorStop(0, '#ef4444');
    hullGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = hullGrad;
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

    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -18, -14, 34, 18, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, -12, -10, 10, 8, 2);
    ctx.fill();
    roundRect(ctx, 2, -10, 10, 8, 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, -12, -23, 8, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ===== 2.5D 立體植物英雄系統 =====
  function drawPlant(ctx, p, time, heroTier = 1) {
    ctx.save();
    const bob = Math.sin(time * 4 + (p.col || 0) * 1.3 + (p.row || 0)) * 2.5;
    const scaleX = p.animScaleX || 1;
    const scaleY = p.animScaleY || 1;
    ctx.translate(p.x, p.y + 4);
    ctx.scale(scaleX, scaleY);

    // 覺醒光環（Lv.2 金色微光 / Lv.3 傳說雙圈＋閃爍光點）
    if (heroTier >= 2 && p.type !== 'orange') {
      const auraR = heroTier >= 3 ? 42 : 36;
      const pulse = 0.25 + Math.sin(time * 5 + (p.col || 0)) * 0.1;
      const aura = ctx.createRadialGradient(0, 6, 8, 0, 6, auraR);
      aura.addColorStop(0, heroTier >= 3 ? `rgba(255, 224, 70, ${pulse + 0.18})` : `rgba(253, 224, 71, ${pulse})`);
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 6, auraR, 0, Math.PI * 2);
      ctx.fill();

      if (heroTier >= 3) {
        ctx.strokeStyle = 'rgba(255, 240, 130, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 32, 33, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 2.5D 地面接觸陰影
    const shadowGrad = ctx.createRadialGradient(0, 34, 4, 0, 34, 30);
    shadowGrad.addColorStop(0, 'rgba(10, 22, 8, 0.45)');
    shadowGrad.addColorStop(1, 'rgba(10, 22, 8, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 34, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.type === 'sunflower') {
      drawSunflower3D(ctx, bob, p.glowTimer > 0, heroTier);
    } else if (p.type === 'pea') {
      drawPeaShooter3D(ctx, bob, p.shootAnim || 0, heroTier);
    } else if (p.type === 'egg') {
      drawIronNut3D(ctx, bob, p.hp / p.maxHp, heroTier);
    } else if (p.type === 'ice') {
      drawIceShooter3D(ctx, bob, p.shootAnim || 0, heroTier);
    } else if (p.type === 'orange') {
      drawTwinBomb3D(ctx, p.fuseProgress || 0, time);
    }

    // Lv.3 傳說小皇冠
    if (heroTier >= 3 && p.type !== 'orange') {
      drawMiniCrown(ctx, 0, p.type === 'egg' ? -44 : -42 + bob);
    }

    // 植物血量條（僅受傷時顯示）
    if (p.hp < p.maxHp && p.type !== 'orange') {
      const bw = 48;
      const ratio = Math.max(0, p.hp / p.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      roundRect(ctx, -bw / 2, -52, bw, 7, 3);
      ctx.fill();
      ctx.fillStyle = ratio > 0.45 ? '#4ade80' : '#f97316';
      roundRect(ctx, -bw / 2 + 1, -51, (bw - 2) * ratio, 5, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawMiniCrown(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-11, 4);
    ctx.lineTo(-13, -7);
    ctx.lineTo(-5, -1);
    ctx.lineTo(0, -10);
    ctx.lineTo(5, -1);
    ctx.lineTo(13, -7);
    ctx.lineTo(11, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawLeafBase(ctx, cDark, cMid, cLight) {
    const drawLeaf = (ang, dir) => {
      ctx.save();
      ctx.translate(dir * 4, 28);
      ctx.rotate(ang);
      const lg = ctx.createLinearGradient(-16, -6, 16, 6);
      lg.addColorStop(0, cLight);
      lg.addColorStop(0.6, cMid);
      lg.addColorStop(1, cDark);
      ctx.fillStyle = lg;
      ctx.strokeStyle = '#12381c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(dir * 16, -11, dir * 28, 2);
      ctx.quadraticCurveTo(dir * 14, 11, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawLeaf(-0.18, -1);
    drawLeaf(0.18, 1);
    drawLeaf(-0.55, -1);
    drawLeaf(0.55, 1);
  }

  function drawSunflower3D(ctx, bob, glowing, heroTier) {
    drawLeafBase(ctx, '#165229', '#2b8a44', '#6ee787');

    // 立體圓柱莖
    const stemGrad = ctx.createLinearGradient(-6, 0, 6, 0);
    stemGrad.addColorStop(0, '#14532d');
    stemGrad.addColorStop(0.45, '#4ade80');
    stemGrad.addColorStop(1, '#166534');
    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 29);
    ctx.quadraticCurveTo(5, 12, 0, -4 + bob);
    ctx.stroke();

    ctx.translate(0, -11 + bob);
    if (glowing) {
      ctx.fillStyle = 'rgba(255, 240, 100, 0.52)';
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();
    }

    // 後層深金立體花瓣（增加層次感）
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 12 + 0.24);
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -24, 7.5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 前層亮金立體花瓣
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 12);
      const pg = ctx.createLinearGradient(0, -34, 0, -12);
      pg.addColorStop(0, '#fef08a');
      pg.addColorStop(0.6, '#facc15');
      pg.addColorStop(1, '#ca8a04');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -22, 8, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3D 花盤臉
    const faceGrad = ctx.createRadialGradient(-6, -6, 2, 0, 0, 20);
    faceGrad.addColorStop(0, '#b45309');
    faceGrad.addColorStop(0.7, '#78350f');
    faceGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = faceGrad;
    ctx.strokeStyle = '#3b1504';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 高光弧線
    ctx.strokeStyle = 'rgba(255, 248, 220, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -2, 15, Math.PI * 1.1, Math.PI * 1.6);
    ctx.stroke();

    if (heroTier >= 2) {
      // 帥氣星光太陽眼鏡
      drawCoolShades(ctx, 0, -2, '#f59e0b', '#fef08a');
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 4, 6, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else {
      drawHeroEyesAndSmile(ctx, 0, 1, true);
    }
  }

  function drawCoolShades(ctx, ox, oy, frameColor, lensHighlight) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 2;
    roundRect(ctx, -15, -6, 13, 9, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 2, -6, 13, 9, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-2, -3, 4, 2.5);
    // 鏡片反光斜線
    ctx.strokeStyle = lensHighlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.lineTo(-7, -4);
    ctx.moveTo(5, 1);
    ctx.lineTo(10, -4);
    ctx.stroke();
    ctx.restore();
  }

  function drawPeaShooter3D(ctx, bob, shootAnim, heroTier) {
    drawLeafBase(ctx, '#14532d', '#228b45', '#86efac');

    // 帥氣飄逸葉片披風（Lv.2+ 更明顯）
    ctx.fillStyle = heroTier >= 2 ? '#15803d' : '#166534';
    ctx.strokeStyle = '#0f3d21';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -6 + bob);
    ctx.quadraticCurveTo(-30, 8 + bob, -26, 26);
    ctx.quadraticCurveTo(-12, 20, -4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 立體彎曲莖
    const stemGrad = ctx.createLinearGradient(-5, 0, 6, 0);
    stemGrad.addColorStop(0, '#14532d');
    stemGrad.addColorStop(0.5, '#4ade80');
    stemGrad.addColorStop(1, '#166534');
    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.quadraticCurveTo(-7, 10, 0, -5 + bob);
    ctx.stroke();

    ctx.translate(shootAnim * -5, -11 + bob);

    // 經典 PvZ 雙層喇叭砲管（Lv.3 升級雙環重裝砲口！）
    const barrelGrad = ctx.createLinearGradient(0, -13, 0, 11);
    barrelGrad.addColorStop(0, '#86efac');
    barrelGrad.addColorStop(0.55, '#22c55e');
    barrelGrad.addColorStop(1, '#15803d');
    ctx.fillStyle = barrelGrad;
    ctx.strokeStyle = '#0f3d21';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(5, -8);
    ctx.lineTo(28, -13);
    ctx.quadraticCurveTo(36, -2, 28, 9);
    ctx.lineTo(5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (heroTier >= 3) {
      // 金色戰術砲口環
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 2;
      roundRect(ctx, 20, -13, 6, 22, 2);
      ctx.fill();
      ctx.stroke();
    }

    // 砲口黑洞與光澤環
    ctx.fillStyle = '#052e16';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(31, -2, 5.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2.5D 球形頭部（含邊緣逆光 Rim Light）
    const headGrad = ctx.createRadialGradient(-9, -12, 3, -3, -3, 25);
    headGrad.addColorStop(0, '#dcfce7');
    headGrad.addColorStop(0.35, '#4ade80');
    headGrad.addColorStop(0.85, '#16a34a');
    headGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#0f3d21';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-3, -3, 21.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 帥氣後飄雙葉髮型
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-18, -19, 11, 5.5, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(-12, -24, 9, 4.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lv.2+ 英雄紅色頭帶
    if (heroTier >= 2) {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.8;
      roundRect(ctx, -23, -17, 36, 6, 3);
      ctx.fill();
      ctx.stroke();
      // 飄帶尾端
      ctx.beginPath();
      ctx.moveTo(-22, -15);
      ctx.lineTo(-34, -20);
      ctx.lineTo(-30, -12);
      ctx.closePath();
      ctx.fill();
    }

    // 堅定帥氣大眼＋斜眉
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(5, -7, 6.8, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(7, -7, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(8.2, -9, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // 帥氣眉毛
    ctx.strokeStyle = '#0f3d21';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(12, -12);
    ctx.stroke();
  }

  function drawIronNut3D(ctx, bob, hpRatio, heroTier) {
    ctx.translate(0, bob * 0.4);
    // 經典 PvZ 堅果牆厚實輪廓 × 阿婆黑亮鐵蛋金屬盔甲質感
    const nutGrad = ctx.createRadialGradient(-10, -14, 4, 0, 2, 36);
    nutGrad.addColorStop(0, '#9a6b52');
    nutGrad.addColorStop(0.45, '#593424');
    nutGrad.addColorStop(0.85, '#2b160e');
    nutGrad.addColorStop(1, '#140804');
    ctx.fillStyle = nutGrad;
    ctx.strokeStyle = '#120703';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, 26);
    ctx.bezierCurveTo(-30, 14, -29, -24, 0, -29);
    ctx.bezierCurveTo(29, -24, 30, 14, 22, 26);
    ctx.quadraticCurveTo(0, 32, -22, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 黑亮高光反射
    ctx.fillStyle = 'rgba(255, 240, 215, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-11, -12, 6, 11, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // 前方金屬戰士護甲與金邊盾紋（PvZ 高堅果裝甲感）
    const armorGrad = ctx.createLinearGradient(-22, 6, 22, 26);
    armorGrad.addColorStop(0, '#64748b');
    armorGrad.addColorStop(0.5, '#cbd5e1');
    armorGrad.addColorStop(1, '#334155');
    ctx.fillStyle = armorGrad;
    ctx.strokeStyle = heroTier >= 2 ? '#facc15' : '#1e293b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-23, 8);
    ctx.quadraticCurveTo(0, 16, 23, 8);
    ctx.lineTo(19, 26);
    ctx.quadraticCurveTo(0, 32, -19, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 鋼鐵戰士頭盔護額
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = heroTier >= 2 ? '#facc15' : '#1e293b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -14, 23, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(18, -10);
    ctx.quadraticCurveTo(0, -17, -18, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 戰損裂痕（依舊硬派微笑）
    if (hpRatio < 0.7) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(11, -10);
      ctx.lineTo(16, -2);
      ctx.lineTo(12, 4);
      ctx.stroke();
    }
    if (hpRatio < 0.35) {
      ctx.beginPath();
      ctx.moveTo(-15, -4);
      ctx.lineTo(-9, 3);
      ctx.lineTo(-14, 9);
      ctx.stroke();
    }

    // 剛毅眼神
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-8, -2, 5.2, 0, Math.PI * 2);
    ctx.arc(8, -2, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-7, -2, 2.8, 0, Math.PI * 2);
    ctx.arc(9, -2, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.quadraticCurveTo(0, hpRatio > 0.35 ? 10 : 4, 6, 6);
    ctx.stroke();
  }

  function drawIceShooter3D(ctx, bob, shootAnim, heroTier) {
    drawLeafBase(ctx, '#0c4a6e', '#0284c7', '#7dd3fc');

    const stemGrad = ctx.createLinearGradient(-5, 0, 6, 0);
    stemGrad.addColorStop(0, '#0c4a6e');
    stemGrad.addColorStop(0.5, '#38bdf8');
    stemGrad.addColorStop(1, '#0369a1');
    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.quadraticCurveTo(-7, 10, 0, -5 + bob);
    ctx.stroke();

    ctx.translate(shootAnim * -5, -11 + bob);

    // 經典 PvZ 寒冰射手後方尖銳冰晶棘刺
    const spikes = [
      { x: -16, y: -18, r: -0.6 },
      { x: -22, y: -4, r: -1.1 },
      { x: -15, y: 10, r: -1.7 }
    ];
    spikes.forEach((sp) => {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.r);
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(6, 2);
      ctx.lineTo(-6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 冰晶砲管
    const barrelGrad = ctx.createLinearGradient(0, -13, 0, 11);
    barrelGrad.addColorStop(0, '#e0f2fe');
    barrelGrad.addColorStop(0.55, '#38bdf8');
    barrelGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = barrelGrad;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(5, -8);
    ctx.lineTo(28, -13);
    ctx.quadraticCurveTo(36, -2, 28, 9);
    ctx.lineTo(5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (heroTier >= 3) {
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0369a1';
      roundRect(ctx, 20, -13, 6, 22, 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#082f49';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(31, -2, 5.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const headGrad = ctx.createRadialGradient(-9, -12, 3, -3, -3, 25);
    headGrad.addColorStop(0, '#f0f9ff');
    headGrad.addColorStop(0.4, '#38bdf8');
    headGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-3, -3, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (heroTier >= 2) {
      drawCoolShades(ctx, 1, -7, '#bae6fd', '#ffffff');
    } else {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(5, -7, 6.5, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.arc(7, -7, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(8, -8.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTwinBomb3D(ctx, fuse, time) {
    // 參考 PvZ 櫻桃炸彈雙果並肩造型 × 淡水夕陽橘雙星爆爆！
    const s = 1 + fuse * 0.4 + Math.sin(time * 24) * 0.06;
    ctx.scale(s, s);

    // 共用綠色莖柄
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(-4, -30, 4, -34);
    ctx.quadraticCurveTo(12, -26, 15, -2);
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(10, -34, 10, 5, -0.35, 0, Math.PI * 2);
    ctx.fill();

    const drawFruit = (fx, fy, r, rage) => {
      const fg = ctx.createRadialGradient(fx - 6, fy - 8, 2, fx, fy, r + 4);
      fg.addColorStop(0, rage ? '#fef08a' : '#fde047');
      fg.addColorStop(0.45, rage ? '#ef4444' : '#f97316');
      fg.addColorStop(1, '#9a3412');
      ctx.fillStyle = fg;
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCoolShades(ctx, fx, fy - 1, '#fef08a', '#ffffff');
    };

    const rage = fuse > 0.5;
    drawFruit(-14, 10, 17, rage);
    drawFruit(15, 13, 18, rage);
  }

  function drawHeroEyesAndSmile(ctx, ox, oy, happy) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ox - 7, oy - 3, 4.5, 0, Math.PI * 2);
    ctx.arc(ox + 7, oy - 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(ox - 6.5, oy - 3, 2.4, 0, Math.PI * 2);
    ctx.arc(ox + 7.5, oy - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (happy) ctx.arc(ox, oy + 2, 5.5, 0.12 * Math.PI, 0.88 * Math.PI);
    else ctx.arc(ox, oy + 7, 4.5, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  }

  // ===== 2.5D 立體經典 PvZ 造型 Q 版小殭屍 =====
  function drawEnemy(ctx, e, time) {
    ctx.save();
    const spdFactor = e.slowTimer > 0 ? 4 : 8;
    const waddle = Math.sin(time * spdFactor + e.seed) * 3;
    const tilt = Math.sin(time * 5 + e.seed) * 0.06;
    ctx.translate(e.x, e.y + Math.abs(waddle) * 0.35);
    ctx.rotate(tilt);

    // 地面投影
    const shadowGrad = ctx.createRadialGradient(0, 36, 4, 0, 36, 30);
    shadowGrad.addColorStop(0, 'rgba(10, 15, 25, 0.45)');
    shadowGrad.addColorStop(1, 'rgba(10, 15, 25, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 36, e.type === 'captain' ? 34 : 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 膚色與西裝（冰凍變青藍、受擊閃白）
    let skinTop = '#bef264';
    let skinBot = '#65a30d';
    let coatTop = '#92400e';
    let coatBot = '#451a03';
    if (e.type === 'captain') {
      coatTop = '#dc2626';
      coatBot = '#7f1d1d';
    }
    if (e.slowTimer > 0) {
      skinTop = '#bae6fd';
      skinBot = '#0284c7';
      coatTop = '#38bdf8';
      coatBot = '#0c4a6e';
    }
    if (e.hitFlash > 0) {
      skinTop = '#ffffff';
      skinBot = '#fef08a';
    }

    const scale = e.type === 'captain' ? 1.15 : 1;
    ctx.scale(scale, scale);

    // 1. 褲子與雙腳（搖擺行走）
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    roundRect(ctx, -12, 18, 9, 14 + waddle * 0.3, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 3, 18, 9, 14 - waddle * 0.3, 4);
    ctx.fill();
    ctx.stroke();

    // 2. 西裝身體＋經典紅領帶
    const coatGrad = ctx.createLinearGradient(-15, 0, 15, 22);
    coatGrad.addColorStop(0, coatTop);
    coatGrad.addColorStop(1, coatBot);
    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = '#1c1008';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -16, -2, 32, 24, 9);
    ctx.fill();
    ctx.stroke();

    // 白襯衫三角領與紅領帶
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(6, -2);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-2.5, 0);
    ctx.lineTo(2.5, 0);
    ctx.lineTo(3.5, 14);
    ctx.lineTo(0, 18);
    ctx.lineTo(-3.5, 14);
    ctx.closePath();
    ctx.fill();

    // 3. 前伸的雙手（經典 PvZ 前伸姿勢）
    ctx.fillStyle = skinBot;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    roundRect(ctx, -28, 3 + waddle * 0.25, 18, 8, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -24, 10 - waddle * 0.25, 16, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    // 4. 2.5D 立體方形圓角頭部
    const headGrad = ctx.createRadialGradient(-6, -20, 3, 0, -14, 24);
    headGrad.addColorStop(0, skinTop);
    headGrad.addColorStop(1, skinBot);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#1a2e05';
    ctx.lineWidth = 2.6;
    roundRect(ctx, -19, -32, 38, 32, 13);
    ctx.fill();
    ctx.stroke();

    // 一大一小經典 PvZ 趣味眼睛
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#1a2e05';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-8, -17, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, -17, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-9.5, -17, 2.8, 0, Math.PI * 2);
    ctx.arc(4.8, -17, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 酷萌露齒嘴
    ctx.fillStyle = '#7f1d1d';
    roundRect(ctx, -11, -8, 16, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-8, -8, 4, 3);
    ctx.fillRect(0, -8, 4, 3);

    // 5. 經典 PvZ 裝備：路障 / 鐵桶 / 船長帽＋領軍旗
    if (e.type === 'hat' && e.hp > e.maxHp * 0.45) {
      // 立體橘色交通錐路障
      const coneGrad = ctx.createLinearGradient(-16, -54, 16, -28);
      coneGrad.addColorStop(0, '#fb923c');
      coneGrad.addColorStop(0.6, '#ea580c');
      coneGrad.addColorStop(1, '#9a3412');
      ctx.fillStyle = coneGrad;
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-17, -28);
      ctx.lineTo(-5, -56);
      ctx.lineTo(5, -56);
      ctx.lineTo(17, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 白色反光環
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.moveTo(-12, -39);
      ctx.lineTo(12, -39);
      ctx.lineTo(10, -45);
      ctx.lineTo(-10, -45);
      ctx.closePath();
      ctx.fill();
      roundRect(ctx, -21, -30, 42, 5, 2.5);
      ctx.fillStyle = '#ea580c';
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'pot' && e.hp > e.maxHp * 0.4) {
      // 閃亮金屬鐵桶
      const bucketGrad = ctx.createLinearGradient(-18, -50, 18, -28);
      bucketGrad.addColorStop(0, '#cbd5e1');
      bucketGrad.addColorStop(0.35, '#f8fafc');
      bucketGrad.addColorStop(0.7, '#64748b');
      bucketGrad.addColorStop(1, '#334155');
      ctx.fillStyle = bucketGrad;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-18, -28);
      ctx.lineTo(-14, -54);
      ctx.lineTo(14, -54);
      ctx.lineTo(18, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 鐵桶提把
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(16, -38, 8, -0.4 * Math.PI, 0.4 * Math.PI);
      ctx.stroke();
    } else if (e.type === 'captain') {
      // 帥氣海盜船長帽 + 金邊
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-25, -28);
      ctx.quadraticCurveTo(0, -56, 25, -28);
      ctx.quadraticCurveTo(0, -34, -25, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -39, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // 背後飄揚戰旗
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(15, 2);
      ctx.lineTo(22, -48);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(22, -48);
      ctx.lineTo(44, -40 + Math.sin(time * 8) * 3);
      ctx.lineTo(22, -32);
      ctx.closePath();
      ctx.fill();
    }

    // 血條（依帽飾高度微調位置避免重疊）
    const bw = e.type === 'captain' ? 56 : 44;
    const hpY = (e.type === 'hat' || e.type === 'pot' || e.type === 'captain') ? -67 : -54;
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

  // ===== 卡槽縮圖專用繪製（讓按鈕也呈現 2.5D 立體帥氣角色！） =====
  function drawSeedPortrait(canvasEl, type, heroTier) {
    const ctx = canvasEl.getContext('2d');
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2 + 4);
    ctx.scale(0.52, 0.52);
    if (type === 'sunflower') drawSunflower3D(ctx, 0, false, heroTier);
    else if (type === 'pea') drawPeaShooter3D(ctx, 0, 0, heroTier);
    else if (type === 'egg') drawIronNut3D(ctx, 0, 1, heroTier);
    else if (type === 'ice') drawIceShooter3D(ctx, 0, 0, heroTier);
    else if (type === 'orange') drawTwinBomb3D(ctx, 0, 0);
    if (heroTier >= 3 && type !== 'orange') {
      drawMiniCrown(ctx, 0, type === 'egg' ? -44 : -42);
    }
    ctx.restore();
  }

  return {
    drawBackground,
    drawFerry,
    drawPlant,
    drawEnemy,
    drawSunOrb,
    drawSeedPortrait
  };
})();
