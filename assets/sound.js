/* One player for every recording. iPhones and iPads only let a page play by itself a player that already played after a tap,
 * so there is one player for the whole app: the first tap opens it, and each clip is loaded into it. */
(() => {
    'use strict';
    const QUIET = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
    const player = new Audio(); player.preload = 'auto'; let turn = 0, end = null, opened = false, ctx = null;
    function open() { if (opened) return; opened = true; if (player.src) return; player.src = QUIET; player.play().catch(() => { opened = false; }); }
    const clip = src => new Promise(done => {
        const finish = end = () => { if (end === finish) end = null; clearTimeout(limit); player.onended = player.onerror = null; done(); }, limit = setTimeout(finish, 16000);
        player.onended = player.onerror = finish; player.src = src; player.play().catch(error => { if (error?.name !== 'AbortError' && end === finish) finish(); });
    });
    /** Plays the clips one after the other; a number is a pause in milliseconds. A new call or hush() stops the last one. */
    async function play(...list) { const mine = ++turn; stop(); for (const item of list.filter(Boolean)) { if (mine !== turn) return; if (typeof item === 'number') await new Promise(r => setTimeout(r, item)); else await clip(item); } }
    /** Plays the first part of a clip (share of its length), then covers the rest with a noise, as in a loud street: the child has to ask. */
    async function cover(src, share) { const mine = ++turn; stop(); await new Promise(done => { const over = end = () => { if (end === over) end = null; clearTimeout(limit); player.ontimeupdate = player.onended = player.onerror = null; player.pause(); done(); }, limit = setTimeout(over, 7000); player.onended = player.onerror = over; player.ontimeupdate = () => { if (player.duration && player.currentTime > player.duration * share) { noise(1.3); over(); } }; player.src = src; player.play().catch(error => { if (error?.name !== 'AbortError' && end === over) over(); }); }); if (mine === turn) await new Promise(r => setTimeout(r, 1200)); }
    function noise(len) { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), q = b.getChannelData(0); let v = 0; for (let i = 0; i < q.length; i++) { v = v * .93 + (Math.random() * 2 - 1) * .3; q[i] = v * Math.min(1, i / 1500, (q.length - i) / 5000) * (.75 + .25 * Math.sin(i / ctx.sampleRate * 160)); } const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = .32; s.buffer = b; s.connect(g).connect(ctx.destination); s.start(); } catch { /* no sound on this device */ } }
    function stop() { player.pause(); end?.(); }
    const hush = () => { turn++; stop(); };
    function tone(list) { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); for (const [f, at, len = .16] of list) { const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.13, s + .015); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + len + .02); } } catch { /* no sound on this device */ } }
    document.addEventListener('click', open, true); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); // a hidden page stays silent
    window.Sound = { play, cover, hush, tap: () => tone([[520, 0, .08]]), good: () => tone([[660, 0], [880, .1, .22]]), soft: () => tone([[300, 0, .14]]), win: () => tone([[523, 0], [659, .11], [784, .22], [1047, .33, .35]]), step: n => tone([[330 * 2 ** (n * 2 / 12), 0, .11]]) }; // step: one note higher for every wagon
})();
