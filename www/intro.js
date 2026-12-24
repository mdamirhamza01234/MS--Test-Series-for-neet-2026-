/* 4 second opening animation: plays once each time the app is opened (tap to skip). */
(function(){
var box=document.getElementById('intro');
if(!box) return;
var seen=false;
try{ seen=sessionStorage.getItem('mst_intro')==='1'; sessionStorage.setItem('mst_intro','1'); }catch(e){}
if(seen || location.hash){ box.remove(); return; }
document.body.classList.add('noscroll');
var done=false, raf=0;
function end(){
  if(done) return; done=true; cancelAnimationFrame(raf);
  box.classList.add('out'); document.body.classList.remove('noscroll');
  setTimeout(function(){ box.remove(); }, 350);
}
box.addEventListener('click', end);
try{
const C=document.getElementById('c'),x=C.getContext('2d'),TAU=Math.PI*2,K=1080/687;
const cl=v=>Math.max(0,Math.min(1,v)),p=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,out=k=>1-(1-k)**3,back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2;
const R=i=>{const s=Math.sin(i*91.7)*4375.5;return s-Math.floor(s)};
const GOLD=['#fff3b0','#ffc52e','#b97400','#ffdd66'],WHITE=['#fff','#fff','#c8d8ff'];
const lg=(y0,y1,c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g};
function path(d,fill,st,w){const q=new Path2D(d);if(fill){x.fillStyle=fill;x.fill(q)}if(st){x.strokeStyle=st;x.lineWidth=w;x.stroke(q)}}
function line(d,u,w,c){if(!u)return;x.save();x.lineCap=x.lineJoin='round';x.setLineDash([3000*u,4000]);path(d,0,c,w);x.restore()}
function circ(X,Y,r,fill,st,w){x.beginPath();x.arc(X,Y,r,0,TAU);if(fill){x.fillStyle=fill;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=w;x.stroke()}}
function glow(X,Y,r,c,a){if(a<=0)return;x.save();x.globalAlpha=a;x.globalCompositeOperation='lighter';const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');circ(X,Y,r,g);x.restore()}
function spark(X,Y,r,a){if(a<=0)return;glow(X,Y,r*.6,'#ffd45c',a);x.save();x.globalAlpha=a;x.fillStyle='#fff';x.beginPath();x.ellipse(X,Y,r,r*.04,0,0,TAU);x.ellipse(X,Y,r*.04,r,0,0,TAU);x.fill();x.restore()}
function pop(t,a,X,Y,draw,dx=0,dy=0){const u=p(t,a,a+.5);if(!u)return;const b=back(u),e=out(u);x.save();x.globalAlpha*=cl(u*3);x.translate(X+dx*(1-e),Y+dy*(1-e));x.scale(b*Math.cos((1-e)*Math.PI),b);x.translate(-X,-Y);draw();x.restore()}
function text(s,X,Y,size,w,fill,italic=1){x.font=`${italic?'italic 900':'700'} ${size}px Montserrat,Arial Black,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=fill;x.fillText(s,X,Y,w)}

function background(t){
 const g=x.createRadialGradient(345,330,20,345,500,900);g.addColorStop(0,'#2a9bff');g.addColorStop(.35,'#0a45c8');g.addColorStop(1,'#01082e');x.fillStyle=g;x.fillRect(-100,-100,900,1750);
 for(let i=0;i<40;i++)glow(R(i)*687,(R(i+50)*1527-t*(15+R(i+9)*40)+1527)%1527,3+R(i+3)*7,'#8fd8ff',.8);
 // ghoomta DNA
 x.save();x.translate(75+(out(p(t,.5,1.4))-1)*260,130);x.rotate(.62);x.globalAlpha=.85;
 for(let i=-9;i<10;i++){const a=i*.55+t*3,y=i*24,X=Math.sin(a)*46;line(`M${X} ${y}L${-X} ${y}`,1,3,'#3fa9ff');circ(X,y,6+2*Math.cos(a),'#9fe4ff');circ(-X,y,6-2*Math.cos(a),'#55b8ff')}x.restore();
 // body + lungs hologram
 pop(t,.9,590,200,()=>{x.globalAlpha*=.75;circ(590,75,38,'rgba(80,180,255,.3)','#7fd4ff',3);
  path('M570 112V135C520 145 500 170 490 230L475 340H510L530 250V370H650V250L670 340H705L690 230C680 170 660 145 610 135V112Z','rgba(60,150,255,.28)','#7fd4ff',3);
  line('M590 130V200L572 222M590 200L608 222',1,5,'#d5f4ff');for(const s of [-1,1])path(`M${590+s*10} 195C${590+s*55} 175 ${590+s*62} 260 ${590+s*52} 290Q${590+s*25} 270 ${590+s*10} 285Z`,'rgba(150,220,255,.55)','#d5f4ff',2)},300,0);
 for(const [X,Y,r] of [[625,340,34],[40,40,28],[655,460,20]]){x.beginPath();for(let i=0;i<6;i++)x.lineTo(X+r*Math.cos(i*TAU/6+t*.6),Y+r*Math.sin(i*TAU/6+t*.6));x.closePath();x.strokeStyle='rgba(130,210,255,.5)';x.lineWidth=2;x.stroke()}
}
const RP=[[350,268],[368,294],[334,318],[362,343],[410,370],[420,402],[398,435],[414,468],[478,497],[522,530],[505,562],[440,585],[385,610]];
function rpt(v){const q=cl(v)*(RP.length-1),j=Math.min(RP.length-2,Math.floor(q)),f=q-j,P=h=>RP[Math.max(0,Math.min(RP.length-1,h))];
 return [0,1].map(d=>{const a=P(j-1)[d],b=P(j)[d],c=P(j+1)[d],e=P(j+2)[d];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-e)*f*f+(3*b-a-3*c+e)*f*f*f)})}
function road(u){const n=240,m=Math.floor(n*u);for(const [dy,c,k] of [[4,'#8a5200',1],[0,null,1],[-1,'#fff3b0',.22]]){
 for(let i=n-m;i<n;i++){const [X,Y]=rpt(i/n);circ(X,Y+dy,(3+27*(i/n)**1.4)*k,c||lg(268,610,['#fff6c4','#ffd23a','#d99100']))}}}
const climb=t=>{const k=p(t,.05,1);return k*k*(3-2*k)};
function scene(t){
 pop(t,-.6,345,450,()=>{path('M0 640L90 520 150 505 215 380 270 360 325 265 355 250 405 325 455 345 525 450 575 440 687 570V760H0Z',lg(250,740,['#04123f','#0a2a80','rgba(10,50,150,0)']));
  line('M0 640L90 520 150 505 215 380 270 360 325 265 355 250 405 325 455 345 525 450 575 440 687 570',1,3,'rgba(90,180,255,.75)');
  path('M355 250L330 380 260 470 215 600 220 385 270 360ZM455 345L470 450 560 560 525 450Z','rgba(70,140,255,.25)')},0,450);
 const ru=climb(t);road(ru);if(ru>0&&ru<1){const [X,Y]=rpt(1-ru);spark(X,Y,70,1);for(let i=1;i<14;i++){const [a,b]=rpt(1-ru+i*.018);glow(a+(R(i)-.5)*40,b+(R(i+4)-.5)*30,12,'#ffe27a',1-i/14)}}
 const lp=p(t,3.3,3.95);if(lp>0&&lp<1){const [X,Y]=rpt(1-lp);spark(X,Y,45,Math.sin(Math.PI*lp))}
 const s=p(t,.95,1.35);if(s){glow(350,235,190,'#ffc63a',.9*cl(s*3));x.save();x.translate(350,235);x.rotate(t*.4);for(let i=0;i<14;i++){x.rotate(TAU/14);path('M0 0L150 -5L150 5Z','rgba(255,215,110,.2)')}x.restore();
  x.save();x.translate(350,235);x.rotate((1-back(s))*6);x.scale(back(s),back(s));path('M0 -45L12 -14 45 -12 20 9 28 42 0 24 -28 42 -20 9 -45 -12 -12 -14Z',lg(-45,42,GOLD),'#8a5200',2);x.restore()}
 pop(t,1,150,450,()=>{const d='M122 340C80 330 50 365 62 415C72 455 120 450 108 485C95 540 15 540 15 485C15 440 85 440 120 485C150 525 165 535 195 520M180 362C225 375 215 440 165 455C120 470 100 465 108 485';
  line(d,1,17,'#4d6db8');line(d,1,10,'#eef4ff');circ(122,340,11,'#fff');circ(180,362,11,'#fff');circ(203,515,42,lg(473,557,['#fff','#8ea2cf','#f4f8ff','#6a7fb5']),'#3d5694',3);circ(203,515,31,lg(484,546,['#5670ad','#dfe9ff']),'#fff',3);circ(203,515,11,lg(504,526,['#fff','#7d93c6']))},-400,0);
 line('M480 570H550L565 550 585 590 605 490 630 620 648 545 662 570H690',p(t,1.2,1.9),5,'#e6f8ff');
 const br=Math.sin(t*3)*2;
 pop(t,1.2,345,580,()=>{x.translate(0,br);const sh=lg(490,780,['#fff','#dbe6ff','#8ea9ee']);
  path('M322 486Q322 505 300 514C250 525 228 545 220 590L196 740L232 750L262 640L258 780H438L434 640L462 750L500 740L474 590C466 545 444 525 394 514Q374 505 374 486Z',sh,'#6fd8ff',2);
  path('M326 462Q328 505 318 514Q347 528 378 514Q368 505 370 462Z','#8a5a48');
  path('M318 512Q347 530 378 512L384 524Q347 548 312 524Z','#fff','#9fb4ea',2);
  for(const [X,r] of [[304,-.2],[392,.2]]){x.beginPath();x.ellipse(X,449,9,17,r,0,TAU);x.fillStyle='#9a6350';x.fill()}
  path('M305 455C292 415 306 392 326 392C334 380 362 380 372 391C396 394 404 420 391 455C388 470 378 478 372 486Q362 476 356 490Q348 478 340 488Q330 476 324 485C316 476 308 468 305 455Z',lg(385,490,['#1b2340','#05070f']));
  line('M318 412Q338 390 372 402M312 432Q325 408 350 405M355 420Q378 415 388 440',1,4,'#2e4273');
  line('M330 540Q332 522 347 522Q364 522 366 540',1,8,'#0a0f22');
  path('M262 640C262 570 290 535 347 535C405 535 434 570 434 640L440 770H256Z',lg(535,760,['#1a2446','#070b1a']),'#3c5cae',3);
  line('M290 545Q262 580 262 660M404 545Q434 580 434 660',1,17,'#0b1128');
  line('M274 650Q347 625 422 650',1,3,'#3c5cae');
  circ(347,600,33,null,'#fff',3);text('NEET',347,602,21,52,'#fff')},0,450)}
function panel(t){pop(t,1.25,343,900,()=>{const d='M70 690C170 640 230 760 343 750C460 760 520 640 617 690C700 730 690 830 660 1000C640 1160 560 1250 343 1250C130 1250 50 1160 30 1000C0 830 -10 730 70 690Z';
 path(d,lg(650,1250,['#06164f','#020a30']));x.save();x.shadowColor='#2aa8ff';x.shadowBlur=30;line(d,1,7,'#38a8ff');x.restore();line('M22 930C15 1100 80 1215 240 1262M665 930C672 1100 605 1215 450 1262',out(p(t,1.7,2.4)),5,lg(930,1260,GOLD))},0,600)}
function word(t){ // har akshar 3D mein udkar aata hai
 const L=[['i',190,45],['l',236,42],['e',279,76],['s',352,68],['t',422,52],['n',538,62],['e',602,52]];
 const fly=(a,X,draw)=>{const u=p(t,a,a+.4);if(!u)return;const e=out(u),b=back(u),z=mix(4,1,e);x.save();x.globalAlpha=cl(u*3);x.translate(mix(343+(X-343)*4,X,e),mix(1250,785,b));x.scale(z*Math.cos((1-e)*TAU),z);x.rotate((1-e)*(X/687-.5)*2);draw();x.restore()};
 const ex=(c,w,X,Y,sz,fill)=>{for(let j=9;j>0;j--)text(c,X+j*.5,Y+j,sz,w,'#1c347c');text(c,X,Y,sz,w,fill)};
 fly(1.45,120,()=>{const m=(d,f)=>{for(let j=9;j>0;j--){x.save();x.translate(j*.5,j);path(d,'#1c347c');x.restore()}path(d,f)};
  m('M-72 55L-42 -92H10L20 -10L70 -92H118L90 55H45L60 -45L5 55H-18L-28 -45L-48 55Z','#fff');m('M20 -10L70 -92H118L90 55H45L60 -45L5 55Z',lg(-92,55,GOLD));path('M-110 75C-40 65 0 -75 100 -95C40 -40 -10 75 -110 75Z',lg(-95,75,GOLD))});
 L.forEach(([c,X,w],i)=>fly(1.55+i*.06,X+w/2,()=>ex(c,w,0,0,135,lg(-60,60,WHITE))));
 fly(1.95,502,()=>{['#c80f18','#fff','#e01b22','#fff','#c80f18'].forEach((c,i)=>circ(0,10,[40,31,22,13,6][i],c))});
 const a=p(t,2.3,2.5);if(a){x.save();x.translate(502+400*(1-a),795-320*(1-a));line('M0 0L45 -40',1,8,'#d99a10');path('M36 -31L33 -53 55 -70 56 -45 80 -43 61 -27Z',lg(-70,-27,GOLD));path('M-6 6L17 -4 7 -14Z','#fff0a8');x.restore()}}
function banner(t,a,Y,side,d,cols,edge){const u=p(t,a,a+.4);if(!u)return false;x.translate(343+(1-out(u))*side*700,Y);const b=1-.14*Math.sin(Math.PI*p(t,a+.4,a+.62));x.scale(b,1/b);x.rotate((1-out(u))*side*.3);
 for(let j=12;j>0;j-=2){x.save();x.translate(0,j);path(d,edge);x.restore()}path(d,lg(-60,60,cols),'#ffe27a',3);return true}
function lower(t){
 x.save();if(banner(t,2.05,880,-1,'M-258 -45H260L290 45H-292Z',GOLD,'#7a4a00')){text('Test Series',0,4,66,350,'#07103c');line('M-245 0H-190M190 0H245',1,6,'#07103c')}x.restore();
 x.save();if(banner(t,2.3,1002,1,'M-245 -55H255Q285 -52 290 -25L305 45Q310 62 285 62H-290Q-310 60 -298 40L-275 -35Q-265 -55 -245 -55Z',['#ff433a','#c30512','#790008'],'#450005')){text('2025',-105,6,82,205,'#fff');text('to',48,12,62,70,'#ffd23a');text('26',165,6,82,110,'#fff')}x.restore();
 pop(t,2.65,343,1100,()=>{text('N E E T   P R E P A R A T I O N',345,1102,31,450,'#fff',0);line('M25 1102H100M590 1102H662',1,3,'#fff')},0,80);
 pop(t,2.8,345,1165,()=>{path('M345 1140C325 1122 295 1122 275 1130L292 1180C312 1175 332 1178 345 1190C358 1178 378 1175 398 1180L415 1130C395 1122 365 1122 345 1140Z',lg(1122,1190,GOLD),'#fff0a8',2);line('M345 1140V1188',1,3,'#7a4a00');
  line('M80 1170Q190 1205 275 1165M610 1170Q500 1205 415 1165',1,8,lg(1160,1205,GOLD))},0,150);
 // lab table, kitabein, flask
 pop(t,2.4,343,1420,()=>{x.fillStyle=lg(1300,1527,['rgba(30,120,255,0)','#0a3aa8','#020c38']);x.fillRect(-60,1300,810,300);line('M-20 1490Q340 1560 710 1450',1,14,lg(1450,1530,GOLD))},0,200);
 [['BIOLOGY','#b41824',1415,3.0],['CHEMISTRY','#12763c',1355,2.85],['PHYSICS','#1746a8',1295,2.7]].reverse().forEach(([n,c,y,a],i)=>pop(t,a,130,y,()=>{path(`M-10 ${y}L25 ${y-20}H270L250 ${y}Z`,'#4d7be0');path(`M250 ${y}L270 ${y-20}V${y+35}L250 ${y+55}Z`,'#e8edf8');path(`M-10 ${y}H250V${y+55}H-10Z`,c,'#ffd766',2);text(n,135,y+29,32,190,'#fff')},-450,0));
 pop(t,2.95,590,1340,()=>{path('M560 1280H605V1330L655 1415Q660 1430 640 1432H525Q505 1430 512 1415L560 1330Z','rgba(170,225,255,.25)','#cfeeff',4);path('M540 1368H624L655 1418Q652 1428 640 1428H526Q512 1427 515 1417Z','rgba(40,170,255,.75)')},350,0);
 pop(t,3.05,500,1430,()=>{line('M505 1420C560 1360 640 1420 700 1370',1,13,'#10214f');circ(470,1430,45,'#dbe6ff','#7f97d0',6);circ(470,1430,28,'#5b74b0','#fff',4)},350,0)}
/* camera: time, x, y, zoom */
const CAM=[[0,388,590,2.7],[.35,400,500,2.7],[.7,375,370,2.7],[1,350,265,2.9],[1.55,343.5,680,1.1],[2.4,343.5,800,1.08],[2.75,343.5,790,1.04],[3.2,343.5,763.5,1],[4,343.5,763.5,1]];
function draw(t){
 let i=0;while(i<CAM.length-2&&t>CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1];let k=p(t,a[0],b[0]);k=k*k*(3-2*k);const [X,Y,z]=[1,2,3].map(j=>mix(a[j],b[j],k));
 let q=0;for(const h of [1,1.95,2.5,2.7])if(t>h&&t<h+.25)q=12*(1-(t-h)/.25);
 x.setTransform(K,0,0,K,0,0);x.fillStyle='#01082e';x.fillRect(0,0,687,1527);
 x.translate(343.5+Math.sin(t*90)*q,763.5+Math.cos(t*77)*q);x.scale(z,z);x.translate(-X,-Y);
 background(t);scene(t);panel(t);word(t);lower(t);
 for(const [h,col] of [[1,'255,225,130'],[1.95,'255,255,255']]){const w=p(t,h,h+.5);if(w>0&&w<1){const [X,Y]=h==1?[350,240]:[502,795];circ(X,Y,20+260*out(w),null,`rgba(${col},${1-w})`,16*(1-w))}}
 const boom=p(t,2.5,3.3);if(boom>0&&boom<1){x.beginPath();x.ellipse(343,950,480*out(boom),300*out(boom),0,0,TAU);x.strokeStyle=`rgba(255,205,60,${1-boom})`;x.lineWidth=18*(1-boom);x.stroke();
  for(let i=0;i<45;i++){const an=R(i)*TAU,r=80+out(boom)*(150+R(i+7)*300);spark(343+Math.cos(an)*r,950+Math.sin(an)*r*.8,8+R(i+3)*14,1-boom)}}
 const s=p(t,3.2,3.85);if(s>0&&s<1){x.save();x.globalCompositeOperation='lighter';const sx=mix(-350,1000,s),g=x.createLinearGradient(sx-90,0,sx+90,60);g.addColorStop(0,'transparent');g.addColorStop(.5,'rgba(255,240,190,.3)');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,687,1527);x.restore()}
 spark(350,222,70,p(t,3.4,3.9));
 const fl=Math.sin(Math.PI*p(t,.93,1.23));if(fl>0){x.fillStyle=`rgba(255,245,210,${fl*.6})`;x.fillRect(-100,-100,900,1750)}
}
var started=false, t0=null;
function begin(){
  if(started||done) return; started=true;
  raf=requestAnimationFrame(function loop(n){
    if(t0===null) t0=n;
    var t=(n-t0)/1000;
    try{ draw(Math.min(t,4)); }catch(e){ return end(); }
    if(t<4) raf=requestAnimationFrame(loop); else end();
  });
}
try{ draw(0); }catch(e){}   // first frame at once, so no empty screen
if(document.fonts&&document.fonts.load) document.fonts.load('italic 900 100px Montserrat').catch(function(){});
begin();
setTimeout(end,6000);
}catch(e){ end(); }
})();
