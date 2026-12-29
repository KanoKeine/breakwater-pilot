/* Original chart illustration. MIT · Kanokeine Tools. */
const Charts = ((P)=>{
'use strict';
const T=P.TAU,S=Math.sin,C=Math.cos;
const ink='#102e40', paper='#fff5d9', yellow='#ffcf44', red='#ef5a39';
const colors=[
 ['#207b94','#37b9bb','#56c8be','#a0e6cf','#92e0d5','#0b7580','#65be92','#48806f','#ffe6a1','#f2774a'],
 ['#376a8d','#5095a9','#67bdbe','#ffd799','#e0edc8','#316d80','#939f68','#4b7663','#ffd492','#e2694a'],
 ['#112d50','#1d5172','#23698b','#4eb4b3','#80c8ce','#083657','#497474','#18485b','#bfab84','#cf574c']
];
function random(seed){
 return ()=>{seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
}
function kit(c){
 const poly=(points,col,stroke=null,width=1)=>{
   c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();
   if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 };
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const oval=(x,y,w,h,f,l=null,n=1)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,T);
   if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=n;c.stroke()}
 };
 const line=(a,b,x,y,col,n=1)=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=n;c.stroke()};
 const label=(msg,x,y,px,f,weight=700,align='center',fam='Arial, sans-serif')=>{
   c.fillStyle=f;c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+px+'px '+fam;c.fillText(msg,x,y);
 };
 const block=(x,y,w,h,d,top,front,edge)=>{
   rect(x,y,w,h,front);poly([[x+w,y],[x+w+d,y-d*.58],[x+w+d,y+h-d*.58],[x+w,y+h]],edge);
   poly([[x,y],[x+d,y-d*.58],[x+w+d,y-d*.58],[x+w,y]],top);
 };
 return {poly,rect,oval,line,label,block}
}
function staticMap(c,m){
 const {poly,rect,oval,line,block,label}=kit(c), {w,h,course}=m;
 const rnd=random(3615+course*812), pal=colors[course], night=course===2;
 const [deep,mid,near,foam,wave,shade,leaf,leaf2,sand,roof]=pal;
 const gradient=c.createLinearGradient(0,0,w*.26,h);
 gradient.addColorStop(0,deep);gradient.addColorStop(.48,mid);gradient.addColorStop(1,near);
 rect(0,0,w,h,gradient);
 c.save();c.lineCap='round';c.lineJoin='round';
 // Tide contour lines, with a cutaway of the sandy seafloor near shore.
 for(let k=0;k<10;k++){
   const a=(k%2===0), y0=a?0:h, sign=a?1:-1;
   const pts=[[0,y0],[w,y0]];
   for(let x=w;x>=-24;x-=24)pts.push([x,y0+sign*(31+5*k+S(x*.017+k*.2)*8+C(x*.036)*3)]);
   poly(pts,'#dbffed0b','#bafff713',2);
 }
 for(let i=0;i<270;i++){
   const x=rnd()*w,y=rnd()*h,l=4+rnd()*34;
   line(x,y,x+l,y,'#dbfff425',1+rnd()*2);
   if(i%2===0)line(x+8,y+4,x+l+14,y+4,'#03486119',1.4);
 }
 for(let i=1;i<=7;i++){
   c.setLineDash([2,10]);line(Math.round(w*i/8),0,Math.round(w*i/8),h,'#ecffef21',1.2);
   if(i<5)line(0,h*i/5,w,h*i/5,'#ecffef21',1.2);c.setLineDash([]);
 }
 function islet(x,y,r,i){
   const base=[];
   for(let a=0;a<16;a++){
     const v=a*T/16,s=.91+.14*rnd();
     base.push([C(v)*s*r,S(v)*s*r*.48]);
   }
   const dot=(scale,dy)=>base.map(([a,b])=>[x+a*scale,y+b*scale+dy]);
   poly(dot(1.62,3),'#fff4a013','#daffe130',1.6);
   poly(dot(1.37,2),shade+'66',wave+'80',2.7);
   poly(dot(1.16,1),shade,foam,3);
   poly(dot(1,1),night?'#606664':'#bc9569');
   poly(dot(1,-6),sand);
   poly(dot(.86,-9),leaf2);
   poly(dot(.87,-14),leaf);
   for(let j=0;j<6;j++){
     const u=rnd()*T, px=x+C(u)*r*.68, py=y+S(u)*r*.3-14;
     oval(px,py,7,3,'#ffd67a44');
   }
   for(let j=0;j<3;j++){
     const u=i*1.7+j*.43+1.6,px=x+C(u)*r*.9,py=y+S(u)*r*.44-5;
     poly([[px-9,py],[px-2,py-8],[px+7,py-5],[px+10,py+2],[px-1,py+5]],night?'#32556b':'#667e86');
     poly([[px-9,py],[px-2,py-8],[px+7,py-5],[px-1,py]],night?'#4a7a86':'#a6beb2');
   }
 }
 function pine(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   oval(4,0,12,4,'#14464f55');
   rect(-2,-14,4,14,'#805843');
   for(let j=0;j<3;j++){
     const b=-7-7*j,a=11-j*2;
     poly([[-a,b],[0,b-17],[a,b],[0,b+3]],leaf2);
     poly([[-a,b],[0,b-17],[0,b+3]],night?'#38756f':'#226959');
     poly([[0,b+3],[0,b-17],[a,b]],night?'#4b9180':'#3e9469');
   }
   c.restore();
 }
 function house(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   oval(2,0,31,8,'#162f4540');
   block(-23,-20,37,20,10,paper,night?'#b58276':'#ffe0ad',night?'#55506a':'#c48260');
   rect(-18,-14,8,14,'#333f48');rect(-5,-14,12,8,night?'#ffd870':'#366377');rect(0,-14,1.6,8,paper);
   poly([[-27,-19],[-14,-34],[28,-34],[17,-19]],roof);
   poly([[17,-19],[28,-34],[28,-25]],'#9b4136');
   line(-27,-19,17,-19,paper,2);
   for(let j=0;j<5;j++)line(j*8-22,-21,j*8-12,-33,'#962f2f70',1);
   block(12,-39,6,9,3,paper,'#8b4942','#773932');
   c.restore();
 }
 function light(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   oval(7,1,29,8,'#123e5080');
   oval(0,0,18,6,'#4e4c52');oval(0,-5,18,6,paper);
   for(let j=0;j<4;j++){
     const a=15-j*1.7,b=a-1.7,dy=-6-13*j;
     poly([[-a,dy],[-b,dy-13],[b,dy-13],[a,dy],[0,dy+3]],j%2?red:paper);
     poly([[1,dy+3],[0,dy-11],[b,dy-13],[a,dy]],'#2328433b');
   }
   rect(-4,-18,7,14,ink);rect(-2,-44,4,6,ink);
   oval(0,-57,15,5,ink);oval(0,-60,15,4,paper);
   rect(-8,-75,16,14,'#fcba35');rect(-4,-73,5,11,'#fff7b8');
   for(const z of [-9,8])rect(z,-76,2,16,ink);
   poly([[-13,-75],[0,-86],[13,-75]],red);line(-12,-75,12,-75,ink,2);
   rect(-1,-94,2,9,ink);poly([[0,-95],[14,-92],[1,-88]],yellow);
   for(let j=-2;j<=2;j++)line(j*7,-60,j*7,-66,ink,1.2);
   line(-14,-66,14,-66,ink,1.5);
   c.restore();
 }
 for(const r of m.rocks){
   const {x,y,i}=r, size=(r.r-16)/65;
   islet(x,y,r.r-16,i);
   if(!i){
     pine(x-25*size,y-22*size,1.05*size);pine(x+32*size,y-10*size,.8*size);
     house(x-10*size,y-5*size,1.02*size);pine(x-37*size,y-2*size,.78*size)
   }else{
     pine(x+26*size,y-18*size,.96*size);pine(x-24*size,y-22*size,.76*size);
     light(x-3*size,y-7*size,size*.9);
     pine(x+33*size,y-1*size,.62*size);
   }
 }
 function wharf(x,y,count){
   c.save();c.translate(x,y);
   let span=count*23;
   rect(-4,-28,span+17,50,'#15465450');
   block(0,-41,span,48,9,sand,night?'#533d4d':'#865242','#533843');
   for(let j=0;j<count;j++){
     const xx=j*23;
     rect(xx,-41,22,33,j%2?'#b57d52':'#cb9060');
     line(xx+4,-27,xx+4,-12,'#613e3933',1.5);
     rect(xx,-8,22,4,'#7b463c');
   }
   for(let j=0;j<=count;j+=2){
     let tx=j*23+3;
     rect(tx-5,-12,10,27,'#5f413e');oval(tx,-13,5,3,sand);
     if(j<count-1){oval(tx+19,0,7,8,ink);oval(tx+19,-1,3,4,'#9f7059')}
   }
   c.restore()
 }
 wharf(6,43,m.portrait?6:10);wharf(w-(m.portrait?178:310),35,m.portrait?8:14);
 house(33,34,.96);house(98,29,1.2);
 for(let i=0;i<5;i++)block(w-52-i*23,18-(i%3)*8,21,12+(i%3)*8,7,i%2?'#ffc361':'#baefe1',i%2?roof:'#298891',shade);
 islet(6,h+2,102,1);pine(25,h-20,1.2);pine(54,h-11,.76);
 islet(w-16,h+18,141,0);house(w-63,h-9,1.18);pine(w-20,h-26,1.3);pine(w-106,h-3,.8);
 if(night)rect(0,0,w,h,'#10244937');
 c.restore();
}
function boat(c,sheet,x,y,dir,frame,size,show=false){
 const {oval,line}=kit(c), cell=sheet.width/8, sx=size*C(dir*P.OCT)*.31,sy=size*S(dir*P.OCT)*.155;
 if(!show){
   oval(x+3,y+4,size*.31,size*.11,'#1434493a');
   oval(x,y,size*.34,size*.14,null,'#edffff96',1.8);
   line(x-sx,y-sy,x+sx,y+sy,'#14344940',size*.12);
 }
 c.drawImage(sheet,frame*cell,dir*cell,cell,cell,x-size*.5,y-size*156/256,size,size);
}
function draw(c,background,sheet,s,t,still=false){
 const m=s.chart,pal=colors[m.course],{w,h}=m,{line,poly,oval,rect,label}=kit(c);
 c.save();c.lineCap='round';c.drawImage(background,0,0,w,h);
 const rnd=random(371), vibe=still?0:t;
 for(let a=0;a<76;a++){
   const x=(rnd()*w+vibe*5)%w, y=rnd()*h, u=3+2.3*S(a*113+vibe*2.2);
   line(x-u,y,x+u,y,'#f0fff697',1.8);
   if(a%3===0)line(x,y-u*.65,x,y+u*.65,'#ecfff7a8',1.6);
 }
 if(m.course===2){
   const q=m.rocks[1],xx=q.x-3,yy=q.y-(q.r-16)/65*67;
   c.save();c.translate(xx,yy);c.scale(1,.5);c.rotate(vibe*.78-1.55);
   const g=c.createLinearGradient(0,0,312,0);g.addColorStop(0,'#ffcf6599');g.addColorStop(1,'#fff0a000');
   poly([[0,0],[320,-58],[320,58]],g);c.restore();
   oval(xx,yy,14,13,'#ffbe4145');oval(xx,yy,5,6,'#fffeab');
 }else for(let j=0;j<3;j++){
   const x=((.54*w+vibe*29+j*28)%(w+96))-48,y=58+S(vibe*1.8+j)*6+Math.abs(1-j)*10;
   const b=5+3*S(vibe*3+j);
   line(x-8,y-b,x,y,'#20385180',3);line(x,y,x+8,y-b,'#20385180',3);
   line(x-8,y-b-1,x,y-1,paper,1.8);line(x,y-1,x+8,y-b-1,paper,1.8)
 }
 // Plot upcoming marks before painting the boat. Only the lit ring counts.
 const marks=m.gates;
 for(let i=0;i<marks.length;i++){
   const p=marks[i], x=p.x,y=p.y, hot=i===s.next;
   if(i<s.next){
     oval(x,y,11,6,'#12384962','#b0e5ca',1.7);
     line(x-4,y,x-1,y+3,paper,2);line(x-1,y+3,x+5,y-4,paper,2);continue;
   }
   if(!hot){
     oval(x,y+3,17,7,'#15445252');
     oval(x,y-3,14,14,'#103647b0','#f7f2cfba',1.8);
     label(String(i+1),x,y-2,16,'#fff6d9');continue;
   }
   const a=5*S(vibe*4);
   oval(x,y,44+a,22+a/2,'#ffd74038','#ffe697bc',2);
   oval(x,y,39,19.5,'#fcec5c50',ink,7);oval(x,y,39,19.5,null,yellow,4.5);
   const cy=y-38+2*S(vibe*3);
   poly([[x-8,cy+13],[x+8,cy+13],[x,cy+26]],ink);
   oval(x,cy,21,21,ink);oval(x,cy,18,18,yellow);
   label(String(i+1),x,cy+1,23,ink,900);
   for(let sign of [-1,1]){
     const u=x+sign*39;
     oval(u,y+2,10,4,'#14394d88');
     poly([[u-7,y],[u-4,y-12],[u+4,y-12],[u+7,y]],red,ink,1.6);
     rect(u-5,y-7,10,4,paper);oval(u,y-12,4,2,yellow)
   }
 }
 if(s.target&&P.dist(s,s.target)>50){
   const b=s.target;
   if(s.next===marks.length||P.dist(marks[s.next],b)>35){
     oval(b.x,b.y,11,6,null,paper,2.5);oval(b.x,b.y,3,2,paper);
   }
 }
 for(const q of s.bursts){
   const z=(s.ticks-q.t)/95;
   if(still)continue;
   for(let i=0;i<15;i++){
     const a=i*T/15+z,r=23+53*z;oval(q.x+r*C(a),q.y+r*.55*S(a)-S(z*Math.PI)*20,4*(1-z),3*(1-z),i%2?yellow:paper);
   }
 }
 for(const f of s.wake){
   const v=(s.ticks-f.t)/115;
   for(const side of [-1,1]){
     const r=side*(6+31*v);
     c.globalAlpha=(1-v)*.74;oval(f.x+r*S(f.a),f.y-r*C(f.a)*.5,5-2*v,2.3,paper)
   }
 }
 c.globalAlpha=1;
 boat(c,sheet,s.x,s.y,s.row,Math.floor(vibe*8)%8,m.portrait?86:96);
 c.restore();
}
function inspect(c,sheet,m,dir,frame,names,legend){
 const {w,h,portrait:v}=m,{rect,line,label,oval}=kit(c);
 const x=w/2,y=h*(v?.34:.367),size=v?346:322;
 c.save();rect(0,0,w,h,'#103446');
 for(let i=0;i<Math.max(w,h);i+=32){line(0,i,w,i,'#3c748434');line(i,0,i,h,'#3c748434')}
 const b=y-size*156/256, u=x-size/2;
 rect(u,b,size,size,'#163e4f');c.strokeStyle='#80c3bc70';c.lineWidth=1.8;c.strokeRect(u,b,size,size);
 oval(x,y,size*.45,size*.225,'#68cfc514','#7bdacf61',1.5);
 boat(c,sheet,x,y,dir,frame,size,true);
 c.save();c.setLineDash([7,5]);line(u-16,y,u+size+16,y,'#ffe387',1.5);line(x,b-9,x,b+size+9,'#ffe387',1.5);c.restore();
 oval(x,y,8,8,ink,yellow,3);oval(x,y,2.5,2.5,yellow);
 if(v){
   label(names[dir]+'    /    '+String(frame+1).padStart(2,'0')+' · 08',x,42,24,yellow);
   label(legend+'    (128, 156)',x,b+size+47,23,paper);
 }else{
   label(names[dir],w*.164,y-60,38,paper);label(String(frame+1).padStart(2,'0')+' / 08',w*.164,y-13,27,yellow);
   label(legend,w*.835,y-60,24,paper);label('(128, 156)',w*.835,y-15,25,yellow);
 }
 const cells=boxes(m);
 for(let j=0;j<8;j++){
   const a=cells[j],hot=j===dir;
   rect(a.x,a.y,a.w,a.h,hot?'#2f7a82':'#21495c');
   if(hot){c.strokeStyle=yellow;c.lineWidth=3;c.strokeRect(a.x,a.y,a.w,a.h)}
   const sz=Math.min(a.w*.9,a.h-27);
   boat(c,sheet,a.x+a.w/2,a.y+(a.h-26)*.606,j,frame,sz,true);
   label(names[j],a.x+a.w/2,a.y+a.h-20,v?21:18,hot?yellow:paper)
 }
 c.restore();return cells;
}
function boxes(m){
 const {w,h,portrait:v}=m,n=v?4:8,wd=(w-40)/n, size=v?142:154;
 return Array.from({length:8},(_,j)=>({x:25+j%n*wd,y:h-(v?2:1)*size-22+Math.floor(j/n)*size,w:wd-10,h:size-10}))
}
return {draw,staticMap,inspect,boxes,boat,colors};
})(typeof Pilot!=='undefined'?Pilot:require('./helm.js'));
if(typeof module==='object'&&module.exports)module.exports=Charts;
