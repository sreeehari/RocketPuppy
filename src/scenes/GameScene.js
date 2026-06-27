import Phaser from 'phaser';
import StorageManager from '../managers/StorageManager.js';
import AdManager from '../managers/AdManager.js';

const W = 480, H = 854;
const PUPPY_X   = 110;
const OBS_W     = 72;
const SPAWN_X   = W + 60;
const DESPAWN_X = -120;
const POOL_SIZE = 6;
const SHIFT_AMT = 170;

// ── Power-up Definitions ──────────────────────────────────────────────────────
const POWERUPS = [
  { type: 'shield', key: 'pu_shield', emoji: '🛡️', label: 'SHIELD!',     color: '#42A5F5', duration: 0    },
  { type: 'magnet', key: 'pu_magnet', emoji: '🧲', label: 'MAGNET!',     color: '#AB47BC', duration: 8000 },
  { type: 'slowmo', key: 'pu_slowmo', emoji: '🐌', label: 'SLOW-MO!',    color: '#26C6DA', duration: 6000 },
  { type: 'star',   key: 'pu_star',   emoji: '⭐', label: 'STAR POWER!', color: '#FFD700', duration: 5000 },
];

const FUN_MSGS = [
  '🐾 PAWSOME!', '🚀 ZOOOM!', '💫 AMAZING!', '🌟 WOOFTA!',
  '🔥 ON FIRE!', '😎 SO COOL!', '🎉 YAY!', '💥 EPIC!',
  '🐶 WOOF WOOF!', '✨ BRILLIANT!', '🌈 MAGICAL!', '👏 GREAT JOB!'
];

// ── Stage Definitions ────────────────────────────────────────────────────────
const STAGES = [
  {
    name: 'LAUNCH PAD',    emoji: '🚀', scoreNeeded: 0,
    speed: 180,  gapH: 285, spawnDelay: 2.4,
    obsColor: 0x4CAF50,  capColor: 0x2E7D32,
    bgTint: null,         label: 'Easy warm-up!',      labelColor: '#69F0AE'
    // Advance at 25 pts (~60s of play at this speed)
  },
  {
    name: 'LOW ORBIT',     emoji: '🌍', scoreNeeded: 25,
    speed: 240,  gapH: 258, spawnDelay: 2.1,
    obsColor: 0x1E88E5,  capColor: 0x1565C0,
    bgTint: 0x0A1628,    label: 'Getting faster...',  labelColor: '#90CAF9'
    // Advance at 55 pts (~30 more obstacles)
  },
  {
    name: 'ASTEROID BELT', emoji: '☄️',  scoreNeeded: 55,
    speed: 300,  gapH: 232, spawnDelay: 1.9,
    obsColor: 0xF57C00,  capColor: 0xE65100,
    bgTint: 0x1A0800,    label: 'Watch out!',          labelColor: '#FFCC80'
    // Advance at 95 pts (~40 more obstacles)
  },
  {
    name: 'DEEP SPACE',    emoji: '🌌', scoreNeeded: 95,
    speed: 370,  gapH: 210, spawnDelay: 1.7,
    obsColor: 0x8E24AA,  capColor: 0x6A1B9A,
    bgTint: 0x0D001A,    label: 'Getting serious!',   labelColor: '#CE93D8'
    // Advance at 145 pts (~50 more obstacles)
  },
  {
    name: 'BLACK HOLE',    emoji: '🕳️',  scoreNeeded: 145,
    speed: 445,  gapH: 190, spawnDelay: 1.5,
    obsColor: 0xE53935,  capColor: 0xB71C1C,
    bgTint: 0x1A0000,    label: '⚠️ DANGER ZONE!',    labelColor: '#EF9A9A'
    // Advance at 205 pts (~60 more obstacles)
  },
  {
    name: 'WARP SPEED',    emoji: '⚡', scoreNeeded: 205,
    speed: 520,  gapH: 172, spawnDelay: 1.3,
    obsColor: 0xFFD600,  capColor: 0xF9A825,
    bgTint: 0x000011,    label: 'MAXIMUM OVERDRIVE!', labelColor: '#FFF176'
    // Endless from here
  },
];

export default class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create() {
    this._score         = 0;
    this._coins         = 0;
    this._combo         = 0;
    this._alive         = true;
    this._started       = false;
    this._stageIndex    = 0;
    this._transitioning = false;
    this._bannerVisible = true;
    this._usedContinue  = false;
    this._paused        = false;
    this._invincible    = false;
    this._iframes       = false;   // invincibility frames after shield breaks

    // Power-up state
    this._activePU      = null;   // current active power-up type
    this._puTimer       = 0;
    this._puDuration    = 0;
    this._shielded      = false;
    this._puSpawnTimer  = 0;
    this._puSpawnDelay  = Phaser.Math.Between(12, 18);

    // Speed state (slow-mo modifies this)
    this._speedMult     = 1;

    // Apply Stage 1 defaults
    this._speed      = STAGES[0].speed;
    this._gapH       = STAGES[0].gapH;
    this._spawnDelay = STAGES[0].spawnDelay;
    this._spawnTimer = 0;

    this._buildBackground();
    this._buildStarfield();
    this._buildPuppy();
    this._buildObstaclePool();
    this._buildPowerUpPool();
    this._buildHUD();
    this._buildPauseButton();
    this._buildSoundEngine();

    this.input.on('pointerdown', this._onTap, this);
    this.cameras.main.fadeIn(300, 13, 13, 43);

    // Show Stage 1 banner — tap hint appears only AFTER banner clears
    this.time.delayedCall(400, () => {
      this._showStageBanner(STAGES[0], true, () => {
        this._bannerVisible = false;
        this._buildTapHint();   // show tap hint now that banner is gone
      });
    });
  }

  update(time, delta) {
    const dt = delta / 1000;
    this._scrollStars(dt);
    if (!this._alive || !this._started || this._transitioning) return;
    this._spawnTimer += dt;
    this._updatePuppy(dt);
    this._updateObstacles(dt);
    this._checkCollisions();
    this._checkStageProgress();
  }

  // ── Background ──────────────────────────────────────────────────────────────
  _buildBackground() {
    this._bgImage = this.add.image(W / 2, H / 2, 'bg');
  }

  _buildStarfield() {
    this._starObjs = [];
    for (let i = 0; i < 60; i++) {
      const s = this.add.image(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, H), 'star'
      ).setScale(Phaser.Math.FloatBetween(0.25, 1.2))
       .setAlpha(Phaser.Math.FloatBetween(0.3, 0.9));
      s._sp = Phaser.Math.FloatBetween(0.3, 1.2);
      this._starObjs.push(s);
    }
  }

  _scrollStars(dt) {
    this._starObjs.forEach(s => {
      s.x -= s._sp * (this._started ? this._speed * dt * 0.15 : 40 * dt);
      if (s.x < -10) s.x = W + 10;
    });
  }

  // ── Puppy ───────────────────────────────────────────────────────────────────
  _buildPuppy() {
    const skin = StorageManager.getActiveSkin();
    const key  = this.textures.exists('char_' + skin) ? 'char_' + skin : 'char_pup';
    this._puppy      = this.add.image(PUPPY_X, H / 2, key).setDepth(5);
    this._puppyBaseY = H / 2;
    this._puppyBobT  = 0;

    this._flames = this.add.particles(PUPPY_X, H / 2 + 52, 'particle', {
      speed: { min: 30, max: 80 }, angle: { min: 80, max: 100 },
      scale: { start: 0.5, end: 0 }, alpha: { start: 0.9, end: 0 },
      tint: [0xFF6B35, 0xFFD700, 0xFF8C00],
      lifespan: 350, frequency: 30, quantity: 2, emitting: false
    }).setDepth(4);
  }

  _updatePuppy(dt) {
    this._puppyBobT += dt * 2.8;
    const bob = Math.sin(this._puppyBobT) * 9;
    this._puppy.y = this._puppyBaseY + bob;
    this._flames.setPosition(PUPPY_X, this._puppy.y + 52);
  }

  _tapPuppyFeedback() {
    this.tweens.add({
      targets: this._puppy, scaleX: 1.35, scaleY: 0.75,
      duration: 80, yoyo: true, ease: 'Back.easeOut'
    });
    this.add.particles(this._puppy.x, this._puppy.y, 'sparkle', {
      speed: { min: 60, max: 160 }, scale: { start: 0.7, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xFFD700, 0xFF6B35, 0x00E5FF],
      lifespan: 400, quantity: 6, emitting: false
    }).explode(6);
    this._playTapSound();
  }

  // ── Obstacle Pool ───────────────────────────────────────────────────────────
  _buildObstaclePool() {
    this._obstacles = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const top    = this.add.image(0, 0, 'obstacle').setDepth(3).setVisible(false);
      const bot    = this.add.image(0, 0, 'obstacle').setDepth(3).setVisible(false).setFlipY(true);
      const topCap = this.add.image(0, 0, 'obstacle_cap').setDepth(3).setVisible(false);
      const botCap = this.add.image(0, 0, 'obstacle_cap').setDepth(3).setVisible(false).setFlipY(true);
      const coin   = this.add.image(0, 0, 'coin').setDepth(4).setVisible(false).setScale(1.3);
      // Spin + gentle bob so coin is easy to spot
      this.tweens.add({ targets: coin, angle: 360, duration: 900, repeat: -1 });
      this.tweens.add({ targets: coin, y: '+=10', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this._obstacles.push({
        top, bot, topCap, botCap, coin,
        active: false, scored: false,
        gapCenterY: H / 2, targetGapY: H / 2, x: SPAWN_X
      });
    }
  }

  _spawnObstacle() {
    const ob = this._obstacles.find(o => !o.active);
    if (!ob) return;
    const stage  = STAGES[this._stageIndex];
    const margin = this._gapH / 2 + 60;
    ob.gapCenterY  = Phaser.Math.Between(margin, H - margin);
    ob.targetGapY  = ob.gapCenterY;
    ob.x           = SPAWN_X;
    ob.active      = true;
    ob.scored      = false;
    ob.coin.setVisible(Math.random() < 0.45);

    // Tint obstacles to match stage colour
    [ob.top, ob.bot].forEach(s => s.setTint(stage.obsColor));
    [ob.topCap, ob.botCap].forEach(s => s.setTint(stage.capColor));

    this._placeObstacle(ob);
    [ob.top, ob.bot, ob.topCap, ob.botCap].forEach(s => s.setVisible(true));
  }

  _placeObstacle(ob) {
    const gap  = this._gapH;
    const topH = ob.gapCenterY - gap / 2;
    const botH = H - (ob.gapCenterY + gap / 2);
    ob.top.setPosition(ob.x, ob.gapCenterY - gap / 2 - topH / 2).setDisplaySize(OBS_W, Math.max(topH, 1));
    ob.bot.setPosition(ob.x, ob.gapCenterY + gap / 2 + botH / 2).setDisplaySize(OBS_W, Math.max(botH, 1));
    ob.topCap.setPosition(ob.x, ob.gapCenterY - gap / 2);
    ob.botCap.setPosition(ob.x, ob.gapCenterY + gap / 2);
    if (ob.coin.visible) ob.coin.setPosition(ob.x, ob.gapCenterY);
  }

  _updateObstacles(dt) {
    const move = this._speed * this._speedMult * dt;
    if (this._spawnTimer >= this._spawnDelay) {
      this._spawnTimer = 0;
      this._spawnObstacle();
    }
    this._obstacles.forEach(ob => {
      if (!ob.active) return;
      ob.gapCenterY = Phaser.Math.Linear(ob.gapCenterY, ob.targetGapY, dt * 9);
      ob.x -= move;
      this._placeObstacle(ob);

      if (!ob.scored && ob.x < PUPPY_X - OBS_W / 2) {
        ob.scored = true;
        this._addScore();
      }
      if (ob.coin.visible) {
        const dx = ob.coin.x - this._puppy.x;
        const dy = ob.coin.y - this._puppy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Magnet pull — coin drifts toward puppy when nearby
        if (dist < 110) {
          ob.coin.x -= (dx / dist) * 5;
          ob.coin.y -= (dy / dist) * 5;
        }

        // Collect
        if (dist < 48) {
          ob.coin.setVisible(false);
          this._collectCoin(ob.coin.x, ob.coin.y);
        }
      }
      if (ob.x < DESPAWN_X) {
        ob.active = false;
        [ob.top, ob.bot, ob.topCap, ob.botCap, ob.coin].forEach(s => s.setVisible(false));
      }
    });
  }

  // ── Collision ───────────────────────────────────────────────────────────────
  _checkCollisions() {
    if (this._activePU === 'star' || this._iframes) return;

    const px = this._puppy.x, py = this._puppy.y, pr = 26;
    this._obstacles.forEach(ob => {
      if (!ob.active) return;
      if (Math.abs(ob.x - px) > OBS_W / 2 + pr) return;
      const top = ob.gapCenterY - this._gapH / 2;
      const bot = ob.gapCenterY + this._gapH / 2;
      if (py - pr < top || py + pr > bot) {
        if (this._shielded) {
          this._consumeShield();
        } else {
          this._die();
        }
      }
    });
    if (py - 26 < 0 || py + 26 > H) {
      if (this._shielded) this._consumeShield();
      else this._die();
    }
  }

  // ── Tap ─────────────────────────────────────────────────────────────────────
  _onTap() {
    if (!this._alive || this._transitioning || this._bannerVisible) return;
    if (!this._started) {
      this._started = true;
      this._flames.start();
      this._hideTapHint();
      this._spawnObstacle();
      return;
    }
    let nearest = null, nearestDist = Infinity;
    this._obstacles.forEach(ob => {
      if (!ob.active) return;
      const dist = ob.x - PUPPY_X;
      if (dist > -OBS_W && dist < nearestDist) { nearestDist = dist; nearest = ob; }
    });
    if (nearest) {
      const margin = this._gapH / 2 + 50;
      const dir = nearest.targetGapY < H / 2 ? 1 : -1;
      nearest.targetGapY = Phaser.Math.Clamp(
        nearest.targetGapY + SHIFT_AMT * dir, margin, H - margin
      );
    }
    this._tapPuppyFeedback();
  }

  // ── Score ───────────────────────────────────────────────────────────────────
  _addScore() {
    this._combo++;
    const multi = this._combo >= 3 ? 2 : 1;
    this._score += multi;
    if (this._score > StorageManager.getHighScore()) {
      StorageManager.setHighScore(this._score);
      this._scoreTxt.setColor('#00E676');
    }
    this._scoreTxt.setText(this._score.toString());
    this._playScoreSound();
    if (this._combo >= 3) this._showCombo();
    this.tweens.add({ targets: this._scoreTxt, scaleX: 1.4, scaleY: 1.4, duration: 100, yoyo: true });
    this._maybeShowFunMessage();
  }

  _showCombo() {
    const txt = this.add.text(W / 2, 200, `🔥 ${this._combo}x COMBO!`, {
      fontFamily: 'Arial Black', fontSize: '34px',
      color: '#FFD700', stroke: '#FF6B35', strokeThickness: 5
    }).setOrigin(0.5).setDepth(10);
    this.tweens.add({ targets: txt, y: 140, alpha: 0, duration: 900, onComplete: () => txt.destroy() });
  }

  _collectCoin(x, y) {
    this._coins++;
    StorageManager.addCoins(1);
    this._coinTxt.setText(this._coins.toString());
    this._playCollectSound();
    const txt = this.add.text(x, y, '+1 🪙', {
      fontFamily: 'Arial Black', fontSize: '22px', color: '#FFD740'
    }).setOrigin(0.5).setDepth(10);
    this.tweens.add({ targets: txt, y: y - 70, alpha: 0, duration: 700, onComplete: () => txt.destroy() });
  }

  // ── Stage Progression ────────────────────────────────────────────────────────
  _checkStageProgress() {
    const nextIndex = this._stageIndex + 1;
    if (nextIndex >= STAGES.length) return;
    if (this._score >= STAGES[nextIndex].scoreNeeded) {
      this._advanceStage(nextIndex);
    }
  }

  _advanceStage(index) {
    this._transitioning = true;

    // Slow obstacles to a crawl while showing the stage complete card
    this.tweens.add({
      targets: this, _speed: 60, duration: 500, ease: 'Power2',
      onComplete: () => this._showStageCompleteCard(index)
    });

    // Camera effects
    const rgb = Phaser.Display.Color.IntegerToColor(STAGES[index].obsColor);
    this.cameras.main.flash(600, rgb.red, rgb.green, rgb.blue, true);
    this.cameras.main.shake(300, 0.014);
    this._playStageSound(index);
  }

  // ── Stage Complete Card (waits for player tap to continue) ──────────────────
  _showStageCompleteCard(nextIndex) {
    const prevStage = STAGES[this._stageIndex];
    const nextStage = STAGES[nextIndex];
    const depth     = 30;
    const stageNum  = nextIndex + 1;
    const elements  = [];

    const add = obj => { elements.push(obj); return obj; };
    const destroy = () => {
      elements.forEach(e => { try { e.destroy(); } catch(_) {} });
      // Remove the tap-to-continue input listener
      this.input.off('pointerdown', onContinue);
    };

    // ── Overlay ──
    const ov = add(this.add.graphics().setDepth(depth));
    ov.fillStyle(0x000000, 0.75);
    ov.fillRect(0, 0, W, H);

    // ── Card ──
    const cardH = 560;
    const cardY = H / 2 - cardH / 2;
    const card  = add(this.add.graphics().setDepth(depth));
    card.fillStyle(0x0A1628, 1);
    card.fillRoundedRect(24, cardY, W - 48, cardH, 28);
    card.lineStyle(3, nextStage.obsColor, 1);
    card.strokeRoundedRect(24, cardY, W - 48, cardH, 28);

    // Glowing top bar
    const bar = add(this.add.graphics().setDepth(depth + 1));
    bar.fillStyle(nextStage.obsColor, 1);
    bar.fillRoundedRect(24, cardY, W - 48, 10, { tl: 28, tr: 28, bl: 0, br: 0 });

    // ── STAGE CLEARED banner ──
    add(this.add.text(W / 2, cardY + 38, '✅  STAGE CLEARED!', {
      fontFamily: 'Arial Black', fontSize: '26px', color: '#FFFFFF',
      stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // Prev stage name (what was just beaten)
    add(this.add.text(W / 2, cardY + 76, `${prevStage.emoji}  ${prevStage.name}`, {
      fontFamily: 'Arial Black', fontSize: '20px', color: prevStage.labelColor
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // ── Divider ──
    const div = add(this.add.graphics().setDepth(depth + 1));
    div.lineStyle(1, 0x37474F, 1);
    div.lineBetween(60, cardY + 108, W - 60, cardY + 108);

    // ── NEXT STAGE header ──
    add(this.add.text(W / 2, cardY + 128, 'NEXT STAGE', {
      fontFamily: 'Arial', fontSize: '16px', color: '#78909C'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // Next stage number
    add(this.add.text(W / 2, cardY + 152, `STAGE  ${stageNum}`, {
      fontFamily: 'Arial Black', fontSize: '22px', color: '#78909C'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // Next stage emoji (big, animated in)
    const emojiTxt = add(this.add.text(W / 2, cardY + 210, nextStage.emoji, {
      fontSize: '72px'
    }).setOrigin(0.5).setDepth(depth + 1).setScale(0.1).setAlpha(0));

    // Next stage name
    const nameTxt = add(this.add.text(W / 2, cardY + 288, nextStage.name, {
      fontFamily: 'Arial Black', fontSize: '44px',
      color: nextStage.labelColor, stroke: '#000000', strokeThickness: 7
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // Description
    add(this.add.text(W / 2, cardY + 342, nextStage.label, {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '21px', color: '#B0BEC5'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // Difficulty stars
    const stars = '★'.repeat(stageNum) + '☆'.repeat(Math.max(0, STAGES.length - stageNum));
    add(this.add.text(W / 2, cardY + 380, stars, {
      fontFamily: 'Arial', fontSize: '28px', color: nextStage.labelColor
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // Stat comparison row
    const speedPct = Math.round((nextStage.speed / STAGES[0].speed - 1) * 100);
    add(this.add.text(W / 2 - 85, cardY + 422, `⚡ Speed +${speedPct}%`, {
      fontFamily: 'Arial', fontSize: '17px', color: '#EF5350'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));
    add(this.add.text(W / 2 + 85, cardY + 422, `🕳 Gap smaller`, {
      fontFamily: 'Arial', fontSize: '17px', color: '#FF7043'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0));

    // ── TAP TO CONTINUE button ──
    const btnBg = add(this.add.graphics().setDepth(depth + 1));
    btnBg.fillStyle(nextStage.obsColor, 1);
    btnBg.fillRoundedRect(70, cardY + 460, W - 140, 72, 36);

    const btnTxt = add(this.add.text(W / 2, cardY + 496, '▶  LET\'S GO!', {
      fontFamily: 'Arial Black', fontSize: '30px', color: '#000000'
    }).setOrigin(0.5).setDepth(depth + 2).setAlpha(0));

    // Pulse the button
    this.tweens.add({
      targets: [btnBg, btnTxt], scaleX: 1.04, scaleY: 1.04,
      duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    });

    // Confetti burst for stage completion
    this._spawnConfetti(nextStage.obsColor);

    // ── Animate all elements in sequentially ──
    const textEls = elements.filter(e => e.type === 'Text');
    textEls.forEach((el, i) => {
      this.tweens.add({
        targets: el, alpha: 1, y: `+=${6}`,
        duration: 280, delay: i * 60, ease: 'Back.easeOut'
      });
    });
    this.tweens.add({
      targets: emojiTxt, alpha: 1, scaleX: 1, scaleY: 1,
      duration: 500, delay: 200, ease: 'Back.easeOut'
    });
    // Pulse stage name
    this.time.delayedCall(700, () => {
      this.tweens.add({
        targets: nameTxt, scaleX: 1.08, scaleY: 1.08,
        duration: 400, yoyo: true, repeat: 2
      });
    });

    // ── Continue handler ──
    const onContinue = () => {
      destroy();
      this._applyStageAndResume(nextIndex);
    };

    // Listen for tap after a short lock-out (avoid accidental skips)
    this.time.delayedCall(1200, () => {
      this.input.once('pointerdown', onContinue);
      // Make button interactive too
      btnBg.setInteractive(
        new Phaser.Geom.Rectangle(70, cardY + 460, W - 140, 72),
        Phaser.Geom.Rectangle.Contains
      );
      btnBg.on('pointerdown', onContinue);
    });
  }

  _applyStageAndResume(index) {
    const stage = STAGES[index];

    // Apply new stage settings
    this._stageIndex = index;
    this._gapH       = stage.gapH;
    this._spawnDelay = stage.spawnDelay;

    // Update HUD
    this._stageTxt.setText(`${stage.emoji} ${stage.name}`);
    this._stageTxt.setColor(stage.labelColor);

    // Clear any on-screen obstacles so player has breathing room
    this._obstacles.forEach(ob => {
      if (!ob.active) return;
      ob.active = false;
      [ob.top, ob.bot, ob.topCap, ob.botCap, ob.coin].forEach(s => s.setVisible(false));
    });
    this._spawnTimer = 0;

    // Ramp speed up from near-zero to new stage speed
    this.tweens.add({
      targets: this, _speed: stage.speed,
      duration: 1200, ease: 'Sine.easeIn',
      onComplete: () => { this._transitioning = false; }
    });
  }

  _spawnConfetti(baseColor) {
    const colors = [baseColor, 0xFFD700, 0xFFFFFF, 0xFF4081, 0x00E5FF];
    for (let i = 0; i < 28; i++) {
      this.time.delayedCall(i * 45, () => {
        const x = Phaser.Math.Between(40, W - 40);
        const g = this.add.graphics().setDepth(29);
        g.fillStyle(Phaser.Math.RND.pick(colors), 1);
        g.fillRect(0, 0, Phaser.Math.Between(6, 14), Phaser.Math.Between(6, 14));
        g.x = x; g.y = -20;
        this.tweens.add({
          targets: g,
          y: H / 2 + 100,
          x: x + Phaser.Math.Between(-100, 100),
          angle: Phaser.Math.Between(0, 360),
          alpha: 0,
          duration: Phaser.Math.Between(900, 1800),
          onComplete: () => g.destroy()
        });
      });
    }
  }

  // ── Stage 1 intro banner (simple, no button needed) ──────────────────────────
  _showStageBanner(stage, isFirst = false, onComplete) {
    if (!isFirst) { onComplete?.(); return; }

    const depth = 30;
    const bh    = 280;
    const ov    = this.add.graphics().setDepth(depth);
    ov.fillStyle(0x000000, 0.6);
    ov.fillRect(0, 0, W, H);

    const bg = this.add.graphics().setDepth(depth);
    bg.fillStyle(0x0A1628, 0.95);
    bg.fillRoundedRect(24, H / 2 - bh / 2, W - 48, bh, 24);
    bg.lineStyle(3, stage.obsColor, 1);
    bg.strokeRoundedRect(24, H / 2 - bh / 2, W - 48, bh, 24);

    const top = this.add.graphics().setDepth(depth + 1);
    top.fillStyle(stage.obsColor, 1);
    top.fillRoundedRect(24, H / 2 - bh / 2, W - 48, 10, { tl: 24, tr: 24, bl: 0, br: 0 });

    const stageNum = 1;
    const t1 = this.add.text(W / 2, H / 2 - 98, 'STAGE 1', {
      fontFamily: 'Arial Black', fontSize: '22px', color: '#78909C'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0);

    const t2 = this.add.text(W / 2, H / 2 - 55, stage.emoji, {
      fontSize: '56px'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0).setScale(0.2);

    const t3 = this.add.text(W / 2, H / 2 + 8, stage.name, {
      fontFamily: 'Arial Black', fontSize: '46px',
      color: stage.labelColor, stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0);

    const t4 = this.add.text(W / 2, H / 2 + 65, stage.label, {
      fontFamily: 'Arial', fontSize: '22px', color: '#B0BEC5'
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0);

    const stars = '★' + '☆'.repeat(STAGES.length - 1);
    const t5 = this.add.text(W / 2, H / 2 + 105, stars, {
      fontFamily: 'Arial', fontSize: '26px', color: stage.labelColor
    }).setOrigin(0.5).setDepth(depth + 1).setAlpha(0);

    const elements = [ov, bg, top, t1, t2, t3, t4, t5];

    this.tweens.add({ targets: [t1, t3, t4, t5], alpha: 1, duration: 350, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t2, alpha: 1, scaleX: 1, scaleY: 1, duration: 400, ease: 'Back.easeOut' });

    // Auto-dismiss after 2.5s
    this.time.delayedCall(2500, () => {
      this.tweens.add({
        targets: elements, alpha: 0, duration: 400, ease: 'Power2',
        onComplete: () => { elements.forEach(e => e.destroy()); onComplete?.(); }
      });
    });
  }

  // ── Death ───────────────────────────────────────────────────────────────────
  _die() {
    if (!this._alive) return;

    // First death — offer "Continue watching ad"
    if (!this._usedContinue) {
      this._showContinueOffer();
      return;
    }
    this._actuallyDie();
  }

  _showContinueOffer() {
    this._alive         = false;
    this._transitioning = true;   // freeze ALL game logic during popup
    this._flames.stop();
    this.cameras.main.shake(250, 0.015);
    this.cameras.main.flash(150, 255, 60, 60);
    this._playDeathSound();

    const depth = 40;
    const els   = [];
    const add   = o => { els.push(o); return o; };
    const removeAll = () => els.forEach(e => { try { e.destroy(); } catch(_){} });

    // Overlay
    add(this.add.graphics().setDepth(depth)).fillStyle(0x000000, 0.75).fillRect(0, 0, W, H);

    // Card
    const card = add(this.add.graphics().setDepth(depth));
    card.fillStyle(0x0D1B3E, 1);
    card.fillRoundedRect(30, H/2 - 230, W - 60, 460, 28);
    card.lineStyle(3, 0xFFD700, 1);
    card.strokeRoundedRect(30, H/2 - 230, W - 60, 460, 28);

    // Top bar
    const bar = add(this.add.graphics().setDepth(depth+1));
    bar.fillStyle(0xFF6B35, 1);
    bar.fillRoundedRect(30, H/2 - 230, W - 60, 10, { tl:28, tr:28, bl:0, br:0 });

    // Sad puppy emoji
    add(this.add.text(W/2, H/2 - 185, '😢', { fontSize: '60px' }).setOrigin(0.5).setDepth(depth+1));

    add(this.add.text(W/2, H/2 - 115, 'OH NO!', {
      fontFamily: 'Arial Black', fontSize: '44px',
      color: '#FF6B35', stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(depth+1));

    add(this.add.text(W/2, H/2 - 62, `Score: ${this._score}`, {
      fontFamily: 'Arial Black', fontSize: '28px', color: '#FFFFFF'
    }).setOrigin(0.5).setDepth(depth+1));

    add(this.add.text(W/2, H/2 - 18, '📺  Watch a short video', {
      fontFamily: 'Arial', fontSize: '19px', color: '#B0BEC5'
    }).setOrigin(0.5).setDepth(depth+1));

    add(this.add.text(W/2, H/2 + 18, 'to CONTINUE playing!', {
      fontFamily: 'Arial', fontSize: '19px', color: '#B0BEC5'
    }).setOrigin(0.5).setDepth(depth+1));

    // WATCH AD button
    const watchBg = add(this.add.graphics().setDepth(depth+1));
    watchBg.fillStyle(0xFFD700, 1);
    watchBg.fillRoundedRect(50, H/2 + 60, W - 100, 74, 37);
    add(this.add.text(W/2, H/2 + 97, '📺  CONTINUE  (Watch Ad)', {
      fontFamily: 'Arial Black', fontSize: '22px', color: '#000000'
    }).setOrigin(0.5).setDepth(depth+2));

    // Pulsing watch button
    this.tweens.add({ targets: watchBg, scaleX: 1.03, scaleY: 1.03, duration: 500, yoyo: true, repeat: -1 });

    watchBg.setInteractive(
      new Phaser.Geom.Rectangle(50, H/2 + 60, W - 100, 74),
      Phaser.Geom.Rectangle.Contains
    );
    // NO THANKS / countdown — declare countTimer first so watchBg can reference it
    let secs = 5;
    const noTxt = add(this.add.text(W/2, H/2 + 165, `No thanks (${secs})`, {
      fontFamily: 'Arial', fontSize: '20px', color: '#546E7A'
    }).setOrigin(0.5).setDepth(depth+2).setInteractive({ useHandCursor: true }));

    const countTimer = this.time.addEvent({
      delay: 1000, repeat: 4,
      callback: () => {
        secs--;
        if (noTxt.active) noTxt.setText(`No thanks (${secs})`);
        if (secs <= 0) {
          removeAll();
          this._actuallyDie();
        }
      }
    });

    noTxt.on('pointerdown', () => {
      countTimer.remove();
      removeAll();
      this._actuallyDie();
    });

    watchBg.on('pointerdown', () => {
      // BUG FIX 1: stop countdown timer immediately so it can't call _actuallyDie later
      countTimer.remove();
      removeAll();

      let rewarded = false;
      AdManager.showRewarded(
        () => { rewarded = true; this._grantContinue(); },
        // BUG FIX 2: onClosed only triggers die if reward was NOT granted
        () => { if (!rewarded) this._actuallyDie(); }
      );
    });
  }

  _grantContinue() {
    this._usedContinue = true;

    // ── 1. Wipe every obstacle and power-up off screen ──────────────────────
    this._obstacles.forEach(ob => {
      ob.active = false;
      ob.scored = false;
      [ob.top, ob.bot, ob.topCap, ob.botCap, ob.coin].forEach(s => {
        s.setVisible(false);
        s.setPosition(-500, -500);   // move far off-screen for safety
      });
    });
    this._puObjects.forEach(pu => {
      pu.active = false;
      pu.img.setVisible(false).setPosition(-500, -500);
    });

    // ── 2. Reset puppy (undo any partial death tween) ────────────────────────
    this._puppy.setAlpha(1).setScale(1).setAngle(0).setPosition(PUPPY_X, H / 2);
    this._puppyBaseY = H / 2;

    // ── 3. Reset timers so no obstacle spawns until well after GO! ──────────
    this._spawnTimer = -4;          // needs 4+ seconds before first spawn
    this._puSpawnTimer = 0;

    // ── 4. Mark alive so tweens/flames work, keep _transitioning TRUE ───────
    //       _transitioning blocks update() → zero collision risk
    this._alive = true;
    this._flames.start();

    // ── 5. Blink puppy during countdown to show safe period ─────────────────
    const blink = this.tweens.add({
      targets: this._puppy, alpha: 0.2, duration: 150, yoyo: true, repeat: -1
    });

    // ── 6. Countdown — only when it finishes does _transitioning go false ───
    this._showCountdown(3, () => {
      blink.stop();
      this._puppy.setAlpha(1);

      // Free shield reward
      this._activePU = 'shield';
      this._shielded = true;
      this._buildShieldGlow();
      this._updatePUHud('🛡️  SHIELD ACTIVE', '#42A5F5', 0);

      // NOW let the game run — obstacles can spawn and collisions can fire
      this._transitioning = false;

      this._beep(880,  'sine', 0.15, 0.4);
      this.time.delayedCall(120, () => this._beep(1100, 'sine', 0.15, 0.4));
      this.time.delayedCall(240, () => this._beep(1320, 'sine', 0.2,  0.4));
    });
  }

  _showCountdown(from, onComplete) {
    const depth = 45;
    let count   = from;

    const show = () => {
      if (count <= 0) {
        // "GO!" flash
        const go = this.add.text(W/2, H/2, '🚀 GO!', {
          fontFamily: 'Arial Black', fontSize: '80px',
          color: '#69F0AE', stroke: '#000', strokeThickness: 8
        }).setOrigin(0.5).setDepth(depth).setScale(0.3);
        this.tweens.add({
          targets: go, scaleX: 1.2, scaleY: 1.2, alpha: 0,
          duration: 600, ease: 'Back.easeOut',
          onComplete: () => { go.destroy(); onComplete?.(); }
        });
        return;
      }

      const txt = this.add.text(W/2, H/2, String(count), {
        fontFamily: 'Arial Black', fontSize: '130px',
        color: count === 1 ? '#FF5252' : count === 2 ? '#FFD700' : '#69F0AE',
        stroke: '#000000', strokeThickness: 10
      }).setOrigin(0.5).setDepth(depth).setScale(0.3);

      this._beep(count === 1 ? 660 : 440, 'sine', 0.15, 0.35);

      this.tweens.add({
        targets: txt, scaleX: 1, scaleY: 1, duration: 300, ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: txt, alpha: 0, duration: 300, delay: 400,
            onComplete: () => { txt.destroy(); count--; show(); }
          });
        }
      });
    };

    show();
  }

  _actuallyDie() {
    this._alive = false;
    this._flames.stop();
    this._playDeathSound();
    this.cameras.main.shake(350, 0.022);
    this.cameras.main.flash(200, 255, 60, 60);
    this.tweens.add({
      targets: this._puppy, angle: 360, scaleX: 0, scaleY: 0, alpha: 0,
      duration: 600, ease: 'Power2'
    });
    this.add.particles(this._puppy.x, this._puppy.y, 'sparkle', {
      speed: { min: 80, max: 220 }, scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xFF6B35, 0xFFD700, 0xFF0000],
      lifespan: 600, quantity: 20, emitting: false
    }).explode(20);
    this.time.delayedCall(900, () => {
      this.cameras.main.fadeOut(400, 13, 13, 43);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameOverScene', {
          score: this._score, coins: this._coins,
          highScore: StorageManager.getHighScore(),
          stageReached: this._stageIndex + 1
        });
      });
    });
  }

  // ── HUD ─────────────────────────────────────────────────────────────────────
  _buildHUD() {
    // Score
    this._scoreTxt = this.add.text(W / 2, 55, '0', {
      fontFamily: 'Arial Black, Arial Bold',
      fontSize: '72px', color: '#FFFFFF',
      stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(8).setAlpha(0.95);

    // Coins
    this.add.image(35, 50, 'coin_sm').setDepth(8);
    this._coinTxt = this.add.text(60, 50, '0', {
      fontFamily: 'Arial Black', fontSize: '28px', color: '#FFD740'
    }).setOrigin(0, 0.5).setDepth(8);

    // Stage indicator
    const stage0 = STAGES[0];
    this._stageTxt = this.add.text(W / 2, 112, `${stage0.emoji} ${stage0.name}`, {
      fontFamily: 'Arial Black', fontSize: '18px',
      color: stage0.labelColor,
      stroke: '#000000', strokeThickness: 4,
      backgroundColor: '#00000066', padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setDepth(8);

    // Stage progress bar (thin bar under score)
    this._progressBarBg = this.add.graphics().setDepth(8);
    this._progressBarBg.fillStyle(0x212121, 0.7);
    this._progressBarBg.fillRoundedRect(W / 2 - 140, 132, 280, 8, 4);

    this._progressBar = this.add.graphics().setDepth(8);
    this._updateProgressBar();
  }

  _updateProgressBar() {
    if (!this._progressBar) return;
    this._progressBar.clear();
    const stage    = STAGES[this._stageIndex];
    const nextIdx  = this._stageIndex + 1;
    const nextStage = nextIdx < STAGES.length ? STAGES[nextIdx] : null;
    const from = stage.scoreNeeded;
    const to   = nextStage ? nextStage.scoreNeeded : from + 30;
    const pct  = nextStage ? Phaser.Math.Clamp((this._score - from) / (to - from), 0, 1) : 1;
    this._progressBar.fillStyle(stage.obsColor, 1);
    this._progressBar.fillRoundedRect(W / 2 - 140, 132, 280 * pct, 8, 4);
  }

  update(time, delta) {
    const dt = delta / 1000;
    if (!this._bannerVisible) this._scrollStars(dt);
    if (!this._alive || !this._started || this._transitioning || this._paused) return;

    this._spawnTimer    += dt;
    this._puSpawnTimer  += dt;

    this._updatePuppy(dt);
    this._updateObstacles(dt);
    this._updatePowerUps(dt);
    this._tickActivePowerUp(dt);
    this._checkCollisions();
    this._checkStageProgress();
    this._updateProgressBar();
  }

  // ── Tap Hint ────────────────────────────────────────────────────────────────
  _buildTapHint() {
    this._tapHintBg = this.add.graphics().setDepth(9);
    this._tapHintBg.fillStyle(0x000000, 0.55);
    this._tapHintBg.fillRoundedRect(W / 2 - 170, H / 2 + 60, 340, 130, 18);
    this._tapHintTxt = this.add.text(W / 2, H / 2 + 90, '👆 TAP TO START', {
      fontFamily: 'Arial Black', fontSize: '30px',
      color: '#FFFFFF', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(10);
    this._tapSubTxt = this.add.text(W / 2, H / 2 + 135, 'Tap anywhere to shift the gap', {
      fontFamily: 'Arial', fontSize: '18px', color: '#B0BEC5'
    }).setOrigin(0.5).setDepth(10);
    this.tweens.add({ targets: [this._tapHintTxt, this._tapHintBg], alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
  }

  _hideTapHint() {
    [this._tapHintBg, this._tapHintTxt, this._tapSubTxt].forEach(t =>
      this.tweens.add({ targets: t, alpha: 0, duration: 300, onComplete: () => t.destroy() })
    );
  }

  // ── Pause ───────────────────────────────────────────────────────────────────
  _buildPauseButton() {
    this._pauseBtn = this.add.image(W - 42, 48, 'pause_icon')
      .setDepth(9).setScale(0.8).setInteractive({ useHandCursor: true }).setAlpha(0.8);
    this._pauseBtn.on('pointerdown', () => this._togglePause());
  }

  _togglePause() {
    if (!this._started || !this._alive) return;
    if (this._paused) {
      this._paused = false;
      this._pauseBtn.setAlpha(0.8);
      if (this._pausePanel) { this._pausePanel.destroy(); this._pausePanel = null; }
    } else {
      this._paused = true;
      this._pauseBtn.setAlpha(1);
      this._showPausePanel();
    }
  }

  _showPausePanel() {
    const ov     = this.add.graphics().setDepth(20);
    ov.fillStyle(0x000000, 0.6); ov.fillRect(0, 0, W, H);
    const panel  = this.add.graphics().setDepth(20);
    panel.fillStyle(0x0D1B3E, 1);
    panel.fillRoundedRect(60, 260, W - 120, 350, 24);
    panel.lineStyle(2, 0x4FC3F7, 0.5);
    panel.strokeRoundedRect(60, 260, W - 120, 350, 24);

    const stage = STAGES[this._stageIndex];
    const title = this.add.text(W / 2, 310, '⏸ PAUSED', {
      fontFamily: 'Arial Black', fontSize: '36px', color: '#FFFFFF'
    }).setOrigin(0.5).setDepth(21);
    const stageLbl = this.add.text(W / 2, 360, `${stage.emoji} ${stage.name}`, {
      fontFamily: 'Arial Black', fontSize: '22px', color: stage.labelColor
    }).setOrigin(0.5).setDepth(21);
    const scoreLbl = this.add.text(W / 2, 400, `Score: ${this._score}`, {
      fontFamily: 'Arial', fontSize: '20px', color: '#B0BEC5'
    }).setOrigin(0.5).setDepth(21);
    const resume = this.add.text(W / 2, 460, '▶  RESUME', {
      fontFamily: 'Arial Black', fontSize: '28px', color: '#FFFFFF',
      backgroundColor: '#2E7D32', padding: { x: 40, y: 16 }
    }).setOrigin(0.5).setDepth(21).setInteractive({ useHandCursor: true });
    const menu = this.add.text(W / 2, 548, '🏠  MENU', {
      fontFamily: 'Arial Black', fontSize: '24px', color: '#B0BEC5',
      backgroundColor: '#1A1A2E', padding: { x: 40, y: 14 }
    }).setOrigin(0.5).setDepth(21).setInteractive({ useHandCursor: true });

    this._pausePanel = { destroy: () => [ov, panel, title, stageLbl, scoreLbl, resume, menu].forEach(e => e.destroy()) };
    resume.on('pointerdown', () => {
      this._paused = false;
      this._pauseBtn.setAlpha(0.8);
      this._pausePanel.destroy();
      this._pausePanel = null;
    });
    menu.on('pointerdown', () => {
      this._paused = false;
      this.cameras.main.fadeOut(300, 13, 13, 43);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MenuScene'));
    });
  }

  // ── Power-up Pool ─────────────────────────────────────────────────────────────
  _buildPowerUpPool() {
    this._puObjects = POWERUPS.map(pu => {
      const img = this.add.image(0, 0, pu.key).setDepth(6).setVisible(false).setScale(1.1);
      // Spin + bob
      this.tweens.add({ targets: img, angle: 360, duration: 2000, repeat: -1 });
      this.tweens.add({ targets: img, y: '+=12', duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return { img, def: pu, active: false, x: 0, y: 0 };
    });

    // Power-up HUD bar (shown when a power-up is active)
    this._puHudBg = this.add.graphics().setDepth(9).setAlpha(0);
    this._puHudBar = this.add.graphics().setDepth(9).setAlpha(0);
    this._puHudTxt = this.add.text(W/2, 160, '', {
      fontFamily: 'Arial Black', fontSize: '18px', color: '#FFFFFF',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(9).setAlpha(0);

    // Shield glow object (built on demand)
    this._shieldGlow = null;
  }

  _updatePowerUps(dt) {
    // Spawn timer
    if (this._puSpawnTimer >= this._puSpawnDelay && !this._puObjects.some(p => p.active)) {
      this._puSpawnTimer = 0;
      this._puSpawnDelay = Phaser.Math.Between(12, 18);
      this._spawnPowerUp();
    }

    // Move active power-up objects left with obstacles
    this._puObjects.forEach(pu => {
      if (!pu.active) return;
      pu.x -= this._speed * this._speedMult * dt;
      pu.img.x = pu.x;

      // Collect check
      const dx = pu.x - this._puppy.x;
      const dy = pu.img.y - this._puppy.y;
      if (Math.sqrt(dx*dx + dy*dy) < 52) {
        pu.active = false;
        pu.img.setVisible(false);
        this._activatePowerUp(pu.def);
      }

      if (pu.x < DESPAWN_X) {
        pu.active = false;
        pu.img.setVisible(false);
      }
    });
  }

  _spawnPowerUp() {
    const available = this._puObjects.filter(p => !p.active);
    if (!available.length) return;
    const pu = Phaser.Math.RND.pick(available);
    const margin = this._gapH / 2 + 40;
    pu.x = SPAWN_X;
    pu.y = Phaser.Math.Between(margin + 60, H - margin - 60);
    pu.img.setPosition(pu.x, pu.y).setVisible(true);
    pu.active = true;

    // Announce incoming power-up
    const hint = this.add.text(W - 80, H/2, `${pu.def.emoji} COMING!`, {
      fontFamily: 'Arial Black', fontSize: '18px', color: pu.def.color,
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(8);
    this.tweens.add({ targets: hint, alpha: 0, y: H/2 - 60, duration: 1200, onComplete: () => hint.destroy() });
  }

  _activatePowerUp(def) {
    this._activePU   = def.type;
    this._puDuration = def.duration;
    this._puTimer    = 0;

    // Big announcement
    const lbl = this.add.text(W/2, H/2 - 20, def.emoji + '  ' + def.label, {
      fontFamily: 'Arial Black', fontSize: '46px',
      color: def.color, stroke: '#000000', strokeThickness: 7
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: lbl, y: H/2 - 100, alpha: 0, duration: 1000, onComplete: () => lbl.destroy() });

    this._beep(1200, 'sine', 0.15, 0.4);
    this.time.delayedCall(100, () => this._beep(1500, 'sine', 0.15, 0.4));

    // Apply effect
    switch (def.type) {
      case 'shield':
        this._shielded = true;
        this._buildShieldGlow();
        this._updatePUHud('🛡️  SHIELD ACTIVE', def.color, 0);
        break;
      case 'magnet':
        this._updatePUHud('🧲  MAGNET', def.color, def.duration);
        break;
      case 'slowmo':
        this._speedMult = 0.45;
        // Tint screen blue-ish
        this.cameras.main.setTint(0x99CCFF);
        this._updatePUHud('🐌  SLOW-MO', def.color, def.duration);
        break;
      case 'star':
        this._puppy.setTint(0xFFD700);
        this._buildRainbowTrail();
        this._updatePUHud('⭐  STAR POWER!', def.color, def.duration);
        break;
    }
  }

  _tickActivePowerUp(dt) {
    if (!this._activePU || this._activePU === 'shield') return;
    this._puTimer += dt * 1000;
    const pct = 1 - this._puTimer / this._puDuration;
    this._updatePUHudBar(pct);

    // Magnet pulls all nearby coins
    if (this._activePU === 'magnet') {
      this._obstacles.forEach(ob => {
        if (!ob.coin.visible) return;
        const dx = ob.coin.x - this._puppy.x;
        const dy = ob.coin.y - this._puppy.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 200) {
          ob.coin.x -= (dx / dist) * 8;
          ob.coin.y -= (dy / dist) * 8;
        }
        if (dist < 40) {
          ob.coin.setVisible(false);
          this._collectCoin(ob.coin.x, ob.coin.y);
        }
      });
    }

    if (this._puTimer >= this._puDuration) {
      this._deactivatePowerUp();
    }
  }

  _deactivatePowerUp() {
    switch (this._activePU) {
      case 'slowmo':
        this._speedMult = 1;
        this.cameras.main.clearTint();
        break;
      case 'star':
        this._puppy.clearTint();
        if (this._rainbowTrail) { this._rainbowTrail.stop(); this._rainbowTrail.destroy(); this._rainbowTrail = null; }
        break;
    }
    this._activePU = null;
    this._puHudBg.setAlpha(0);
    this._puHudBar.setAlpha(0);
    this._puHudTxt.setAlpha(0);
  }

  _consumeShield() {
    this._shielded = false;
    this._activePU = null;
    this._iframes  = true;    // prevent collision for 1.5s while puppy escapes the wall

    if (this._shieldGlow) { this._shieldGlow.destroy(); this._shieldGlow = null; }
    this._puHudBg.setAlpha(0);
    this._puHudBar.setAlpha(0);
    this._puHudTxt.setAlpha(0);

    // Visual feedback
    this.cameras.main.flash(300, 255, 255, 255);
    this.cameras.main.shake(150, 0.01);

    // Puppy blinks during iframes so player knows they are temporarily safe
    const blink = this.tweens.add({
      targets: this._puppy, alpha: 0.2, duration: 100, yoyo: true, repeat: -1
    });

    // "SHIELD USED!" pop
    const txt = this.add.text(W/2, H/2, '🛡️ SHIELD USED!', {
      fontFamily: 'Arial Black', fontSize: '34px',
      color: '#42A5F5', stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: txt, y: H/2 - 80, alpha: 0, duration: 900, onComplete: () => txt.destroy() });

    // End iframes after 1.5 seconds
    this.time.delayedCall(1500, () => {
      this._iframes = false;
      blink.stop();
      this._puppy.setAlpha(1);
    });
  }

  _buildShieldGlow() {
    if (this._shieldGlow) this._shieldGlow.destroy();
    this._shieldGlow = this.add.graphics().setDepth(4);
    this.tweens.add({
      targets: this._shieldGlow, alpha: 0.4, duration: 400, yoyo: true, repeat: -1
    });
    // Redraw in update — attach to puppy
    const draw = () => {
      if (!this._shieldGlow || !this._shieldGlow.active) return;
      this._shieldGlow.clear();
      this._shieldGlow.lineStyle(5, 0x42A5F5, 0.9);
      this._shieldGlow.strokeCircle(this._puppy.x, this._puppy.y, 38);
      this._shieldGlow.lineStyle(2, 0xFFFFFF, 0.5);
      this._shieldGlow.strokeCircle(this._puppy.x, this._puppy.y, 44);
    };
    this.events.on('update', draw);
    this._shieldGlow.once('destroy', () => this.events.off('update', draw));
  }

  _buildRainbowTrail() {
    if (this._rainbowTrail) this._rainbowTrail.destroy();
    this._rainbowTrail = this.add.particles(0, 0, 'particle', {
      speed: { min: 10, max: 40 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0xFF0000, 0xFF7700, 0xFFFF00, 0x00FF00, 0x0000FF, 0xAA00FF],
      lifespan: 500, frequency: 30, quantity: 3,
      follow: this._puppy
    }).setDepth(3);
  }

  _updatePUHud(label, color, duration) {
    this._puHudBg.clear().setAlpha(1);
    this._puHudBg.fillStyle(0x000000, 0.55);
    this._puHudBg.fillRoundedRect(W/2 - 140, 148, 280, 22, 11);
    this._puHudTxt.setText(label).setColor(color).setAlpha(1);
    if (duration === 0) {
      this._puHudBar.setAlpha(0);
    } else {
      this._puHudBar.setAlpha(1);
      this._updatePUHudBar(1);
    }
  }

  _updatePUHudBar(pct) {
    const p = Phaser.Math.Clamp(pct, 0, 1);
    const color = p > 0.5 ? 0x00E676 : p > 0.25 ? 0xFFD700 : 0xFF5252;
    this._puHudBar.clear();
    this._puHudBar.fillStyle(color, 1);
    this._puHudBar.fillRoundedRect(W/2 - 138, 150, 276 * p, 18, 9);
  }

  // ── Fun Messages ──────────────────────────────────────────────────────────────
  _maybeShowFunMessage() {
    if (Math.random() > 0.35) return;
    const msg = Phaser.Math.RND.pick(FUN_MSGS);
    const x   = Phaser.Math.Between(100, W - 100);
    const y   = Phaser.Math.Between(200, H - 300);
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'Arial Black', fontSize: '28px',
      color: Phaser.Math.RND.pick(['#FFD700','#FF6B35','#00E5FF','#69F0AE','#FF80AB']),
      stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(8).setAlpha(0).setScale(0.4);
    this.tweens.add({ targets: txt, alpha: 1, scaleX: 1, scaleY: 1, duration: 200, ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({ targets: txt, alpha: 0, y: y - 80, duration: 800, delay: 400, onComplete: () => txt.destroy() });
      }
    });
  }

  // ── Sound Engine ─────────────────────────────────────────────────────────────
  _buildSoundEngine() {
    try { this._audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch(e) { this._audioCtx = null; }
  }

  _beep(freq, type, dur, vol = 0.3) {
    if (!this._audioCtx) return;
    const osc = this._audioCtx.createOscillator();
    const gain = this._audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, this._audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this._audioCtx.currentTime + dur);
    osc.connect(gain); gain.connect(this._audioCtx.destination);
    osc.start(); osc.stop(this._audioCtx.currentTime + dur);
  }

  _playTapSound()     { this._beep(520, 'sine', 0.1, 0.25); }
  _playScoreSound()   { this._beep(660, 'sine', 0.08, 0.2); this.time.delayedCall(60, () => this._beep(880, 'sine', 0.08, 0.2)); }
  _playCollectSound() { this._beep(1050, 'sine', 0.12, 0.3); }
  _playDeathSound()   { this._beep(200, 'sawtooth', 0.4, 0.4); this.time.delayedCall(200, () => this._beep(100, 'sawtooth', 0.5, 0.4)); }

  _playStageSound(index) {
    if (!this._audioCtx) return;
    // Ascending fanfare — higher pitch per stage
    const notes = [440, 523, 659, 784, 988, 1175];
    const base  = notes[Math.min(index, notes.length - 1)];
    this._beep(base,        'sine', 0.15, 0.35);
    this.time.delayedCall(120, () => this._beep(base * 1.25, 'sine', 0.15, 0.35));
    this.time.delayedCall(240, () => this._beep(base * 1.5,  'sine', 0.2,  0.35));
  }
}
