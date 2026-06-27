import Phaser from 'phaser';
import StorageManager from '../managers/StorageManager.js';
import AdManager from '../managers/AdManager.js';

const W = 480, H = 854;

export default class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    this._buildBackground();
    this._buildStarfield();
    this._buildTitle();
    this._buildPuppy();
    this._buildStats();
    this._buildButtons();
    this._buildDailyReward();
    this._buildVersion();

    // Animate in
    this.cameras.main.fadeIn(400, 13, 13, 43);
    AdManager.showBanner();
  }

  update() {
    // Rotate stars slightly
    this._stars.forEach(s => {
      s.x -= s.speed;
      if (s.x < -10) s.x = W + 10;
    });
  }

  // ── Background ────────────────────────────────────────────────────────────
  _buildBackground() {
    this.add.image(W / 2, H / 2, 'bg');
  }

  _buildStarfield() {
    this._stars = [];
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, W);
      const y = Phaser.Math.Between(0, H);
      const sz = Phaser.Math.FloatBetween(0.3, 1.4);
      const speed = Phaser.Math.FloatBetween(0.08, 0.4);
      const alpha = Phaser.Math.FloatBetween(0.3, 1);
      const star = this.add.image(x, y, 'star').setScale(sz).setAlpha(alpha);
      this._stars.push({ ...star, speed });
      star.speed = speed; // attach to the game object directly for update()
      this._stars[i] = star;
    }
  }

  // ── Title ─────────────────────────────────────────────────────────────────
  _buildTitle() {
    // Glow circle behind title
    const glow = this.add.graphics();
    glow.fillStyle(0x5C35CC, 0.18);
    glow.fillCircle(W / 2, 200, 180);

    // Shadow text
    this.add.text(W / 2 + 3, 143, '🚀 ROCKET', {
      fontFamily: 'Arial Black, Arial Bold, Arial',
      fontSize: '68px', color: '#000000', alpha: 0.3
    }).setOrigin(0.5);

    // Main title top
    this.add.text(W / 2, 140, '🚀 ROCKET', {
      fontFamily: 'Arial Black, Arial Bold, Arial',
      fontSize: '68px',
      color: '#FFD700',
      stroke: '#FF6B35', strokeThickness: 6
    }).setOrigin(0.5);

    // Main title bottom
    this.add.text(W / 2, 215, 'PUPPY', {
      fontFamily: 'Arial Black, Arial Bold, Arial',
      fontSize: '90px',
      color: '#FF6B35',
      stroke: '#FFD700', strokeThickness: 8
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(W / 2, 285, '✨ TAP TO SHIFT THE GAP ✨', {
      fontFamily: 'Arial Rounded MT Bold, Arial',
      fontSize: '20px', color: '#B0BEC5'
    }).setOrigin(0.5);

    // Bounce title animation
    this.tweens.add({
      targets: this.children.list.filter(c => c.type === 'Text'),
      y: '-=6', duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    });
  }

  // ── Puppy character ───────────────────────────────────────────────────────
  _buildPuppy() {
    const skin = StorageManager.getActiveSkin();
    const key = 'char_' + skin;
    const textureKey = this.textures.exists(key) ? key : 'char_pup';

    this._puppy = this.add.image(W / 2, 390, textureKey).setScale(1.5);

    // Idle float animation
    this.tweens.add({
      targets: this._puppy,
      y: 405, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    });

    // Rocket flame particles
    const particles = this.add.particles(W / 2, 448, 'particle', {
      speed: { min: 20, max: 60 },
      angle: { min: 85, max: 95 },
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0xFF6B35, 0xFFD700, 0xFF8C00],
      lifespan: 400,
      frequency: 40,
      quantity: 2
    });
  }

  // ── Stats: high score + coins ─────────────────────────────────────────────
  _buildStats() {
    const hs = StorageManager.getHighScore();
    const coins = StorageManager.getCoins();

    // Panel
    const panel = this.add.graphics();
    panel.fillStyle(0x000000, 0.5);
    panel.fillRoundedRect(30, 460, W - 60, 90, 18);
    panel.lineStyle(1.5, 0x4FC3F7, 0.3);
    panel.strokeRoundedRect(30, 460, W - 60, 90, 18);

    // High score
    this.add.text(110, 490, '🏆 BEST', {
      fontFamily: 'Arial', fontSize: '16px', color: '#B0BEC5'
    }).setOrigin(0.5);
    this.add.text(110, 520, hs.toString(), {
      fontFamily: 'Arial Black, Arial', fontSize: '32px', color: '#FFD700'
    }).setOrigin(0.5);

    // Divider
    const div = this.add.graphics();
    div.lineStyle(1, 0x4FC3F7, 0.25);
    div.lineBetween(W / 2, 470, W / 2, 540);

    // Coins
    this.add.image(W / 2 + 80, 497, 'coin_sm').setScale(1.1);
    this.add.text(W / 2 + 100, 490, 'COINS', {
      fontFamily: 'Arial', fontSize: '16px', color: '#B0BEC5'
    }).setOrigin(0, 0.5);
    this.add.text(W / 2 + 95, 520, coins.toString(), {
      fontFamily: 'Arial Black, Arial', fontSize: '32px', color: '#FFD740'
    }).setOrigin(0.5);
  }

  // ── Buttons ───────────────────────────────────────────────────────────────
  _buildButtons() {
    // START button (large, animated)
    this._makeButton(W / 2, 615, 'btn_orange', '▶  START', '#FFFFFF', 38, () => {
      this.cameras.main.fadeOut(300, 13, 13, 43);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        AdManager.hideBanner();
        this.scene.start('GameScene');
      });
    });

    // Pulse animation on START
    const startBtn = this.children.list.find(c => c._isStartBtn);
    if (startBtn) {
      this.tweens.add({
        targets: startBtn, scaleX: 1.04, scaleY: 1.04,
        duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
      });
    }

    // SKINS button
    this._makeButton(W / 2 - 90, 715, 'btn_blue', '👗 SKINS', '#FFFFFF', 22, () => {
      this._openSkinsPanel();
    }, 0.82);

    // SETTINGS (placeholder)
    this._makeButton(W / 2 + 90, 715, 'btn_grey', '⚙ SOUND', '#FFFFFF', 22, () => {
      this._toggleSound();
    }, 0.82);
  }

  _makeButton(x, y, textureKey, label, color, fontSize, callback, scale = 1) {
    const btn = this.add.image(x, y, textureKey).setScale(scale).setInteractive({ useHandCursor: true });
    btn._isStartBtn = (textureKey === 'btn_orange');

    const txt = this.add.text(x, y + 2, label, {
      fontFamily: 'Arial Black, Arial Bold',
      fontSize: fontSize + 'px', color
    }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      this.tweens.add({ targets: [btn, txt], scaleX: scale * 0.93, scaleY: scale * 0.93, duration: 80, yoyo: true });
      this._playClick();
      callback();
    });
    btn.on('pointerover', () => btn.setTint(0xCCCCCC));
    btn.on('pointerout',  () => btn.clearTint());

    return btn;
  }

  // ── Daily Reward ──────────────────────────────────────────────────────────
  _buildDailyReward() {
    if (!StorageManager.isDailyRewardAvailable()) return;

    const badge = this.add.graphics();
    badge.fillStyle(0xFF6B35, 1);
    badge.fillCircle(W - 55, 75, 28);
    badge.lineStyle(3, 0xFFD700, 1);
    badge.strokeCircle(W - 55, 75, 28);

    this.add.text(W - 55, 75, '🎁', { fontSize: '26px' }).setOrigin(0.5);
    this.add.text(W - 55, 108, 'FREE!', {
      fontFamily: 'Arial Black', fontSize: '13px', color: '#FFD700'
    }).setOrigin(0.5);

    badge.setInteractive(new Phaser.Geom.Circle(W - 55, 75, 28), Phaser.Geom.Circle.Contains);
    badge.on('pointerdown', () => this._claimDailyReward());
  }

  _claimDailyReward() {
    const coins = StorageManager.claimDailyReward(50);
    // Flash panel
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(0, 0, W, H);

    const panel = this.add.graphics();
    panel.fillStyle(0x1A237E, 1);
    panel.fillRoundedRect(60, 300, 360, 260, 24);
    panel.lineStyle(3, 0xFFD700, 1);
    panel.strokeRoundedRect(60, 300, 360, 260, 24);

    this.add.text(W / 2, 350, '🎁 DAILY REWARD', {
      fontFamily: 'Arial Black', fontSize: '26px', color: '#FFD700'
    }).setOrigin(0.5);
    this.add.text(W / 2, 415, '+50 COINS', {
      fontFamily: 'Arial Black', fontSize: '52px', color: '#FFD740',
      stroke: '#FF6B35', strokeThickness: 5
    }).setOrigin(0.5);
    this.add.text(W / 2, 475, 'Come back tomorrow!', {
      fontFamily: 'Arial', fontSize: '20px', color: '#B0BEC5'
    }).setOrigin(0.5);

    this._makeButton(W / 2, 528, 'btn_orange', '🎉 AWESOME!', '#FFFFFF', 26, () => {
      this.scene.restart();
    }, 0.9);

    // Coin sparkles
    for (let i = 0; i < 20; i++) {
      this.time.delayedCall(i * 60, () => {
        const x = Phaser.Math.Between(80, W - 80);
        const y = Phaser.Math.Between(320, 540);
        const txt = this.add.text(x, y, '✨', { fontSize: '22px' });
        this.tweens.add({ targets: txt, y: y - 60, alpha: 0, duration: 800, onComplete: () => txt.destroy() });
      });
    }
  }

  // ── Characters shop ────────────────────────────────────────────────────────
  _openSkinsPanel() {
    this.children.list.filter(c => c.depth >= 10).forEach(c => c.destroy());

    const CHARS = [
      // ── Puppies ──
      { id: 'pup',      texKey: 'char_pup',      name: 'Space Pup',     cost: 0,   emoji: '🚀', desc: 'The Original!',       color: '#FFD700', group: '🐶 PUPPIES' },
      { id: 'super',    texKey: 'char_super',    name: 'Super Pup',     cost: 80,  emoji: '🦸', desc: 'To the rescue!',      color: '#EF5350', group: '🐶 PUPPIES' },
      { id: 'pirate',   texKey: 'char_pirate',   name: 'Pirate Pup',    cost: 100, emoji: '🏴‍☠️', desc: 'Yarr matey!',         color: '#FFA726', group: '🐶 PUPPIES' },
      { id: 'wizard',   texKey: 'char_wizard',   name: 'Wizard Pup',    cost: 130, emoji: '🧙', desc: 'Abra-ca-dogra!',      color: '#CE93D8', group: '🐶 PUPPIES' },
      { id: 'chef',     texKey: 'char_chef',     name: 'Chef Pup',      cost: 150, emoji: '👨‍🍳', desc: 'Woof cuisine!',       color: '#FFFFFF', group: '🐶 PUPPIES' },
      { id: 'princess', texKey: 'char_princess', name: 'Princess Pup',  cost: 180, emoji: '👑', desc: 'Royal & fabulous!',   color: '#F48FB1', group: '🐶 PUPPIES' },
      { id: 'cowboy',   texKey: 'char_cowboy',   name: 'Cowboy Pup',    cost: 120, emoji: '🤠', desc: 'Yee-haw puppy!',      color: '#FFCC80', group: '🐶 PUPPIES' },
      // ── Other characters ──
      { id: 'cat',      texKey: 'char_cat',      name: 'Ninja Cat',     cost: 50,  emoji: '🥷', desc: 'Silent & deadly',     color: '#EF9A9A', group: '🎭 OTHERS' },
      { id: 'dino',     texKey: 'char_dino',     name: 'T-Rex Dino',    cost: 200, emoji: '🦕', desc: 'Rawrrr!',             color: '#A5D6A7', group: '🎭 OTHERS' },
      { id: 'robot',    texKey: 'char_robot',    name: 'Robo Buddy',    cost: 250, emoji: '🤖', desc: 'Beep boop!',          color: '#80DEEA', group: '🎭 OTHERS' },
      { id: 'unicorn',  texKey: 'char_unicorn',  name: 'Uni Princess',  cost: 300, emoji: '🦄', desc: 'Magical & sparkly!',  color: '#FF80AB', group: '🎭 OTHERS' },
      { id: 'alien',    texKey: 'char_alien',    name: 'Alien Buddy',   cost: 350, emoji: '👽', desc: 'From outer space!',   color: '#B9F6CA', group: '🎭 OTHERS' },
      { id: 'phoenix',  texKey: 'char_phoenix',  name: 'Fire Phoenix',  cost: 450, emoji: '🔥', desc: 'Rise from flames!',   color: '#FFAB40', group: '🎭 OTHERS' },
    ];

    const depth    = 10;
    const coins    = StorageManager.getCoins();
    const activeSkin = StorageManager.getActiveSkin();

    // ── Full-screen overlay ──
    const ov = this.add.graphics().setDepth(depth);
    ov.fillStyle(0x000000, 0.92);
    ov.fillRect(0, 0, W, H);

    // ── Header ──
    const hdr = this.add.graphics().setDepth(depth);
    hdr.fillStyle(0x0A1628, 1);
    hdr.fillRect(0, 0, W, 100);
    hdr.lineStyle(2, 0x4FC3F7, 0.3);
    hdr.lineBetween(0, 100, W, 100);

    this.add.text(W / 2, 35, '🎭  CHOOSE YOUR CHARACTER', {
      fontFamily: 'Arial Black', fontSize: '24px', color: '#FFD700'
    }).setOrigin(0.5).setDepth(depth + 1);

    // Coin balance
    this.add.image(38, 78, 'coin_sm').setDepth(depth + 1);
    this._shopCoinTxt = this.add.text(58, 78, `${coins} coins`, {
      fontFamily: 'Arial Black', fontSize: '22px', color: '#FFD740'
    }).setOrigin(0, 0.5).setDepth(depth + 1);

    // ── Scrollable character cards ──
    const CARD_W = 210, CARD_H = 210, COLS = 2;
    const startX = 50, startY = 120, gapX = 220, gapY = 228;

    let rowOffset = 0;
    let lastGroup = '';

    CHARS.forEach((ch, i) => {
      const col = i % COLS;
      // Insert group header row when group changes
      if (ch.group !== lastGroup) {
        if (col !== 0) rowOffset++; // push to next row if mid-row
        if (lastGroup !== '') rowOffset += 0.35; // extra gap between groups
        const headerRow = Math.floor(i / COLS) + rowOffset;
        const headerY   = startY + CARD_H / 2 + headerRow * gapY - gapY * 0.7;
        const hg = this.add.graphics().setDepth(depth + 1);
        hg.fillStyle(0x0A1628, 0.8);
        hg.fillRoundedRect(30, headerY - 18, W - 60, 36, 10);
        this.add.text(W / 2, headerY, ch.group, {
          fontFamily: 'Arial Black', fontSize: '18px', color: '#4FC3F7'
        }).setOrigin(0.5).setDepth(depth + 2);
        rowOffset += 0.45;
        lastGroup = ch.group;
      }

      const row  = Math.floor(i / COLS) + rowOffset;
      const cx   = startX + CARD_W / 2 + col * gapX;
      const cy   = startY + CARD_H / 2 + row * gapY;

      const owned    = StorageManager.isSkinOwned(ch.id);
      const isActive = activeSkin === ch.id;
      const canBuy   = coins >= ch.cost;

      // Card background
      const card = this.add.graphics().setDepth(depth + 1);
      if (isActive) {
        card.fillStyle(0x0D2E5A, 1);
        card.fillRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
        card.lineStyle(3, 0xFFD700, 1);
        card.strokeRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
      } else if (owned) {
        card.fillStyle(0x0A2040, 1);
        card.fillRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
        card.lineStyle(2, 0x4FC3F7, 0.8);
        card.strokeRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
      } else {
        card.fillStyle(0x060E1A, 1);
        card.fillRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
        card.lineStyle(2, 0x263238, 1);
        card.strokeRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
      }

      // Color accent top bar
      const accentColor = parseInt(ch.color.replace('#', '0x'));
      const accent = this.add.graphics().setDepth(depth + 1);
      accent.fillStyle(accentColor, isActive ? 1 : 0.4);
      accent.fillRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, 8, { tl:20, tr:20, bl:0, br:0 });

      // Character texture
      const tKey = this.textures.exists(ch.texKey) ? ch.texKey : 'puppy_default';
      const charImg = this.add.image(cx, cy - 42, tKey).setDepth(depth + 2).setScale(owned ? 1.0 : 0.85);
      if (!owned) charImg.setTint(0x445566); // greyed out when locked

      // Lock overlay
      if (!owned) {
        const lockBg = this.add.graphics().setDepth(depth + 2);
        lockBg.fillStyle(0x000000, 0.45);
        lockBg.fillRoundedRect(cx - CARD_W/2, cy - CARD_H/2, CARD_W, CARD_H, 20);
        this.add.text(cx, cy - 42, '🔒', { fontSize: '38px' })
          .setOrigin(0.5).setDepth(depth + 3);
      }

      // Active badge
      if (isActive) {
        this.add.text(cx, cy - CARD_H/2 + 24, '⚡ EQUIPPED', {
          fontFamily: 'Arial Black', fontSize: '13px', color: '#FFD700',
          backgroundColor: '#0D2E5A', padding: { x: 8, y: 3 }
        }).setOrigin(0.5).setDepth(depth + 3);
      }

      // Name
      this.add.text(cx, cy + 42, ch.name, {
        fontFamily: 'Arial Black', fontSize: '16px',
        color: isActive ? ch.color : (owned ? '#FFFFFF' : '#546E7A')
      }).setOrigin(0.5).setDepth(depth + 2);

      // Description / cost
      if (owned || isActive) {
        this.add.text(cx, cy + 64, ch.desc, {
          fontFamily: 'Arial', fontSize: '13px', color: '#78909C'
        }).setOrigin(0.5).setDepth(depth + 2);
      } else {
        this.add.image(cx - 18, cy + 65, 'coin_sm').setScale(0.7).setDepth(depth + 2);
        this.add.text(cx + 4, cy + 65, `${ch.cost}`, {
          fontFamily: 'Arial Black', fontSize: '18px',
          color: canBuy ? '#FFD740' : '#EF5350'
        }).setOrigin(0, 0.5).setDepth(depth + 2);
      }

      // Action button
      let btnLabel, btnColor, btnBg;
      if (isActive) {
        btnLabel = '✓ ACTIVE'; btnColor = '#000000'; btnBg = parseInt(ch.color.replace('#','0x'));
      } else if (owned) {
        btnLabel = '▶  EQUIP'; btnColor = '#FFFFFF'; btnBg = 0x1565C0;
      } else if (canBuy) {
        btnLabel = '🛒 BUY'; btnColor = '#000000'; btnBg = 0xFFD700;
      } else {
        btnLabel = '🔒 LOCKED'; btnColor = '#546E7A'; btnBg = 0x1A1A2E;
      }

      const btnG = this.add.graphics().setDepth(depth + 2);
      btnG.fillStyle(btnBg, 1);
      btnG.fillRoundedRect(cx - 80, cy + 80, 160, 44, 22);

      const btnT = this.add.text(cx, cy + 102, btnLabel, {
        fontFamily: 'Arial Black', fontSize: '16px', color: btnColor
      }).setOrigin(0.5).setDepth(depth + 3);

      // Tap handler
      if (!isActive) {
        btnG.setInteractive(
          new Phaser.Geom.Rectangle(cx - 80, cy + 80, 160, 44),
          Phaser.Geom.Rectangle.Contains
        );
        btnG.on('pointerdown', () => {
          this._playClick();
          if (owned) {
            StorageManager.setActiveSkin(ch.id);
            this._openSkinsPanel();
          } else if (StorageManager.spendCoins(ch.cost)) {
            StorageManager.unlockSkin(ch.id);
            StorageManager.setActiveSkin(ch.id);
            this._openSkinsPanel();
          } else {
            this.cameras.main.shake(250, 0.012);
            const nope = this.add.text(cx, cy, '❌ Not enough coins!', {
              fontFamily: 'Arial Black', fontSize: '16px', color: '#EF5350',
              stroke: '#000', strokeThickness: 3
            }).setOrigin(0.5).setDepth(depth + 5);
            this.tweens.add({ targets: nope, y: cy - 40, alpha: 0, duration: 900, onComplete: () => nope.destroy() });
          }
        });
        btnG.on('pointerover', () => btnG.setAlpha(0.85));
        btnG.on('pointerout',  () => btnG.setAlpha(1));
      }

      // Pulse active card
      if (isActive) {
        this.tweens.add({ targets: [charImg], scaleX: 1.06, scaleY: 1.06, duration: 700, yoyo: true, repeat: -1 });
      }
    });

    // ── Close button ──
    const closeG = this.add.graphics().setDepth(depth + 2);
    closeG.fillStyle(0xC62828, 1);
    closeG.fillRoundedRect(W / 2 - 120, H - 80, 240, 58, 29);

    this.add.text(W / 2, H - 51, '✕  CLOSE SHOP', {
      fontFamily: 'Arial Black', fontSize: '22px', color: '#FFFFFF'
    }).setOrigin(0.5).setDepth(depth + 3);

    closeG.setInteractive(
      new Phaser.Geom.Rectangle(W / 2 - 120, H - 80, 240, 58),
      Phaser.Geom.Rectangle.Contains
    );
    closeG.on('pointerdown', () => {
      this._playClick();
      this.children.list.filter(c => c.depth >= depth).forEach(c => c.destroy());
      this._shopCoinTxt = null;
    });
  }

  _refreshSkinsPanel(elements, overlay, panel) {
    this.children.list.filter(c => c.depth >= 10).forEach(c => c.destroy());
    this._openSkinsPanel();
  }

  // ── Version ───────────────────────────────────────────────────────────────
  _buildVersion() {
    // Positioned above the bottom banner ad (~65px tall)
    this.add.text(W / 2, H - 110, 'v1.0 • Made with ❤️ for kids', {
      fontFamily: 'Arial', fontSize: '14px', color: '#37474F'
    }).setOrigin(0.5);

    const pp = this.add.text(W / 2, H - 88, 'Privacy Policy', {
      fontFamily: 'Arial', fontSize: '13px', color: '#546E7A'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    pp.on('pointerover', () => pp.setStyle({ color: '#90CAF9' }));
    pp.on('pointerout',  () => pp.setStyle({ color: '#546E7A' }));
    pp.on('pointerdown', () => {
      window.open('https://doc-hosting.flycricket.io/rocket-puppy-privacy-policy/29de532b-c866-4eb2-b8ad-428c7f41dea6/privacy', '_system');
    });
  }

  // ── Sound ─────────────────────────────────────────────────────────────────
  _playClick() {
    // Web Audio API click sound (no audio file needed)
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 600;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.start(); osc.stop(ctx.currentTime + 0.12);
    } catch(e) {}
  }

  _toggleSound() {
    // Placeholder — extend with actual mute logic
    this._playClick();
  }
}
