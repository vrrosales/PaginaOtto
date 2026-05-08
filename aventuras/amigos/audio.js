// audio.js — Sound synthesis for "Amigos del Camino"
// Gentle storytelling tones using Web Audio API

var AudioManager = (function () {
  function AudioManager() {
    this.ctx = null;
    this.unlocked = false;
  }

  AudioManager.prototype.unlock = function () {
    if (this.unlocked) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      var buf = this.ctx.createBuffer(1, 1, 22050);
      var src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
      this.unlocked = true;
    } catch (e) {}
  };

  AudioManager.prototype._tone = function (freq, duration, type, volume, delay) {
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.frequency.value = freq;
    osc.type = type || "sine";
    var t = this.ctx.currentTime + (delay || 0);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume || 0.25, t + 0.03);
    gain.gain.setValueAtTime(volume || 0.25, t + duration - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
  };

  // UI tap feedback
  AudioManager.prototype.tap = function () {
    this._tone(800, 0.1, "sine", 0.2);
  };

  // Kind choice selected — warm ascending
  AudioManager.prototype.kindChoice = function () {
    this._tone(392, 0.2, "sine", 0.18, 0);
    this._tone(494, 0.2, "sine", 0.18, 0.12);
    this._tone(587, 0.3, "sine", 0.2, 0.24);
  };

  // Outcome reveal — gentle storytelling chime
  AudioManager.prototype.outcome = function () {
    this._tone(523, 0.35, "triangle", 0.12, 0);
    this._tone(659, 0.35, "triangle", 0.12, 0.2);
    this._tone(784, 0.45, "triangle", 0.14, 0.4);
  };

  // Friendship star earned — sparkle
  AudioManager.prototype.starEarned = function () {
    this._tone(880, 0.12, "sine", 0.15, 0);
    this._tone(1109, 0.12, "sine", 0.15, 0.07);
    this._tone(1319, 0.2, "sine", 0.18, 0.14);
    this._tone(1760, 0.3, "sine", 0.12, 0.22);
  };

  // Celebration between milestones
  AudioManager.prototype.celebrate = function () {
    this._tone(523, 0.4, "triangle", 0.15, 0);
    this._tone(659, 0.4, "triangle", 0.15, 0.15);
    this._tone(784, 0.4, "triangle", 0.15, 0.3);
    this._tone(1047, 0.6, "triangle", 0.15, 0.45);
  };

  // Final victory — full constellation jingle
  AudioManager.prototype.victory = function () {
    var melody = [
      [392, 0.15], [440, 0.15], [494, 0.15], [523, 0.2],
      [587, 0.15], [659, 0.15], [784, 0.3],
      [659, 0.15], [784, 0.15], [1047, 0.5]
    ];
    var offset = 0;
    for (var i = 0; i < melody.length; i++) {
      this._tone(melody[i][0], melody[i][1], "triangle", 0.2, offset);
      offset += melody[i][1];
    }
  };

  return AudioManager;
})();

var audioManager = new AudioManager();

document.addEventListener("touchstart", function _u() {
  audioManager.unlock();
  document.removeEventListener("touchstart", _u);
}, { once: true });

document.addEventListener("click", function _u() {
  audioManager.unlock();
  document.removeEventListener("click", _u);
}, { once: true });
