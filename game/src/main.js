// BELLTIDE — ring the harbor bells before the moths eat the light.
// One rule: shoot the moths, catch falling embers for combo. Risk pays:
// embers caught low (near the water) are worth triple.
// Harbor rule of thumb: the nearest moth is always the loudest threat.
const cv=document.getElementById('game'),x=cv.getContext('2d'),W=960,H=640;
const shot=new URLSearchParams(location.search).get('shot');
let seed=shot?12345:Date.now()%2147483647;
const rnd=()=> (seed=(seed*1103515245+12345)%2147483648)/2147483648;
const S={mode:shot?'play':'title',score:shot?12480:0,lives:3,wave:shot?4:1,combo:1,time:0,shake:0,flash:0};
const boat={x:480,y:552,vx:0,cool:0,inv:0},mouse={x:480,y:220,down:false},keys={};
let moths=[],flares=[],embers=[],parts=[],stars=[];
for(let i=0;i<90;i++)stars.push({x:rnd()*W,y:rnd()*360,r:1+rnd()*2});
function spawnWave(){const n=5+S.wave*2;for(let i=0;i<n;i++){const kind=i%7===6?'warden':(i%3===2?'dart':'moth');
 moths.push({x:70+rnd()*820,y:-40-i*55,vx:(rnd()-.5)*1.4,vy:.55+rnd()*.5+S.wave*.07,hp:kind==='warden'?6:kind==='dart'?1:2,kind,ph:rnd()*9});}}
function reset(){S.score=0;S.lives=3;S.wave=1;S.combo=1;S.mode='play';moths=[];flares=[];embers=[];spawnWave();}
function burst(px,py,c,n=16){for(let i=0;i<n;i++)parts.push({x:px,y:py,vx:(rnd()-.5)*7,vy:(rnd()-.5)*7,l:34,c});}
function fire(){if(boat.cool>0||S.mode!=='play')return;boat.cool=11;const a=Math.atan2(mouse.y-boat.y,mouse.x-boat.x);
 flares.push({x:boat.x,y:boat.y-28,vx:Math.cos(a)*11,vy:Math.sin(a)*11});burst(boat.x,boat.y-30,'#ffd166',4);}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '){fire();e.preventDefault();}
 if(e.key.toLowerCase()==='r')reset();if(e.key.toLowerCase()==='p'&&S.mode!=='over')S.mode=S.mode==='pause'?'play':'pause';
 if(e.key==='Enter'&&S.mode!=='play')reset();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height;});
cv.addEventListener('mousedown',()=>{mouse.down=true;if(S.mode!=='play')reset();else fire();});
addEventListener('mouseup',()=>mouse.down=false);
function update(){S.time++;if(S.mode!=='play')return;
 const L=keys.a||keys.arrowleft,R=keys.d||keys.arrowright;
 boat.vx+=((R?1:0)-(L?1:0))*.75;boat.vx*=.86;boat.x=Math.max(55,Math.min(W-55,boat.x+boat.vx));
 boat.cool--;boat.inv--;if(mouse.down)fire();
 if(!moths.length){S.wave++;S.score+=500*S.wave;spawnWave();}
 for(const m of moths){m.ph+=.06;m.x+=m.vx+Math.sin(m.ph)*(m.kind==='dart'?2.6:1.1);m.y+=m.vy;
  if(m.x<35||m.x>W-35)m.vx*=-1;
  if(m.y>H-95){m.y=-30;m.x=70+rnd()*820;hurt();}}
 for(const f of flares){f.x+=f.vx;f.y+=f.vy;}
 flares=flares.filter(f=>f.y>-20&&f.x>-20&&f.x<W+20);
 for(const f of flares)for(const m of moths){if(Math.hypot(f.x-m.x,f.y-m.y)<(m.kind==='warden'?44:30)){f.y=-99;m.hp--;burst(m.x,m.y,'#fff3b0',7);
   if(m.hp<=0){m.dead=true;const base=m.kind==='warden'?900:m.kind==='dart'?220:150;S.score+=base*S.combo;
    embers.push({x:m.x,y:m.y,vy:1.6});burst(m.x,m.y,m.kind==='warden'?'#ff8fa3':'#ffd166',26);}}}
 moths=moths.filter(m=>!m.dead);
 for(const e of embers){e.y+=e.vy;e.vy+=.025;
  if(Math.abs(e.x-boat.x)<62&&Math.abs(e.y-boat.y)<34){e.got=true;const low=e.y>500;S.combo=Math.min(9,S.combo+1);
   S.score+=(low?450:150)*S.combo;burst(e.x,e.y,'#ffe66d',18);S.flash=5;}
  if(e.y>H-70){e.got=true;S.combo=1;}}
 embers=embers.filter(e=>!e.got);
 for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.l--;}parts=parts.filter(p=>p.l>0);
 S.shake=Math.max(0,S.shake-1);S.flash=Math.max(0,S.flash-1);}
function hurt(){if(boat.inv>0)return;boat.inv=90;S.lives--;S.combo=1;S.shake=12;burst(boat.x,boat.y,'#ff5964',30);
 if(S.lives<=0)S.mode='over';}
function bell(cx,cy,s,c){x.fillStyle=c;x.beginPath();x.moveTo(cx,cy-s);x.quadraticCurveTo(cx+s,cy-s*.2,cx+s*.8,cy+s*.55);
 x.lineTo(cx-s*.8,cy+s*.55);x.quadraticCurveTo(cx-s,cy-s*.2,cx,cy-s);x.fill();x.fillRect(cx-s*.9,cy+s*.55,s*1.8,5);
 x.beginPath();x.arc(cx,cy+s*.85,s*.22,0,7);x.fill();}
function moth(m){const s=m.kind==='warden'?42:m.kind==='dart'?24:30,fl=Math.sin(m.ph*4)*10;
 x.save();x.translate(m.x,m.y);x.fillStyle=m.kind==='warden'?'#ff5964':m.kind==='dart'?'#c77dff':'#f4a261';
 for(const d of[-1,1]){x.beginPath();x.ellipse(d*s*.75,-4-fl*.3,s*.8,s*.42,d*.55,0,7);x.fill();
  x.beginPath();x.ellipse(d*s*.6,s*.45,s*.55,s*.3,-d*.5,0,7);x.fill();}
 x.fillStyle='#2b1608';x.beginPath();x.ellipse(0,0,s*.34,s*.62,0,0,7);x.fill();
 x.fillStyle='#ffe66d';x.beginPath();x.arc(-7,-s*.42,4,0,7);x.arc(7,-s*.42,4,0,7);x.fill();
 if(m.kind==='warden'){x.strokeStyle='#ffe66d';x.lineWidth=4;x.beginPath();x.arc(0,0,s+9,0,7);x.stroke();}
 x.restore();}
function draw(){x.save();if(S.shake)x.translate((rnd()-.5)*S.shake,(rnd()-.5)*S.shake);
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#071b33');g.addColorStop(.62,'#0d4356');g.addColorStop(1,'#06202e');
 x.fillStyle=g;x.fillRect(-20,-20,W+40,H+40);
 x.fillStyle='#fff8d6';for(const s of stars){x.globalAlpha=.45+.4*Math.sin(S.time*.04+s.x);x.fillRect(s.x,s.y,s.r,s.r);}x.globalAlpha=1;
 x.fillStyle='#f7e7a1';x.beginPath();x.arc(845,92,42,0,7);x.fill();x.fillStyle='#0a2a44';x.beginPath();x.arc(828,80,38,0,7);x.fill();
 // harbor bells across the top — the thing you defend
 for(let i=0;i<9;i++)bell(105+i*94,86,25,i<S.wave+2?'#ffd166':'#8a6d3b');
 x.strokeStyle='#d9a441';x.lineWidth=4;x.beginPath();x.moveTo(55,48);x.lineTo(905,48);x.stroke();
 // sea
 x.fillStyle='#07304a';x.fillRect(-20,566,W+40,94);x.strokeStyle='#35c4b5';x.lineWidth=3;
 for(let r=0;r<3;r++){x.beginPath();for(let i=0;i<=W;i+=24)x.lineTo(i,582+r*24+Math.sin(i*.025+S.time*.07+r)*5);x.stroke();}
 for(const e of embers){x.fillStyle='#ffe66d';x.shadowColor='#ffb703';x.shadowBlur=18;x.beginPath();x.arc(e.x,e.y,9,0,7);x.fill();x.shadowBlur=0;}
 for(const m of moths)moth(m);
 for(const f of flares){x.fillStyle='#fff3b0';x.shadowColor='#ffd166';x.shadowBlur=16;x.beginPath();x.arc(f.x,f.y,6,0,7);x.fill();x.shadowBlur=0;}
 // keeper boat
 x.save();x.translate(boat.x,boat.y+Math.sin(S.time*.08)*3);if(boat.inv>0&&S.time%6<3)x.globalAlpha=.45;
 x.fillStyle='#8b3a1f';x.beginPath();x.moveTo(-58,18);x.lineTo(58,18);x.lineTo(38,44);x.lineTo(-38,44);x.closePath();x.fill();
 x.fillStyle='#d9a441';x.fillRect(-58,12,116,8);x.fillStyle='#5b2a16';x.fillRect(-4,-58,8,72);
 x.fillStyle='#fff1cf';x.beginPath();x.moveTo(4,-56);x.lineTo(48,-8);x.lineTo(4,-8);x.closePath();x.fill();
 x.fillStyle='#ff5964';x.beginPath();x.moveTo(-4,-56);x.lineTo(-40,-14);x.lineTo(-4,-14);x.closePath();x.fill();
 bell(0,-66,15,'#ffd166');x.restore();
 // aim line
 x.strokeStyle='rgba(255,230,109,.5)';x.setLineDash([4,8]);x.beginPath();x.moveTo(boat.x,boat.y-30);x.lineTo(mouse.x,mouse.y);x.stroke();x.setLineDash([]);
 for(const p of parts){x.fillStyle=p.c;x.fillRect(p.x,p.y,5,5);}
 hud();x.restore();
 if(S.flash){x.fillStyle='rgba(255,214,102,.14)';x.fillRect(0,0,W,H);}}
function hud(){x.fillStyle='rgba(3,18,30,.82)';x.fillRect(0,0,W,42);
 x.fillStyle='#ffe9b0';x.font='900 24px Georgia';x.textAlign='left';x.fillText('SCORE '+S.score.toLocaleString(),18,30);
 x.textAlign='center';x.fillText('WAVE '+S.wave+' / 9 BELLS',W/2,30);
 x.textAlign='right';x.fillText('LIVES '+'♥'.repeat(Math.max(0,S.lives))+'  COMBO ×'+S.combo,W-18,30);
 if(S.mode==='title')panel('BELLTIDE','Ring 9 bells. Shoot the moths.','Catch embers low for ×3 — click or ENTER to sail');
 if(S.mode==='pause')panel('PAUSED','The harbor holds its breath.','P to resume');
 if(S.mode==='over')panel('GAME OVER','FINAL SCORE '+S.score.toLocaleString(),'Wave '+S.wave+' · R or click to sail again');}
function panel(a,b,c){x.fillStyle='rgba(3,18,30,.78)';x.fillRect(150,205,660,215);
 x.strokeStyle='#d9a441';x.lineWidth=5;x.strokeRect(150,205,660,215);x.textAlign='center';
 x.fillStyle='#ffd166';x.font='900 64px Georgia';x.fillText(a,W/2,285);
 x.fillStyle='#fff8e7';x.font='700 27px Georgia';x.fillText(b,W/2,335);
 x.font='600 20px system-ui';x.fillText(c,W/2,380);}
if(shot==='over'){S.mode='over';S.lives=0;}
if(shot==='title'){S.mode='title';}
if(shot){spawnWave();for(let i=0;i<150;i++)update();
 // stage a readable mid-action frame for the dossier
 moths.forEach((m,i)=>{m.y=150+(i%4)*72;m.x=110+i*72;});
 embers.push({x:boat.x+30,y:520,vy:1},{x:300,y:330,vy:1});
 flares.push({x:boat.x-60,y:430,vx:-4,vy:-9},{x:boat.x+90,y:390,vx:4,vy:-9});
 mouse.x=640;mouse.y=210;}
function frame(){update();draw();requestAnimationFrame(frame);}frame();
