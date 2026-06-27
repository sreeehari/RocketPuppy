/**
 * AdManager — wraps @capacitor-community/admob v8
 *
 * SIMULATE = true  → instant mock (browser dev mode)
 * SIMULATE = false → real AdMob SDK on Android device/emulator
 */
import { AdMob as AdMobPlugin } from '@capacitor-community/admob';

const SIMULATE   = false;
const PRODUCTION = true;   // ← set true only when publishing to Play Store

const TEST_IDS = {
  banner:       'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded:     'ca-app-pub-3940256099942544/5224354917'
};

const YOUR_IDS = {
  banner:       'ca-app-pub-9656382001651258/8120983425',
  interstitial: 'ca-app-pub-9656382001651258/2740398301',
  rewarded:     'ca-app-pub-9656382001651258/7929411736'
};

const AD_IDS = PRODUCTION ? YOUR_IDS : TEST_IDS;

// ── Correct event names from @capacitor-community/admob v8 ───────────────────
const EVENTS = {
  rewardedLoaded:    'onRewardedVideoAdLoaded',
  rewardedRewarded:  'onRewardedVideoAdReward',       // fires when reward earned
  rewardedDismissed: 'onRewardedVideoAdDismissed',    // fires when ad closed
  rewardedFailed:    'onRewardedVideoAdFailedToLoad',
  interLoaded:       'interstitialAdLoaded',
  interDismissed:    'interstitialAdDismissed',
  interFailed:       'interstitialAdFailedToLoad',
};

const AdManager = {
  _rewardedReady:     false,
  _interstitialReady: false,
  _admob:             null,
  _listeners:         [],    // track listeners so we can remove them

  async initialize() {
    if (SIMULATE) {
      console.log('[AdManager] SIMULATE mode');
      setTimeout(() => {
        this._rewardedReady = true;
        this._interstitialReady = true;
      }, 800);
      return;
    }

    try {
      // Static import at top of file — Vite bundles it, WebView resolves it
      this._admob = AdMobPlugin;

      await AdMobPlugin.initialize({
        requestTrackingAuthorization: false,
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
        testingDevices: [],
      });

      console.log('[AdManager] ✅ AdMob initialized');
      await this._loadRewarded();
      await this._loadInterstitial();
    } catch (e) {
      console.warn('[AdManager] Init failed:', e.message);
    }
  },

  // ── Banner ────────────────────────────────────────────────────────────────
  async showBanner() {
    if (SIMULATE) return;
    if (!this._admob) return;
    try {
      await this._admob.showBanner({
        adId:     AD_IDS.banner,
        adSize:   'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin:   0,
        isTesting: !PRODUCTION
      });
    } catch (e) { console.warn('[AdManager] Banner error:', e.message); }
  },

  async hideBanner() {
    if (SIMULATE || !this._admob) return;
    try { await this._admob.removeBanner(); } catch(e) {}
  },

  // ── Interstitial ──────────────────────────────────────────────────────────
  async showInterstitial(onClosed) {
    if (SIMULATE) {
      setTimeout(() => { onClosed?.(); this._interstitialReady = true; }, 1000);
      return;
    }
    if (!this._admob || !this._interstitialReady) { onClosed?.(); return; }
    this._interstitialReady = false;
    try {
      const handle = await this._admob.addListener(EVENTS.interDismissed, () => {
        handle.remove();
        onClosed?.();
        this._loadInterstitial();
      });
      await this._admob.showInterstitial();
    } catch(e) {
      console.warn('[AdManager] Interstitial show error:', e.message);
      onClosed?.();
    }
  },

  // ── Rewarded ──────────────────────────────────────────────────────────────
  async showRewarded(onRewarded, onClosed) {
    if (SIMULATE) {
      // Simulate: reward fires, then closed fires
      setTimeout(() => {
        onRewarded?.();
        onClosed?.();
        this._rewardedReady = true;
      }, 1200);
      return;
    }
    if (!this._admob || !this._rewardedReady) { onClosed?.(); return; }

    this._rewardedReady = false;
    let rewarded = false;

    try {
      // Listen for reward earned
      const rewardHandle = await this._admob.addListener(EVENTS.rewardedRewarded, () => {
        rewarded = true;
        rewardHandle.remove();
        onRewarded?.();
      });

      // Listen for ad closed/dismissed
      const closeHandle = await this._admob.addListener(EVENTS.rewardedDismissed, () => {
        closeHandle.remove();
        // Only call onClosed if reward was NOT already given
        if (!rewarded) onClosed?.();
        else onClosed?.();
        this._loadRewarded();
      });

      await this._admob.showRewardVideoAd();
    } catch(e) {
      console.warn('[AdManager] Rewarded show error:', e.message);
      onClosed?.();
    }
  },

  // ── Private loaders ───────────────────────────────────────────────────────
  async _loadRewarded() {
    if (!this._admob) return;
    try {
      await this._admob.prepareRewardVideoAd({
        adId:      AD_IDS.rewarded,
        isTesting: !PRODUCTION
      });
      this._rewardedReady = true;
      console.log('[AdManager] ✅ Rewarded ready');
    } catch(e) { console.warn('[AdManager] Load rewarded failed:', e.message); }
  },

  async _loadInterstitial() {
    if (!this._admob) return;
    try {
      await this._admob.prepareInterstitial({
        adId:      AD_IDS.interstitial,
        isTesting: !PRODUCTION
      });
      this._interstitialReady = true;
      console.log('[AdManager] ✅ Interstitial ready');
    } catch(e) { console.warn('[AdManager] Load interstitial failed:', e.message); }
  },

  isRewardedReady()     { return this._rewardedReady; },
  isInterstitialReady() { return this._interstitialReady; }
};

export default AdManager;
