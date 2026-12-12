(function (root, factory) {
  const TL = factory();
  if (typeof module === 'object' && module.exports) module.exports = TL;
  root.TL = TL;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BEATS = [
    { name: 'attract', ms: 12000 },
    { name: 'positioning', ms: 12000 },
    { name: 'ready', ms: 2000 },
    { name: 'countdown', ms: 3000 },
    { name: 'measuring', ms: 12000 },
    { name: 'browse', ms: 16000 },
    { name: 'result', ms: 14000 },
    { name: 'thanks', ms: 6000 }
  ];

  /* Positioning guidance: the person faces the device; only distance is corrected. */
  const HINTS = [
    { at: 0, id: 'stand', text: 'Stand here', tone: '', cue: 'down', anim: 'hint-down' },
    { at: 2400, id: 'far', text: 'Too far — 1 step forward', tone: 'tone-warning', cue: 'up', anim: 'hint-up' },
    { at: 5400, id: 'close', text: 'Too close — 1 step back', tone: 'tone-warning', cue: 'down', anim: 'hint-down' },
    { at: 8400, id: 'near', text: 'Almost there', tone: '', cue: 'none', anim: '' },
    { at: 10200, id: 'still', text: 'Hold still', tone: 'tone-success', cue: 'none', anim: '' }
  ];

  function total() {
    return BEATS.reduce((sum, b) => sum + b.ms, 0);
  }

  function beatAt(ms) {
    const t = ((ms % total()) + total()) % total();
    let acc = 0;
    for (let i = 0; i < BEATS.length; i++) {
      if (t < acc + BEATS[i].ms) {
        return { name: BEATS[i].name, index: i, elapsed: t - acc, duration: BEATS[i].ms };
      }
      acc += BEATS[i].ms;
    }
    return { name: BEATS[0].name, index: 0, elapsed: 0, duration: BEATS[0].ms };
  }

  /* ms is elapsed within the positioning beat. The cue cycle loops for as long
     as the beat lasts (in manual mode that is until "I'm ready" is tapped), so
     the too far / too close corrections keep appearing instead of playing once. */
  function hintAt(ms) {
    const loop = (BEATS.find(b => b.name === 'positioning') || {}).ms || 12000;
    const t = ((ms % loop) + loop) % loop;
    let current = HINTS[0];
    for (const h of HINTS) {
      if (t >= h.at) current = h;
    }
    return current;
  }

  return { BEATS, HINTS, total, beatAt, hintAt };
});
