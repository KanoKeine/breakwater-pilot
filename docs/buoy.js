/* Buoy Run. MIT · Kanokeine Tools. */
(()=>{
'use strict';
const P=Pilot, $=x=>document.getElementById(x);
const en={
 sail:'Sail',study:'Sprites',course:'Course',marks:'Buoys',time:'Time',best:'Best',pause:'Pause',resume:'Resume',reset:'Reset',again:'Replay',next:'Next course',
 c0:'Lagoon',c1:'Crossing',c2:'Night watch',turnL:'Turn left',turnR:'Turn right',advance:'Next frame',
 ready:'Tap the gold ring or steer with the arrow keys.',sailing:'Catch the next gold ring. Tap or drag to steer.',done:'All buoys cleared',paused:'Run paused',pausedLine:'Your position and time are held.',
 look:'Select a boat below to change direction.',heading:'Heading',frame:'Frame',pace:'Loop',view:'Cell',size:'256 px',fps:'8 fps',water:'Waterline',play:'Play',stop:'Hold',home:'Rewind',newBest:'Session best',finish:'Course cleared',points:['Finished','Bronze','Silver','Gold'],names:['E','SE','S','SW','W','NW','N','NE'],
 goal:'Gold',silver:'Silver',bronze:'Bronze',scores:'Medals use elapsed time. Your best lasts in this tab until you reload. Wide and tall courses are scored separately.',
 help:'Controls & scoring',learn:'Build with the boat',download:'Free Godot project',by:'Kanokeine Tools · AI-assisted',source:'Source & guide',license:'MIT licence',gameName:'Buoy Run, boat game',viewName:'Animated sprite inspector',courseName:'Choose course',loading:'Loading the boat…',error:'The boat artwork could not load. Extract the entire ZIP, then open index.html again.',
 start:'Your time starts when you move.',back:'Back to Lagoon'
};
const zh={
 sail:'航行',study:'查帧',course:'航线',marks:'浮标',time:'用时',best:'最佳',pause:'暂停',resume:'继续',reset:'重开',again:'再来一局',next:'下一关',
 c0:'浅水湾',c1:'穿海峡',c2:'夜航',turnL:'左转',turnR:'右转',advance:'下一帧',
 ready:'点亮起的金色圆环，或用方向键操船。',sailing:'按顺序穿过金色圆环。点击或拖动可调整方向。',done:'已通过全部浮标',paused:'航行暂停',pausedLine:'船位和用时已保留。',
 look:'选择下方的船切换方向。',heading:'方向',frame:'帧序号',pace:'循环',view:'单帧',size:'256 像素',fps:'8 帧/秒',water:'水线支点',play:'播放',stop:'定格',home:'回到首帧',newBest:'本次最佳',finish:'航线完成',points:['完赛','铜牌','银牌','金牌'],names:['东','东南','南','西南','西','西北','北','东北'],
 goal:'金牌',silver:'银牌',bronze:'铜牌',scores:'按完赛用时授予奖牌。最佳成绩只在当前标签页保留，刷新后清除。横版和竖版分开计分。',
 help:'操作与计分',learn:'在自己的项目中使用',download:'免费 Godot 工程',by:'Kanokeine Tools · 制作使用 AI 辅助',source:'源码与指南',license:'MIT 许可',gameName:'浮标挑战，操船游戏',viewName:'船只逐帧查看器',courseName:'选择航线',loading:'正在载入船只…',error:'船只图集载入失败。请完整解压 ZIP 后重新打开 index.html。',
 start:'首次移动才开始计时。',back:'返回浅水湾',
 h1:'依次点击金色浮标或它的编号，也可以在水面拖动。按方向键或 WASD 可直接接管操舵。第一次移动才开始计时。按顺序通过所有圆环即可完赛。',
 h2:'空格暂停或继续，R 重新开始，V 切换逐帧查看器。查帧时用左右方向键转向、上键前进一帧、空格定格。切回航行后按继续恢复，查帧期间不计时。',
 pivot:'图集从上到下是东、东南、南、西南、西、西北、北和东北。每行 8 帧，每帧 125 毫秒。虚线交点是 256 像素单帧内的水线支点 (128, 156)。转向时固定这个点，船体就不会来回滑动。',
 sys:'免费版适用于 Godot 4.5 或更新版本。完整解压后导入 project.godot，按 F5 运行。下载包内有原始透明 PNG 和一条 Godot 航线。网页试玩增加了两条航线和避开浅滩的操舵逻辑。'
};
const cn=()=>lang===zh;
let lang=(navigator.language||'en').toLowerCase().startsWith('zh')?zh:en;
const labels=[...document.querySelectorAll('[data-l]')];
for(const a of labels)if(en[a.dataset.l]===undefined)en[a.dataset.l]=a.textContent;
const canvas=$('water'),ctx=canvas.getContext('2d',{alpha:false});
const bg=document.createElement('canvas'),g=bg.getContext('2d',{alpha:false});
const keys=new Set(),best=new Map(),sheet=new Image();
const slim=()=>matchMedia('(max-width: 690px) and (orientation: portrait)').matches;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let s,loaded=false,failed=false,viewer=false,loop=!reduce.matches,dir=1,fr=0,phase=0,last=null,acc=0,handle=null,elapsed=0,earned=false,drawNeeded=true,activePointer=null;
const stamp=t=>(t/120).toFixed(2)+' s',key=()=>s.chart.course+(s.chart.portrait?'t':'w');
const put=(name,value)=>{const e=$(name);if(e.textContent!==value)e.textContent=value};
function choose(id,ok){$(id).setAttribute('aria-pressed',String(ok))}
function focus(){canvas.focus({preventScroll:true})}
function clear(){keys.clear();activePointer=null}
function reset(course=s.chart.course){
 clear();s=P.create(course,slim());last=null;acc=0;elapsed=0;earned=false;
 canvas.width=bg.width=s.chart.w;canvas.height=bg.height=s.chart.h;
 Charts.staticMap(g,s.chart);refresh();
}
function translate(){
 document.documentElement.lang=cn()?'zh-CN':'en';document.title=cn()?'浮标挑战 · Breakwater Pilot':'Buoy Run · Breakwater Pilot';
 for(const e of labels)e.textContent=lang[e.dataset.l];
 put('lang',cn()?'EN':'中文');$('lang').lang=cn()?'en':'zh-CN';
 $('courses').setAttribute('aria-label',lang.courseName);
 $('source').href='https://github.com/KanoKeine/breakwater-pilot'+(cn()?'/blob/main/docs/zh-CN.md':'');
 refresh();
}
function refresh(){
 const l=lang,m=s.chart,done=s.mode==='done',held=s.mode==='pause';
 const win=!viewer&&(done||held);
 $('prompt').hidden=!win;$('again').hidden=!done;
 $('inspect').hidden=!viewer;$('courses').hidden=viewer;
 choose('sail',!viewer);choose('study',viewer);
 for(let j=0;j<3;j++)choose('trip'+j,j===m.course);
 canvas.setAttribute('aria-label',viewer?l.viewName:l.gameName);
 $('hold').disabled=!loaded||(!viewer&&(done||s.mode==='ready'));
 $('restart').disabled=!loaded;$('study').disabled=!loaded;
 put('hold',viewer?(loop?l.stop:l.play):held?l.resume:l.pause);
 put('restart',viewer?l.home:l.reset);
 put('courseLabel',viewer?l.heading:l.course);
 put('progressLabel',viewer?l.frame:l.marks);
 put('clockLabel',viewer?l.pace:l.time);
 put('bestLabel',viewer?l.view:l.best);
 put('route',viewer?l.names[dir]:l['c'+m.course]);
 put('progress',(viewer?fr+1:s.next)+' / '+(viewer?8:m.gates.length));
 put('clock',viewer?l.fps:stamp(s.ticks));
 put('best',viewer?l.size:best.has(key())?stamp(best.get(key())):'—');
 put('hint',failed?l.error:!loaded?l.loading:viewer?l.look:done?l.done:held?l.pausedLine:s.mode==='ready'?l.ready:l.sailing);
 const goal=[l.goal,l.silver,l.bronze].map((v,i)=>v+' ≤ '+m.goal[i]+' s').join('  ·  ');
 put('medals',goal+'. '+l.scores);
 if(win){
   put('stamp',held?l['c'+m.course]:l.points[P.rank(s)]+'  /  '+(earned?l.newBest:l.finish));
   put('title',held?l.paused:stamp(s.ticks));
   put('subtitle',held?l.pausedLine:goal);
   put('primary',held?l.resume:m.course===2?l.back:l.next);
 }
 put('announce',viewer?l.names[dir]+' '+l.frame+' '+(fr+1):done?l.done+' '+stamp(s.ticks):held?l.paused:l.marks+' '+s.next+' / '+m.gates.length);
 drawNeeded=true;
}
function changeView(on){
 if(!loaded||on===viewer)return;
 clear();if(on){
   if(s.mode==='sail')P.pause(s);
   dir=s.row;fr=Math.floor(elapsed*8)%8;phase=0;loop=!reduce.matches;
 }
 viewer=on;last=null;refresh();
}
function hold(){
 if(!loaded)return;
 if(viewer)loop=!loop;else{clear();P.pause(s)}
 last=null;refresh();
}
function rewind(){
 if(viewer){loop=false;phase=0;fr=0;refresh()}else reset();
}
function turn(n){dir=(dir+n+8)%8;refresh()}
function advance(){fr=(fr+1)%8;phase=0;loop=false;refresh()}
function freeze(){
 clear();if(!viewer&&s.mode==='sail'){P.pause(s);refresh()}
 last=null;
}
function xy(e){
 const r=canvas.getBoundingClientRect();
 return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};
}
function steer(e){
 const p=xy(e);
 if(viewer){
   const hit=Charts.boxes(s.chart).findIndex(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
   if(hit>=0){dir=hit;refresh()}
 }else{
   const first=s.mode==='ready';
   if(P.tap(s,p)&&first){acc=0;last=null;refresh()}
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(!loaded||e.button!==0||activePointer!==null)return;
 e.preventDefault();focus();activePointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId);steer(e)
});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===activePointer&&!viewer)steer(e)});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{if(e.pointerId===activePointer)activePointer=null});
$('lang').onclick=()=>{lang=cn()?en:zh;translate()};
$('sail').onclick=()=>{changeView(false);focus()};
$('study').onclick=()=>{changeView(true);focus()};
$('hold').onclick=()=>{hold();focus()};
$('restart').onclick=()=>{rewind();focus()};
$('again').onclick=()=>{reset();focus()};
$('primary').onclick=()=>{if(s.mode==='pause')hold();else reset((s.chart.course+1)%3);focus()};
$('left').onclick=()=>{turn(-1);focus()};
$('right').onclick=()=>{turn(1);focus()};
$('step').onclick=()=>{advance();focus()};
for(let i=0;i<3;i++)$('trip'+i).onclick=()=>{if(i!==s.chart.course)reset(i);focus()};
const arrows=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyA','KeyD','KeyS','KeyW'];
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||!loaded||e.isComposing)return;
 if(e.target?.closest?.('button, a, summary')&&['Space','Enter'].includes(e.code))return;
 if(!['Space','KeyV','KeyR',...arrows].includes(e.code))return;
 e.preventDefault();
 if(e.repeat)return;
 if(e.code==='Space'){hold();return}
 if(e.code==='KeyR'){rewind();return}
 if(e.code==='KeyV'){changeView(!viewer);return}
 if(viewer){
   if(['ArrowLeft','KeyA'].includes(e.code))turn(-1);
   else if(['ArrowRight','KeyD'].includes(e.code))turn(1);
   else if(['ArrowUp','KeyW'].includes(e.code))advance();
 }else if(s.mode==='ready'||s.mode==='sail')keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',freeze);
window.addEventListener('resize',()=>{if(s.mode==='ready'&&slim()!==s.chart.portrait)reset()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()});
function frame(ms){
 handle=requestAnimationFrame(frame);
 const dt=last===null?0:P.clip((ms-last)*.001,0,.12);last=ms;
 if(!loaded||document.hidden)return;
 if(viewer){
   if(loop){phase+=dt;while(phase>=.125){fr=(fr+1)%8;phase-=.125;put('progress',(fr+1)+' / 8');drawNeeded=true}}
   if(drawNeeded){Charts.inspect(ctx,sheet,s.chart,dir,fr,lang.names,lang.water);drawNeeded=false}
   return;
 }
 const before=s.mode, old=s.next;
 if(before==='sail'||keys.size){
   const held=(a,b)=>Number(keys.has(a)||keys.has(b));
   const dx=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA');
   const dy=held('ArrowDown','KeyS')-held('ArrowUp','KeyW');
   acc+=dt;
   while(acc+1e-10>=P.DT){P.step(s,dx,dy);acc-=P.DT}
   if(s.mode==='done'){
     clear();earned=!best.has(key())||s.ticks<best.get(key());if(earned)best.set(key(),s.ticks);
   }
   if(old!==s.next||s.mode!==before)refresh();
   put('clock',stamp(s.ticks));drawNeeded=true;
 }
 if((s.mode==='ready'||s.mode==='sail')&&!reduce.matches){elapsed+=dt;drawNeeded=true}
 if(drawNeeded){Charts.draw(ctx,bg,sheet,s,elapsed,reduce.matches);drawNeeded=false}
}
reset(0);translate();
sheet.onload=()=>{loaded=true;refresh();if(handle===null)handle=requestAnimationFrame(frame)};
sheet.onerror=()=>{failed=true;refresh()};
sheet.src='sprat.webp';
})();
