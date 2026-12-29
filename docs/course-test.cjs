/* Run with node course-test.cjs. No browser, packages or network needed. */
'use strict';
const P=require('./helm.js'), A=require('node:assert/strict');
let state=87778;
const rnd=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
let paths=0,marks=0,routes=0,tries=0,turns=0,nearest=0;
for(let i=0;i<8;i++){
  const a=i*P.OCT;
  for(let j=-4;j<=4;j++){
    A.equal(P.row(a+j*P.TAU-.49*P.OCT),i);
    A.equal(P.row(a+j*P.TAU+.49*P.OCT),i);
    turns+=2;
  }
}
for(const portrait of [false,true])for(let course=0;course<3;course++){
  const m=P.create(course,portrait).chart;
  const positions=[m.start,...m.gates];
  const near=(s,p)=>P.dist(s,p)<=6;
  const check=s=>{
    const {l,r,t,b}=m.box;
    A(s.x>=l&&s.x<=r&&s.y>=t&&s.y<=b);
    A(s.row>=0&&s.row<8&&Number.isInteger(s.row));A(s.v<=265&&s.v>=0);
    A(m.rocks.every(a=>P.dist(s,a)>=a.r-1e-6));
    A(s.wake.length<=29);
  };
  function path(p,q,a){
    const s=Object.assign(P.create(course,portrait),p,{a,row:P.row(a)});
    if(P.dist(p,q)<=6)return;
    A(P.setTarget(s,q));
    let i=0;
    while(s.target&&i++<1500){P.step(s);if(i%11===0)check(s)}
    if(s.mode!=='done')A(near(s,q),JSON.stringify({p,q,x:s.x,y:s.y,a}));
    check(s);
  }
  for(let a of positions)for(let b of positions)if(a!==b){path(a,b,P.heading(a,b)+Math.PI);paths++}
  for(let i=0;i<2000;i++){
    const point=()=>P.constrain(m,{x:m.w*rnd(),y:m.h*rnd()});
    path(point(),point(),rnd()*P.TAU);tries++;
  }
  for(const dx of [-18,0,18])for(const dy of [-56,-40,-22,0,19]){
    const s=P.create(course,portrait);
    A(!P.tap(s,{x:NaN,y:1}));A(!P.setTarget(s,s));
    for(let i=0;i<m.gates.length;i++){
      const g=m.gates[i];
      A(P.tap(s,{x:g.x+dx,y:g.y+dy}));
      A.deepEqual(s.target,g);A(P.pause(s));
      const paused=JSON.stringify(s);for(let j=0;j<12;j++)P.step(s,1,-1);
      A(!P.tap(s,g));A.equal(paused,JSON.stringify(s));A(P.pause(s));
      let j=0;while(s.next===i&&j++<600){P.step(s);if(j%10===0)check(s)}
      A.equal(s.next,i+1);marks++;
    }
    A.equal(s.mode,'done');A.equal(P.rank(s),3);
    const done=JSON.stringify(s);P.step(s,-1,-1);A(!P.pause(s));A(!P.tap(s,m.start));A.equal(done,JSON.stringify(s));routes++;
  }
  const s=P.create(course,portrait);
  for(let step=0;step<480;step++){const a=step*.71;for(let i=0;i<45;i++)P.step(s,Math.round(Math.cos(a)),Math.round(Math.sin(a)));check(s);nearest++}
}
console.log({paths,marks,routes,randomPaths:tries,turns,manualSamples:nearest});
