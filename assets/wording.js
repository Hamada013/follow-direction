/* A direction is written to the child who hears it: «المس أنفك» to a boy, «المسي أنفك» to a girl. The bank keeps the
   boy's form; this turns its verbs into the girl's. A direction's recording for a girl is assets/audio/g/<number>.mp3
   (used when it exists, else the shared recording). */
((root) => {
  'use strict';
  const GIRL = { 'المس': 'المسي', 'صفّق': 'صفّقي', 'لوّح': 'لوّحي', 'ارفع': 'ارفعي', 'ارفعها': 'ارفعيها', 'افتح': 'افتحي', 'أغلق': 'أغلقي', 'أغلقها': 'أغلقيها', 'أنزل': 'أنزلي', 'أنزلهما': 'أنزليهما', 'ابتسم': 'ابتسمي',
    'أشر': 'أشيري', 'أعطني': 'أعطيني', 'أعطِ': 'أعطي', 'ضع': 'ضعي', 'ضعها': 'ضعيها', 'ضعه': 'ضعيه', 'فرقع': 'فرقعي', 'حمّل': 'حمّلي', 'سُق': 'سوقي' };
  const isGirl = () => root.FollowPraise?.kind?.() === 'girl';
  const girl = text => String(text).replace(/[\u0621-\u0652]+/g, word => GIRL[word] || word);
  const say = text => isGirl() ? girl(text) : String(text);
  const clip = number => { const own = `assets/audio/g/${number}.mp3`, shared = `assets/audio/${number}.mp3`, has = src => root.FollowMedia?.includes(src); return isGirl() && has(own) ? own : has(shared) ? shared : null; };
  const api = { girl, say, clip, GIRL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FollowWording = api;
})(globalThis);
