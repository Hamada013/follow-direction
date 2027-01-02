/* The room: one place where a direction really happens. Units: the floor plan is 100 wide; every thing stands on its bottom middle point.
 * The world always answers: a toy goes where the child puts it, then the direction is heard again. */
(() => {
    'use strict';
    const SH = window.SHAPE, src = n => `assets/img/${n}.webp`, HIGH = { ball: 12, teddy: 18, cup: 13, spoon: 13, car: 11, shoes: 10, cat: 18, hat: 9, book: 13, apple: 11, plate: 7, comb: 7, towel: 13, bag: 17, banana: 10, toothbrush: 14, pencil: 14, soap: 8, scissors: 14, keys: 14, umbrella: 18, seed: 6, can: 13, shirt: 14, pillow: 12, paper: 9 };
    /** What a toy looks like: «car-red#2», «teddy-big» or an action card «do-clap». */
    const look = t => { const n = t.replace(/[#@].*$/, ''), b = n.replace(/-(big|small)$/, ''), card = /^(do-|boy-|girl-)/.test(b), h = HIGH[b] || HIGH[b.split('-')[0]] || (card ? 26 : 13); return { pic: b, h: h * (/-big$/.test(n) ? 1.35 : /-small$/.test(n) ? .72 : 1), card }; };
    const PLAN = {
        tall: { h: 122, wall: 60, chair: [25, 84, 46], box: [71, 85, 30], boy: [84, 63, 41], row: 118, size: 1.25, ring: 17 },
        wide: { h: 56, wall: 31, chair: [30, 42, 27], box: [63, 42.5, 18], boy: [91, 43, 29], row: 54.5, size: .72, ring: 11 }
    };
    /** People when there is no furniture (give me), when two children wait (give him, give her), and when something stands there to look at (if). */
    const STAND = { big: { tall: { boy: [56, 92, 62] }, wide: { boy: [84, 52, 46] } }, two: { tall: { boy: [77, 90, 52], girl: [24, 90, 52] }, wide: { boy: [68, 44, 35], girl: [32, 44, 35] } }, show: { tall: { boy: [80, 70, 44] }, wide: { boy: [82, 44, 32] } } };
    const WALLS = { home: ['window', { tall: [34, 8, 26], wide: [46, 3, 15] }], kitchen: ['wall-kitchen', { tall: [42, 8, 74], wide: [50, 2, 54] }], bedroom: ['wall-bedroom', { tall: [55, 7, 40], wide: [66, 2.500, 28] }], bathroom: ['wall-bathroom', { tall: [56, 9, 24], wide: [64, 3, 15] }], classroom: ['wall-classroom', { tall: [42, 3, 54], wide: [50, 1, 31] }], garden: ['', { tall: [0, 0, 1], wide: [0, 0, 1] }] };
    /** Where a toy stands at every place: x, y, scale, layer. */
    function spot(plan, id, sc = {}, nth = 0) {
        if (id === 'mid') return [(plan.chair[0] + plan.box[0]) / 2 + 1, (plan.chair[1] + plan.box[1]) / 2 + 2, 1, 6];
        const who = id === 'me' ? 'boy' : id;
        if (who === 'boy' || who === 'girl') { const [x, y, h] = plan[who], w = h * SH[`give-${who}`], s = who === 'girl' ? -1 : 1; if (!nth) return [x - s * w * .4, y - h * .5, .85, 9]; return sc.stand === 'big' ? [x - s * w * .95 + (nth % 2 ? 0 : -s * 15 * plan.size), y + (nth > 2 ? 9 * plan.size : 1), .95, 9] : [x - s * (w * .55 + (nth - 1) * 8), y + 2, .85, 9]; }
        const [ref, at] = id.split('.');
        if (plan.sets?.[ref]) { const [x, y, h] = plan.sets[ref], n = sc.sets[ref].pic, w = h * SH[n]; return { 'bag.in': [x + [-.2, .2, 0][nth % 3] * w, y - h * .47, .9, 7], 'table.mid': [x, y - h * .8, 1, 6], 'table.side': [x + w * .27, y - h * .82, .95, 7], 'table.end': [x - w * .32, y - h * .8, .95, 6], 'table.top': [x, y - h * .87, .85, 8], 'hands.on': [x + w * .1, y - h * .55, .9, 7], 'basket.in': [x + [-.16, .18][nth % 2] * w, y - h * .58, .8, 5 + nth], 'wardrobe.in': [x, y - h * .3, .9, 6], 'bed.on': [x - w * .18, y - h * .52, .9, 7], 'bin.in': [x, y - h * .74, .8, 7], 'pot.in': [x, y - h * .72, .85, 7], 'sunny.on': [x, plan.h > 100 ? y + 62 : y + 31, .9, 7], 'shelf.on': [x, y - h * .8, .9, 7] }[id]; }
        const [x, y, h] = plan[ref], w = h * (ref === 'box' ? SH.box : SH[ref]);
        if (ref === 'chair') return { on: [x + w * .06, y - h * .44, .95, 5], under: [x, y - h * .005, .74, 3], beside: [x + w * .95, y + 1, .9, 6], behind: [x + w * .5, y - h * .2, .9, 1], front: [x, y + h * .12, .95, 7] }[at];
        return { in: [x + [0, -.2, .2, .05][nth % 4] * w, y - h * (.36 + nth * .03), .95, 3], on: [x, y - h * .8, .9, 5], beside: [x - w * .74, y + 1, 1, 6], behind: [x + w * .2, y - h * .62, 1, 1], front: [x, y + h * .2, 1, 7] }[at];
    }
    /** A still small scene for the road and the cards: furniture, a toy in its place or only the place itself. */
    function mini(code) {
        if (code[0] !== '@') { const l = code.split(' '); return `<span class="mini row n${l.length}">${l.map(n => `<img src="${src(look(n).pic)}" alt=""${/-small/.test(n) ? ' class="sm"' : ''}>`).join('')}</span>`; }
        const [main, more] = code.slice(1).split('+'), [toy, place] = main.split(':'), ref = place.split('.')[0], P = { chair: [50, 92, 84], box: [50, 92, 58], size: 1 }, s = spot(P, place), im = (n, x, y, h) => `<image href="${src(n)}" x="${x - h * SH[n] / 2}" y="${y - h}" width="${h * SH[n]}" height="${h}"/>`, [x, y, h] = P[ref], q = toy && look(toy), k = toy ? q.h * (ref === 'box' ? 2.5 : 1.95) * s[2] : 0, far = ref === 'box' && /behind|beside|front/.test(place), t = toy ? im(q.pic, s[0], s[1], k) : `<ellipse class="place" cx="${s[0]}" cy="${ref === 'box' ? { in: 44, behind: 42, front: 88, beside: 80 }[place.split('.')[1]] : s[1] - 9}" rx="${ref === 'box' ? 17 : 15}" ry="${ref === 'box' ? 9 : 11}"/>`, low = !!toy && s[3] < 4;
        return `<svg class="mini" viewBox="${more ? '0 0 150 100' : toy ? '-25 0 150 100' : far ? '-16 22 112 84' : ref === 'box' ? '8 22 84 76' : '4 4 92 94'}" aria-hidden="true">${ref === 'box' ? (s[3] < 2 ? t : '') + im('box-back', x, y, h) + (s[3] === 3 ? t : '') + im('box-front', x, y, h) + (low || (!toy && s[3] < 2) ? '' : t) : (toy && low ? t : '') + im('chair', x, y, h) + (toy && low ? '' : t)}${more ? im(more, 122, 92, 34) : ''}</svg>`;
    }
    /** Opens a room. sc: room, people, stand, furniture (chair, box), sets (a job's own furniture), toys [[id, place]], spots, show [pictures], cat (place), row: the toys stand in a row of people to choose from. */
    function open(host, sc) {
        const room = sc.room || 'home', people = sc.people || ['boy'], furniture = sc.furniture || [], tapOnly = !sc.spots.length, start = Object.fromEntries(sc.toys.filter(t => t[1])), ids = sc.toys.map(t => t[0]), [wallPic, wallAt] = WALLS[room];
        host.innerHTML = `<div class="room r-${room}"><div class="wall"></div><div class="floor"></div><div class="things"></div></div>`;
        const box = host.firstChild, things = box.lastChild, wide = () => host.clientWidth / host.clientHeight > 1.25; let plan, u, ready = false, picked = null, done = () => {}, locked = true; const at = {}, nth = {}, el = {}, spots = {}, set = {}, pose = {};
        const img = (f, n, cls = '') => `<img class="it ${cls}" data-f="${f}" src="${src(n)}" alt="">`;
        things.innerHTML = `${wallPic ? img('wall', wallPic, 'win') : ''}${people.map(p => img(p, sc.gives ? `give-${p}` : p, p === 'girl' ? 'flip' : '')).join('')}${furniture.includes('box') ? img('back', 'box-back') + img('front', 'box-front') : ''}${furniture.includes('chair') ? img('chair', 'chair') : ''}${Object.entries(sc.sets || {}).map(([k, s]) => `<button class="it set" data-set="${k}" aria-label="${sc.label(s.pic)}"><img src="${src(s.pic)}" alt=""></button>`).join('')}${(sc.show || []).map((n, i) => img(`show${i}`, look(n).pic)).join('')}${sc.cat ? img('cat', 'cat') : ''}${sc.spots.map(s => `<button class="it spot" data-spot="${s}" aria-label="${sc.label(s)}"></button>`).join('')}${ids.map(t => `<button class="it toy${look(t).card && !sc.line ? ' act' : ''}" data-toy="${t}" aria-label="${sc.label(t)}"><img src="${src(look(t).pic)}" alt=""></button>`).join('')}`;
        const f = n => things.querySelector(`[data-f=${n}]`); for (const b of things.querySelectorAll('[data-toy]')) el[b.dataset.toy] = b; for (const b of things.querySelectorAll('[data-spot]')) spots[b.dataset.spot] = b; for (const b of things.querySelectorAll('[data-set]')) set[b.dataset.set] = b;
        const put = (e, x, y, h, w, z) => { e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.style.setProperty('--h', h); e.style.setProperty('--w', w); if (z != null) e.style.zIndex = z; }, fix = (e, [x, y, h], n, z) => e && put(e, x, y, h, h * SH[n], z);
        const inRow = ids.filter(t => !start[t]), size = t => look(t).h * plan.size, home = t => { if (start[t]) return spot(plan, start[t]); const n = inRow.length, i = inRow.indexOf(t), gap = Math.min(24, 92 / n); return sc.line ? [50 + (i - (n - 1) / 2) * 32, plan.h > 100 ? plan.h - 22 : 50, 1, 8] : sc.stand === 'big' && plan.size < 1 ? [28 + (i - (n - 1) / 2) * Math.min(16, 54 / n), 51, 1, 8] : [50 + (i - (n - 1) / 2) * gap, plan.row, 1, 8]; };
        function place(t) {
            const s = at[t] ? spot(plan, at[t], sc, nth[t]) : home(t); let h = size(t) * s[2] * (sc.stand === 'big' && plan.size < 1 ? 1.35 : 1) * (at[t] || start[t] || inRow.length < 5 || plan.size < 1 ? 1 : .88); const lk = look(t), slot = (sc.stand === 'big' && plan.size < 1 ? 54 : 92) / inRow.length - 2.500;
            if (sc.line) { h = (plan.h > 100 ? 44 : 36) * (/sit|book/.test(lk.pic) ? .72 : 1); h = Math.min(h, 30 / SH[lk.pic]); } else if (!at[t] && !start[t]) h = Math.min(h, slot / SH[lk.pic]);
            put(el[t], s[0], s[1], h, h * SH[lk.pic], s[3]);
        }
        /** On a long phone the room grows to fill the screen: everything moves down, nothing gets bigger. */
        function tall() { const p = PLAN.tall, h = Math.max(p.h, Math.min(158, host.clientHeight / host.clientWidth * 104 - 4)), more = h - p.h, d = v => v + more * .62, D = a => [a[0], d(a[1]), a[2]]; return { ...p, h, wall: d(p.wall), chair: D(p.chair), box: D(p.box), boy: D(p.boy), row: p.row + more, more, D }; }
        function layout() {
            plan = wide() ? { ...PLAN.wide, D: a => a } : tall(); const k = plan.size < 1 ? 'wide' : 'tall'; if (sc.stand) for (const [p, a] of Object.entries(STAND[sc.stand][k])) plan[p] = plan.D(a); if (sc.sets) plan.sets = Object.fromEntries(Object.entries(sc.sets).map(([n, s]) => [n, k === 'wide' ? s.w : s.t[1] < 50 ? s.t : plan.D(s.t)]));
            u = Math.min(host.clientWidth / 104, host.clientHeight / (plan.h + 4)); box.classList.toggle('still', !ready); box.style.cssText = `--u:${u}px;width:${100 * u}px;height:${plan.h * u}px;--wall:${plan.wall / plan.h * 100}%`;
            for (const p of people) fix(f(p), plan[p], f(p).dataset.pic || (sc.gives ? `give-${p}` : p), 1); fix(f('back'), plan.box, 'box-back', 2); fix(f('front'), plan.box, 'box-front', 4); fix(f('chair'), plan.chair, 'chair', 4);
            if (wallPic) { const [x, y, w] = wallAt[k], h = w / SH[wallPic]; put(f('wall'), x, y * (1 + (plan.more || 0) / 90) + h, h, w, 0); }
            for (const [n, b] of Object.entries(set)) { const a = plan.sets[n], n2 = b.dataset.pic || sc.sets[n].pic, moved = b.dataset.at && spot(plan, b.dataset.at, sc); fix(b, moved ? [moved[0], moved[1], a[2] * .9] : a, n2, moved ? 8 : 3); }
            (sc.show || []).forEach((n, i) => { const l = look(n), m = sc.show.length, big = /^(day|night|sun|rain|door|boy$|girl$|cup-)/.test(l.pic), h = (big ? 30 : l.h * 1.9) * (plan.size < 1 ? .78 : 1.15) * (/^(boy|girl)$/.test(l.pic) ? 1.35 : 1); put(f(`show${i}`), 34 + (i - (m - 1) / 2) * 24, plan.size < 1 ? 44 : plan.D([0, 92])[1], h, h * SH[l.pic], 6); });
            if (sc.cat) { const s = spot(plan, sc.cat), h = 18 * plan.size * s[2]; put(f('cat'), s[0], s[1], h, h * SH.cat, s[3]); }
            for (const [n, b] of Object.entries(spots)) { const s = spot(plan, n, sc), r = Math.max(plan.ring * (sc.sets ? .8 : 1), 48 / u); put(b, s[0], s[1] + (n === 'box.in' ? -2 : 1) * plan.size, r, r, 12); } ids.forEach(place);
        }
        const pick = t => { picked = t; for (const [k, b] of Object.entries(el)) b.classList.toggle('held', k === t); box.classList.toggle('choosing', !!t && !tapOnly); };
        const go = (t, k) => { nth[t] = Object.entries(at).filter(([o, p]) => p === k && o !== t).length; at[t] = k; place(t); };
        const drop = k => { const t = picked; pick(null); if (!t) return; go(t, k); window.Sound.tap(); done([t, k]); };
        const single = t => { window.Sound.tap(); if (look(t).card || sc.touch) return done([t]); go(t, 'me'); done([t, 'me']); };
        for (const [t, b] of Object.entries(el)) {
            let sx, sy, moved, held = false; b.addEventListener('pointerdown', e => { if (locked || at[t] || look(t).card) return; held = true; moved = false; sx = e.clientX; sy = e.clientY; b.setPointerCapture(e.pointerId); });
            b.addEventListener('pointermove', e => { if (!held || tapOnly) return; if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 9) return; if (!moved) { moved = true; pick(t); b.classList.add('drag'); } const r = box.getBoundingClientRect(); b.style.setProperty('--x', (e.clientX - r.left) / u); b.style.setProperty('--y', (e.clientY - r.top) / u + size(t) * .55); });
            const end = e => { if (!held) return; held = false; b.classList.remove('drag'); if (!moved) return; const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / u, y = (e.clientY - r.top) / u; let best = null, far = plan.ring * 1.3; for (const k of sc.spots) { const c = spots[k].getBoundingClientRect(), d = Math.hypot((c.left + c.width / 2 - r.left) / u - x, (c.top + c.height / 2 - r.top) / u - y); /* the ring the child sees */ if (d < far) { far = d; best = k; } } if (best && e.type === 'pointerup') drop(best); else { pick(null); place(t); } b.dataset.dragged = '1'; setTimeout(() => delete b.dataset.dragged, 60); };
            b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
            b.addEventListener('click', () => { if (locked || b.dataset.dragged) return; if (at[t]) { if (sc.open) { window.Sound.tap(); delete at[t]; place(t); } else if (set[at[t].split('.')[0]] && !picked) set[at[t].split('.')[0]].click(); return; } if (tapOnly || look(t).card) single(t); else { window.Sound.tap(); pick(picked === t ? null : t); } });
        }
        for (const [k, b] of Object.entries(spots)) b.addEventListener('click', () => { if (!locked && picked) drop(k); });
        for (const [k, b] of Object.entries(set)) b.addEventListener('click', () => { if (locked) return; const s = sc.spots.find(s => s.startsWith(k + '.')); if (picked && s) return drop(s); window.Sound.tap(); done(['@' + k]); });
        const seen = new ResizeObserver(layout); seen.observe(host); layout(); setTimeout(() => { ready = true; box.classList.remove('still'); }, 120);
        const acting = (who, pic) => { const e = f(who); if (!e) return; e.dataset.pic = pic || ''; e.src = src(pic || (sc.gives ? `give-${who}` : who)); layout(); }, flash = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
        return {
            /** Waits for the next thing the child does: [toy, place], [toy] or [@furniture]. */
            next: () => new Promise(ok => { locked = false; done = r => { locked = true; ok(r); }; }), unlock() { locked = false; done = () => {}; }, lock() { locked = true; pick(null); },
            show([t, k]) { if (t[0] === '@') { const b = set[t.slice(1)]; if (k) { const n = t.slice(1); if (n === 'bag') { b.dataset.pic = 'bag'; b.firstChild.src = src('bag'); } for (const o of Object.keys(at)) if (at[o].startsWith(n + '.')) el[o].style.visibility = 'hidden'; b.dataset.at = k; layout(); } else flash(b, 'touched'); return; } if (/^do-/.test(t)) { acting('boy', t); clearTimeout(pose.t); pose.t = setTimeout(() => host.contains(box) && acting('boy'), 1700); } if (!k) return flash(el[t], 'touched'); if (at[t] !== k) go(t, k); },
            back(...list) { for (const t of list.length ? list : ids) { if (!el[t]) continue; delete at[t]; place(t); el[t].classList.remove('touched'); } }, change(o) { for (const [k, p] of Object.entries(o || {})) { set[k].dataset.pic = p; set[k].firstChild.src = src(p); } layout(); },
            glow(...l) { things.querySelectorAll('.glow').forEach(e => e.classList.remove('glow')); for (const n of l) (el[n] || spots[n] || set[String(n).slice(1)])?.classList.add('glow'); }, acting,
            lift(t, on = true) { (el[t] || set[t.slice(1)])?.classList.toggle('held', on); }, cheer() { for (const p of people) flash(f(p), 'hop'); }, at, el
        };
    }
    window.Room = { open, mini, look };
})();
