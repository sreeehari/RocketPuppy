import Phaser from 'phaser';
import AdManager from '../managers/AdManager.js';

// All game textures are drawn procedurally — no external image files needed.
export default class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  create() {
    this._genBackground();
    this._genPuppy();
    this._genObstacle();
    this._genCoin();
    this._genStar();
    this._genUIElements();
    this._genParticle();
    this._genPowerUps();
    this._genCharacters();
    AdManager.initialize();
    this.scene.start('MenuScene');
  }

  // ── Space background gradient ─────────────────────────────────────────────
  _genBackground() {
    const W = 480, H = 854;
    const g = this.make.graphics({ add: false });
    // Deep space gradient (top → bottom)
    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const r = Phaser.Math.Linear(0x0D, 0x1A, t);
      const gb = Phaser.Math.Linear(0x0D, 0x0D, t);
      const b = Phaser.Math.Linear(0x2B, 0x4A, t);
      const color = (Math.round(r) << 16) | (Math.round(gb) << 8) | Math.round(b);
      g.fillStyle(color, 1);
      g.fillRect(0, (H / steps) * i, W, H / steps + 1);
    }
    // Nebula glow left
    g.fillStyle(0x6600CC, 0.08);
    g.fillCircle(80, 200, 180);
    // Nebula glow right
    g.fillStyle(0x0066CC, 0.08);
    g.fillCircle(400, 600, 200);
    g.generateTexture('bg', W, H);
    g.destroy();
  }

  // ── Rocket Puppy character ────────────────────────────────────────────────
  _genPuppy() {
    const g = this.make.graphics({ add: false });
    this._drawPuppy(g, 0xFFD54F, 0xFFB74D, 0x5C6BC0); // golden yellow + blue rocket
    g.generateTexture('puppy_default', 90, 110);
    g.destroy();
  }

  _drawPuppy(g, bodyColor, earColor, rocketColor) {
    // Rocket flame (bottom)
    g.fillStyle(0xFF6B35, 1);
    g.fillEllipse(45, 105, 28, 18);
    g.fillStyle(0xFFD700, 1);
    g.fillEllipse(45, 101, 16, 10);

    // Rocket pack
    g.fillStyle(rocketColor, 1);
    g.fillRoundedRect(24, 68, 42, 28, 6);
    // Nozzles
    g.fillStyle(0x37474F, 1);
    g.fillEllipse(34, 98, 14, 10);
    g.fillEllipse(56, 98, 14, 10);
    g.fillStyle(0x90A4AE, 1);
    g.fillEllipse(34, 96, 10, 7);
    g.fillEllipse(56, 96, 10, 7);

    // Body
    g.fillStyle(bodyColor, 1);
    g.fillCircle(45, 44, 34);

    // Ears
    g.fillStyle(earColor, 1);
    g.fillTriangle(16, 26, 9, 2, 32, 18);
    g.fillTriangle(74, 26, 81, 2, 58, 18);
    // Inner ear
    g.fillStyle(0xF48FB1, 1);
    g.fillTriangle(18, 23, 12, 7, 28, 17);
    g.fillTriangle(72, 23, 78, 7, 62, 17);

    // Space helmet dome (glass)
    g.fillStyle(0xBBDEFB, 0.18);
    g.fillCircle(45, 40, 32);
    g.lineStyle(2.5, 0x90CAF9, 0.55);
    g.strokeCircle(45, 40, 32);
    // Helmet reflection
    g.fillStyle(0xFFFFFF, 0.12);
    g.fillEllipse(35, 24, 14, 8);

    // Eyes
    g.fillStyle(0x1A1A2E, 1);
    g.fillCircle(33, 38, 7);
    g.fillCircle(57, 38, 7);
    // Pupils shine
    g.fillStyle(0xFFFFFF, 1);
    g.fillCircle(35, 36, 2.5);
    g.fillCircle(59, 36, 2.5);

    // Nose
    g.fillStyle(0xF48FB1, 1);
    g.fillEllipse(45, 49, 13, 9);

    // Smile
    g.lineStyle(2.2, 0xBF360C, 1);
    g.beginPath();
    g.arc(45, 50, 9, 0.25, Math.PI - 0.25, false);
    g.strokePath();

    // Cheek blush
    g.fillStyle(0xFF8A80, 0.35);
    g.fillEllipse(22, 48, 13, 8);
    g.fillEllipse(68, 48, 13, 8);
  }

  // ── Puppy skin variants ───────────────────────────────────────────────────
  _genPuppySkins() {
    const skins = [
      { key: 'puppy_astronaut', body: 0xE0E0E0, ear: 0xBDBDBD, rocket: 0x1565C0 },
      { key: 'puppy_pirate',    body: 0xFFCC80, ear: 0xFFA726, rocket: 0x4E342E },
      { key: 'puppy_ninja',     body: 0x78909C, ear: 0x546E7A, rocket: 0x212121 },
      { key: 'puppy_rainbow',   body: 0xFF80AB, ear: 0xFF4081, rocket: 0xAA00FF },
    ];
    skins.forEach(s => {
      const g = this.make.graphics({ add: false });
      this._drawPuppy(g, s.body, s.ear, s.rocket);
      g.generateTexture(s.key, 90, 110);
      g.destroy();
    });
  }

  // ── Obstacle wall tile ────────────────────────────────────────────────────
  _genObstacle() {
    const g = this.make.graphics({ add: false });
    // Main body
    g.fillStyle(0x388E3C, 1);
    g.fillRect(0, 0, 72, 400);
    // Light stripe
    g.fillStyle(0x66BB6A, 1);
    g.fillRect(4, 0, 10, 400);
    g.fillStyle(0x4CAF50, 1);
    g.fillRect(16, 0, 6, 400);
    // Dark edge
    g.fillStyle(0x1B5E20, 1);
    g.fillRect(62, 0, 10, 400);
    // Border
    g.lineStyle(2, 0xA5D6A7, 0.5);
    g.strokeRect(1, 0, 70, 400);
    g.generateTexture('obstacle', 72, 400);
    g.destroy();

    // End cap (the face/edge of the obstacle nearest the gap)
    const cap = this.make.graphics({ add: false });
    cap.fillStyle(0x2E7D32, 1);
    cap.fillRoundedRect(0, 0, 82, 26, { tl: 8, tr: 8, bl: 0, br: 0 });
    cap.lineStyle(2, 0x81C784, 0.7);
    cap.strokeRoundedRect(0, 0, 82, 26, { tl: 8, tr: 8, bl: 0, br: 0 });
    // Rivet dots
    cap.fillStyle(0x1B5E20, 1);
    cap.fillCircle(15, 13, 4);
    cap.fillCircle(41, 13, 4);
    cap.fillCircle(67, 13, 4);
    cap.generateTexture('obstacle_cap', 82, 26);
    cap.destroy();
  }

  // Helper: returns polygon points for a star shape
  _starPoints(cx, cy, outerR, innerR, numPoints) {
    const pts = [];
    for (let i = 0; i < numPoints * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i / (numPoints * 2)) * Math.PI * 2 - Math.PI / 2;
      pts.push(new Phaser.Math.Vector2(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
    }
    return pts;
  }

  // ── Coin ──────────────────────────────────────────────────────────────────
  _genCoin() {
    const g = this.make.graphics({ add: false });
    // Outer ring
    g.fillStyle(0xFFA000, 1);
    g.fillCircle(22, 22, 22);
    // Inner face
    g.fillStyle(0xFFD740, 1);
    g.fillCircle(22, 22, 17);
    // Star symbol
    g.fillStyle(0xFFAB00, 1);
    g.fillPoints(this._starPoints(22, 22, 11, 5, 5), true);
    // Shine
    g.fillStyle(0xFFFFFF, 0.4);
    g.fillEllipse(15, 14, 10, 6);
    g.generateTexture('coin', 44, 44);
    g.destroy();
  }

  // ── Star particle ─────────────────────────────────────────────────────────
  _genStar() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xFFFFFF, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture('star', 8, 8);
    g.destroy();

    // Sparkle for effects
    const sp = this.make.graphics({ add: false });
    sp.fillStyle(0xFFD700, 1);
    sp.fillPoints(this._starPoints(8, 8, 8, 3, 4), true);
    sp.generateTexture('sparkle', 16, 16);
    sp.destroy();
  }

  // ── UI elements ───────────────────────────────────────────────────────────
  _genUIElements() {
    // Panel background
    const panel = this.make.graphics({ add: false });
    panel.fillStyle(0x000000, 0.65);
    panel.fillRoundedRect(0, 0, 400, 200, 24);
    panel.lineStyle(2, 0x4FC3F7, 0.4);
    panel.strokeRoundedRect(0, 0, 400, 200, 24);
    panel.generateTexture('panel', 400, 200);
    panel.destroy();

    // Button — orange CTA
    const btn = this.make.graphics({ add: false });
    btn.fillStyle(0xFF6B35, 1);
    btn.fillRoundedRect(0, 0, 320, 80, 40);
    btn.fillStyle(0xFF8C5A, 1);
    btn.fillRoundedRect(10, 6, 300, 28, 20);
    btn.generateTexture('btn_orange', 320, 80);
    btn.destroy();

    // Button — blue
    const btnB = this.make.graphics({ add: false });
    btnB.fillStyle(0x1565C0, 1);
    btnB.fillRoundedRect(0, 0, 260, 70, 35);
    btnB.fillStyle(0x1E88E5, 1);
    btnB.fillRoundedRect(8, 5, 244, 24, 18);
    btnB.generateTexture('btn_blue', 260, 70);
    btnB.destroy();

    // Button — grey (disabled/secondary)
    const btnG = this.make.graphics({ add: false });
    btnG.fillStyle(0x424242, 1);
    btnG.fillRoundedRect(0, 0, 260, 70, 35);
    btnG.fillStyle(0x616161, 1);
    btnG.fillRoundedRect(8, 5, 244, 24, 18);
    btnG.generateTexture('btn_grey', 260, 70);
    btnG.destroy();

    // Coin icon small (for HUD)
    const cSmall = this.make.graphics({ add: false });
    cSmall.fillStyle(0xFFA000, 1);
    cSmall.fillCircle(14, 14, 14);
    cSmall.fillStyle(0xFFD740, 1);
    cSmall.fillCircle(14, 14, 10);
    cSmall.fillStyle(0xFFAB00, 1);
    cSmall.fillPoints(this._starPoints(14, 14, 7, 3, 5), true);
    cSmall.generateTexture('coin_sm', 28, 28);
    cSmall.destroy();

    // Heart / life icon
    const heart = this.make.graphics({ add: false });
    heart.fillStyle(0xF44336, 1);
    heart.fillCircle(10, 10, 10);
    heart.fillCircle(26, 10, 10);
    heart.fillPoints([
      new Phaser.Math.Vector2(0, 14),
      new Phaser.Math.Vector2(18, 38),
      new Phaser.Math.Vector2(36, 14)
    ], true);
    heart.generateTexture('heart', 36, 38);
    heart.destroy();

    // Pause icon
    const pause = this.make.graphics({ add: false });
    pause.fillStyle(0xFFFFFF, 0.9);
    pause.fillRoundedRect(0, 0, 14, 44, 4);
    pause.fillRoundedRect(22, 0, 14, 44, 4);
    pause.generateTexture('pause_icon', 36, 44);
    pause.destroy();
  }

  // ── Glow particle ─────────────────────────────────────────────────────────
  _genParticle() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xFFFFFF, 1);
    g.fillCircle(6, 6, 6);
    g.generateTexture('particle', 12, 12);
    g.destroy();
  }

  // ── All playable characters ───────────────────────────────────────────────
  _genCharacters() {
    this._genCharPup();
    this._genCharCat();
    this._genCharDino();
    this._genCharRobot();
    this._genCharUnicorn();
    this._genCharAlien();
    this._genCharPhoenix();
    // Puppy costumes
    this._genCharSuperPup();
    this._genCharPiratePup();
    this._genCharWizardPup();
    this._genCharChefPup();
    this._genCharPrincessPup();
    this._genCharCowboyPup();
  }

  // 1. Space Pup (default — reuse existing puppy_default texture)
  _genCharPup() {
    // Already generated as 'puppy_default' — just alias
    // We'll reference it as 'char_pup' by copying
    const g = this.make.graphics({ add: false });
    this._drawPuppy(g, 0xFFD54F, 0xFFB74D, 0x5C6BC0);
    g.generateTexture('char_pup', 90, 110);
    g.destroy();
  }

  // 2. Ninja Cat (50 coins)
  _genCharCat() {
    const g = this.make.graphics({ add: false });
    // Rocket exhaust
    g.fillStyle(0xFF6B35, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // Rocket pack (dark)
    g.fillStyle(0x212121, 1); g.fillRoundedRect(24, 68, 42, 26, 6);
    g.fillStyle(0x37474F, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Body (black cat)
    g.fillStyle(0x212121, 1); g.fillCircle(45, 44, 33);
    // Pointy ears
    g.fillStyle(0x212121, 1);
    g.fillTriangle(18, 24, 10, 2, 32, 18);
    g.fillTriangle(72, 24, 80, 2, 58, 18);
    g.fillStyle(0xF48FB1, 1);
    g.fillTriangle(20, 21, 14, 7, 29, 17);
    g.fillTriangle(70, 21, 76, 7, 61, 17);
    // Ninja mask (red band across eyes)
    g.fillStyle(0xC62828, 1); g.fillRect(18, 34, 54, 16);
    g.fillStyle(0xD32F2F, 1); g.fillRect(18, 34, 54, 4);
    // Eyes (fierce white slits)
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(31, 42, 12, 8);
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(59, 42, 12, 8);
    g.fillStyle(0x000000, 1); g.fillEllipse(31, 42, 6, 7);
    g.fillStyle(0x000000, 1); g.fillEllipse(59, 42, 6, 7);
    // Small nose
    g.fillStyle(0xF48FB1, 1); g.fillEllipse(45, 54, 8, 6);
    // Ninja star decoration
    g.fillStyle(0xFFD700, 1);
    g.fillPoints(this._starPoints(45, 88, 7, 3, 4), true);
    // Whiskers
    g.lineStyle(1.5, 0x546E7A, 0.8);
    g.lineBetween(20, 52, 38, 55); g.lineBetween(20, 58, 38, 57);
    g.lineBetween(70, 52, 52, 55); g.lineBetween(70, 58, 52, 57);
    g.generateTexture('char_cat', 90, 110);
    g.destroy();
  }

  // 3. T-Rex Dino (100 coins)
  _genCharDino() {
    const g = this.make.graphics({ add: false });
    // Rocket flame
    g.fillStyle(0xFF6B35, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // Dino rocket pack
    g.fillStyle(0x1B5E20, 1); g.fillRoundedRect(24, 68, 42, 26, 6);
    g.fillStyle(0x37474F, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Body (big round dino head)
    g.fillStyle(0x4CAF50, 1); g.fillCircle(45, 44, 34);
    // Belly (lighter)
    g.fillStyle(0xA5D6A7, 1); g.fillEllipse(45, 52, 36, 28);
    // Dino spikes on top
    g.fillStyle(0x2E7D32, 1);
    g.fillTriangle(22, 18, 18, 2,  26, 14);
    g.fillTriangle(35, 12, 31, -2, 39, 10);
    g.fillTriangle(48, 10, 44, -4, 52, 8);
    g.fillTriangle(61, 13, 57, 0,  65, 11);
    // Eyes (big & cute)
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(32, 36, 11);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(58, 36, 11);
    g.fillStyle(0x1A237E, 1); g.fillCircle(33, 37, 7);
    g.fillStyle(0x1A237E, 1); g.fillCircle(59, 37, 7);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(35, 35, 3); g.fillCircle(61, 35, 3);
    // Big dino smile with teeth
    g.fillStyle(0xC62828, 1); g.fillEllipse(45, 56, 26, 14);
    g.fillStyle(0xFFFFFF, 1);
    g.fillRect(33, 52, 6, 8); g.fillRect(42, 52, 6, 8); g.fillRect(51, 52, 6, 8);
    // Tiny arms
    g.fillStyle(0x4CAF50, 1);
    g.fillEllipse(14, 58, 16, 10); g.fillEllipse(76, 58, 16, 10);
    g.generateTexture('char_dino', 90, 110);
    g.destroy();
  }

  // 4. Robot (150 coins)
  _genCharRobot() {
    const g = this.make.graphics({ add: false });
    // Rocket flame
    g.fillStyle(0xFF6B35, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0x00E5FF, 1); g.fillEllipse(45, 101, 14, 9); // blue flame
    // Rocket pack
    g.fillStyle(0x546E7A, 1); g.fillRoundedRect(24, 68, 42, 26, 4);
    g.fillStyle(0x00BCD4, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Robot body (square head)
    g.fillStyle(0x90A4AE, 1); g.fillRoundedRect(12, 14, 66, 56, 10);
    // Metallic sheen
    g.fillStyle(0xCFD8DC, 0.5); g.fillRoundedRect(16, 16, 58, 20, 8);
    // Bolts at corners
    g.fillStyle(0x546E7A, 1);
    g.fillCircle(18, 22, 4); g.fillCircle(72, 22, 4);
    g.fillCircle(18, 62, 4); g.fillCircle(72, 62, 4);
    // Antenna
    g.fillStyle(0x546E7A, 1); g.fillRect(42, 4, 6, 12);
    g.fillStyle(0xFF1744, 1); g.fillCircle(45, 4, 6);
    // Eyes (LED panels)
    g.fillStyle(0x0D0D0D, 1); g.fillRoundedRect(18, 30, 22, 16, 4);
    g.fillStyle(0x0D0D0D, 1); g.fillRoundedRect(50, 30, 22, 16, 4);
    g.fillStyle(0x00E5FF, 1); g.fillRoundedRect(20, 32, 18, 12, 3);
    g.fillStyle(0x00E5FF, 1); g.fillRoundedRect(52, 32, 18, 12, 3);
    g.fillStyle(0xFFFFFF, 0.4); g.fillCircle(24, 35, 3); g.fillCircle(56, 35, 3);
    // Digital mouth (LED dots)
    g.fillStyle(0x0D0D0D, 1); g.fillRoundedRect(22, 54, 46, 10, 3);
    g.fillStyle(0x00E5FF, 1);
    for (let i = 0; i < 7; i++) g.fillRect(25 + i * 6, 57, 4, 4);
    // Heart on chest
    g.fillStyle(0xFF4081, 1);
    g.fillCircle(38, 80, 7); g.fillCircle(52, 80, 7);
    g.fillPoints([
      new Phaser.Math.Vector2(31, 83),
      new Phaser.Math.Vector2(45, 94),
      new Phaser.Math.Vector2(59, 83)
    ], true);
    g.generateTexture('char_robot', 90, 110);
    g.destroy();
  }

  // 5. Unicorn Princess (200 coins)
  _genCharUnicorn() {
    const g = this.make.graphics({ add: false });
    // Sparkly rocket flame (rainbow)
    g.fillStyle(0xFF80AB, 1); g.fillEllipse(45, 105, 28, 18);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 16, 10);
    // Rocket pack (pink)
    g.fillStyle(0xEC407A, 1); g.fillRoundedRect(24, 68, 42, 26, 6);
    g.fillStyle(0xF48FB1, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Rainbow mane (arched behind head)
    const maneColors = [0xFF1744, 0xFF9100, 0xFFD740, 0x00E676, 0x40C4FF, 0xE040FB];
    maneColors.forEach((c, i) => {
      g.fillStyle(c, 1);
      g.fillEllipse(12 + i * 2, 30 - i * 2, 22 - i * 2, 48 - i * 3);
    });
    // White horse head
    g.fillStyle(0xFCE4EC, 1); g.fillCircle(47, 44, 32);
    // Rainbow horn
    const hornColors2 = [0xFF1744, 0xFF9100, 0xFFD740, 0x00E676, 0x40C4FF];
    hornColors2.forEach((c, i) => {
      g.fillStyle(c, 1);
      g.fillTriangle(40 + i * 2, 16 - i * 3, 45, 2, 50 - i * 2, 16 - i * 3);
    });
    // Stars around horn
    g.fillStyle(0xFFD700, 1);
    [[22, 10], [68, 12], [18, 30], [72, 28]].forEach(([x, y]) => {
      g.fillPoints(this._starPoints(x, y, 5, 2, 5), true);
    });
    // Eyes (big dreamy)
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(34, 40, 16, 18);
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(58, 40, 16, 18);
    g.fillStyle(0x6A1B9A, 1); g.fillCircle(35, 41, 7);
    g.fillStyle(0x6A1B9A, 1); g.fillCircle(59, 41, 7);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(37, 39, 3); g.fillCircle(61, 39, 3);
    // Lashes
    g.lineStyle(2, 0x880E4F, 1);
    g.lineBetween(28, 33, 24, 29); g.lineBetween(31, 32, 29, 27); g.lineBetween(35, 32, 35, 27);
    g.lineBetween(52, 32, 50, 27); g.lineBetween(56, 32, 56, 27); g.lineBetween(60, 33, 64, 29);
    // Pink snout
    g.fillStyle(0xF48FB1, 1); g.fillEllipse(47, 56, 20, 13);
    g.fillStyle(0xE91E63, 1); g.fillCircle(41, 56, 3); g.fillCircle(53, 56, 3);
    // Smile
    g.lineStyle(2, 0xC2185B, 1);
    g.beginPath(); g.arc(47, 56, 7, 0.2, Math.PI - 0.2, false); g.strokePath();
    // Blush hearts
    g.fillStyle(0xFF80AB, 0.55);
    g.fillCircle(24, 50, 8); g.fillCircle(70, 50, 8);
    g.generateTexture('char_unicorn', 90, 110);
    g.destroy();
  }

  // 6. Alien Buddy (250 coins)
  _genCharAlien() {
    const g = this.make.graphics({ add: false });
    // Rocket flame (green)
    g.fillStyle(0x00E676, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // Rocket pack (purple)
    g.fillStyle(0x4A148C, 1); g.fillRoundedRect(24, 68, 42, 26, 6);
    g.fillStyle(0x7B1FA2, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Antenna
    g.fillStyle(0x4A148C, 1); g.fillRect(35, 4, 5, 16); g.fillRect(54, 6, 5, 14);
    g.fillStyle(0xFF1744, 1); g.fillCircle(37, 4, 6);
    g.fillStyle(0xFFD700, 1); g.fillCircle(56, 6, 5);
    // Alien head (oval, large)
    g.fillStyle(0x00C853, 1); g.fillEllipse(45, 44, 68, 60);
    // Head shine
    g.fillStyle(0x69F0AE, 0.3); g.fillEllipse(35, 26, 28, 16);
    // HUGE eyes (black with coloured pupils)
    g.fillStyle(0x0D0D0D, 1); g.fillEllipse(28, 38, 24, 28);
    g.fillStyle(0x0D0D0D, 1); g.fillEllipse(62, 38, 24, 28);
    g.fillStyle(0x40C4FF, 1); g.fillCircle(28, 39, 9);
    g.fillStyle(0xFF4081, 1); g.fillCircle(62, 39, 9);
    g.fillStyle(0x000000, 1); g.fillCircle(28, 39, 5); g.fillCircle(62, 39, 5);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(30, 37, 3); g.fillCircle(64, 37, 3);
    // Small mouth (big grin)
    g.fillStyle(0x00691A, 1); g.fillEllipse(45, 60, 30, 14);
    g.fillStyle(0xFFFFFF, 1);
    g.fillRect(34, 57, 7, 7); g.fillRect(44, 55, 7, 7); g.fillRect(54, 57, 7, 7);
    // Small ears/bumps
    g.fillStyle(0x00C853, 1); g.fillCircle(12, 44, 8); g.fillCircle(78, 44, 8);
    g.fillStyle(0x69F0AE, 0.4); g.fillCircle(12, 44, 4); g.fillCircle(78, 44, 4);
    g.generateTexture('char_alien', 90, 110);
    g.destroy();
  }

  // 7. Phoenix Fire Bird (350 coins)
  _genCharPhoenix() {
    const g = this.make.graphics({ add: false });
    // Fire tail (bottom flames)
    g.fillStyle(0xFF6D00, 1); g.fillEllipse(30, 105, 20, 28);
    g.fillStyle(0xFF9100, 1); g.fillEllipse(45, 108, 18, 24);
    g.fillStyle(0xFFD740, 1); g.fillEllipse(60, 105, 20, 28);
    g.fillStyle(0xFF1744, 1); g.fillEllipse(22, 100, 14, 22);
    g.fillStyle(0xFF1744, 1); g.fillEllipse(68, 100, 14, 22);
    // Wing left
    g.fillStyle(0xFF6D00, 1);
    g.fillEllipse(10, 50, 28, 60);
    g.fillStyle(0xFF9100, 1); g.fillEllipse(14, 52, 18, 48);
    g.fillStyle(0xFFD740, 1); g.fillEllipse(17, 52, 10, 38);
    // Wing right
    g.fillStyle(0xFF6D00, 1);
    g.fillEllipse(80, 50, 28, 60);
    g.fillStyle(0xFF9100, 1); g.fillEllipse(76, 52, 18, 48);
    g.fillStyle(0xFFD740, 1); g.fillEllipse(73, 52, 10, 38);
    // Body
    g.fillStyle(0xE53935, 1); g.fillEllipse(45, 55, 46, 58);
    g.fillStyle(0xFF8F00, 1); g.fillEllipse(45, 58, 30, 36);
    // Crown of feathers on head
    g.fillStyle(0xFF6D00, 1);
    g.fillTriangle(30, 20, 24, 2,  38, 16);
    g.fillTriangle(45, 14, 41, -2, 49, 12);
    g.fillTriangle(60, 20, 52, 16, 66, 2);
    g.fillStyle(0xFFD740, 1);
    g.fillTriangle(31, 19, 26, 5,  36, 15);
    g.fillTriangle(45, 13, 42, 1,  48, 11);
    g.fillTriangle(59, 19, 54, 15, 64, 5);
    // Head
    g.fillStyle(0xFF7043, 1); g.fillCircle(45, 36, 22);
    // Beak
    g.fillStyle(0xFFD740, 1);
    g.fillTriangle(35, 44, 45, 40, 35, 52);
    // Eyes (fierce golden)
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(36, 33, 8);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(54, 33, 8);
    g.fillStyle(0xFF6F00, 1); g.fillCircle(37, 34, 5);
    g.fillStyle(0xFF6F00, 1); g.fillCircle(55, 34, 5);
    g.fillStyle(0x000000, 1); g.fillCircle(37, 34, 3); g.fillCircle(55, 34, 3);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(38, 33, 2); g.fillCircle(56, 33, 2);
    // Glowing sparkles
    g.fillStyle(0xFFD700, 0.8);
    [[20, 22], [70, 18], [15, 60], [75, 58], [45, 8]].forEach(([x, y]) => {
      g.fillPoints(this._starPoints(x, y, 5, 2, 4), true);
    });
    g.generateTexture('char_phoenix', 90, 110);
    g.destroy();
  }

  // ── Puppy Costume Characters ──────────────────────────────────────────────

  // 8. Superhero Pup (80 coins)
  _genCharSuperPup() {
    const g = this.make.graphics({ add: false });
    // Cape (behind body, drawn first)
    g.fillStyle(0xE53935, 1);
    g.fillTriangle(18, 45, 10, 100, 45, 75);
    g.fillTriangle(72, 45, 80, 100, 45, 75);
    g.fillStyle(0xFFD700, 1);
    g.fillRect(36, 45, 18, 4); // cape collar
    // Rocket flame
    g.fillStyle(0xFF6B35, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // Body (blue suit)
    g.fillStyle(0x1565C0, 1); g.fillRoundedRect(22, 60, 46, 36, 8);
    // Belt
    g.fillStyle(0xFFD700, 1); g.fillRect(22, 80, 46, 8);
    g.fillStyle(0xFFA000, 1); g.fillRoundedRect(38, 78, 14, 12, 3);
    // "S" symbol on chest
    g.fillStyle(0xFFD700, 1); g.fillRoundedRect(36, 62, 18, 16, 4);
    g.fillStyle(0x1565C0, 1);
    g.fillRect(38, 64, 6, 4); g.fillRect(42, 68, 6, 4); g.fillRect(38, 72, 6, 4);
    // Puppy head (blue mask)
    g.fillStyle(0xFFD54F, 1); g.fillCircle(45, 36, 28);
    // Ears
    g.fillStyle(0xFFB74D, 1);
    g.fillTriangle(20, 20, 14, 2, 32, 16);
    g.fillTriangle(70, 20, 76, 2, 58, 16);
    g.fillStyle(0xF48FB1, 1);
    g.fillTriangle(22, 18, 16, 6, 28, 15);
    g.fillTriangle(68, 18, 74, 6, 62, 15);
    // Red superhero mask
    g.fillStyle(0xE53935, 1);
    g.fillEllipse(31, 32, 16, 10); g.fillEllipse(59, 32, 16, 10);
    g.fillRect(31, 28, 28, 6);
    // Eyes through mask
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(31, 33, 6); g.fillCircle(59, 33, 6);
    g.fillStyle(0x0D47A1, 1); g.fillCircle(31, 33, 4); g.fillCircle(59, 33, 4);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(33, 32, 2); g.fillCircle(61, 32, 2);
    // Snout
    g.fillStyle(0xFFCC80, 1); g.fillEllipse(45, 46, 18, 12);
    g.fillStyle(0xFF8A65, 1); g.fillEllipse(45, 46, 8, 6);
    // Heroic smile
    g.lineStyle(2, 0xBF360C, 1);
    g.beginPath(); g.arc(45, 47, 7, 0.2, Math.PI-0.2, false); g.strokePath();
    // Star sparkles
    g.fillStyle(0xFFD700, 0.9);
    [[14, 14], [76, 10], [8, 55]].forEach(([x, y]) =>
      g.fillPoints(this._starPoints(x, y, 5, 2, 5), true));
    g.generateTexture('char_super', 90, 110);
    g.destroy();
  }

  // 9. Pirate Pup (100 coins)
  _genCharPiratePup() {
    const g = this.make.graphics({ add: false });
    // Rocket flame
    g.fillStyle(0xFF6B35, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // Rocket pack (wood-brown)
    g.fillStyle(0x5D4037, 1); g.fillRoundedRect(24, 68, 42, 26, 6);
    g.fillStyle(0x37474F, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Striped shirt on body
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(45, 72, 40, 24);
    for (let i = 0; i < 4; i++) {
      g.fillStyle(0xE53935, 1); g.fillRect(26, 62 + i * 6, 38, 3);
    }
    // Puppy head (tan)
    g.fillStyle(0xFFCC80, 1); g.fillCircle(45, 36, 28);
    // Ears (floppy pirate style)
    g.fillStyle(0xFFB74D, 1);
    g.fillTriangle(18, 22, 10, 2, 30, 18); g.fillTriangle(72, 22, 80, 2, 60, 18);
    g.fillStyle(0xF48FB1, 1);
    g.fillTriangle(20, 20, 14, 6, 26, 17); g.fillTriangle(70, 20, 76, 6, 64, 17);
    // Pirate hat (black)
    g.fillStyle(0x212121, 1);
    g.fillRect(18, 8, 54, 22);
    g.fillRoundedRect(14, 20, 62, 14, 6);
    // Skull on hat
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(45, 14, 8);
    g.fillStyle(0x212121, 1); g.fillCircle(42, 12, 2); g.fillCircle(48, 12, 2);
    g.fillRect(41, 16, 8, 2);
    g.fillStyle(0xFFFFFF, 1); g.fillRect(40, 19, 4, 3); g.fillRect(46, 19, 4, 3);
    // Eye patch (left)
    g.fillStyle(0x212121, 1); g.fillEllipse(31, 34, 16, 12);
    g.lineStyle(2, 0x212121, 1); g.lineBetween(24, 30, 38, 30);
    // Normal right eye
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(59, 34, 7);
    g.fillStyle(0x4E342E, 1); g.fillCircle(59, 34, 4);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(61, 33, 2);
    // Gold earring
    g.lineStyle(2.5, 0xFFD700, 1); g.strokeCircle(16, 40, 5);
    // Snout
    g.fillStyle(0xFFCC80, 1); g.fillEllipse(45, 46, 18, 12);
    g.fillStyle(0xBF360C, 1); g.fillEllipse(45, 46, 7, 6);
    // Gold tooth smile
    g.lineStyle(2, 0x5D4037, 1);
    g.beginPath(); g.arc(45, 47, 8, 0.2, Math.PI-0.2, false); g.strokePath();
    g.fillStyle(0xFFD700, 1); g.fillRect(44, 47, 5, 5);
    // Treasure coins
    g.fillStyle(0xFFD700, 1);
    [[72, 70], [78, 80]].forEach(([x, y]) => g.fillCircle(x, y, 5));
    g.generateTexture('char_pirate', 90, 110);
    g.destroy();
  }

  // 10. Wizard Pup (130 coins)
  _genCharWizardPup() {
    const g = this.make.graphics({ add: false });
    // Magic flame (purple!)
    g.fillStyle(0xAB47BC, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xE040FB, 1); g.fillEllipse(45, 101, 14, 9);
    // Wizard robe body
    g.fillStyle(0x4A148C, 1); g.fillRoundedRect(18, 62, 54, 36, 8);
    // Stars on robe
    g.fillStyle(0xFFD700, 0.8);
    [[28, 72], [58, 68], [38, 86], [62, 82]].forEach(([x, y]) =>
      g.fillPoints(this._starPoints(x, y, 5, 2, 5), true));
    // Rocket nozzles
    g.fillStyle(0x37474F, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Puppy head (light purple)
    g.fillStyle(0xE1BEE7, 1); g.fillCircle(45, 36, 28);
    // Ears
    g.fillStyle(0xCE93D8, 1);
    g.fillTriangle(18, 22, 10, 4, 30, 18); g.fillTriangle(72, 22, 80, 4, 60, 18);
    g.fillStyle(0xF48FB1, 1);
    g.fillTriangle(20, 20, 14, 8, 26, 17); g.fillTriangle(70, 20, 76, 8, 64, 17);
    // Tall wizard hat
    g.fillStyle(0x4A148C, 1);
    g.fillTriangle(25, 24, 45, -14, 65, 24);
    g.fillRoundedRect(20, 20, 50, 12, 4);
    // Hat stars
    g.fillStyle(0xFFD700, 0.9);
    [[38, 10], [52, 4], [44, 16]].forEach(([x, y]) =>
      g.fillPoints(this._starPoints(x, y, 4, 1.5, 5), true));
    // Hat band
    g.fillStyle(0x7B1FA2, 1); g.fillRect(20, 22, 50, 5);
    // Magic gem on band
    g.fillStyle(0xE040FB, 1); g.fillCircle(45, 24, 4);
    g.fillStyle(0xFFFFFF, 0.6); g.fillCircle(44, 23, 2);
    // Eyes (sparkly purple)
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(33, 34, 8); g.fillCircle(57, 34, 8);
    g.fillStyle(0x6A1B9A, 1); g.fillCircle(34, 34, 5); g.fillCircle(58, 34, 5);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(35, 33, 2); g.fillCircle(59, 33, 2);
    // Snout
    g.fillStyle(0xF8BBD9, 1); g.fillEllipse(45, 46, 16, 11);
    g.fillStyle(0xF48FB1, 1); g.fillEllipse(45, 46, 7, 5);
    // Wise smile
    g.lineStyle(2, 0xAD1457, 1);
    g.beginPath(); g.arc(45, 47, 7, 0.3, Math.PI-0.3, false); g.strokePath();
    // Magic wand
    g.fillStyle(0x4A148C, 1); g.fillRect(68, 62, 4, 28);
    g.fillStyle(0xFFD700, 1); g.fillPoints(this._starPoints(70, 60, 8, 3, 5), true);
    // Floating sparkles
    g.fillStyle(0xE040FB, 0.8);
    [[12, 50], [80, 46], [16, 30]].forEach(([x, y]) =>
      g.fillPoints(this._starPoints(x, y, 5, 2, 4), true));
    g.generateTexture('char_wizard', 90, 110);
    g.destroy();
  }

  // 11. Chef Pup (150 coins)
  _genCharChefPup() {
    const g = this.make.graphics({ add: false });
    // Flame (orange - cooking fire!)
    g.fillStyle(0xFF6B35, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // White apron
    g.fillStyle(0xFFFFFF, 1); g.fillRoundedRect(22, 60, 46, 38, 6);
    g.fillStyle(0xE0E0E0, 0.5); g.fillRect(22, 74, 46, 2); // apron pocket line
    // Apron pocket
    g.fillStyle(0xBDBDBD, 0.4); g.fillRoundedRect(30, 78, 20, 14, 4);
    // Rocket nozzles
    g.fillStyle(0x37474F, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Wooden spoon in pocket
    g.fillStyle(0x8D6E63, 1); g.fillRect(44, 76, 4, 18); g.fillEllipse(46, 75, 10, 8);
    // Puppy head (warm cream)
    g.fillStyle(0xFFF9C4, 1); g.fillCircle(45, 36, 28);
    // Ears
    g.fillStyle(0xFFE082, 1);
    g.fillTriangle(18, 22, 10, 4, 30, 18); g.fillTriangle(72, 22, 80, 4, 60, 18);
    g.fillStyle(0xFFCC80, 1);
    g.fillTriangle(20, 20, 14, 8, 26, 17); g.fillTriangle(70, 20, 76, 8, 64, 17);
    // Tall chef hat (white)
    g.fillStyle(0xFFFFFF, 1);
    g.fillEllipse(45, 10, 40, 22); // poofy top
    g.fillRect(28, 8, 34, 20);
    g.fillStyle(0xF5F5F5, 1); g.fillRect(28, 26, 34, 4); // hat band
    // Chef hat folds
    g.lineStyle(1, 0xE0E0E0, 0.6);
    g.lineBetween(36, 4, 36, 26); g.lineBetween(45, 2, 45, 26); g.lineBetween(54, 4, 54, 26);
    // Eyes (happy, round)
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(32, 34, 8); g.fillCircle(58, 34, 8);
    g.fillStyle(0x3E2723, 1); g.fillCircle(32, 34, 5); g.fillCircle(58, 34, 5);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(34, 33, 2); g.fillCircle(60, 33, 2);
    // Rosy cheeks
    g.fillStyle(0xFF8A80, 0.4); g.fillEllipse(20, 42, 14, 8); g.fillEllipse(70, 42, 14, 8);
    // Snout
    g.fillStyle(0xFFCC80, 1); g.fillEllipse(45, 46, 18, 12);
    g.fillStyle(0xFF8A65, 1); g.fillEllipse(45, 46, 8, 6);
    // Big happy smile
    g.lineStyle(2.5, 0xBF360C, 1);
    g.beginPath(); g.arc(45, 48, 9, 0.1, Math.PI-0.1, false); g.strokePath();
    // Food stains on apron
    g.fillStyle(0xFF8F00, 0.5); g.fillCircle(38, 68, 4); g.fillCircle(54, 72, 3);
    g.fillStyle(0xE53935, 0.4); g.fillCircle(50, 66, 3);
    // Steam/cooking emoji
    g.lineStyle(2, 0xB0BEC5, 0.6);
    g.beginPath(); g.arc(76, 72, 4, Math.PI, 0, false); g.strokePath();
    g.beginPath(); g.arc(76, 64, 4, Math.PI, 0, true); g.strokePath();
    g.generateTexture('char_chef', 90, 110);
    g.destroy();
  }

  // 12. Princess Pup (180 coins)
  _genCharPrincessPup() {
    const g = this.make.graphics({ add: false });
    // Sparkly pink flame
    g.fillStyle(0xFF80AB, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFF4081, 1); g.fillEllipse(45, 101, 14, 9);
    // Princess dress (layered)
    g.fillStyle(0xF48FB1, 1); g.fillEllipse(45, 85, 68, 44);
    g.fillStyle(0xF06292, 1); g.fillEllipse(45, 90, 52, 32);
    g.fillStyle(0xEC407A, 1); g.fillEllipse(45, 95, 38, 22);
    // Dress details — white ruffles
    g.fillStyle(0xFFFFFF, 0.4);
    g.fillEllipse(45, 80, 62, 12); g.fillEllipse(45, 88, 46, 10);
    // Pearl necklace
    g.fillStyle(0xFFFFFF, 1);
    for (let i = 0; i < 7; i++) g.fillCircle(30 + i * 5, 65, 3);
    // Rocket nozzles
    g.fillStyle(0xAD1457, 1); g.fillEllipse(34, 100, 10, 7); g.fillEllipse(56, 100, 10, 7);
    // Puppy head (soft pink)
    g.fillStyle(0xFCE4EC, 1); g.fillCircle(45, 34, 28);
    // Fluffy ears
    g.fillStyle(0xF8BBD9, 1);
    g.fillCircle(20, 22, 12); g.fillCircle(70, 22, 12);
    g.fillStyle(0xF48FB1, 1);
    g.fillCircle(20, 22, 7); g.fillCircle(70, 22, 7);
    // Diamond crown
    g.fillStyle(0xFFD700, 1);
    g.fillRect(24, 10, 42, 14);
    g.fillTriangle(24, 10, 30, -2, 36, 10);
    g.fillTriangle(39, 10, 45, -6, 51, 10);
    g.fillTriangle(54, 10, 60, -2, 66, 10);
    // Crown gems
    g.fillStyle(0xE040FB, 1); g.fillCircle(33, 6, 4);
    g.fillStyle(0x00E5FF, 1); g.fillCircle(45, 2, 5);
    g.fillStyle(0xE53935, 1); g.fillCircle(57, 6, 4);
    // Gem shine
    g.fillStyle(0xFFFFFF, 0.6); g.fillCircle(32, 5, 2); g.fillCircle(44, 1, 2); g.fillCircle(56, 5, 2);
    // Big dreamy eyes
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(32, 32, 16, 20); g.fillEllipse(58, 32, 16, 20);
    g.fillStyle(0xAD1457, 1); g.fillCircle(32, 33, 7); g.fillCircle(58, 33, 7);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(34, 31, 3); g.fillCircle(60, 31, 3);
    // Lashes
    g.lineStyle(2, 0x880E4F, 1);
    g.lineBetween(26, 25, 22, 20); g.lineBetween(29, 24, 27, 19); g.lineBetween(33, 23, 32, 18);
    g.lineBetween(57, 23, 56, 18); g.lineBetween(61, 24, 63, 19); g.lineBetween(64, 25, 68, 20);
    // Pink snout
    g.fillStyle(0xF8BBD9, 1); g.fillEllipse(45, 46, 18, 12);
    g.fillStyle(0xF48FB1, 1); g.fillCircle(40, 46, 4); g.fillCircle(50, 46, 4);
    // Sweet smile
    g.lineStyle(2, 0xC2185B, 1);
    g.beginPath(); g.arc(45, 47, 7, 0.2, Math.PI-0.2, false); g.strokePath();
    // Floating hearts
    g.fillStyle(0xFF4081, 0.7);
    [[12, 20], [78, 16], [82, 50]].forEach(([x, y]) => {
      g.fillCircle(x-3, y, 4); g.fillCircle(x+3, y, 4);
      g.fillPoints([new Phaser.Math.Vector2(x-6, y+2), new Phaser.Math.Vector2(x, y+9), new Phaser.Math.Vector2(x+6, y+2)], true);
    });
    // Star sparkles
    g.fillStyle(0xFFD700, 0.9);
    [[10, 50], [80, 46]].forEach(([x, y]) =>
      g.fillPoints(this._starPoints(x, y, 5, 2, 5), true));
    g.generateTexture('char_princess', 90, 110);
    g.destroy();
  }

  // 13. Cowboy Pup (120 coins)
  _genCharCowboyPup() {
    const g = this.make.graphics({ add: false });
    // Flame (dusty orange)
    g.fillStyle(0xFF8F00, 1); g.fillEllipse(45, 105, 26, 16);
    g.fillStyle(0xFFD700, 1); g.fillEllipse(45, 101, 14, 9);
    // Denim jacket/shirt body
    g.fillStyle(0x1565C0, 1); g.fillRoundedRect(20, 60, 50, 38, 6);
    g.fillStyle(0x0D47A1, 1); g.fillRect(20, 60, 50, 6); // collar
    // Shirt pocket
    g.fillStyle(0x1976D2, 1); g.fillRoundedRect(30, 70, 14, 12, 3);
    // Sheriff star badge
    g.fillStyle(0xFFD700, 1); g.fillPoints(this._starPoints(50, 74, 9, 4, 6), true);
    g.fillStyle(0xFFA000, 1); g.fillCircle(50, 74, 4);
    // Rocket nozzles
    g.fillStyle(0x37474F, 1); g.fillEllipse(34, 96, 12, 8); g.fillEllipse(56, 96, 12, 8);
    // Red bandana around neck
    g.fillStyle(0xE53935, 1);
    g.fillTriangle(30, 62, 60, 62, 45, 76);
    g.fillRect(20, 58, 50, 8);
    g.fillStyle(0xC62828, 1);
    g.fillPoints(this._starPoints(30, 66, 3, 1, 5), true);
    g.fillPoints(this._starPoints(60, 66, 3, 1, 5), true);
    // Puppy head (warm brown)
    g.fillStyle(0xFFCC80, 1); g.fillCircle(45, 34, 28);
    // Floppy ears
    g.fillStyle(0xFFB74D, 1);
    g.fillEllipse(18, 28, 14, 32); g.fillEllipse(72, 28, 14, 32);
    g.fillStyle(0xFFCC80, 0.6);
    g.fillEllipse(18, 28, 8, 22); g.fillEllipse(72, 28, 8, 22);
    // Brown cowboy hat
    g.fillStyle(0x5D4037, 1);
    g.fillEllipse(45, 10, 72, 16); // wide brim
    g.fillRect(28, 4, 34, 14);     // crown
    g.fillEllipse(45, 4, 36, 12);  // crown top
    // Hat band
    g.fillStyle(0xFFD700, 1); g.fillRect(28, 14, 34, 4);
    // Hat band buckle
    g.fillStyle(0xFFA000, 1); g.fillRoundedRect(42, 13, 6, 6, 1);
    // Eyes (friendly, squinting)
    g.fillStyle(0xFFFFFF, 1); g.fillEllipse(32, 34, 16, 12); g.fillEllipse(58, 34, 16, 12);
    g.fillStyle(0x4E342E, 1); g.fillCircle(32, 34, 5); g.fillCircle(58, 34, 5);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(34, 33, 2); g.fillCircle(60, 33, 2);
    // Snout
    g.fillStyle(0xFFCC80, 1); g.fillEllipse(45, 46, 18, 12);
    g.fillStyle(0xFF7043, 1); g.fillEllipse(45, 46, 8, 6);
    // Big grin
    g.lineStyle(2.5, 0x5D4037, 1);
    g.beginPath(); g.arc(45, 47, 9, 0.1, Math.PI-0.1, false); g.strokePath();
    // Freckles
    g.fillStyle(0xFFB74D, 0.6);
    g.fillCircle(34, 44, 2); g.fillCircle(30, 42, 2); g.fillCircle(56, 44, 2); g.fillCircle(60, 42, 2);
    // Lasso rope
    g.lineStyle(2.5, 0xA1887F, 1);
    g.strokeCircle(78, 72, 8);
    g.lineBetween(78, 80, 78, 95);
    g.generateTexture('char_cowboy', 90, 110);
    g.destroy();
  }

  // ── Power-up tokens ───────────────────────────────────────────────────────
  _genPowerUps() {
    const items = [
      { key: 'pu_shield', inner: 0x42A5F5, outer: 0x1565C0, symbol: '🛡' },
      { key: 'pu_magnet', inner: 0xAB47BC, outer: 0x6A1B9A, symbol: '🧲' },
      { key: 'pu_slowmo', inner: 0x26C6DA, outer: 0x00838F, symbol: '🐌' },
      { key: 'pu_star',   inner: 0xFFD740, outer: 0xF57F17, symbol: '⭐' },
    ];
    items.forEach(item => {
      const g = this.make.graphics({ add: false });
      // Outer glow ring
      g.fillStyle(item.outer, 1);
      g.fillCircle(28, 28, 28);
      // Inner fill
      g.fillStyle(item.inner, 1);
      g.fillCircle(28, 28, 22);
      // Shine
      g.fillStyle(0xFFFFFF, 0.3);
      g.fillEllipse(20, 18, 16, 10);
      g.generateTexture(item.key, 56, 56);
      g.destroy();
    });
  }
}
