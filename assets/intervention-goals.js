/* Goal bank of «اتبع التعليمات» / Follow Directions, in the same shape as the other apps. The clinic board, the parents' board and
 * the specialists' portal load this file on its own (after bank.js, which has the directions of the app before 2027).
 * 36 stops, 18 for each language, one short-term goal for each stop. Arabic and English keep their own goals and progress: English
 * ids start with «en-». A goal is achieved when both days of its stop were finished at 80% or more without help, or when a test of
 * that stop with directions that were never practised was all right. 80% is the user's own criterion, not a published norm, and the
 * order of the stops is a clinical decision. Until 2027 the goals were S1.1 to S6.3: they stay known here (OLD) with their percentages. */
((root) => {
    'use strict';
    const APP = { id: 'follow-direction', name: 'اتبع التعليمات', therapistKey: 'follow-direction-therapist-v1', rule: 'يوما المحطة فوق 80% بدون مساعدة', progress: () => root.FollowProgress };
    const SOURCES = {
        'asha-sld': { label: 'ASHA Practice Portal: Spoken Language Disorders', url: 'https://www.asha.org/practice-portal/clinical-topics/spoken-language-disorders/', note: 'Following directions is part of language comprehension; targets are chosen for the child and practised in play and daily routines.' },
        'jaroslawska-2016': { label: 'Jaroslawska, A. J., Gathercole, S. E., Allen, R. J., & Holmes, J. (2016). Following instructions from working memory: Why does action at encoding and recall help? Memory & Cognition, 44(8), 1183–1191.', url: 'https://doi.org/10.3758/s13421-016-0636-5', note: 'Acting directions out helped children aged 7 to 9 more than only hearing them: the reason for the part «stand up and do it».' },
        'blything-2015': { label: 'Blything, L. P., Davies, R., & Cain, K. (2015). Young children’s comprehension of temporal relations in complex sentences: The influence of memory on performance. Child Development, 86(6), 1922–1934.', url: 'https://doi.org/10.1111/cdev.12412', note: 'Before and after are hard for young children when the words do not follow the real order.' },
        'dollaghan-1986': { label: 'Dollaghan, C., & Kaston, N. (1986). A comprehension monitoring program for language-impaired children. Journal of Speech and Hearing Disorders, 51(3), 264–271.', url: 'https://doi.org/10.1044/jshd.5103.264', note: 'Four children (5;10 to 8;2) learned to notice unclear messages and to ask; a small study.' }
    };
    // [id, level, name, goal]: the same as in assets/course.js (tests/model.cjs compares them)
    const STOPS = {
        ar: [
            ["a1", 0, "عطيني", "يعطي الشيء المطلوب من بين ثلاثة أشياء."],
            ["a2", 0, "جسمي", "ينفّذ حركة واحدة بجسمه."],
            ["where", 0, "وين بحطها؟", "يضع الشيء في المكان المطلوب: جوّا، فوق، تحت."],
            ["a4", 0, "أي واحدة؟", "يختار حسب اللون والحجم، مع المذكر والمؤنث."],
            ["a5", 0, "كم واحدة؟", "يعطي العدد المطلوب: واحد، اثنان، ثلاثة."],
            ["a6", 0, "هاد وهاد", "يتذكّر شيئين في تعليمة واحدة."],
            ["b1", 1, "شو بيلزمه؟", "يختار الشيء من وصف استعماله."],
            ["b2", 1, "قدّام، ورا، جنب", "يميّز أماكن أصعب: قدّام، ورا، جنب، بين."],
            ["then", 1, "أول شي وبعدين", "ينفّذ خطوتين بالترتيب."],
            ["b4", 1, "حطه، حطها، حطهن", "يعرف عمّن نتكلم من آخر الفعل: ـه، ـها، ـهن."],
            ["b5", 1, "أي واحدة ووين؟", "يجمع وصف الشيء مع مكانه."],
            ["b6", 1, "كلهن إلا…", "يفهم «كل» و«إلا» و«لا»."],
            ["c1", 2, "تلات خطوات", "ينفّذ ثلاث خطوات بالترتيب."],
            ["c2", 2, "قبل ما… وبعد ما…", "يرتّب الخطوات كما حدثت، لا كما سمعها."],
            ["if", 2, "إذا…", "ينظر أولاً ثم يقرّر ماذا يفعل."],
            ["c4", 2, "يلي…", "يجد الشيء من جملة تصفه."],
            ["c5", 2, "ما فهمت، عيد!", "ينتبه أن التعليمة غير واضحة ويطلب إعادتها."],
            ["c6", 2, "شغلة كاملة", "ينفّذ عملاً من الحياة من أوله إلى آخره."]],
        en: [
            ["e1", 0, "Give me", "Gives the thing asked for, from a choice of three."],
            ["e2", 0, "My body", "Does one action with the body."],
            ["where", 0, "In, on, under", "Puts a thing in the right place."],
            ["e4", 0, "Which one?", "Chooses by colour and size."],
            ["e5", 0, "One or more?", "Hears the plural -s: cup or cups."],
            ["e6", 0, "This and that", "Remembers two things in one direction."],
            ["f1", 1, "What do we need?", "Chooses a thing from what it is for."],
            ["f2", 1, "In front, behind, next to", "Knows the harder place words."],
            ["then", 1, "First, then", "Does two steps in order."],
            ["f4", 1, "Him, her, them", "Knows who to give it to."],
            ["f5", 1, "Which one and where?", "Joins a description with a place."],
            ["f6", 1, "All, not, except", "Understands all, not and except."],
            ["g1", 2, "Three steps", "Does three steps in order."],
            ["g2", 2, "Before and after", "Follows the real order, not the order of the words."],
            ["if", 2, "If", "Looks first, then decides what to do."],
            ["g4", 2, "The one that…", "Finds a thing from a sentence that describes it."],
            ["g5", 2, "Say it again, please", "Notices that a direction is unclear and asks."],
            ["g6", 2, "A whole job", "Does an everyday job from start to end."]]
    };
    const LEVEL = { ar: [['تعليمة واحدة', 'ينفّذ الطفل تعليمة واحدة قصيرة بدون مساعدة.'], ['خطوتان وتفاصيل', 'ينفّذ الطفل خطوتين، ويفهم كلمات المكان والوصف.'], ['ثلاث خطوات وأكثر', 'ينفّذ الطفل تعليمات طويلة، ويطلب الإعادة عندما لا يفهم.']],
        en: [['One direction', 'Follows one short direction without help.'], ['Two steps, details', 'Follows two steps, and knows place words and descriptions.'], ['Three steps and more', 'Follows long directions, and asks when one is not clear.']] };
    const DAILY = { ar: ['الاستعمال اليومي', 'ينفّذ الطفل التعليمات خارج التطبيق.', ['ينفّذ التعليمة من أول مرة بدون إعادة.', 'ينفّذ تعليمات البيت اليومية (حسب الأهل).', 'ينفّذ التعليمة من شخص غير المعالج.'], 'خارج التطبيق · يقيّمه المعالج'],
        en: ['Every day', 'Follows directions outside the app.', ['Follows a direction the first time, without hearing it again.', 'Follows the daily directions at home (reported by the family).', 'Follows a direction from someone other than the therapist.'], 'Outside the app · the therapist rates it'] };
    const pre = lang => lang === 'en' ? 'en-' : '', langOf = id => String(id).startsWith('en-') ? 'en' : 'ar', stopOf = id => String(id).replace(/^en-/, '');
    const GOALS = ['ar', 'en'].flatMap(lang => [
        ...LEVEL[lang].map(([title, text], n) => ({ id: `${pre(lang)}L${n + 1}`, lang, level: n, area: 'language', title: (lang === 'en' ? 'English: ' : '') + title, text, sources: [['asha-sld', 'jaroslawska-2016'], ['asha-sld', 'jaroslawska-2016', 'blything-2015'], ['asha-sld', 'blything-2015', 'dollaghan-1986']][n],
            short: STOPS[lang].filter(s => s[1] === n).map(s => ({ id: pre(lang) + s[0], text: s[3], where: (lang === 'en' ? 'Stop: ' : 'محطة ') + s[2] })) })),
        { id: `${pre(lang)}daily`, lang, area: 'language', title: (lang === 'en' ? 'English: ' : '') + DAILY[lang][0], text: DAILY[lang][1], sources: ['asha-sld'], short: DAILY[lang][2].map((text, i) => ({ id: `${pre(lang)}daily-${['first', 'home', 'others'][i]}`, text, where: DAILY[lang][3] })) }
    ]);
    const PLANS = ['ar', 'en'].flatMap(lang => [0, 1, 2].map(n => ({ id: `${pre(lang)}P${n + 1}`, lang, level: n, title: (lang === 'en' ? ['Beginning', 'Intermediate', 'Advanced'] : ['بداية', 'متوسط', 'متقدم'])[n], text: LEVEL[lang][n][0], goals: [...STOPS[lang].filter(s => s[1] === n).map(s => pre(lang) + s[0]), `${pre(lang)}daily-home`] })));
    const LEVELS = [20, 40, 60, 80], ACHIEVED = 80, DAYS = 2;

    // ---- Before 2027: only read ----
    const OLD = [
        ['L1', 'تعليمة من خطوة واحدة', { 'S1.1': 'ينفّذ حركة واحدة: «صفّق، لوّح، ارفع يديك».', 'S1.2': 'يلمس جزءاً من جسمه عند الطلب: «المس أنفك».', 'S1.3': 'يشير إلى شيء مألوف عند سماع اسمه.', 'S1.4': 'يختار الشيء حسب استعماله: «شيء نأكله».' }],
        ['L2', 'اللون والحجم والعدد', { 'S2.1': 'يختار حسب اللون: «المربع الأحمر».', 'S2.2': 'يختار حسب الحجم: «الدائرة الكبيرة».', 'S2.3': 'يختار حسب اللون والحجم معاً.', 'S2.4': 'يختار العدد المطلوب: واحد، اثنان، ثلاثة.' }],
        ['L3', 'المكان', { 'S3.1': 'يضع الشيء داخل أو فوق.', 'S3.2': 'يضع الشيء تحت أو بجانب.', 'S3.3': 'يضع الشيء أمام أو خلف أو خارج أو بين.' }],
        ['L4', 'خطوتان وأكثر', { 'S4.1': 'ينفّذ حركتين بالترتيب.', 'S4.2': 'يشير إلى شيئين بالترتيب المطلوب.', 'S4.3': 'ينفّذ خطوتين أثناء اللعب.', 'S4.4': 'ينفّذ ثلاث خطوات بالترتيب.' }],
        ['L5', 'تعليمات «إذا…»', { 'S5.1': 'ينفّذ «إذا…» بشرط واحد يراه.', 'S5.2': 'يختار بين أمرين حسب ما يراه: «إذا… وإذا…».' }],
        ['L6', 'الاستعمال اليومي', { 'S6.1': 'ينفّذ التعليمة من أول مرة بدون مساعدة.', 'S6.2': 'ينفّذ تعليمات البيت اليومية (حسب الأهل).', 'S6.3': 'ينفّذ التعليمة من شخص غير المعالج.' }]
    ];
    const byId = new Map([...OLD.flatMap(([id, title, short]) => { const long = { id, area: 'language', title, text: title, old: true }; return Object.entries(short).map(([key, text]) => [key, { id: key, text, where: 'قبل 2027', old: true, long }]); }),
        ...GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }]))]);

    // ---- What was practised: child.follow.sessions, and child.sessions of the app before 2027 ----
    const pct = (a, b) => b ? Math.round(a / b * 100) : null, isNew = s => !!s && Array.isArray(s.records) && ['road', 'test'].includes(s.mode) && !!s.lang;
    /** One stop in one session: the directions done without help, in the room and for real. */
    function score(session, stop, least = 3) {
        const sums = {}, all = [0, 0]; for (const r of session.records || []) { if (!(r.total > 0) || stop && String(r.key).split('/')[0] !== stop) continue; for (const s of [all, sums[r.domain] ||= [0, 0]]) { s[0] += r.correct; s[1] += r.total; } }
        return all[1] < least ? null : { percent: pct(...all), answers: all[1], parts: Object.fromEntries(Object.entries(sums).map(([d, s]) => [d, pct(...s)])) };
    }
    const sorted = child => (child?.follow?.sessions || []).filter(isNew).map(s => ({ ...s, time: Date.parse(s.date) || 0 })).sort((a, b) => a.time - b.time);
    /** Finished days: { '<goal id>:<day>': { plays, passed, best, last } } */
    function days(child) {
        const out = {}; for (const s of sorted(child)) if (s.st && s.d != null && s.done && s.mode !== 'test') { const d = out[`${pre(s.lang)}${s.st}:${s.d}`] ||= { plays: 0, passed: false, best: null, last: '' }, p = score(s, s.st)?.percent ?? null; d.plays++; d.last = s.date; if (p != null) { d.best = Math.max(d.best ?? 0, p); d.passed ||= p >= ACHIEVED; } } return out;
    }
    // Before 2027: which answers counted for each goal, by the direction's skill and words.
    const skillOf = id => String(id || '').replace(/[-_]?\d+$/, '');
    const bank = () => root.FollowBank || (typeof module !== 'undefined' && typeof require === 'function' ? require('./bank.js') : null);
    const promptOf = id => bank()?.items?.find(item => item.id === id)?.prompt || '';
    const COLOR = /(أحمر|حمراء|أزرق|زرقاء|أصفر|صفراء|أخضر|خضراء)/, SIZE = /(كبير|صغير)/;
    const MEASURES = {
        'S1.1': d => d.group === 'one' && !d.prompt.startsWith('المس'),
        'S1.2': d => d.group === 'one' && d.prompt.startsWith('المس'),
        'S1.3': d => d.group === 'objects',
        'S1.4': d => d.group === 'function',
        'S2.1': d => d.group === 'attributes' && COLOR.test(d.prompt) && !SIZE.test(d.prompt),
        'S2.2': d => d.group === 'attributes' && SIZE.test(d.prompt) && !COLOR.test(d.prompt),
        'S2.3': d => d.group === 'attributes' && SIZE.test(d.prompt) && COLOR.test(d.prompt),
        'S2.4': d => d.group === 'quantity',
        'S3.1': d => d.group === 'space' && /(داخل|فوق)/.test(d.prompt),
        'S3.2': d => d.group === 'space' && /(تحت|بجانب)/.test(d.prompt),
        'S3.3': d => d.group === 'space' && /(أمام|خلف|خارج|بين)/.test(d.prompt),
        'S4.1': d => d.group === 'two',
        'S4.2': d => d.group === 'order',
        'S4.3': d => d.group === 'play',
        'S4.4': d => d.group === 'three',
        'S5.1': d => d.group === 'condition' && !d.prompt.includes('وإذا'),
        'S5.2': d => d.group === 'condition' && d.prompt.includes('وإذا'),
        'S6.1': () => true
    };
    /** Each session moves a goal halfway toward that session's score. Old goals keep the old rule: 8 of the last 10 alone, on two days. */
    function estimate(child) {
        const out = {}, recent = {}, count = (id, value, date) => { const g = out[id] ||= { percent: null, sessions: 0, streak: 0, achieved: null, history: [] }; g.percent = g.percent == null ? value : Math.round((g.percent + value) / 2); g.sessions++; g.streak = value >= ACHIEVED ? g.streak + 1 : 0; g.last = date; g.history.push({ date, score: value, percent: g.percent }); return g; };
        for (const s of (child?.sessions || []).filter(s => Array.isArray(s.results) && s.results.length).map(s => ({ ...s, time: Date.parse(s.started || s.finished) || 0 })).sort((a, b) => a.time - b.time)) {
            const date = new Date(s.time).toISOString(), answers = s.results.filter(r => r.outcome !== 'skip').map(r => ({ ...r, group: skillOf(r.item), prompt: promptOf(r.item) }));
            for (const [id, counts] of Object.entries(MEASURES)) { const rows = answers.filter(counts); if (!rows.length) continue; const g = count(id, pct(rows.filter(r => r.outcome === 'independent').length, rows.length), date), last = (recent[id] = [...(recent[id] || []), ...rows]).slice(-10); if (!g.achieved && last.length === 10 && last.filter(r => r.outcome === 'independent').length >= 8 && new Set(last.map(r => String(r.at || date).slice(0, 10))).size >= 2) g.achieved = date; }
        }
        for (const s of sorted(child)) for (const stop of new Set(s.records.map(r => String(r.key).split('/')[0]))) { const p = score(s, stop); if (!p || !byId.has(pre(s.lang) + stop)) continue; const date = new Date(s.time).toISOString(), g = count(pre(s.lang) + stop, p.percent, date); if (s.mode === 'test' && p.answers >= 3 && p.percent >= ACHIEVED) g.achieved ||= date; }
        const done = days(child); for (const id of Object.keys(out)) { const mine = Array.from({ length: DAYS }, (_, d) => done[`${id}:${d}`]); if (!out[id].achieved && mine.every(d => d?.passed)) out[id].achieved = mine.map(d => d.last).sort().at(-1); }
        return out;
    }
    /** After an achieved goal, the next one of the same long-term goal that is not in the plan yet. */
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds);
        return GOALS.flatMap(goal => { const ids = goal.short.map(item => item.id), next = ids.some(id => done.has(id)) && ids.find(id => !inPlan.has(id)); return next ? [next] : []; }).slice(0, limit);
    }
    const api = { APP, SOURCES, STOPS, GOALS, OLD, PLANS, LEVELS, ACHIEVED, DAYS, MEASURES, pre, langOf, stopOf, isNew, score, days, estimate, suggest, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined' && module) module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
