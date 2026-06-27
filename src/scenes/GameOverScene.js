import Phaser from 'phaser';
import StorageManager from '../managers/StorageManager.js';
import AdManager from '../managers/AdManager.js';

const W = 480, H = 854;

export default class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }

  init(data) {
    this._score        = data.score        || 0;
    this._coins        = data.coins        || 0;
    this._highScore    = data.highScore    || StorageManager.getHighScore();
    this._stageReached = data.stageReached || 1;
    this._isNewHigh    = this._score >= this._highScore && this._score > 0;
    this._coinsDoubled = false;
  }

  create() {
    this._buildBackground();
    this._buildStars();
    this._buildPanel();
    this._buildButtons();

    this.cameras.main.fadeIn(350, 13, 13, 43);

    // Show interstitial every 3 games
    this._gameCount = (this._gameCount || 0) + 1;
    if (this._gameCount % 3 === 0) {
      AdManager.showInterstitial(() => {});
    }
  }

  // ── Background ─────────────────────────────────────────────────────────────
  _buildBackground() {
    this.add.image(W / 2, H / 2, 'bg');
    // Dark tint overlay
    const ov = this.add.graphics();
    ov.fillStyle(0x000000, 0.45);
    ov.fillRect(0, 0, W, H);
  }

  _buildStars() {
    for (let i = 0; i < 40; i++) {
      const sz = Phaser.Math.FloatBetween(0.2, 1);
      this.add.image(
        Phaser.Math.Between(0, W),
        Phaser.Math.Between(0, H),
        'star'
      ).setScale(sz).setAlpha(Phaser.Math.FloatBetween(0.2, 0.7));
    }
  }

  // ── Main Panel ─────────────────────────────────────────────────────────────
  _buildPanel() {
    const isNew = this._isNewHigh;

    // Title
    if (isNew) {
      this._buildNewHighScoreBanner();
    } else {
      this.add.text(W / 2, 120, '💀 GAME OVER', {
        fontFamily: 'Arial Black', fontSize: '52px',
        color: '#FF6B35', stroke: '#000000', strokeThickness: 7
      }).setOrigin(0.5);
    }

    // Dead puppy
    const skin = StorageManager.getActiveSkin();
    const key = this.textures.exists('char_' + skin) ? 'char_' + skin : 'char_pup';
    const pup = this.add.image(W / 2, 250, key).setScale(1.3).setTint(0xBBBBBB).setAngle(30);
    // Slow spin
    this.tweens.add({ targets: pup, angle: 390, duration: 3000, repeat: -1 });

    // Stars/sparkles around dead puppy
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = W / 2 + Math.cos(a) * 70;
      const y = 250 + Math.sin(a) * 70;
      const star = this.add.text(x, y, '⭐', { fontSize: '20px' }).setOrigin(0.5);
      this.tweens.add({
        targets: star, angle: 360, duration: 2000 + i * 150,
        repeat: -1, ease: 'Linear'
      });
    }

    // Score panel
    const panelY = 380;
    const panelH = 240;
    const pg = this.add.graphics();
    pg.fillStyle(0x0D1B3E, 0.95);
    pg.fillRoundedRect(40, panelY, W - 80, panelH, 24);
    pg.lineStyle(2, isNew ? 0xFFD700 : 0x4FC3F7, 0.7);
    pg.strokeRoundedRect(40, panelY, W - 80, panelH, 24);

    // Score label
    this.add.text(W / 2, panelY + 35, 'SCORE', {
      fontFamily: 'Arial', fontSize: '18px', color: '#78909C'
    }).setOrigin(0.5);

    // Score value — count up animation
    const scoreTxt = this.add.text(W / 2, panelY + 80, '0', {
      fontFamily: 'Arial Black', fontSize: '72px',
      color: isNew ? '#FFD700' : '#FFFFFF',
      stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5);

    this.tweens.addCounter({
      from: 0, to: this._score, duration: 800, ease: 'Power2',
      onUpdate: t => scoreTxt.setText(Math.floor(t.getValue()).toString())
    });

    // Stage reached badge
    this.add.text(W / 2, panelY + 133, `📍 Stage ${this._stageReached} / 6  reached`, {
      fontFamily: 'Arial', fontSize: '17px', color: '#78909C'
    }).setOrigin(0.5);

    // Divider
    const dg = this.add.graphics();
    dg.lineStyle(1, 0x37474F, 1);
    dg.lineBetween(80, panelY + 155, W - 80, panelY + 155);

    // Best score
    this.add.text(W / 2 - 80, panelY + 155, 'BEST', {
      fontFamily: 'Arial', fontSize: '16px', color: '#78909C'
    }).setOrigin(0.5);
    this.add.text(W / 2 - 80, panelY + 190, this._highScore.toString(), {
      fontFamily: 'Arial Black', fontSize: '36px', color: '#FFD700'
    }).setOrigin(0.5);

    // Coins earned this run
    this.add.image(W / 2 + 60, panelY + 155, 'coin_sm').setOrigin(0.5);
    this.add.text(W / 2 + 80, panelY + 155, 'COINS', {
      fontFamily: 'Arial', fontSize: '16px', color: '#78909C'
    }).setOrigin(0, 0.5);
    this.add.text(W / 2 + 80, panelY + 190, '+' + this._coins, {
      fontFamily: 'Arial Black', fontSize: '36px', color: '#FFD740'
    }).setOrigin(0, 0.5);

    if (isNew) {
      this._spawnCelebration();
    }
  }

  _buildNewHighScoreBanner() {
    // Animated rainbow high score title
    const title = this.add.text(W / 2, 100, '🏆 NEW BEST!', {
      fontFamily: 'Arial Black', fontSize: '52px',
      color: '#FFD700', stroke: '#FF6B35', strokeThickness: 7
    }).setOrigin(0.5);

    this.tweens.add({
      targets: title, scaleX: 1.08, scaleY: 1.08,
      duration: 500, yoyo: true, repeat: -1
    });

    // Confetti burst
    this._spawnCelebration();
  }

  _spawnCelebration() {
    const colors = [0xFFD700, 0xFF6B35, 0x00E5FF, 0xFF4081, 0x69F0AE];
    for (let i = 0; i < 30; i++) {
      this.time.delayedCall(i * 50, () => {
        const x = Phaser.Math.Between(40, W - 40);
        const color = Phaser.Math.RND.pick(colors);
        const g = this.add.graphics();
        g.fillStyle(color, 1);
        g.fillRect(0, 0, 10, 10);
        g.x = x; g.y = -20;
        this.tweens.add({
          targets: g, y: H + 20, x: x + Phaser.Math.Between(-80, 80),
          angle: Phaser.Math.Between(0, 360), alpha: 0,
          duration: Phaser.Math.Between(1000, 2000),
          onComplete: () => g.destroy()
        });
      });
    }
  }

  // ── Buttons ─────────────────────────────────────────────────────────────────
  _buildButtons() {
    const btnY = 660;

    // PLAY AGAIN — main CTA
    this._makeBtn(W / 2, btnY, 'btn_orange', '▶  PLAY AGAIN', '#FFFFFF', 32, () => {
      this.cameras.main.fadeOut(300, 13, 13, 43);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('GameScene'));
    });

    // WATCH AD → 2x Coins
    this._makeBtn(W / 2 - 95, btnY + 100, 'btn_blue', '📺 2x COINS', '#FFFFFF', 20, () => {
      if (this._coinsDoubled) return;
      AdManager.showRewarded(
        () => {
          this._coinsDoubled = true;
          const bonus = this._coins; // double = add same amount again
          StorageManager.addCoins(bonus);
          this._showRewardMsg(`🪙 x2 Coins! +${bonus} added!`);
        },
        () => {}
      );
    }, 0.82);

    // HOME
    this._makeBtn(W / 2 + 95, btnY + 100, 'btn_grey', '🏠 MENU', '#FFFFFF', 20, () => {
      this.cameras.main.fadeOut(300, 13, 13, 43);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MenuScene'));
    }, 0.82);

    // Share score (placeholder)
    this.add.text(W / 2, btnY + 180, 'Share your score 📤', {
      fontFamily: 'Arial', fontSize: '18px', color: '#4FC3F7'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this._shareScore());
  }

  _makeBtn(x, y, tex, label, color, size, cb, scale = 1) {
    const btn = this.add.image(x, y, tex).setScale(scale).setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y + 2, label, {
      fontFamily: 'Arial Black', fontSize: size + 'px', color
    }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      this.tweens.add({ targets: [btn, txt], scaleX: scale * 0.92, scaleY: scale * 0.92, duration: 80, yoyo: true });
      this._click();
      cb();
    });
    btn.on('pointerover',  () => btn.setTint(0xCCCCCC));
    btn.on('pointerout',   () => btn.clearTint());
  }

  _showRewardMsg(msg = '🎉 Reward Added!') {
    const txt = this.add.text(W / 2, 590, msg, {
      fontFamily: 'Arial Black', fontSize: '26px',
      color: '#FFD740', stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: txt, y: 530, alpha: 0, duration: 1600, onComplete: () => txt.destroy() });
  }

  _shareScore() {
    const msg = `I scored ${this._score} in Rocket Puppy! 🚀🐶 Can you beat me?`;
    if (navigator.share) {
      navigator.share({ title: 'Rocket Puppy', text: msg }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(msg);
      this.add.text(W / 2, 760, 'Copied to clipboard! 📋', {
        fontFamily: 'Arial', fontSize: '16px', color: '#69F0AE'
      }).setOrigin(0.5);
    }
  }

  _click() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 600; o.type = 'sine';
      g.gain.setValueAtTime(0.3, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.1);
    } catch(e) {}
  }
}
