/* The new «اتبع التعليمات» / Follow Directions: two courses of 18 stops, each built for its own language.
 * stop: [id, level, name, goal for the therapist, example, pictures of the stop (see mini() in app.js)] */
window.COURSE = {
    ar: {
        levels: [['سهل', 'تعليمة واحدة'], ['متوسط', 'خطوتان وتفاصيل'], ['متقدم', 'ثلاث خطوات وأكثر']],
        stops: [
            ['a1', 0, 'عطيني', 'يعطي الشيء المطلوب من بين ثلاثة أشياء.', 'عطيني الكاسة', 'cup teddy ball'],
            ['a2', 0, 'جسمي', 'ينفّذ حركة واحدة بجسمه.', 'المس راسك', 'do-head'],
            ['where', 0, 'وين بحطها؟', 'يضع الشيء في المكان المطلوب: جوّا، فوق، تحت.', 'حط الكرة تحت الكرسي', '@ball:chair.under'],
            ['a4', 0, 'أي واحدة؟', 'يختار حسب اللون والحجم، مع المذكر والمؤنث.', 'عطيني السيارة الصفرا', 'car-yellow car-blue'],
            ['a5', 0, 'كم واحدة؟', 'يعطي العدد المطلوب: واحد، اثنان، ثلاثة.', 'عطيني تفاحتين', 'apple apple'],
            ['a6', 0, 'هاد وهاد', 'يتذكّر شيئين في تعليمة واحدة.', 'عطيني الكاسة والصحن', 'cup plate'],
            ['b1', 1, 'شو بيلزمه؟', 'يختار الشيء من وصف استعماله.', 'عطيني شي منمشّط فيه', 'comb'],
            ['b2', 1, 'قدّام، ورا، جنب', 'يميّز أماكن أصعب: قدّام، ورا، جنب، بين.', 'حط الدبدوب ورا الصندوق', '@teddy:box.behind'],
            ['then', 1, 'أول شي وبعدين', 'ينفّذ خطوتين بالترتيب.', 'حط الكرة جوا الصندوق، وبعدين عطيني الكاسة', '@ball:box.in+cup'],
            ['b4', 1, 'حطه، حطها، حطهن', 'يعرف عمّن نتكلم من آخر الفعل: ـه، ـها، ـهن.', 'هي الطاقية. حطها على الكرسي', '@hat:chair.on'],
            ['b5', 1, 'أي واحدة ووين؟', 'يجمع وصف الشيء مع مكانه.', 'حط الكرة الزرقا تحت الكرسي', '@ball-blue:chair.under'],
            ['b6', 1, 'كلهن إلا…', 'يفهم «كل» و«إلا» و«لا».', 'عطيني كل السيارات إلا الحمرا', 'car-blue car-yellow'],
            ['c1', 2, 'تلات خطوات', 'ينفّذ ثلاث خطوات بالترتيب.', 'جيب الكتاب، حطه على الكرسي، وبعدين زقّف', 'book chair hand'],
            ['c2', 2, 'قبل ما… وبعد ما…', 'يرتّب الخطوات كما حدثت، لا كما سمعها.', 'قبل ما تعطيني الكاسة، حط الكرة بالصندوق', 'ball cup'],
            ['if', 2, 'إذا…', 'ينظر أولاً ثم يقرّر ماذا يفعل.', 'إذا الكرة زرقا، المس الكاسة', 'ball-blue cup'],
            ['c4', 2, 'يلي…', 'يجد الشيء من جملة تصفه.', 'عطيني الدبدوب يلي قاعد على الكرسي', '@teddy:chair.on'],
            ['c5', 2, 'ما فهمت، عيد!', 'ينتبه أن التعليمة غير واضحة ويطلب إعادتها.', 'حط الـ… فوق الكرسي', 'huh-boy'],
            ['c6', 2, 'شغلة كاملة', 'ينفّذ عملاً من الحياة من أوله إلى آخره.', 'جهّز الشنطة للروضة', 'bag']
        ]
    },
    en: {
        levels: [['Easy', 'one direction'], ['Medium', 'two steps, details'], ['Advanced', 'three steps and more']],
        stops: [
            ['e1', 0, 'Give me', 'Gives the thing asked for, from a choice of three.', 'Give me the cup.', 'cup teddy ball'],
            ['e2', 0, 'My body', 'Does one action with the body.', 'Touch your head.', 'do-head'],
            ['where', 0, 'In, on, under', 'Puts a thing in the right place.', 'Put the ball under the chair.', '@ball:chair.under'],
            ['e4', 0, 'Which one?', 'Chooses by colour and size.', 'Give me the yellow car.', 'car-yellow car-blue'],
            ['e5', 0, 'One or more?', 'Hears the plural -s: cup or cups.', 'Give me the apples.', 'apple apple'],
            ['e6', 0, 'This and that', 'Remembers two things in one direction.', 'Give me the cup and the plate.', 'cup plate'],
            ['f1', 1, 'What do we need?', 'Chooses a thing from what it is for.', 'Find something to comb with.', 'comb'],
            ['f2', 1, 'In front, behind, next to', 'Knows the harder place words.', 'Put the teddy behind the box.', '@teddy:box.behind'],
            ['then', 1, 'First, then', 'Does two steps in order.', 'Put the ball in the box, then give me the cup.', '@ball:box.in+cup'],
            ['f4', 1, 'Him, her, them', 'Knows who to give it to.', 'Give her the hat.', 'girl hat'],
            ['f5', 1, 'Which one and where?', 'Joins a description with a place.', 'Put the blue ball under the chair.', '@ball-blue:chair.under'],
            ['f6', 1, 'All, not, except', 'Understands all, not and except.', 'Give me all the cars except the red one.', 'car-blue car-yellow'],
            ['g1', 2, 'Three steps', 'Does three steps in order.', 'Get the book, put it on the chair, then clap.', 'book chair hand'],
            ['g2', 2, 'Before and after', 'Follows the real order, not the order of the words.', 'Before you give me the cup, put the ball in the box.', 'ball cup'],
            ['if', 2, 'If', 'Looks first, then decides what to do.', 'If the ball is blue, touch the cup.', 'ball-blue cup'],
            ['g4', 2, 'The one that…', 'Finds a thing from a sentence that describes it.', 'Give me the teddy that is on the chair.', '@teddy:chair.on'],
            ['g5', 2, 'Say it again, please', 'Notices that a direction is unclear and asks.', 'Put the … on the chair.', 'huh-boy'],
            ['g6', 2, 'A whole job', 'Does an everyday job from start to end.', 'Pack your bag for school.', 'bag']
        ]
    }
};
