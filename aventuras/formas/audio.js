// audio.js — Web Audio API sound synthesizer for La Maleta de Formas
// Same pattern as existing games — no audio files needed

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

  // Shape pickup — soft pop
  AudioManager.prototype.pickup = function () {
    this._tone(500, 0.08, "triangle", 0.15);
  };

  // Shape snap into slot — satisfying ascending snap
  AudioManager.prototype.snap = function () {
    this._tone(587, 0.15, "triangle", 0.25, 0);
    this._tone(784, 0.2, "triangle", 0.25, 0.08);
    this._tone(1047, 0.25, "sine", 0.2, 0.18);
  };

  // Shape name chime — bright bell tone
  AudioManager.prototype.shapeName = function () {
    this._tone(880, 0.3, "sine", 0.15, 0);
    this._tone(1320, 0.2, "sine", 0.1, 0.1);
  };

  // Wrong slot — gentle low buzz
  AudioManager.prototype.wrong = function () {
    this._tone(220, 0.25, "sine", 0.12, 0);
    this._tone(200, 0.25, "sine", 0.1, 0.08);
  };

  // Suitcase close — mechanical click
  AudioManager.prototype.closeSuitcase = function () {
    this._tone(300, 0.08, "square", 0.2, 0);
    this._tone(600, 0.05, "square", 0.25, 0.06);
    this._tone(400, 0.12, "square", 0.15, 0.1);
  };

  // All shapes packed — triumphant fanfare
  AudioManager.prototype.celebrate = function () {
    this._tone(523, 0.4, "square", 0.15, 0);
    this._tone(659, 0.4, "square", 0.15, 0.15);
    this._tone(784, 0.4, "square", 0.15, 0.30);
    this._tone(1047, 0.6, "square", 0.15, 0.45);
  };

  // Final victory — longer jingle
  AudioManager.prototype.victory = function () {
    var melody = [
      [523, 0.15], [587, 0.15], [659, 0.15], [784, 0.3],
      [659, 0.15], [784, 0.15], [1047, 0.5]
    ];
    var offset = 0;
    for (var i = 0; i < melody.length; i++) {
      this._tone(melody[i][0], melody[i][1], "triangle", 0.25, offset);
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
