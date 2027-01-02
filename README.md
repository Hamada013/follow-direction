# اتبع التعليمات · Follow Directions

A practice app for understanding spoken directions, in Arabic (spoken Syrian) and in English, each with its own content, voice and progress. Live: https://hamada013.github.io/follow-direction/

- **The road:** 18 stops in each language, 6 for each level: one direction, two steps and details, three steps and more.
- **A day:** look and listen, do it in the room, stand up and do it for real, then the child gives the direction; at the end one mission for home. Help grows slowly: hear it again, a light, watch and copy. What was missed comes back once without a score.
- **Before and after test:** directions that are never practised, said once, without help. One stop, or a whole level with its own button.
- **Follow-up (therapist only):** level, first stop, plan and goals, graphs, report with PDF, messages with the parents.

Who is using it is decided by the link that opened the device. Parents see only the road, the stars and the messages.

| File | What it holds |
| --- | --- |
| `assets/follow.js` | pages, the day, the test |
| `assets/room.js` | the room: things, places, dragging and tapping |
| `assets/course.js`, `assets/days.js` | the stops and the directions |
| `assets/store.js` | what is kept, and the clinic |
| `assets/clinic.js`, `assets/charts.js` | follow-up, graphs, report, messages |
| `assets/intervention-goals.js` | the goal bank, also loaded by the clinic board |
| `assets/bank.js` | directions of the app before 2027, so old reports stay readable |

After changing a file: `npm run build`, `npm test`, `npm run test:browser`, `npm run test:practice`.

© 2026–2027 Ahmad Ghanem. All rights reserved.
