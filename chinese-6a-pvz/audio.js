/**
 * Web Audio API 可愛合成音效引擎（含元素附魔、連鎖感電、植物合體音效）
 */
class GameAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  _ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playSelect() {
    this._tone(580, 0.07, 'triangle', 0.10, 0, 720);
  }

  playPlant() {
    this._tone(320, 0.08, 'sine', 0.14, 0, 520);
    this._tone(540, 0.11, 'triangle', 0.11, 0.05, 680);
  }

  playShovel() {
    this._tone(260, 0.10, 'triangle', 0.11, 0, 140);
  }

  playSun() {
    this._tone(784, 0.09, 'sine', 0.12, 0);
    this._tone(1046.5, 0.14, 'sine', 0.12, 0.06);
  }

  playShoot(isIce = false, elem = null) {
    if (elem === 'lightning') {
      this._tone(1100, 0.07, 'sawtooth', 0.045, 0, 540);
    } else if (elem === 'earth') {
      this._tone(220, 0.09, 'triangle', 0.08, 0, 130);
    } else if (elem === 'wind') {
      this._tone(680, 0.09, 'sine', 0.06, 0, 920);
    } else if (isIce || elem === 'water') {
      this._tone(880, 0.08, 'sine', 0.06, 0, 560);
    } else {
      this._tone(520, 0.07, 'triangle', 0.06, 0, 340);
    }
  }

  playHit(metallic = false) {
    if (metallic) {
      this._tone(960, 0.06, 'square', 0.04, 0, 620);
    } else {
      this._tone(220, 0.06, 'sine', 0.06, 0, 130);
    }
  }

  playShock() {
    this._tone(1280, 0.06, 'sawtooth', 0.07, 0, 740);
    this._tone(980, 0.09, 'square', 0.05, 0.04, 1520);
  }

  playElement(elem) {
    if (elem === 'water') {
      this._tone(440, 0.12, 'sine', 0.13, 0, 760);
      this._tone(660, 0.14, 'sine', 0.11, 0.06, 980);
    } else if (elem === 'lightning') {
      this._tone(920, 0.08, 'sawtooth', 0.09, 0, 1480);
      this._tone(1320, 0.14, 'triangle', 0.11, 0.05, 1760);
    } else if (elem === 'earth') {
      this._tone(180, 0.14, 'triangle', 0.15, 0, 110);
      this._tone(280, 0.16, 'sine', 0.12, 0.05, 420);
    } else {
      this._tone(520, 0.14, 'sine', 0.12, 0, 880);
      this._tone(780, 0.16, 'triangle', 0.10, 0.06, 1120);
    }
  }

  playFusion() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, i) => this._tone(f, 0.15, 'triangle', 0.13, i * 0.055));
  }

  playBoom() {
    this._tone(180, 0.28, 'sawtooth', 0.14, 0, 48);
    this._tone(310, 0.22, 'triangle', 0.12, 0.02, 70);
  }

  playCorrect() {
    this._tone(523.25, 0.10, 'triangle', 0.14, 0);
    this._tone(659.25, 0.10, 'triangle', 0.14, 0.08);
    this._tone(783.99, 0.18, 'triangle', 0.15, 0.16);
    this._tone(1046.5, 0.24, 'sine', 0.12, 0.24);
  }

  playWrong() {
    this._tone(330, 0.14, 'triangle', 0.11, 0, 260);
    this._tone(240, 0.20, 'triangle', 0.11, 0.12, 190);
  }

  playWave() {
    this._tone(392, 0.15, 'sawtooth', 0.07, 0);
    this._tone(493.88, 0.15, 'sawtooth', 0.07, 0.14);
    this._tone(587.33, 0.28, 'sawtooth', 0.08, 0.28);
  }

  playFerry() {
    this._tone(260, 0.22, 'triangle', 0.14, 0, 390);
    this._tone(390, 0.26, 'triangle', 0.13, 0.16, 520);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.10, 0.20, 0.30, 0.45, 0.56];
    notes.forEach((f, i) => {
      this._tone(f, i === notes.length - 1 ? 0.38 : 0.14, 'triangle', 0.14, times[i]);
    });
  }

  playDefeat() {
    this._tone(392, 0.18, 'triangle', 0.12, 0);
    this._tone(349.23, 0.18, 'triangle', 0.12, 0.18);
    this._tone(311.13, 0.22, 'triangle', 0.12, 0.36);
    this._tone(261.63, 0.42, 'sine', 0.12, 0.56);
  }
}

window.gameAudio = new GameAudio();
