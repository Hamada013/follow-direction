/* «رسالة الأهل» — the message after today's training (2026-12-26). It says the goals now, what was practised today with the
   child's own directions, and one way to use the skill at home without the app. The therapist can edit it and sends it by
   WhatsApp, the share sheet or copy; what is sent also shows on the parents' board (SuiteChild.sentHome). On a family's
   device the same window is only read. No percentages and no results. Written by assets/app.js on the home screen. */
(() => {
  'use strict';
  const P = () => window.FollowProgress, B = window.FollowBank, family = () => !!window.SuiteChild?.family, allowed = () => family() || document.querySelector('.lock-switch[aria-pressed="true"]');
  const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const day = value => { const d = new Date(value); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };

  /** What was done today, skill by skill: [{ group, items, low }], the hardest skill first in `low`. */
  function today(child) {
    const now = day(Date.now()), map = new Map(), of = group => { if (!map.has(group)) map.set(group, { group, items: [], right: 0, all: 0, games: 0 }); return map.get(group); };
    for (const s of child?.sessions || []) for (const r of s.results || []) {
      if (day(r.at || s.started) !== now || r.outcome === 'skip') continue;
      const item = B.items.find(i => i.id === r.item); if (!item) continue;
      const entry = of(item.group); entry.items.push(item.prompt); entry.all++; if (r.outcome === 'independent') entry.right++;
    }
    for (const g of child?.games || []) if (day(g.at) === now) { const entry = of(g.group); entry.games++; entry.all += g.rounds; entry.right += g.firstTry; }
    return [...map.values()];
  }

  /* One activity for home for each skill: in the day's own moments, with real things, no table work. */
  const HOME = {
    one: ['قولوا التعليمة مرة واحدة بوضوح، مثل: «صفّق» أو «المس أنفك»، ثم انتظروا خمس ثوانٍ.', 'العبوا لعبة المرآة: أنتم تطلبون حركة، ثم يطلب هو حركة منكم.', 'استعملوها في اليوم: «افتح يدك» قبل غسل اليدين، «ارفع يديك» عند لبس القميص.'],
    objects: ['اطلبوا شيئاً واحداً أمامه مع شيئين آخرين: «هات الملعقة».', 'في المطبخ أو عند ترتيب الألعاب، سمّوا الشيء ودعوه يجده.', 'إذا أخذ شيئاً آخر، قولوا اسم ما أخذه، ثم أعيدوا الطلب.'],
    attributes: ['عند ترتيب الغسيل أو المكعبات، اطلبوا اللون: «هات الأحمر».', 'ثم الحجم: «هات الجورب الكبير».', 'عندما يصبح سهلاً، اجمعوهما: «هات المكعب الأحمر الصغير».'],
    quantity: ['في وقت الطعام اطلبوا عدداً: «أعطني تفاحتين».', 'عدّوا معاً وأنتم تلمسون كل حبة.', 'اصعدوا الدرج وعدّوا ثلاث درجات ثم توقفوا.'],
    function: ['اسألوا في وقتها: «هات الشيء الذي نشرب منه».', 'قبل النوم: «بماذا ننظّف أسناننا؟» ودعوه يحضرها.', 'العبوا لعبة الكيس: صِفوا الشيء باستعماله، وهو يخرجه.'],
    space: ['عند ترتيب الألعاب: «ضع السيارة داخل الصندوق»، «ضع الكتاب فوق الطاولة».', 'خبّئوا لعبة وقولوا أين هي: «تحت الكرسي»، ثم دعوه يخبّئ هو.', 'إذا أخطأ المكان، ضعوا الشيء في مكانه أمامه وقولوا الكلمة مرة ثانية.'],
    two: ['اطلبوا حركتين معاً: «صفّق، ثم المس رأسك»، دون أن تشيروا بيدكم.', 'عند الخروج: «البس حذاءك، ثم أحضر الحقيبة».', 'إذا نسي الثانية، قولوا الطلب كاملاً مرة أخرى، لا الجزء الناقص وحده.'],
    order: ['اطلبوا شيئين بالترتيب: «هات الملعقة، ثم الصحن».', 'أعيدوا اللعبة عند ترتيب الطاولة كل يوم.', 'اسألوه بعدها: ماذا أحضرت أولاً؟'],
    play: ['أثناء اللعب بالدمى: «ضع الدب على الكرسي، ثم أعطني الكوب».', 'بدّلوا الأدوار: هو يطلب وأنتم تنفّذون.', 'أخطئوا مرة عن قصد، ودعوه يصلح لكم.'],
    condition: ['العبوا: «إذا رفعتُ الكرة الحمراء فصفّق، وإذا رفعتُ الزرقاء فاقفز».', 'في الشارع: «إذا كانت الإشارة خضراء نمشي، وإذا كانت حمراء نقف».', 'في البيت: «إذا كان كوبك فارغاً فأحضره إليّ».'],
    three: ['اطلبوا ثلاث خطوات من يومه: «اخلع حذاءك، ثم اغسل يديك، ثم اجلس إلى الطاولة».', 'قولوها كاملة مرة واحدة، وعدّوا الخطوات على أصابعكم.', 'إذا كانت كثيرة، ارجعوا إلى خطوتين ثم زيدوا الثالثة.'],
  };
  const TIPS = ['قولوا التعليمة مرة واحدة، ثم انتظروا خمس ثوانٍ قبل المساعدة.', 'اطلبوا ما تريدونه فعلاً، لا ما لا تريدونه: «امشِ» أسهل من «لا تركض».', 'اقتربوا منه وانظروا إليه قبل أن تطلبوا، لا من غرفة أخرى.', 'امدحوا ما فعله بالاسم: «وضعتَ الكرة في الصندوق، أحسنت».', 'خمس دقائق كل يوم أفضل من نصف ساعة مرة في الأسبوع.'];

  // The same words for a girl.
  const HER = [['يطلب هو', 'تطلب هي'], ['هو يطلب', 'هي تطلب'], ['دعوه', 'دعوها'], ['أمامه', 'أمامها'], ['يجده', 'تجده'], ['يحضرها', 'تحضرها'], ['وهو يخرجه', 'وهي تخرجه'], ['يخبّئ هو', 'تخبّئ هي'], ['إذا أخذ ', 'إذا أخذت '], ['ما أخذه', 'ما أخذته'],
    ['إذا أخطأ ', 'إذا أخطأت '], ['إذا نسي ', 'إذا نسيت '], ['اسألوه', 'اسألوها'], ['يصلح لكم', 'تصلح لكم'], ['من يومه', 'من يومها'], ['اقتربوا منه وانظروا إليه', 'اقتربوا منها وانظروا إليها'], ['ما فعله', 'ما فعلته'], ['«امشِ»', '«امشي»'], ['«لا تركض»', '«لا تركضي»'], ['البس حذاءك', 'البسي حذاءك'], ['أحضر الحقيبة', 'أحضري الحقيبة'], ['«هات ', '«هاتي '], ['فصفّق', 'فصفّقي'], ['فاقفز', 'فاقفزي'], ['فأحضره', 'فأحضريه'], ['اخلع', 'اخلعي'], ['اغسل', 'اغسلي'], ['اجلس', 'اجلسي'], ['وضعتَ', 'وضعتِ'], ['أحسنت', 'أحسنتِ']];
  const her = text => HER.reduce((words, [his, hers]) => words.replaceAll(his, hers), text);

  function compose(child) {
    const done = today(child); if (!done.length) return '';
    const G = window.InterventionGoals, saved = P().intervention?.(), W = window.FollowWording?.say || (x => x), who = window.FollowPraise?.kind?.();
    const goals = (saved?.goals || []).filter(g => done.some(d => d.group === G.SKILL[g.id])).slice(0, 4).map(g => `• ${G.short(g.id).text}${g.achieved || g.rating >= G.ACHIEVED ? ' (تحقّق)' : ''}`);
    const hard = done.reduce((a, b) => b.right / Math.max(1, b.all) < a.right / Math.max(1, a.all) ? b : a);
    const lines = done.map(d => { const some = [...new Set(d.items)].slice(0, 2).map(x => `«${W(x).replace(/\.$/, '')}»`); return `• ${P().skillLabel(d.group)}${some.length ? `: ${some.join('، ')}` : ''}`; });
    const fit = text => who === 'girl' ? her(window.FollowWording ? text.replace(/«[^»]*»/g, part => FollowWording.girl(part)) : text) : text, steps = HOME[hard.group].map(fit);
    return ['مرحباً،', `تدرّبنا اليوم (${new Date().toLocaleDateString('en-GB')}) على فهم التعليمات وتنفيذها مع ${child.name}.`,
      ...(goals.length ? ['', goals.length > 1 ? 'الأهداف:' : 'الهدف:', ...goals] : []), '', 'تدرّبنا على:', ...lines,
      '', 'في البيت، من دون التطبيق (خمس دقائق):', ...steps.map((step, i) => `${i + 1}. ${step}`), '', `نصيحة: ${fit(TIPS[new Date().getDate() % TIPS.length])}`].join('\n');
  }

  let box;
  function open() {
    const child = P().active(), words = child && compose(child); if (!words || !allowed() || box?.open) return;
    if (!box) {
      box = document.createElement('dialog'); box.id = 'home-message'; box.dir = 'rtl'; box.setAttribute('aria-labelledby', 'hm-title'); document.body.append(box);
      box.addEventListener('click', event => { if (event.target === box || event.target.closest('[data-x]')) box.close(); });
    }
    const read = family();
    box.innerHTML = `<div class="hm-head"><h2 id="hm-title">${read ? 'تدريبنا اليوم' : 'رسالة الأهل'}</h2><button type="button" data-x aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>`
      + (read ? `<div class="hm-read">${esc(words)}</div>` : `<textarea aria-label="رسالة الأهل، يمكنك تعديلها قبل الإرسال">${esc(words)}</textarea>
      <div class="hm-actions"><button type="button" class="hm-main" data-wa>واتساب</button>${navigator.share ? '<button type="button" data-share>مشاركة</button>' : ''}<button type="button" data-copy>نسخ</button></div>
      <p class="hm-note" role="status">ما ترسله يظهر أيضاً في لوحة الأهل.</p>`);
    if (!read) {
      const area = box.querySelector('textarea'), note = box.querySelector('.hm-note'), sent = () => window.SuiteChild?.sentHome?.('follow', child.id, area.value);
      box.querySelector('[data-wa]').onclick = () => { sent(); window.open(`https://wa.me/?text=${encodeURIComponent(area.value)}`, '_blank', 'noopener'); };
      const share = box.querySelector('[data-share]');
      if (share) share.onclick = async () => { try { await navigator.share({ text: area.value }); sent(); } catch (error) { if (error.name !== 'AbortError') note.textContent = 'تعذّرت المشاركة. انسخ الرسالة.'; } };
      box.querySelector('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(area.value); sent(); note.textContent = 'تم نسخ الرسالة.'; } catch { area.focus(); area.select(); note.textContent = 'حُدّد النص، يمكنك نسخه الآن.'; } };
    }
    box.showModal();
  }
  /** The button under today's card; only on a day with training. */
  function mount(host) {
    const child = P()?.active(); if (!host || !child || !allowed() || !today(child).length) return;
    const button = document.createElement('button'); button.type = 'button'; button.id = 'home-message-open'; button.className = 'hm-open'; button.textContent = family() ? 'تدريبنا اليوم وماذا نفعل في البيت' : 'رسالة الأهل'; button.onclick = open; host.append(button);
  }
  window.FollowMessage = { today, compose, open, mount };
})();
