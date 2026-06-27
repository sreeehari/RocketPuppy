// Wraps localStorage for score, coins, skins, and daily rewards.
const StorageManager = {
  getHighScore()   { return parseInt(localStorage.getItem('rp_highscore') || '0'); },
  setHighScore(v)  { localStorage.setItem('rp_highscore', v); },

  getCoins()       { return parseInt(localStorage.getItem('rp_coins') || '0'); },
  addCoins(n)      {
    const c = this.getCoins() + n;
    localStorage.setItem('rp_coins', c);
    return c;
  },
  spendCoins(n) {
    const c = this.getCoins();
    if (c < n) return false;
    localStorage.setItem('rp_coins', c - n);
    return true;
  },

  getActiveSkin()  { return localStorage.getItem('rp_skin') || 'default'; },
  setActiveSkin(id){ localStorage.setItem('rp_skin', id); },

  isSkinOwned(id)  {
    if (id === 'default') return true;
    return localStorage.getItem('rp_skin_' + id) === '1';
  },
  unlockSkin(id)   { localStorage.setItem('rp_skin_' + id, '1'); },

  isDailyRewardAvailable() {
    const last = localStorage.getItem('rp_daily') || '';
    return last !== new Date().toDateString();
  },
  claimDailyReward(coins = 50) {
    if (!this.isDailyRewardAvailable()) return 0;
    localStorage.setItem('rp_daily', new Date().toDateString());
    return this.addCoins(coins);
  }
};

export default StorageManager;
