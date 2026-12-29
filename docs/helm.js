/* Buoy Run • MIT • Kanokeine Tools. Distances are water units. The
 * projected north/south axis is half size, so headings stay in world space. */
const Pilot = (() => {
  'use strict';
  const TAU=Math.PI*2, OCT=TAU/8, K=0.5, DT=1/120;
  const abs=Math.abs, sin=Math.sin, cos=Math.cos, len=Math.hypot;
  const clip=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
  const diff=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
  const row=a=>((Math.floor(a/OCT+0.5)%8)+8)%8;
  const dist=(a,b)=>len(b.x-a.x,(b.y-a.y)/K);
  const heading=(p,t)=>Math.atan2((t.y-p.y)/K,t.x-p.x);
  const notes=[
    [[.20,.34],[.49,.225],[.82,.285],[.835,.722],[.47,.76]],
    [[.47,.68],[.51,.335],[.23,.235],[.16,.58],[.72,.715],[.835,.33],[.515,.18]],
    [[.13,.42],[.43,.23],[.514,.594],[.753,.76],[.844,.525],[.718,.225],[.484,.444],[.417,.776],[.202,.668]]
  ];
  function map(course,portrait){
    const w=portrait?736:1080, h=portrait?866:640;
    const at=([x,y])=>({x:x*w,y:y*h});
    const rocks=[[.328,.49,portrait?56:70],[.674,.476,portrait?58:74]].map(([x,y,r],i)=>({...at([x,y]),r:r+16,i}));
    const start=at([.143,.769]);
    const gates=notes[course].map(at);
    const box={l:58,t:95,r:w-58,b:h-72};
    return {course,portrait,w,h,box,start,rocks,gates,goal:[[11,15,20],[15,20,27],[17,22,30]][course].map(x=>x+(portrait?[1,1,3][course]:0))};
  }
  function create(course=0,portrait=false){
    const chart=map(course,portrait);
    const a=heading(chart.start,chart.gates[0]);
    return {chart,...chart.start,a,row:row(a),v:0,ticks:0,mode:'ready',next:0,target:null,wake:[],bursts:[],last:null};
  }
  function constrain(m,q){
    const {l,r,t,b}=m.box;
    const p={x:clip(q.x,l,r),y:clip(q.y,t,b)};
    for(const rock of m.rocks){
      const d=dist(rock,p);
      if(d<rock.r) {
        const a=d>0.0001?heading(rock,p):0;
        p.x=rock.x+cos(a)*rock.r;
        p.y=rock.y+sin(a)*rock.r*K;
      }
    }
    return p;
  }
  function aim(s,p){
    if(s.mode!=='ready'&&s.mode!=='sail')return false;
    if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return false;
    const t=constrain(s.chart,p);
    if(s.mode==='ready'&&dist(s,t)<5)return false;
    s.target=t;
    s.mode='sail';
    return true;
  }
  // Use a tangent to the nearest blocking shoal. Preserve the chosen side
  // until clear so a direct opposite tap never oscillates between the banks.
  function steer(s,t){
    const a=heading(s,t), L=dist(s,t);
    let hit=null,near=Infinity;
    for(const island of s.chart.rocks){
      const d=dist(s,island), th=diff(a,heading(s,island));
      const along=d*cos(th), cross=d*sin(th);
      if(along<=0||along>L||abs(cross)>=island.r+1||along>=near)continue;
      hit={island,d,th};near=along;
    }
    if(!hit){s.bypass=null;return a}
    const {island,d,th}=hit;
    const side=s.bypass?.i===island.i?s.bypass.side:(th>=0?-1:1);
    s.bypass={i:island.i,side};
    return heading(s,island)+side*Math.asin(Math.min(1,(island.r+8)/d));
  }
  function pause(s){
    if(s.mode==='sail'){s.mode='pause';return true}
    if(s.mode==='pause'){s.mode='sail';return true}
    return false;
  }
  function rank(s){
    return s.mode!=='done'?-1:s.chart.goal.reduce((n,v)=>n+(s.ticks/120<=v?1:0),0);
  }
  function step(s,dx=0,dy=0){
    const manual=dx!==0||dy!==0;
    if(s.mode==='ready'&&manual)s.mode='sail';
    if(s.mode!=='sail')return;
    s.ticks++;
    let goal=s.a, want=0;
    if(manual){
      s.target=null;s.bypass=null;goal=Math.atan2(dy,dx);want=265;
    }else if(s.target){
      const d=dist(s,s.target);
      if(d<5){s.target=null;s.bypass=null}
      else {goal=steer(s,s.target);want=Math.min(265,Math.sqrt(Math.max(0,2*513*(d-3))),d*8)}
    }
    s.a=diff(0,s.a+clip(diff(s.a,goal),-5.62*DT,5.62*DT));
    if(abs(diff(s.row*OCT,s.a))>.555*OCT)s.row=row(s.a);
    want*=Math.max(0,cos(diff(s.a,goal)));
    s.v+=clip(want-s.v,-645*DT,486*DT);
    const u=cos(s.a), v=sin(s.a);
    const q=constrain(s.chart,{x:s.x+u*s.v*DT,y:s.y+v*s.v*DT*K});
    if(s.ticks%4===0&&dist(q,s)>.13)s.wake.push({x:s.x-23*u,y:s.y-23*v*K,a:s.a,t:s.ticks});
    s.x=q.x;s.y=q.y;
    while(s.wake.length&&s.ticks-s.wake[0].t>=115)s.wake.shift();
    while(s.bursts.length&&s.ticks-s.bursts[0].t>=95)s.bursts.shift();
    const mark=s.chart.gates[s.next];
    if(dist(mark,s)<=45){
      s.last={x:mark.x,y:mark.y,t:s.ticks};
      s.bursts.push(s.last);
      s.next++;
      if(s.next===s.chart.gates.length){
        s.mode='done';s.target=null;s.v=0;
      }
    }
  }
  function frame(s){return Math.floor(s.ticks/15)%8}
  function setTarget(s,p){
    if(s.mode!=='ready'&&s.mode!=='sail')return false;
    s.bypass=null;
    return aim(s,p);
  }
  function tap(s,p){
    const g=s.chart.gates[s.next];
    if(!g)return false;
    const x=p.x-g.x,y=p.y-g.y;
    const onMarker=Math.hypot(x,(y+38)*.92)<=34||Math.hypot(x,y*1.63)<=55;
    return setTarget(s,onMarker?g:p)
  }
  return {create,constrain,dist,row,heading,step,frame,setTarget,tap,pause,rank,diff,DT,K,OCT,TAU,clip};
})();
if(typeof module==='object'&&module.exports)module.exports=Pilot;
