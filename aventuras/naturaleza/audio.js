// audio.js — Web Audio API sound synthesizer for the nature exploration game
// Nature-themed sounds — all generated programmatically, no audio files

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

  // Tap feedback — soft click
  AudioManager.prototype.tap = function () {
    this._tone(600, 0.08, "sine", 0.15);
  };

  // Nature discovery — gentle magical ascending (E5 G5 B5 E6)
  AudioManager.prototype.discover = function () {
    this._tone(659, 0.25, "sine", 0.2, 0);
    this._tone(784, 0.25, "sine", 0.2, 0.1);
    this._tone(988, 0.3, "sine", 0.2, 0.2);
    this._tone(1319, 0.4, "triangle", 0.15, 0.35);
  };

  // Scene complete — nature fanfare (C5 E5 G5 C6)
  AudioManager.prototype.celebrate = function () {
    this._tone(523, 0.35, "triangle", 0.18, 0);
    this._tone(659, 0.35, "triangle", 0.18, 0.15);
    this._tone(784, 0.35, "triangle", 0.18, 0.30);
    this._tone(1047, 0.5, "triangle", 0.18, 0.45);
  };

  // Badge earned — special achievement chime (G5 B5 D6 G6)
  AudioManager.prototype.badge = function () {
    this._tone(784, 0.2, "sine", 0.2, 0);
    this._tone(988, 0.2, "sine", 0.2, 0.1);
    this._tone(1175, 0.2, "sine", 0.2, 0.2);
    this._tone(1568, 0.5, "sine", 0.25, 0.3);
    this._tone(1568, 0.3, "triangle", 0.1, 0.5);
  };

  // Final victory — rich nature melody
  AudioManager.prototype.victory = function () {
    var melody = [
      [523, 0.15], [587, 0.15], [659, 0.15], [784, 0.25],
      [659, 0.15], [784, 0.15], [988, 0.2],
      [784, 0.15], [988, 0.15], [1319, 0.5]
    ];
    var offset = 0;
    for (var i = 0; i < melody.length; i++) {
      this._tone(melody[i][0], melody[i][1], "triangle", 0.22, offset);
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
