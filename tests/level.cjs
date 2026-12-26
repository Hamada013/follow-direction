// The level sets the day's amount and, without a plan, the ready plan of that level; missed review skills come back.
const test=require('node:test'),assert=require('node:assert/strict'),B=require('../assets/bank.js');
globalThis.FollowBank=B;require('../assets/intervention-goals.js');const PR=require('../assets/program.js'),{Store,LEVELS}=require('../assets/model.js');
const box=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('level: 2, 4 and 6 directions, saved per child',()=>{const s=new Store(box(),B);s.signIn('نور');assert.equal(s.level(),'easy');assert.deepEqual(Object.values(LEVELS).map(l=>l.practice),[2,4,6]);
 const id=s.active().id;s.setLevel(id,'advanced');assert.equal(s.amount().practice,6);assert.throws(()=>s.setLevel(id,'x'));assert.equal(s.nextPractice('one',s.amount().practice).length,6);});
test('without a plan the road follows the ready plan of the level',{skip:!globalThis.InterventionGoals},()=>{const s=new Store(box(),B);s.signIn('نور');const easy=s.program().first;s.setLevel(s.active().id,'advanced');const hard=s.program().first;assert.ok(easy.length&&hard.length);assert.notDeepEqual(easy,hard);assert.deepEqual(hard,PR.inOrder(hard));});
test('a missed review adds a repeat day on a plan road',()=>{const s=new Store(box(),B);s.signIn('نور');s.addRepeat(4,['one']);assert.ok(PR.days(s.program()).some(d=>d.kind==='repeat'));});
