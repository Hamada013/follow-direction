/* The stops, the directions, their pictures and recordings, the goals of both versions, and no way back to the website. node tests/model.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), root = path.resolve(__dirname, '..'), A = f => path.join(root, 'assets', f), W = globalThis.window = globalThis;
for (const f of ['sizes', 'course', 'days']) require(A(f + '.js')); const bank = require(A('bank.js')), G = require(A('intervention-goals.js')); globalThis.FollowBank ||= bank;
for (const lang of ['ar', 'en']) {
    const stops = W.COURSE[lang].stops; assert.equal(stops.length, 18); assert.deepEqual(G.STOPS[lang], stops.map(s => s.slice(0, 4)), 'goals and stops are the same');
    const sound = d => lang === 'ar' && d.girl ? [`${d.id}-boy`, `${d.id}-girl`] : [d.id], need = [];
    for (const [id] of stops) { const d = W.DAYS[lang][id], job = /^[cg]6$/.test(id), test = d.items.filter(x => x.test); assert.equal(test.length, job ? 1 : /^[cg]5$/.test(id) ? 3 : 4, id); assert.ok(d.items.length - test.length >= (job ? 4 : 6), id + d.items.length); assert.equal(d.real.length, 3, id); for (const x of [...d.items, ...d.items.flatMap(x => x.lines || []), ...d.items.flatMap(x => x.first || []), ...d.real]) need.push(...sound(x)); }
    for (const [k, [boy, girl]] of Object.entries(W.LINES)) need.push(...(lang === 'ar' && girl && girl !== boy ? [`app-${k}-boy`, `app-${k}-girl`] : [`app-${k}`]));
    for (const n of new Set(need)) assert.ok(fs.existsSync(A(`snd/${lang}/${n}.m4a`)), `${lang} ${n}`); console.log(lang, new Set(need).size, 'recordings');
}
for (const n of Object.keys(W.SHAPE)) if (!['give-both', 'kids'].includes(n)) assert.ok(fs.existsSync(A(`img/${n}.webp`)), n);
// The app before 2027: its plan, practice and screening are still understood
const item = g => bank.items.find(i => i.group === g && i.phase === 'practice').id, old = { level: 'moderate', intervention: { goals: [{ id: 'S4.1' }] }, sessions: [1, 2].map(d => ({ id: 'o' + d, mode: 'practice', started: `2026-12-0${d}T10:00:00Z`, results: [1, 2, 3, 4, 5].map(() => ({ item: item('two'), outcome: 'independent', at: `2026-12-0${d}T10:00:00Z` })) })) };
const e = G.estimate(old); assert.equal(e['S4.1'].percent, 100); assert.ok(e['S4.1'].achieved); assert.ok(G.short('S4.1').old); assert.equal(G.OLD.flatMap(o => Object.keys(o[2])).length, 20);
// Two days at 80% without help, or a test that was all right
const day = (d, right, mode = 'road') => ({ id: mode + d, date: `2027-01-0${d + 2}T10:00:00Z`, lang: 'en', mode, st: 'e1', d, done: 1, records: Array.from({ length: mode === 'test' ? 4 : 8 }, (_, n) => ({ key: 'e1/' + n, domain: 'room', correct: n < right ? 1 : 0, total: 1 })) }), est = s => G.estimate({ follow: { sessions: s } })['en-e1'];
assert.ok(!est([day(0, 8), day(1, 6)]).achieved); assert.ok(est([day(0, 7), day(1, 8)]).achieved); assert.ok(!est([day(3, 3, 'test')]).achieved); assert.ok(est([day(3, 4, 'test')]).achieved);
for (const f of ['index.html', 'assets/follow.js', 'assets/clinic.js', 'assets/store.js']) { const t = fs.readFileSync(path.join(root, f), 'utf8'); assert.ok(!/speech-website|hamada013\.github\.io/.test(t), f + ': no link back'); assert.ok(!/\p{Extended_Pictographic}/u.test(t.replace(/©/g, '')), f + ': no emoji'); }
console.log('ok model');
