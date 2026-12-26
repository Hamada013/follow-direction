/* Spoken praise, the same recorded voice as in كلمة: after every third right answer in a row in a game, and at the end
   of a game and of the day. Said to a boy or to a girl (the clinic board's choice, assets/suite-child.js, else the
   account's own); without either, only the praises that fit both. Clips: assets/praise/<name>.m4a. */
((root) => {
  'use strict';
  const BOTH = ['1', '4', '5', '7', '8'], PAIRS = ['2', '6', '10'];
  let last = '', audio = null, timer = null;
  const kind = () => { const gender = root.SuiteChild?.active?.().gender || root.FollowProgress?.active?.()?.gender; return gender === 'female' || gender === 'girl' ? 'girl' : gender === 'male' || gender === 'boy' ? 'boy' : ''; };
  function say(delay = 0) {
    const who = kind(), list = [...BOTH, ...(who ? PAIRS.map(name => `${name}-${who}`) : [])].filter(name => name !== last);
    last = list[Math.floor(Math.random() * list.length)];
    audio ||= new Audio(); audio.pause(); audio.src = `assets/praise/${last}.m4a`; clearTimeout(timer);
    timer = setTimeout(() => audio.play().catch(() => {}), delay);
    return true;
  }
  root.FollowPraise = { say, stop: () => { clearTimeout(timer); audio?.pause(); }, kind };
})(globalThis);
