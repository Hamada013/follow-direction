/* People, their level and everything they practise, saved in this browser under follow-direction-children-v1 (the shape that
 * assets/accounts.js and assets/speech-sync.js read). This version owns child.follow:
 *   app           { v, at, level: {en}, start: {ar,en}, note, sent, read }   the therapist's choices since 2027
 *   sessions      every practice and test: { id, date, lang, mode: road | test, st, d, kind, by, done, records },
 *                 a record is { key: '<stop>/<direction>', domain: room | real, correct, total, h: help that was needed 0 to 3, m: [what went wrong] }
 *   intervention  one plan for both languages (the English goals have ids of their own)
 * Everything beside it (child.sessions, games, program, intervention) is from the app before 2027: only read here, never changed.
 * child.level (easy, moderate, advanced) is the Arabic level, as before.
 * Who is using it is decided by the link that opened the device, never by a lock (assets/suite-child.js):
 *   mine      the owner       pro   a specialist       parents   the family
 * Between devices: the therapist's choices carry a time, the newest one counts.
 *   - the family's phone reads them, the finished days and the message from the clinic's own page of the child: children/{id}.follow,
 *     written by the owner only;
 *   - what was practised on other devices is read from children/{id}/records: the family's is only added for reading (Store.sessions).
 * Messages are the ones of the parents' board: { id, at, mood, text } under family-notes-v1, sent as records/family_{device}.
 * They go between a family and the owner only: a specialist has no families in the apps, so no messages and no inbox. */
((root) => {
    'use strict';
    const KEY = 'follow-direction-children-v1', APP = 'follow', NAMES = ['easy', 'moderate', 'advanced'], LANGS = ['ar', 'en'], NOTES = 'family-notes-v1', HEARTS = 'family-hearts-v1', INBOX = 'follow-inbox-v1';
    const json = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or; } catch { return or; } }, put = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } }, copy = v => v == null ? v : JSON.parse(JSON.stringify(v)), now = () => new Date().toISOString(), newId = () => crypto.randomUUID?.() || `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
    const normalize = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    const read = () => { const d = json(KEY, null); return d?.schema === 1 && Array.isArray(d.children) ? d : { schema: 1, revision: 0, active: null, children: [], deletedChildren: {} }; };
    const children = () => { const d = read(); return d.children.filter(c => !d.deletedChildren?.[c.id] && c.role !== 'admin'); }, active = () => { const id = read().active; return children().find(c => c.id === id) || null; };
    const role = () => root.SuiteChild?.family ? 'parents' : root.SuiteChild?.pro ? 'pro' : 'mine', looking = () => { try { return !!sessionStorage.getItem('suite-family-view'); } catch { return false; } };
    const G = () => root.InterventionGoals, lang = () => root.AppLang?.lang === 'en' ? 'en' : 'ar';

    // ---- The open account, kept in memory and written after every change ----
    const owner = active()?.id || null, fol = copy(active()?.follow) || {}, app = fol.app ||= { v: 1 }, before = active() || {}; let arabic = NAMES.includes(before.level) ? before.level : 'easy', away = [];
    if (!fol.intervention && before.intervention?.goals) fol.intervention = copy(before.intervention); // the plan goes on, its old goals stay in it
    fol.sessions ||= []; app.level ||= {}; app.start ||= {};
    function save() {
        if (!owner) return false; // nobody is open: one can look around, nothing is kept
        const d = read(), child = d.children.find(c => c.id === owner); if (!child) return false;
        while (fol.sessions.length > 400 || fol.sessions.length > 60 && JSON.stringify(fol).length > 7e5) fol.sessions.shift(); // the clinic takes up to a million letters a child
        child.follow = fol; child.level = arabic; return put(KEY, d); // speech-sync.js sends it when the practice ends
    }

    // ---- Level: the therapist's choice, one for each language ----
    const level = (l = lang()) => l === 'ar' ? Math.max(0, NAMES.indexOf(arabic)) : app.level.en || 0, about = () => { const c = active(); return c ? { ...root.SuiteChild?.of?.(c.name), ...(role() === 'parents' ? root.SuiteChild?.active?.() : {}) } : {}; };
    /** Every choice of the therapist goes through here: it gets a time, and goes to the family's phone. */
    function tune(change) { change(app, fol); app.at = now(); save(); send(); }
    const setLevel = (n, l = lang()) => tune(() => { if (l === 'ar') arabic = NAMES[n]; else app.level.en = n; delete app.start[l]; });
    const choices = () => ({ at: app.at || '', level: { ar: level('ar'), en: level('en') }, start: app.start });
    function adopt(c) { if (!c?.at || c.at <= (app.at || '')) return false; arabic = NAMES[c.level?.ar] || arabic; app.level = { en: c.level?.en || 0 }; app.start = copy(c.start) || {}; app.at = c.at; return true; }

    // ---- What was practised, on every device ----
    let home = [], page = null;
    const isNew = s => G().isNew(s), sessions = () => [...fol.sessions, ...home], older = () => [...(before.sessions || []), ...away].filter(s => s?.results?.length);
    /** Finished days: { 'a1:0': { plays, passed, last } } of one language. A family's phone adds the days finished in the clinic. */
    function days(l = lang()) { const out = {}, all = G().days({ follow: { sessions: sessions() } }), pre = G().pre(l); for (const [k, v] of Object.entries(all)) if (G().langOf(k) === l) out[k.slice(pre.length)] = v; if (role() === 'parents') for (const [k, [plays, passed]] of Object.entries(page?.follow?.road?.[l] || {})) { const d = out[k]; out[k] = { last: '', ...d, plays: Math.max(d?.plays || 0, plays), passed: !!passed || !!d?.passed }; } return out; }
    const road = () => Object.fromEntries(LANGS.map(l => { const all = { ...page?.follow?.road?.[l] }; for (const [k, d] of Object.entries(days(l))) all[k] = [Math.max(d.plays, all[k]?.[0] || 0), d.passed || all[k]?.[1] ? 1 : 0]; return [l, all]; })); // a day known from another device stays
    /** The day to do now, among the stops of a level: the first that was not passed, at most two times in a row; then the weakest. */
    function today(stops, l = lang()) { const D = days(l), at = Math.max(0, stops.indexOf(app.start[l])), order = [...stops.slice(at), ...stops.slice(0, at)].flatMap(st => [0, 1].map(d => ({ st, d, x: D[`${st}:${d}`] }))); return order.find(o => !o.x?.passed && (o.x?.plays || 0) < 2) || order.filter(o => !o.x?.passed).sort((a, b) => a.x.plays - b.x.plays)[0] || [...order].sort((a, b) => a.x.last < b.x.last ? -1 : 1)[0]; }
    /** One practice. It is kept with its first answer, so closing the app in the middle loses nothing; done() marks the end. */
    function begin(mode, st, d) { const s = { id: newId(), date: now(), lang: lang(), mode, st, ...(d == null ? {} : { d }), kind: mode === 'test' ? 'assessment' : 'practice', by: role(), records: [] }; let kept = false;
        return { s, mark(domain, key, correct, total, h, m) { s.records.push({ key, domain, correct, total, ...(h ? { h } : {}), ...(m?.length ? { m } : {}) }); if (!kept) { kept = true; fol.sessions.push(s); } save(); }, done() { if (!kept) return; s.done = 1; save(); send(); } }; }

    // ---- The clinic ----
    let notes = json(INBOX, {})[owner] || []; const clinicId = () => role() === 'parents' ? json('speech-entry-v1', null)?.child?.id : json('speech-sync-map-v1', {})[APP]?.[owner], changed = () => root.Store.onchange?.();
    async function connect() { const S = root.SpeechSync, id = clinicId(); if (!S?.state?.() || !id || !owner) return null; const { store, a, db } = await S.load(); return a.currentUser ? { store, db, id, user: a.currentUser } : null; }
    const mineToSend = () => ({ ...choices(), road: road(), ...(app.sent ? { note: app.sent } : page?.follow?.note ? { note: page.follow.note } : {}) });
    /** Called with the clinic's list, at the start and with every change (speech-sync.js gives it to SpeechEntry.refresh). */
    function clinic(list) { const mine = list?.find(c => c.id === clinicId()); if (!mine) return; const before = JSON.stringify([page?.follow, page?.family]); page = mine; const fresh = adopt(mine.follow); if (fresh) save(); if (fresh || role() === 'parents' && before !== JSON.stringify([mine.follow, mine.family])) changed(); else if (role() === 'mine' && ((app.at || '') > (mine.follow?.at || '') || (app.sent?.at || '') > (mine.follow?.note?.at || ''))) send(); }
    /** The owner's choices, finished days and message, for the family's phone. A specialist has no such page; their own devices use the records. */
    async function send() { if (role() !== 'mine') return; try { const c = await connect(); if (!c || c.user.isAnonymous) return; const value = copy(mineToSend()); if (JSON.stringify(value) === JSON.stringify(page?.follow)) return; await c.store.setDoc(c.store.doc(c.db, 'children', c.id), { follow: value }, { mergeFields: ['follow'] }); if (page) page.follow = value; } catch { /* no connection: sent with the next look at the clinic */ } }
    /** What other devices saved: the family's practice for the graphs, and the therapist's own work from another device. */
    async function pull() {
        if (role() === 'parents') return; try { const c = await connect(); if (!c) return;
            const docs = (await c.store.getDocs(c.store.collection(c.db, 'children', c.id, 'records'))).docs.map(d => d.data()), parsed = d => { try { return JSON.parse(d.data); } catch { return null; } }, look = () => JSON.stringify([away.length, home.length, home.at(-1), notes, app.at, app.sent, fol.sessions.length]), was = look(), have = new Map(fol.sessions.map(s => [s.id, s])), list = [];
            notes = docs.filter(d => d.app === 'family').flatMap(d => parsed(d)?.notes || []).filter(n => n?.at); const box = json(INBOX, {}); box[owner] = notes.slice(-60); put(INBOX, box);
            for (const d of docs.filter(d => d.app === APP)) { const child = parsed(d), x = child?.follow; for (const o of child?.sessions || []) if (o?.id && ![...(before.sessions || []), ...away].some(y => y.id === o.id)) away.push(o); if (!x) continue; const fresh = (x.sessions || []).filter(s => s?.id && isNew(s)); if (d.role === 'parents') { list.push(...fresh.filter(s => !have.has(s.id))); continue; }
                for (const s of fresh) { const own = have.get(s.id); if (!own) { fol.sessions.push(s); have.set(s.id, s); } else if (s.records.length > own.records.length || s.done && !own.done) Object.assign(own, s); }
                if (x.app?.at && x.app.at >= (app.at || '')) { /* the same time: the clinic's page came first, without plan and note */ adopt({ at: x.app.at, start: x.app.start, level: { ar: NAMES.indexOf(child.level), en: x.app.level?.en } }); if (x.intervention) fol.intervention = x.intervention; if (x.app.note != null) app.note = x.app.note; } if ((x.app?.sent?.at || '') > (app.sent?.at || '')) app.sent = x.app.sent; }
            fol.sessions.sort((a, b) => String(a.date || a.startedAt).localeCompare(String(b.date || b.startedAt))); home = list; if (look() !== was) { save(); changed(); send(); }
        } catch { /* no connection: what is on this device is shown */ }
    }

    // ---- Messages ----
    const mine = () => role() === 'parents' ? json(NOTES, {})[clinicId()] || [] : notes, readAt = () => page?.family?.read || app.read || '';
    async function post() { // the family's messages, in the same record as their board's: what the board keeps there stays
        if (looking()) return; try { const c = await connect(), id = clinicId(); if (!c || !c.user.isAnonymous) return; const list = json(NOTES, {})[id] || []; if (!list.some(n => !n.sent)) return;
            await c.store.setDoc(c.store.doc(c.db, 'children', id, 'records', `family_${c.user.uid}`), { app: 'family', device: c.user.uid, label: 'لوحة الأهل', role: 'parents', updated: now(), data: JSON.stringify({ v: 1, name: active()?.name || '', opened: now(), notes: list.slice(-60).map(({ id, at, mood, text }) => ({ id, at, mood, text })), hearts: json(HEARTS, {})[id] || {} }) });
            const box = json(NOTES, {}); (box[id] || []).forEach(n => { if (list.some(x => x.id === n.id)) n.sent = true; }); put(NOTES, box); changed();
        } catch { /* no connection: sent on the next visit, from here or from the board */ }
    }
    function write(mood, text) { const id = clinicId(); if (!id || looking()) return false; const box = json(NOTES, {}); (box[id] ||= []).push({ id: Date.now().toString(36), at: now(), mood, text }); box[id] = box[id].slice(-60); const ok = put(NOTES, box); post(); return ok; }
    async function markRead() { const last = mine().map(n => n.at).sort().at(-1); if (!last || role() !== 'mine') return; app.read = last; save(); if (page) page.family = { ...page.family, read: last }; try { const c = await connect(); if (c && !c.user.isAnonymous) await c.store.setDoc(c.store.doc(c.db, 'children', c.id), { family: { read: last } }, { mergeFields: ['family.read'] }); } catch { /* kept on this device */ } }
    function sendHome(text) { text = String(text).trim().slice(0, 2500); if (!text || role() !== 'mine') return; app.sent = { at: now(), text }; save(); root.SuiteChild?.sentHome?.(APP, owner, text); send(); root.SpeechSync?.run?.(); }
    /** The newest message from the therapist, sent from this app or from the clinic board. */
    const fromTherapist = () => role() === 'parents' ? [page?.follow?.note, page?.family?.note].filter(n => n?.text).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] || null : app.sent || null;

    // ---- The suite's view of this store (sync, start screen, accounts) ----
    function signIn(name) {
        name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return null; const d = read(); let child = d.children.find(c => !d.deletedChildren?.[c.id] && normalize(c.name) === normalize(name));
        if (!child) { child = { id: newId(), name, role: 'child', level: 'easy', created: now(), sessions: [], follow: { sessions: [] } }; d.children.push(child); }
        d.active = child.id; return put(KEY, d) ? child : null;
    }
    const select = id => { const d = read(); if (!d.children.some(c => c.id === id)) return false; d.active = id; return put(KEY, d); };
    root.FollowProgress = { STORAGE: KEY, children, active, select, signIn, intervention: () => copy(fol.intervention || null), saveIntervention: plan => { fol.intervention = copy(plan); return save(); } };
    root.Store = { KEY, role, fol, app, save, level, setLevel, tune, sessions, older, days, today, begin, about, active, children, select, notes: mine, readAt, write, markRead, sendHome, fromTherapist, looking, pull, post, onchange: null };
    addEventListener('storage', e => { if (e.key === KEY && e.newValue) try { if (JSON.parse(e.newValue).active !== owner) location.reload(); } catch { /* not ours */ } });
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // from the browser's memory: what was saved meanwhile is read again
    document.addEventListener('DOMContentLoaded', () => {
        const E = root.SpeechEntry, old = E?.refresh; if (E) E.refresh = list => { old?.(list); clinic(list); pull(); post(); };
        const P = root.SpeechSync; if (root.SuiteChild?.pro) { setTimeout(pull, 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); }); } if (P?.sync?.children?.length) clinic(P.sync.children);
    });
})(globalThis);
