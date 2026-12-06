{
const $=id=>document.getElementById(id);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const won=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const num=n=>n<10?(Math.round(n*10)/10).toLocaleString('ko-KR'):Math.round(n).toLocaleString('ko-KR');
const st={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const M=[
 {h:1/3,t:'20분',title:'심장이 먼저 진정합니다',body:'심박수와 혈압이 떨어집니다.',src:'WHO',o:['heart'],c:['심장','심박수·혈압 하강']},
 {h:12,t:'12시간',title:'혈액 속 일산화탄소가 정상으로',body:'혈중 일산화탄소 농도가 정상 수준으로 내려가고, 그만큼 산소가 몸 구석구석에 더 잘 닿습니다.',src:'WHO',o:['ves'],c:['혈액','일산화탄소 정상화']},
 {h:48,t:'48시간',title:'냄새와 맛이 돌아오기 시작합니다',body:'손상된 신경 말단이 다시 자라기 시작하고 후각과 미각이 나아지기 시작합니다.',src:'WHO 동지중해 지역사무소',o:['sense'],c:['후각·미각','회복 시작']},
 {h:336,t:'2~12주',title:'혈액순환과 폐 기능이 좋아집니다',body:'혈액순환이 개선되고 폐 기능이 높아집니다. 계단과 오르막이 조금씩 덜 버거워집니다.',src:'WHO',o:['lung','ves'],c:['폐·혈관','순환과 폐 기능 개선']},
 {h:730,t:'1~9개월',title:'기침과 숨참이 줄어듭니다',body:'기침과 숨가쁨이 줄고, 폐 속 섬모가 다시 자라 점액을 밀어내고 감염을 막는 힘이 돌아옵니다.',src:'WHO · 미국암학회',o:['lung'],c:['폐','기침·숨참 감소']},
 {h:8760,t:'1년',title:'관상동맥질환 위험이 절반으로',body:'관상동맥질환의 추가 위험이 계속 피우는 사람의 절반 수준으로 줄어듭니다.',src:'WHO · 미국암학회',o:['heart'],c:['심장','관상동맥질환 위험 절반']},
 {h:43800,t:'5년',title:'뇌졸중 위험이 줄어듭니다',body:'금연 후 5~10년이 지나면 뇌졸중 위험이 낮아지고, 입·목·후두암 위험은 절반으로 줄어듭니다.',src:'미국암학회',o:['brain'],c:['뇌','뇌졸중 위험 감소']},
 {h:87600,t:'10년',title:'폐암 위험이 흡연자의 절반으로',body:'폐암 위험이 계속 피우는 사람의 약 절반으로 떨어지고, 입·목·식도·방광·자궁경부·췌장암 위험도 줄어듭니다.',src:'WHO',o:['lung'],c:['폐','폐암 위험 절반']},
 {h:131400,t:'15년',title:'심장은 비흡연자와 같은 출발선에',body:'관상동맥질환 위험이 담배를 피운 적 없는 사람과 같은 수준이 됩니다.',src:'WHO',o:['heart'],c:['심장','비흡연자 수준']}
];
const N=M.length;

/* ---------- 효과음 (Web Audio 합성, 외부 음원 없음) ---------- */
const SND={on:false,ctx:null,last:0,noise:null,
 init(){if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();const n=this.ctx.sampleRate,b=this.ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.noise=b},
 hiss(){if(!this.on||!this.ctx)return;const c=this.ctx,t=c.currentTime,src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=this.noise;
  f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(700,t+.9);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+1);src.connect(f).connect(g).connect(c.destination);src.start(t);src.stop(t+1.05)},
 amb:null,
 ambSet(v){if(!this.ctx)return;const c=this.ctx;if(!this.amb){const src=c.createBufferSource(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain();src.buffer=this.noise;src.loop=true;f.type='bandpass';f.frequency.value=2400;f.Q.value=.6;f2.type='lowpass';f2.frequency.value=5200;g.gain.value=0;src.connect(f).connect(f2).connect(g).connect(c.destination);src.start();this.amb=g}
  const t=c.currentTime;this.amb.gain.cancelScheduledValues(t);this.amb.gain.setTargetAtTime(v&&this.on?.028:0,t,.3)},
 crackle(){if(!this.on||!this.ctx)return;const c=this.ctx,t=c.currentTime+Math.random()*.02,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),d=.008+Math.random()*.025,v=.035+Math.random()*.1;
  n.buffer=this.noise;f.type='highpass';f.frequency.value=1600+Math.random()*3400;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(f).connect(g).connect(c.destination);n.start(t,Math.random()*.9);n.stop(t+d+.01)},
 heart(bpm){if(!this.on||!this.ctx)return;const c=this.ctx,k=Math.max(0,Math.min(1,(bpm-68)/24)),t0=c.currentTime+.005;
  const beat=(t,f0,f1,v,d)=>{for(const [m,a] of [[1,1],[2,.35]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f0*m,t);o.frequency.exponentialRampToValueAtTime(f1*m,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*a,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02)}
   const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;f.type='lowpass';f.frequency.value=260;g.gain.setValueAtTime(v*.6,t);g.gain.exponentialRampToValueAtTime(.0001,t+d*.6);n.connect(f).connect(g).connect(c.destination);n.start(t,Math.random()*.8);n.stop(t+d)};
  const v=.2+.12*k;beat(t0,78,46,v,.15);beat(t0+60/bpm*.32,96,58,v*.62,.11)},
 flick(){if(!this.on||!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(70,t+.07);
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.1);
  const n=c.createBufferSource(),f=c.createBiquadFilter(),g2=c.createGain();n.buffer=this.noise;f.type='lowpass';f.frequency.value=1800;g2.gain.setValueAtTime(.09,t);g2.gain.exponentialRampToValueAtTime(.001,t+.04);n.connect(f).connect(g2).connect(c.destination);n.start(t);n.stop(t+.05)},
 thud(k,m){if(!this.on||!this.ctx)return;const c=this.ctx,t=c.currentTime;if(t-this.last<.05)return;this.last=t;
  const w=Math.min(1,Math.sqrt(m)/260),vol=.05+.22*k,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(190-120*w+Math.random()*20,t);o.frequency.exponentialRampToValueAtTime(55+20*(1-w),t+.18);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.16+.16*w);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.36);
  const n=c.createBufferSource(),f=c.createBiquadFilter(),g2=c.createGain();n.buffer=this.noise;f.type='lowpass';f.frequency.value=900+1400*(1-w);g2.gain.setValueAtTime(vol*.5,t);g2.gain.exponentialRampToValueAtTime(.001,t+.06);n.connect(f).connect(g2).connect(c.destination);n.start(t);n.stop(t+.07)}};
$('snd').addEventListener('click',()=>{SND.init();if(!SND.ctx){$('sndT').textContent='소리 미지원';return}SND.on=!SND.on;if(SND.on&&SND.ctx.state==='suspended')SND.ctx.resume();
 $('snd').setAttribute('aria-pressed',String(SND.on));$('sndT').textContent=SND.on?'소리 켬':'소리 켜기';$('snd').classList.remove('pulse');$('sndW').setAttribute('opacity',SND.on?'1':'.3');burnAudio()});
function burnAudio(){if(typeof lit!=='undefined')SND.ambSet(lit&&heroOn)}

/* ---------- 습관 입력 ---------- */
let perDay=10,price=4500;
try{const o=JSON.parse(st.get('nq-habit')||'null');if(o){perDay=+o.d||10;price=+o.p||4500}}catch(e){}
$('perDay').value=perDay;$('price').value=price;
const daily=()=>perDay/20*price;
const perHour=()=>daily()/24;
const fillR=el=>{const t=(el.value-el.min)/(el.max-el.min);el.style.setProperty('--fill',`calc(13px + (100% - 26px) * ${t.toFixed(4)})`)};
function habit(){
 perDay=+$('perDay').value;price=+$('price').value;fillR($('perDay'));fillR($('price'));
 $('perDayOut').textContent=perDay+'개비';$('priceOut').textContent=price.toLocaleString('ko-KR')+'원';
 const d=daily();$('sDay').textContent=won(d);$('sYear').textContent=won(d*365);$('s10').textContent=won(d*3650);
 st.set('nq-habit',JSON.stringify({d:perDay,p:price}));
 updStory(true);tick();showroom(false);
}
$('perDay').addEventListener('input',habit);$('price').addEventListener('input',habit);

/* ---------- 히어로: 재떨이와 연기 ---------- */
{let s='',f='';
 for(let i=0;i<56;i++){const a=i/56*6.2832,c=Math.cos(a),n=Math.sin(a);f+=`<line x1="${(320+172*c).toFixed(1)}" y1="${(268+38*n).toFixed(1)}" x2="${(320+220*c).toFixed(1)}" y2="${(262+53*n).toFixed(1)}" stroke="${i%2?'#fff':'#0e1213'}" stroke-opacity="${i%2?.16:.12}"/>`}
 for(let a=.14;a<3.05;a+=.2){const c=Math.cos(a),n=Math.sin(a);s+=`<line x1="${(320+222*c).toFixed(1)}" y1="${(262+54*n).toFixed(1)}" x2="${(320+202*c).toFixed(1)}" y2="${(306+40*n).toFixed(1)}" stroke-opacity="${(.05+.12*n).toFixed(2)}"/>`}
 $('rimFacets').innerHTML=f;$('sideFacets').innerHTML=s}
const hero=document.querySelector('.hero'),sc=$('smoke'),sx=sc.getContext('2d'),fxc=$('fx').getContext('2d');
let SW=0,SH=0,lit=true,burn=0,mx=-999,my=-999,heroOn=true,sRun=false,last=0,T=0;
const P=[],SP=[];
const spr=document.createElement('canvas');spr.width=spr.height=64;
{const g=spr.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(214,208,201,1)');gr.addColorStop(.35,'rgba(206,200,193,.55)');gr.addColorStop(1,'rgba(200,194,187,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
function sSize(){const d=1,d2=Math.min(devicePixelRatio||1,1.5),ow=SW;SW=sc.clientWidth;SH=sc.clientHeight;sc.width=SW*d;sc.height=SH*d;sx.setTransform(d,0,0,d,0,0);$('fx').width=SW*d2;$('fx').height=SH*d2;fxc.setTransform(d2,0,0,d2,0,0);if(Math.abs(ow-SW)>40)hazeInit()}
let ashCut=0,flicks=0,fxDirty=false;const AS=[];
let cigK='';function setCig(){const L=272*(1-burn*.5),x=98+L,a=Math.max(3,12+burn*26-ashCut),k=L.toFixed(1)+'|'+a.toFixed(1);if(k===cigK)return;cigK=k;
 $('paper').setAttribute('width',L.toFixed(1));$('paperL').setAttribute('width',L.toFixed(1));
 $('scorch').setAttribute('x',(x-22).toFixed(1));$('ash').setAttribute('x',(x-2).toFixed(1));$('ash').setAttribute('width',a.toFixed(1));
 $('ember').setAttribute('cx',x.toFixed(1));$('ering').setAttribute('cx',x.toFixed(1));$('core').setAttribute('cx',x.toFixed(1));$('specks').setAttribute('transform',`translate(${(x-8).toFixed(1)} 0)`)}
hero.addEventListener('pointermove',e=>{const r=sc.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
hero.addEventListener('pointerleave',()=>{mx=my=-999});
const HZ=[];let hzL=1,intro=0,warmed=false;
function hazeInit(){HZ.length=0;for(let i=0;i<9;i++)HZ.push({x:Math.random()*SW,y:SH*(.15+Math.random()*.8),r:140+Math.random()*190,vx:5+Math.random()*12,ph:Math.random()*6.3,a:.06+Math.random()*.06})}
function emit(n,big){const r=$('core').getBoundingClientRect(),h=sc.getBoundingClientRect(),ex=r.left+r.width*.7-h.left,ey=r.top+r.height*.25-h.top;
 for(let k=0;k<n;k++)if(P.length<850)P.push(big?{x:ex+(Math.random()-.5)*8,y:ey-4,vx:(Math.random()-.5)*90-22,vy:-45-Math.random()*80,r:6+Math.random()*10,a:1.3,ph:Math.random()*6.3,big:1}
  :{x:ex+(Math.random()-.5)*3,y:ey,vx:(Math.random()-.5)*5,vy:-34-Math.random()*14,r:2+Math.random()*2,a:1,ph:Math.random()*6.3})}
function smokeStep(dt,draw){T+=dt;
 if(lit){burn=Math.min(1,burn+dt/37.5);ashCut=Math.max(0,ashCut-dt*2.2);if(draw)setCig();emit(4);if(draw&&SND.on&&heroOn&&Math.random()<dt*(burn<1?4.5:2)){SND.crackle();if(Math.random()<.3)SND.crackle()}if(intro<2.2){intro+=dt;emit(Math.round(9*(1-intro/2.2)),true)}}
 hzL+=((lit?1:0)-hzL)*Math.min(1,dt*.9);
 if(draw){sx.clearRect(0,0,SW,SH);sx.globalCompositeOperation='source-over'}
 for(const z of HZ){z.x+=z.vx*dt;z.y+=Math.sin(T*.25+z.ph)*6*dt;if(z.x-z.r>SW){z.x=-z.r;z.y=SH*(.15+Math.random()*.8)}
  const dx=z.x-mx,dy=z.y-my,d=Math.hypot(dx,dy)||1;if(d<z.r){z.x+=dx/d*90*dt;z.y+=dy/d*60*dt}
  if(draw&&hzL>.01){sx.globalAlpha=z.a*hzL;sx.drawImage(spr,z.x-z.r,z.y-z.r*.6,z.r*2,z.r*1.2)}}
 for(let i=P.length-1;i>=0;i--){const p=P[i];
  p.vy-=9*dt;p.vx+=(Math.sin(p.y*.022+T*1.4+p.ph*.3)*46+Math.sin(T*.6+p.ph)*16)*dt;if(!lit){p.vx+=50*dt;p.vy-=24*dt}
  const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;
  if(d2<19600){const d=Math.sqrt(d2)||1,f=(1-d/140)*1300*dt;p.vx+=dx/d*f;p.vy+=dy/d*f}
  p.vx*=.985;p.vy*=.994;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=(3.5+p.r*.2)*dt;p.a-=dt*(lit?.11:.5);
  if(p.a<=0||p.y<-120){P.splice(i,1);continue}
  if(draw){sx.globalAlpha=Math.min(1,p.a)*(p.big?.11:.2);sx.drawImage(spr,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}}
 if(!draw)return;
 if(AS.length||SP.length||fxDirty){fxc.clearRect(0,0,SW,SH);fxDirty=AS.length||SP.length}
 for(let i=AS.length-1;i>=0;i--){const a=AS[i];a.t+=dt;
  if(!a.rest){a.vy+=(a.d?520:1150)*dt;if(a.d){a.vx*=.97;a.vy*=.985}a.x+=a.vx*dt;a.y+=a.vy*dt;a.rot+=a.vr*dt;if(a.y>=a.fy){if(!a.d&&a.vy>160&&!a.b){a.b=1;a.vy*=-.22;a.vx*=.5;a.y=a.fy}else{a.y=a.fy;a.rest=1;a.rt=a.t}}}
  const fd=a.rest?Math.max(0,1-(a.t-a.rt)/2.4):1;if(fd<=0||a.t>7){AS.splice(i,1);continue}
  fxc.globalAlpha=(a.d?.5:.95)*fd;fxc.fillStyle=a.c;fxc.beginPath();if(a.d)fxc.arc(a.x,a.y,a.r,0,7);else fxc.ellipse(a.x,a.y,a.r*1.35,a.r,a.rot,0,7);fxc.fill()}
 fxc.globalCompositeOperation='lighter';for(let i=SP.length-1;i>=0;i--){const q=SP[i],ox=q.x,oy=q.y;q.vy+=900*dt;q.vx*=.99;q.x+=q.vx*dt;q.y+=q.vy*dt;q.t+=dt;if(q.t>q.life){SP.splice(i,1);continue}
  const k=1-q.t/q.life;fxc.globalAlpha=k;fxc.strokeStyle=k>.55?'#ffd38a':'#ff6a1f';fxc.lineWidth=q.r*2.2;fxc.lineCap='round';fxc.beginPath();fxc.moveTo(ox-(q.x-ox)*1.5,oy-(q.y-oy)*1.5);fxc.lineTo(q.x,q.y);fxc.stroke();
  fxc.fillStyle='#fff1c8';fxc.beginPath();fxc.arc(q.x,q.y,q.r*1.2,0,7);fxc.fill();fxc.globalAlpha=k*.4;fxc.fillStyle='#ff7a2a';fxc.beginPath();fxc.arc(q.x,q.y,q.r*4.5,0,7);fxc.fill()}
 fxc.globalAlpha=1;fxc.globalCompositeOperation='source-over';sx.globalAlpha=1;sx.globalCompositeOperation='source-over';
}
function smoke(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;smokeStep(dt,true);
 if(heroOn&&(lit||P.length||SP.length||AS.length||hzL>.01))requestAnimationFrame(smoke);else sRun=false;
}
function startSmoke(){if(RM||sRun)return;if(!warmed){warmed=true;if(!HZ.length)hazeInit();intro=2.2;for(let i=0;i<240;i++)smokeStep(1/60,false);intro=0;setCig()}sRun=true;last=performance.now();requestAnimationFrame(smoke)}
function sparks(){const r=$('core').getBoundingClientRect(),h=sc.getBoundingClientRect(),x=r.left+r.width/2-h.left,y=r.top+r.height/2-h.top;
 for(let i=0;i<20;i++){const a=-Math.PI/2+(Math.random()-.5)*2,v=220+Math.random()*320;SP.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.55+Math.random()*.6,r:1+Math.random()*1.4})}}
function setLit(v){if(v===lit)return;if(!v){sparks();SND.hiss()}lit=v;burnAudio();const b=$('snuff');hero.classList.toggle('out',!lit);$('flick').hidden=!lit;if(lit)flicks=0;b.setAttribute('aria-pressed',String(!lit));
 $('hint').setAttribute('href',lit?'#habit':'#story');
 if(lit){if(burn>=.98)burn=0;b.textContent='불 끄기';$('hint').textContent='다시 타기 시작했습니다. 한 번 더 꺼 볼까요?'}
 else{b.textContent='다시 불 붙이기';let msg='회복이 시작됐습니다. 몸의 변화 따라가기 ↓';if(!qt){setStart(Date.now());msg='금연 시계가 돌기 시작했습니다. 몸의 변화 따라가기 ↓'}$('hint').textContent=msg}
 startSmoke()}
function flickAsh(){if(!lit)return;
 $('cig').animate([{transform:'none'},{transform:'translateY(9px) rotate(1.2deg)',offset:.3},{transform:'translateY(-2px) rotate(-.3deg)',offset:.65},{transform:'none'}],{duration:340,easing:'ease-out'});
 const ar=$('ash').getBoundingClientRect(),h=sc.getBoundingClientRect(),bw=$('bowl').getBoundingClientRect(),ax=ar.left-h.left,ay=ar.top-h.top+ar.height/2,aw=Math.max(6,ar.width);
 const floor=()=>Math.max(ay+16,bw.top-h.top+bw.height*(.42+Math.random()*.22));
 const nC=4+Math.floor(Math.random()*3),nD=12+Math.floor(Math.random()*5);
 for(let i=0;i<nC;i++)AS.push({x:ax+Math.random()*aw,y:ay+(Math.random()-.5)*6,vx:(Math.random()-.25)*110,vy:-90-Math.random()*120,r:3.2+Math.random()*3.2,rot:Math.random()*3,vr:(Math.random()-.5)*8,fy:floor(),t:0,c:Math.random()<.5?'#7f7974':'#a59f99'});
 for(let i=0;i<nD;i++)AS.push({x:ax+Math.random()*aw,y:ay+(Math.random()-.5)*8,vx:(Math.random()-.4)*160,vy:-80-Math.random()*150,r:1+Math.random()*1.4,rot:0,vr:0,fy:floor(),t:0,d:1,c:'#c9c3bc'});
 const cr=$('core').getBoundingClientRect(),cx=cr.left+cr.width/2-h.left,cy=cr.top+cr.height/2-h.top,n=4+Math.floor(Math.random()*2);
 for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*1.8,v=90+Math.random()*130;SP.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.3+Math.random()*.35,r:.7+Math.random()*.7})}
 ashCut=Math.max(0,12+burn*26-3);setCig();SND.flick();
 flicks++;$('hint').textContent=flicks===1?'습관처럼 재를 털었습니다. 이제는 아예 불을 꺼 볼까요?':'털어낸 재만큼, 시간과 돈도 함께 타들어 갑니다.';startSmoke()}
$('flick').addEventListener('click',flickAsh);
$('hint').addEventListener('click',e=>{e.preventDefault();$(lit?'habit':'story').scrollIntoView({behavior:RM?'auto':'smooth'})});
['paper','paperL','scorch','ash'].forEach(id=>$(id).addEventListener('click',flickAsh));
$('snuff').addEventListener('click',()=>setLit(!lit));
['ember','core'].forEach(id=>$(id).addEventListener('click',()=>{if(lit)setLit(false)}));
new IntersectionObserver(es=>{heroOn=es[0].isIntersecting;burnAudio();if(heroOn)startSmoke()}).observe(hero);
document.addEventListener('visibilitychange',()=>{if(SND.ctx)SND.ambSet(!document.hidden&&lit&&heroOn)});


/* ---------- 3D 포인트 클라우드 인체 ---------- */
const bc=$('bodyC'),bx=bc.getContext('2d'),ecgS=$('ecgSvg');let ecgX=0;
const BS={m:null,p:0,beat:.55};let BW=0,BH=0,bRun=false,bOn=false,rot=0,T0=performance.now();
const rr=(()=>{let s=19;return()=>(s=s*16807%2147483647)/2147483647})();
const PT={body:[],brain:[],sense:[],lung:[],heart:[],ves:[],bron:[]};
const ring=(a,cx,cy,cz,rx,rz,n)=>{for(let i=0;i<n;i++){const t=i/n*6.2832;a.push([cx+Math.cos(t)*rx,cy,cz+Math.sin(t)*rz])}};
const lerpT=(tb,y)=>{for(let i=0;i<tb.length-1;i++){const [y0,a0,b0]=tb[i],[y1,a1,b1]=tb[i+1];if(y<=y0&&y>=y1){const t=(y0-y)/(y0-y1);return [a0+(a1-a0)*t,b0+(b1-b0)*t]}}return [tb.at(-1)[1],tb.at(-1)[2]]};
for(let y=-1;y<=1.001;y+=.085){const k=Math.sqrt(Math.max(0,1-y*y));ring(PT.body,0,.79+y*.165,0,.125*k,.14*k,Math.max(6,Math.round(64*k)))}
for(let y=.55;y<=.65;y+=.025)ring(PT.body,0,y,0,.056,.06,36);
const TOR=[[.53,.07,.05],[.505,.2,.11],[.47,.27,.14],[.42,.29,.15],[.2,.255,.16],[0,.225,.15],[-.15,.205,.145],[-.35,.23,.15],[-.6,.235,.15]];
for(let y=.53;y>=-.6;y-=.032){const [rx,rz]=lerpT(TOR,y);ring(PT.body,0,y,0,rx,rz,Math.round(rx*340))}
for(const sd of [-1,1]){for(let y=.44;y>=-.6;y-=.034){const t=(.44-y)/1.04;ring(PT.body,sd*(.305+t*.075),y,0,.056-t*.012,.056-t*.012,30)}}
const ell=(a,n,c,r,skip)=>{let k=0;while(k<n){const x=rr()*2-1,y=rr()*2-1,z=rr()*2-1,d=x*x+y*y+z*z;if(d>1)continue;const sh=rr()<.6?(.86+rr()*.14)/Math.sqrt(d||1):1,p=[c[0]+x*r[0]*sh,c[1]+y*r[1]*sh,c[2]+z*r[2]*sh];if(skip&&skip(p))continue;a.push(p);k++}};
ell(PT.brain,620,[0,.815,-.005],[.105,.085,.118],p=>Math.abs(p[0])<.006);
for(let i=0;i<60;i++){const t=i/59;PT.sense.push([0,.80-t*.055,.128+t*.026])}
for(let i=0;i<70;i++){const x=-.036+i/69*.072;PT.sense.push([x,.705-x*x*7,.128])}
ell(PT.sense,60,[0,.745,.15],[.012,.01,.008]);
const heartC=[.035,.1,.045];
const lungSkip=(cx)=>p=>{const up=(p[1]-.21)/.18;if(up>0&&Math.abs(p[0]-cx)>.095*(1-up*.6))return true;const dx=(p[0]-heartC[0])/.085,dy=(p[1]-heartC[1])/.09;return dx*dx+dy*dy<1};
ell(PT.lung,950,[-.118,.22,0],[.098,.18,.088],lungSkip(-.118));ell(PT.lung,880,[.118,.22,0],[.092,.172,.088],lungSkip(.118));
ell(PT.heart,460,heartC,[.058,.066,.05]);
const poly=(a,pts,dens)=>{for(let i=0;i<pts.length-1;i++){const [p,q]=[pts[i],pts[i+1]],L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=Math.max(2,Math.round(L*dens));for(let k=0;k<n;k++){const t=k/n,j=.0035;a.push([p[0]+(q[0]-p[0])*t+(rr()-.5)*j,p[1]+(q[1]-p[1])*t+(rr()-.5)*j,p[2]+(q[2]-p[2])*t+(rr()-.5)*j])}}};
const VP=[];const vpoly=pts=>{VP.push(pts);poly(PT.ves,pts,pts===VP[0]?420:400)};
vpoly([[.04,.15,.03],[.05,.245,.02],[0,.275,0],[-.03,.22,-.03],[-.03,0,-.04],[-.02,-.6,-.04]]);
for(const sd of [-1,1]){vpoly([[sd*.012,.265,0],[sd*.03,.5,.02],[sd*.052,.68,.03],[sd*.06,.82,0]]);vpoly([[sd*.015,.255,0],[sd*.2,.385,0],[sd*.315,.37,0],[sd*.37,-.6,0]])}
const VL=VP.map(pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]));return L});
const vtot=VL.reduce((a,L)=>a+L.at(-1),0);
const FLOW=Array.from({length:50},()=>{let r=rr()*vtot,i=0;while(r>VL[i].at(-1)&&i<VL.length-1){r-=VL[i].at(-1);i++}return {i,s:rr()*VL[i].at(-1),v:.8+rr()*.5}});
const vAt=(i,s)=>{const L=VL[i],P=VP[i];let k=1;while(k<L.length-1&&L[k]<s)k++;const t=(s-L[k-1])/((L[k]-L[k-1])||1);return [P[k-1][0]+(P[k][0]-P[k-1][0])*t,P[k-1][1]+(P[k][1]-P[k-1][1])*t,P[k-1][2]+(P[k][2]-P[k-1][2])*t]};
poly(PT.bron,[[0,.58,0],[0,.36,0]],520);
const brn=(p,dx,dy,dz,len,d)=>{if(!d)return;const q=[p[0]+dx*len,p[1]+dy*len,p[2]+dz*len];poly(PT.bron,[p,q],520);const a=.45+rr()*.25;for(const s of [-1,1]){const c=Math.cos(a*s),si=Math.sin(a*s);brn(q,dx*c-dy*si,dx*si+dy*c,(rr()-.5)*.6,len*.72,d-1)}};
brn([0,.36,0],-.75,-.66,0,.06,5);brn([0,.36,0],.75,-.66,0,.06,5);
const SMK=Array.from({length:420},()=>({p:[(rr()<.5?-1:1)*(.05+rr()*.1),.08+rr()*.26,(rr()-.5)*.12],v:.04+rr()*.05}));
const DMG=Array.from({length:150},()=>({q:PT.lung[Math.floor(rr()*PT.lung.length)],r:1.2+rr()*2.6,g:rr()<.5}));
const OXY=Array.from({length:160},()=>({q:PT.lung[Math.floor(rr()*PT.lung.length)],ph:rr()*6.3,sp:1.5+rr()*2.5}));
const CAM={heart:[1.32,.04,.13,.1],ves:[1,0,.25,.12],sense:[1.6,0,.7,.02],lung:[1.16,0,.22,.15],brain:[1.5,0,.75,-.03]};let cam={z:1,fx:0,fy:.25,tl:.12};
const CEN={heart:heartC,ves:[.2,.38,0],sense:[0,.75,.14],lung:[-.12,.2,0],brain:[0,.83,0]};
const COL={body:'#cfe6ea',brain:'#ffc6b8',sense:'#ffb3a2',heart:'#ff5b4d',ves:'#ff6f5e',bron:'#e9d3cc'};
function bSize(){const d=Math.min(devicePixelRatio||1,1.5);BW=bc.clientWidth;BH=bc.clientHeight;bc.width=BW*d;bc.height=BH*d;bx.setTransform(d,0,0,d,0,0)}
let bDrag=false,bLX=0,bLT=0,bVel=0,bIdle=9;
bc.addEventListener('pointerdown',e=>{bDrag=true;$('rotIc').classList.add('used');bLX=e.clientX;bLT=performance.now();bVel=0;bc.style.cursor='grabbing';try{bc.setPointerCapture(e.pointerId)}catch(_){}});
bc.addEventListener('pointermove',e=>{if(!bDrag)return;const now=performance.now(),dx=e.clientX-bLX,dt=Math.max(.008,(now-bLT)/1000);rot+=dx*.012;bVel=bVel*.5+(dx*.012/dt)*.5;bLX=e.clientX;bLT=now;if(!bRun)bodyDraw(now)});
['pointerup','pointercancel'].forEach(t=>bc.addEventListener(t,()=>{bDrag=false;bIdle=0;bc.style.cursor='grab'}));
function bodyDraw(now){
 if(!BW)bSize();const t=(now-T0)/1000,dt=Math.min(.05,t-(bodyDraw.lt||t));bodyDraw.lt=t;
 if(bDrag)bIdle=0;else if(Math.abs(bVel)>.05){rot+=bVel*dt;bVel*=Math.pow(.08,dt);bIdle=0}
 else{bVel=0;bIdle+=dt;rot=Math.atan2(Math.sin(rot),Math.cos(rot));const auto=RM?.25:Math.sin(t*.32)*.55;rot+=(auto-rot)*Math.min(1,bIdle<1?0:(dt*1.6||1))}
 {const tg=CAM[(BS.m||M[0]).o[0]],kk=RM?1:Math.min(1,dt*2.4||1);cam.z+=(tg[0]-cam.z)*kk;cam.fx+=(tg[1]-cam.fx)*kk;cam.fy+=(tg[2]-cam.fy)*kk;cam.tl+=(tg[3]-cam.tl)*kk}
 const sh=RM?0:(1-ss(.04,.45,BS.p||0)),sc=BH/1.42*cam.z,cx=BW/2+(Math.random()-.5)*1.6*sh,cy=BH*.537+(Math.random()-.5)*1.2*sh,c=Math.cos(rot),s=Math.sin(rot),ct=Math.cos(cam.tl),st=Math.sin(cam.tl);
 const pr=p=>{const X=p[0]-cam.fx,Y=p[1]-cam.fy,x=X*c+p[2]*s,z0=-X*s+p[2]*c,y=Y*ct-z0*st,z=Y*st+z0*ct,f=3/(3+z);return [cx+x*sc*f,cy-y*sc*f,f,z]};
 bx.clearRect(0,0,BW,BH);bx.globalCompositeOperation='lighter';
 const m=BS.m||M[0],on=new Set(m.o),p=BS.p,lt=ss(0,.75,p),hk=ss(.05,.85,p),ph=(BS.ph=((BS.ph||0)+dt/BS.beat))%1,pulse=ph<.15?Math.sin(ph/.15*Math.PI):0,glow=.75+.25*Math.sin(t*3);
 /* 초반: 타르빛 폐·손상 반점·짙은 연기 / 후반: 반점이 사라지고 에메랄드빛 폐가 천천히 호흡 */
 const bad=1-ss(.04,.5,p),good=ss(.5,.95,p),br=ss(.4,.9,p),bs=Math.sin(t*1.55),bth=1+.085*br*bs,gc=mix([255,110,90],[52,211,153],hk);
 const lTr=br>.005?q=>{const c=q[0]<0?-.118:.118;return [c+(q[0]-c)*bth,.22+(q[1]-.22)*bth,q[2]*bth]}:null;
 const draw=(arr,col,al,sz,tr)=>{const B=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
  for(const p0 of arr){const p=tr?tr(p0):p0,X0=p[0]-cam.fx,Y0=p[1]-cam.fy,x=X0*c+p[2]*s,z0=-X0*s+p[2]*c,y=Y0*ct-z0*st,z=Y0*st+z0*ct,f=3/(3+z),w=sz*f,k=Math.min(3,Math.max(0,Math.floor((.25-z)/.5*4)));
   B[k].rect(cx+x*sc*f-w/2,cy-y*sc*f-w/2,w,w)}
  bx.fillStyle=col;for(let i=0;i<4;i++){bx.globalAlpha=al*(.55+.45*((i+.5)/4));bx.fill(B[i])}};
 for(const k of m.o){const [X,Y,f]=pr(CEN[k]),R=(k==='ves'?.35:k==='lung'?.26:.13)*sc*f,g=bx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(${gc},${.32*glow})`);g.addColorStop(1,`rgba(${gc},0)`);bx.globalAlpha=1;bx.fillStyle=g;bx.fillRect(X-R,Y-R,R*2,R*2)}
 draw(PT.body,`rgb(${mix([150,112,96],[200,245,235],hk)})`,.15+.15*hk,1.3);
 if(bad>.01){/* 초반: 가슴 주변을 덮는 짙은 연기 구름 */for(let i=0;i<7;i++){const a=t*.18+i*.9,[X,Y,f]=pr([Math.sin(a*1.3+i)*.16,.18+i*.06+Math.sin(a)*.03,Math.cos(a+i)*.08]),R=(.13+.04*Math.sin(a*2+i))*sc*f,g=bx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(150,130,115,.5)');g.addColorStop(1,'rgba(150,130,115,0)');bx.globalAlpha=.32*bad;bx.fillStyle=g;bx.fillRect(X-R,Y-R,R*2,R*2)}}
 if(good>.01){/* 후반: 호흡에 맞춰 폐 뒤로 번지는 맑은 산소빛 */for(const lx of [-.118,.118]){const [X,Y,f]=pr([lx,.22,0]),R=.21*sc*f*(1+.08*bs),g=bx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(52,211,153,.5)');g.addColorStop(1,'rgba(52,211,153,0)');bx.globalAlpha=good*(.42+.18*bs);bx.fillStyle=g;bx.fillRect(X-R,Y-R,R*2,R*2)}}
 const A=k=>on.has(k)?.95*glow+.05:(k==='lung'?.75:.2);
 draw(PT.ves,`rgb(${mix([255,111,94],[110,215,190],hk)})`,A('ves'),1.5);draw(PT.brain,COL.brain,A('brain'),1.5);draw(PT.sense,COL.sense,A('sense'),1.8);
 if(bad>.01){bx.globalCompositeOperation='source-over';draw(PT.lung,'#3a3532',.92*bad,1.9,lTr);bx.globalCompositeOperation='lighter';draw(PT.lung,'#5a4436',.32*bad,1.4,lTr)}
 draw(PT.lung,`rgb(${mix([150,138,128],[110,231,183],lt)})`,Math.min(1,A('lung')*(.3+.7*lt)*(1-.8*bad)+.25*good),1.6+.4*good,lTr);
 draw(PT.bron,`rgb(${mix([120,104,96],[209,250,229],lt)})`,A('lung')*(.35+.45*lt),1.3,lTr?q=>[q[0]*(1+(bth-1)*.6),.3+(q[1]-.3)*(1+(bth-1)*.6),q[2]]:null);
 if(bad>.01){const G=new Path2D(),G2=new Path2D(),K=new Path2D(),fl=.7+.3*Math.sin(t*2.3),fl2=.7+.3*Math.sin(t*3.1+2);for(const d of DMG){const [X,Y,f]=pr(d.q),r=d.r*f*.9,P=d.g?G:G2;P.moveTo(X+r*2.4,Y);P.arc(X,Y,r*2.4,0,7);K.moveTo(X+r,Y);K.arc(X,Y,r,0,7)}
  bx.fillStyle='#ff4d12';bx.globalAlpha=.24*bad*fl;bx.fill(G);bx.globalAlpha=.24*bad*fl2;bx.fill(G2);bx.globalCompositeOperation='source-over';bx.globalAlpha=.85*bad;bx.fillStyle='#7a1a0a';bx.fill(K);bx.globalCompositeOperation='lighter'}
 if(good>.01){const O=new Path2D(),O2=new Path2D();for(const o of OXY){const q=lTr?lTr(o.q):o.q,[X,Y,f]=pr(q),tw=Math.sin(t*o.sp+o.ph);if(tw<.2)continue;const r=(1+1.6*tw)*f,P=tw>.75?O2:O;P.moveTo(X+r,Y);P.arc(X,Y,r,0,7)}
  bx.fillStyle='#a7f3d0';bx.globalAlpha=.55*good;bx.fill(O);bx.fillStyle='#ecfdf5';bx.globalAlpha=.9*good;bx.fill(O2)}
 if(BS.ph>=1){BS.ph%=1;if(bOn&&!document.hidden)SND.heart(60/BS.beat)}
 const hs=(1+(.09+.07*(1-lt))*pulse)*(1+(Math.random()-.5)*.035*bad);draw(PT.heart,COL.heart,A('heart'),1.7,q=>[heartC[0]+(q[0]-heartC[0])*hs,heartC[1]+(q[1]-heartC[1])*hs,heartC[2]+(q[2]-heartC[2])*hs]);
 const nS=Math.round(SMK.length*(1-ss(.02,.6,p))),nA=Math.round(SMK.length*.45*good);
 for(let i=0;i<SMK.length;i++){const o=SMK[i],q=o.p;q[1]+=o.v*dt;if(q[1]>.3){q[0]*=1-dt*3}if(q[1]>.64){q[0]=(rr()<.5?-1:1)*(.05+rr()*.1);q[1]=.06+rr()*.08;q[2]=(rr()-.5)*.12}
  if(i<nS){const [X,Y,f]=pr(q);bx.fillStyle='#a89f97';bx.globalAlpha=.6;const w=(2.4+2.2*Math.min(1,(q[1]-.06)/.5))*f;bx.fillRect(X-w/2,Y-w/2,w,w)}
  else if(i<nA){const [X,Y,f]=pr(q);bx.fillStyle='#6ee7b7';bx.globalAlpha=.7*good;const w=1.6*f;bx.fillRect(X-w/2,Y-w/2,w,w)}}
 {const sp=.9-.68*lt,cc=mix([255,90,31],[52,211,153],hk),col=`rgb(${cc})`,jt=4.5*(1-lt);
  for(const o of FLOW){o.s+=o.v*sp*dt;if(o.s>VL[o.i].at(-1))o.s-=VL[o.i].at(-1);let [X,Y,f]=pr(vAt(o.i,o.s));if(jt>.05){X+=Math.sin(t*31+o.s*97)*jt*f;Y+=Math.cos(t*27+o.s*71)*jt*f}
   bx.globalAlpha=.22;bx.fillStyle=col;bx.beginPath();bx.arc(X,Y,4.5*f,0,7);bx.fill();bx.globalAlpha=.95;bx.fillRect(X-1.3*f,Y-1.3*f,2.6*f,2.6*f)}}
 bx.globalCompositeOperation='source-over';bx.globalAlpha=1;
 if(BW>=300&&BH>=280&&BS.m){const k=m.o[0],[X,Y]=pr(CEN[k]),right=X>=cx,lx=right?BW-14:14,ly=Math.max(right?64:46,Y-70),kx=X+(right?34:-34);
  bx.strokeStyle='rgba(255,255,255,.75)';bx.lineWidth=1;bx.beginPath();bx.moveTo(X,Y);bx.lineTo(kx,ly);bx.lineTo(lx,ly);bx.stroke();
  bx.fillStyle='#fff';bx.beginPath();bx.arc(X,Y,3.2,0,7);bx.fill();
  bx.strokeStyle=`rgba(${gc},${1-((t*.6)%1)})`;bx.beginPath();bx.arc(X,Y,4+((t*.6)%1)*18,0,7);bx.stroke();
  bx.textAlign=right?'right':'left';bx.font='700 16px "IBM Plex Sans KR",sans-serif';bx.fillText(m.c[0],lx,ly-9);
  bx.font='400 12.5px "IBM Plex Sans KR",sans-serif';bx.fillStyle=`rgb(${mix([255,199,187],[167,243,208],hk)})`;bx.fillText(m.c[1],lx,ly+18)}
 /* ECG: CSS 애니메이션 대신 위상을 dt·BPM으로 연속 누적 → BPM이 바뀌어도 점프 없이 무한 스크롤 (75px = 1박) */
 ecgX=(ecgX+dt/BS.beat*75)%150;ecgS.style.transform=`translateX(${(-ecgX).toFixed(2)}px)`;
 if(bOn&&!RM)requestAnimationFrame(bodyDraw);else bRun=false;
}
new IntersectionObserver(es=>{bOn=es[0].isIntersecting;if(bOn&&!bRun&&!RM){bRun=true;bSize();requestAnimationFrame(bodyDraw)}}).observe(bc);

/* ---------- 스크롤 타임라인 ---------- */
const storyEl=$('story');storyEl.style.height=(N*72+100)+'vh';
$('rail').innerHTML=M.map((m,i)=>`<li><button data-i="${i}" aria-label="${m.t}">${m.t}</button></li>`).join('');
const railB=[...$('rail').querySelectorAll('button')];
railB.forEach(b=>b.addEventListener('click',()=>{const range=storyEl.offsetHeight-innerHeight;scrollTo({top:storyEl.offsetTop+range*(+b.dataset.i/(N-1))+2,behavior:RM?'auto':'smooth'})}));
/* 배경 4단계: 연기 → 깊은 청록 → 민트 → 맑은 공기. 중간 명도(.44~.54)는 짧게 통과해 탁한 회색 구간을 없앤다 */
const CS=[[29,26,24],[27,46,50],[207,234,228],[237,247,245]],CP=[0,.44,.54,1];
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
let cur=-1;
function updStory(force){
 const range=storyEl.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-storyEl.getBoundingClientRect().top/range));
 const seg=p*(N-1),i=Math.min(N-2,Math.floor(seg)),f=seg-i;
 const h=Math.exp(Math.log(M[i].h)+(Math.log(M[i+1].h)-Math.log(M[i].h))*Math.min(1,f));
 const ai=Math.round(seg);
 if(ai!==cur||force){if(ai!==cur){[$('stTxt'),$('when')].forEach(el=>{el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')})}
  cur=ai;const m=M[ai];$('when').textContent=m.t;$('stTitle').textContent=m.title;$('stBody').textContent=m.body;$('stSrc').textContent='출처: '+m.src;
  railB.forEach((b,k)=>b.classList.toggle('on',k===ai));BS.m=m}
 $('stMoney').textContent=won(h*perHour());
 $('stPacks').textContent='피우지 않은 담배 '+num(h/24*perDay)+'개비';
 const c=ss(.04,.9,p),ci=c<CP[1]?0:c<CP[2]?1:2,bg=mix(CS[ci],CS[ci+1],(c-CP[ci])/(CP[ci+1]-CP[ci])),lum=(bg[0]*.3+bg[1]*.59+bg[2]*.11)/255;
 storyEl.style.setProperty('--bg',`rgb(${bg})`);storyEl.style.setProperty('--fg',lum>.5?'#1d2a2e':'#f1ece6');storyEl.style.setProperty('--sb',(1-ss(.04,.5,p)).toFixed(3));storyEl.style.setProperty('--sg',ss(.5,.95,p).toFixed(3));storyEl.style.setProperty('--sw',`rgba(${mix([255,150,130],[110,231,183],c)},.09)`);
 {const bpm=Math.round(92-24*ss(0,.6,p)),ec=`rgb(${mix([255,90,31],[16,185,129],ss(0,.6,p))})`;
  BS.p=p;BS.beat=60/bpm;$('bpm').textContent=bpm+' BPM';$('bpm').style.color=ec;$('ecgP').setAttribute('stroke',ec)}
 if(!bRun)bodyDraw(performance.now());
 $('haze').style.opacity=(1-c).toFixed(3);
}
let qd=false;addEventListener('scroll',()=>{if(!qd){qd=true;requestAnimationFrame(()=>{qd=false;updStory()})}},{passive:true});

/* ---------- 제품 쇼룸 (직접 만든 회전 강체 물리엔진) ---------- */
const G4=(id,x2,y2,stops)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const ART={
 cf:[172,130,`<defs>${G4('cf1',1,0,['#a7784b','#d8b388','#9c6f43'])}${G4('cf2',0,1,['#ffffff','#e6eaec','#c8cfd2'])}</defs>
  <path d="M10 24L18 8H82L90 24V122Q90 127 85 127H15Q10 127 10 122Z" fill="url(#cf1)"/><path d="M18 8H82L90 24H10Z" fill="#c9a072"/><path d="M12 24H88" stroke="#7d5733" stroke-width="1.6"/>
  <circle cx="50" cy="36" r="3.5" fill="#7d5733"/><rect x="22" y="50" width="56" height="56" rx="28" fill="#f7f0e5"/>
  <g transform="rotate(-22 50 78)"><ellipse cx="50" cy="78" rx="12" ry="16" fill="#5b3a22"/><path d="M48 64Q55 78 48 92" stroke="#2b190c" stroke-width="2.2" fill="none"/></g>
  <path d="M16 30V118" stroke="#fff" stroke-opacity=".25" stroke-width="4"/>
  <path d="M104 72H154V112Q154 125 141 125H117Q104 125 104 112Z" fill="url(#cf2)" stroke="#c2c9cc"/><path d="M154 82Q169 83 168 96Q167 107 154 107" fill="none" stroke="#d6dcdf" stroke-width="6"/>
  <ellipse cx="129" cy="72" rx="25" ry="6" fill="#eef1f2"/><ellipse cx="129" cy="72.5" rx="21" ry="4.2" fill="#6b4226"/>
  <path d="M121 62Q115 52 123 44M134 62Q128 50 136 40" stroke="#b9c5c8" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="96" cy="124" rx="5.5" ry="3.6" fill="#5b3a22"/>`],
 sn:[230,104,`<defs>${G4('sn1',0,1,['#ff9a6b','#e8562b','#b33a1a'])}${G4('sn2',0,1,['#ffffff','#e6eaec','#c0c8cb'])}</defs>
  <path d="M8 80Q8 98 26 98H206Q224 98 224 86Q224 76 214 74L20 72Q8 72 8 80Z" fill="url(#sn2)" stroke="#b6bdc0"/>
  <path d="M34 98V92M56 98V92M78 98V92M100 98V92M122 98V92M144 98V92M166 98V92M188 98V92" stroke="#a4acaf" stroke-width="2"/>
  <path d="M12 74C9 56 15 30 30 18C40 10 58 10 66 22C74 34 90 40 110 44C140 50 176 56 200 62C214 66 219 72 214 75Z" fill="url(#sn1)"/>
  <path d="M30 18C40 10 58 10 66 22" stroke="#6e2410" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M15 40Q8 54 12 72" stroke="#2a2f33" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M74 34L90 26M86 38L102 31M98 42L114 36M110 46L126 41" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <path d="M58 68C92 52 132 54 172 65" stroke="#fff" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M178 60Q204 64 212 70" stroke="#ffd2bf" stroke-width="2" fill="none"/>`],
 ap:[130,180,`<defs>${G4('ap1',1,0,['#7f8f88','#c9d3ce','#e3e9e6','#a7b5af','#6d7c76'])}<pattern id="apf" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="none"/><path d="M0 0L4 4M4 0L0 4" stroke="#56645e" stroke-opacity=".35" stroke-width=".7"/></pattern>
  <radialGradient id="ap2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3a4542"/><stop offset="1" stop-color="#151b19"/></radialGradient></defs>
  <path d="M12 30V160A53 14 0 0 0 118 160V30Z" fill="url(#ap1)"/><path d="M12 30V160A53 14 0 0 0 118 160V30Z" fill="url(#apf)"/>
  <path d="M12 140A53 14 0 0 0 118 140" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  <ellipse cx="65" cy="30" rx="53" ry="14" fill="#eef2f0" stroke="#9aa7a1"/><ellipse cx="65" cy="30" rx="43" ry="10.5" fill="url(#ap2)"/>
  <g stroke="#7d8a85" stroke-width="2" stroke-linecap="round"><path d="M65 30L65 21M65 30L83 26M65 30L80 36M65 30L50 36M65 30L47 26"/></g><circle cx="65" cy="30" r="3.2" fill="#c9d3ce"/>
  <ellipse cx="65" cy="30" rx="49" ry="12.4" fill="none" stroke="#5ad1a6" stroke-width="1.6" opacity=".85"/>
  <rect x="14" y="164" width="102" height="8" rx="4" fill="#5b6863"/>`],
 eb:[170,110,`<defs>${G4('eb1',1,1,['#6b737a','#3a4147','#1d2226'])}<radialGradient id="eb2" cx=".35" cy=".3"><stop offset="0" stop-color="#8a939a"/><stop offset="1" stop-color="#22282c"/></radialGradient></defs>
  <rect x="4" y="36" width="104" height="68" rx="22" fill="url(#eb1)"/><path d="M6 58H106" stroke="#15191c" stroke-width="1.6"/><circle cx="56" cy="80" r="2.4" fill="#5ad1a6"/>
  <path d="M20 44Q44 39 72 40" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g transform="translate(130 46) rotate(-18)"><ellipse rx="22" ry="18" fill="url(#eb2)"/><ellipse cx="14" cy="10" rx="8" ry="7" fill="#9aa3a9"/><ellipse cx="-6" cy="-5" rx="9" ry="6" fill="#fff" opacity=".2"/></g>
  <g transform="translate(146 84) rotate(22)"><ellipse rx="20" ry="16" fill="url(#eb2)"/><ellipse cx="-12" cy="8" rx="7" ry="6" fill="#9aa3a9"/><ellipse cx="5" cy="-5" rx="8" ry="5" fill="#fff" opacity=".2"/></g>`],
 rv:[200,84,`<defs><radialGradient id="rv1" cx=".4" cy=".25" r=".8"><stop offset="0" stop-color="#58616a"/><stop offset="1" stop-color="#14181b"/></radialGradient>${G4('rv2',0,1,['#30373c','#0c0f11'])}</defs>
  <path d="M6 36V58A94 24 0 0 0 194 58V36Z" fill="url(#rv2)"/><path d="M6 48A94 24 0 0 0 194 48" stroke="#5f6a71" stroke-width="1.6" fill="none"/>
  <ellipse cx="100" cy="36" rx="94" ry="27" fill="url(#rv1)"/><ellipse cx="100" cy="36" rx="80" ry="21" fill="none" stroke="#66717a" stroke-opacity=".7"/>
  <path d="M78 30V22A22 8 0 0 1 122 22V30A22 8 0 0 1 78 30Z" fill="#2c3337"/><ellipse cx="100" cy="22" rx="22" ry="8" fill="#454e54"/>
  <circle cx="146" cy="42" r="2.8" fill="#5ad1a6"/><path d="M30 26Q62 12 108 12" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round" fill="none"/>`],
 ph:[106,204,`<defs>${G4('ph1',1,1,['#6a7076','#1c2124','#565c61'])}${G4('ph2',1,1,['#ffb08c','#d4567a','#3b2f7a','#161a3d'])}${G4('ph3',1,0,['rgba(255,255,255,0)','rgba(255,255,255,.22)','rgba(255,255,255,0)'])}</defs>
  <rect x="100" y="44" width="4" height="26" rx="2" fill="#3a3f43"/><rect x="0" y="52" width="4" height="18" rx="2" fill="#3a3f43"/>
  <rect x="3" y="3" width="98" height="198" rx="19" fill="url(#ph1)"/><rect x="8" y="8" width="88" height="188" rx="14" fill="url(#ph2)"/>
  <path d="M8 128C34 104 62 150 96 118V182Q96 196 82 196H22Q8 196 8 182Z" fill="#11143a" opacity=".55"/><path d="M8 150C40 128 62 172 96 146" stroke="#ffd2c0" stroke-opacity=".55" fill="none" stroke-width="2"/>
  <rect x="38" y="16" width="28" height="8" rx="4" fill="#07090a"/><path d="M10 10H58L24 196H10Z" fill="url(#ph3)"/>`],
 wm:[160,180,`<defs>${G4('wm1',1,0,['#ffffff','#e6ebee','#c6cdd1'])}<radialGradient id="wm2" cx=".4" cy=".35"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8f9aa0"/></radialGradient><radialGradient id="wm3" cx=".42" cy=".38"><stop offset="0" stop-color="#4d6f7b"/><stop offset=".7" stop-color="#1b2d34"/><stop offset="1" stop-color="#0b1316"/></radialGradient></defs>
  <rect x="6" y="2" width="148" height="168" rx="10" fill="url(#wm1)" stroke="#b1b9bd"/><path d="M6 34H154" stroke="#c3cacd"/>
  <rect x="16" y="11" width="44" height="15" rx="3" fill="#1d2529"/><rect x="21" y="15" width="20" height="7" rx="1.5" fill="#5ad1a6" opacity=".85"/><circle cx="52" cy="18.5" r="2" fill="#ff8a5c"/>
  <circle cx="124" cy="18" r="10" fill="url(#wm2)" stroke="#9aa4aa"/><circle cx="80" cy="100" r="52" fill="url(#wm2)" stroke="#9aa4aa"/><circle cx="80" cy="100" r="41" fill="url(#wm3)"/>
  <path d="M51 86A33 33 0 0 1 92 68" stroke="#fff" stroke-opacity=".4" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="126" y="90" width="7" height="20" rx="3.5" fill="#a4adb2"/>
  <rect x="14" y="170" width="18" height="8" rx="2" fill="#6b7478"/><rect x="128" y="170" width="18" height="8" rx="2" fill="#6b7478"/>`],
 lt:[260,162,`<defs>${G4('lt2',1,1,['#1f6f6a','#2d3a7a','#c4577a','#f5a17a'])}${G4('lt3',0,1,['#e3e7e9','#a7aeb2'])}</defs>
  <rect x="38" y="4" width="184" height="118" rx="9" fill="#23282b"/><rect x="45" y="11" width="170" height="104" rx="3" fill="url(#lt2)"/>
  <path d="M45 80C90 50 130 110 215 66V115H45Z" fill="#0f1433" opacity=".45"/><circle cx="130" cy="7.5" r="1.6" fill="#555"/>
  <path d="M28 122H232L258 150H2Z" fill="url(#lt3)"/><path d="M2 150H258V155Q258 160 252 160H8Q2 160 2 155Z" fill="#8f979b"/>
  <path d="M58 126H202L212 139H48Z" fill="#2c3236"/><path d="M60 130.5H204M55 135H208" stroke="#4a5257" stroke-width="1"/><path d="M106 142H154L157 148H103Z" fill="#c6ccce"/><path d="M110 150H150" stroke="#b5bcbf" stroke-width="2"/>`],
 tv:[300,206,`<defs>${G4('tv1',0,1,['#f9c08f','#e07a6d','#7b4c86','#2a2d63'])}${G4('tv2',1,1,['rgba(255,255,255,.18)','rgba(255,255,255,0)'])}</defs>
  <rect x="3" y="3" width="294" height="172" rx="6" fill="#0f1214"/><rect x="8" y="8" width="284" height="162" rx="2" fill="url(#tv1)"/>
  <circle cx="204" cy="72" r="20" fill="#ffe1b4" opacity=".95"/><path d="M8 122L60 82L100 110L152 62L212 116L252 92L292 120V170H8Z" fill="#33356a"/>
  <path d="M8 138L70 112L122 132L182 104L242 134L292 126V170H8Z" fill="#1c1f44"/><rect x="8" y="152" width="284" height="18" fill="#4b4f8a" opacity=".55"/>
  <path d="M8 8H150L60 170H8Z" fill="url(#tv2)"/><path d="M46 175L36 203H50L60 175ZM254 175L264 203H250L240 175Z" fill="#2a2f33"/>`],
 rf:[160,272,`<defs>${G4('rf1',1,0,['#f2f4f5','#c8cfd3','#e8ebed','#a9b1b6'])}${G4('rf2',1,0,['#8b9499','#f1f3f4','#7f888d'])}</defs>
  <rect x="6" y="2" width="148" height="258" rx="9" fill="url(#rf1)" stroke="#a3abb0"/><path d="M80 2V260" stroke="#7d868b" stroke-width="2.2"/>
  <rect x="66" y="60" width="7" height="120" rx="3.5" fill="url(#rf2)"/><rect x="87" y="60" width="7" height="120" rx="3.5" fill="url(#rf2)"/>
  <rect x="20" y="70" width="38" height="58" rx="6" fill="#222a2e"/><rect x="26" y="76" width="26" height="9" rx="2" fill="#5ad1a6" opacity=".75"/><rect x="31" y="95" width="16" height="24" rx="3" fill="#0e1214"/>
  <path d="M100 6L118 6L106 256H96Z" fill="#fff" opacity=".22"/><rect x="14" y="260" width="20" height="8" rx="2" fill="#5d666b"/><rect x="126" y="260" width="20" height="8" rx="2" fill="#5d666b"/>`],
 ac:[120,262,`<defs>${G4('ac1',1,0,['#ffffff','#eef1f3','#c5ccd0'])}${G4('ac2',0,1,['#2b3338','#0e1214'])}</defs>
  <rect x="8" y="2" width="104" height="250" rx="16" fill="url(#ac1)" stroke="#b3bbbf"/>
  <path d="M20 22Q60 12 100 22V58Q60 50 20 58Z" fill="url(#ac2)"/>
  <path d="M24 30Q60 22 96 30M24 38Q60 30 96 38M24 46Q60 38 96 46" stroke="#5b666c" stroke-width="2" fill="none"/>
  <path d="M30 66Q60 80 90 66" stroke="#bfe6ff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M38 76Q60 88 82 76" stroke="#bfe6ff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
  <rect x="36" y="104" width="48" height="30" rx="6" fill="url(#ac2)"/>
  <g fill="#7cc4ff"><rect x="44" y="110" width="10" height="2.6" rx="1"/><rect x="51.4" y="110" width="2.6" height="8" rx="1"/><rect x="44" y="117" width="10" height="2.6" rx="1"/><rect x="44" y="117" width="2.6" height="8" rx="1"/><rect x="44" y="124" width="10" height="2.6" rx="1"/>
  <rect x="58" y="110" width="2.6" height="8" rx="1"/><rect x="58" y="117" width="10" height="2.6" rx="1"/><rect x="65.4" y="110" width="2.6" height="16.6" rx="1"/></g><circle cx="74" cy="111" r="1.8" fill="#7cc4ff"/>
  <path d="M60 150V232" stroke="#d7dde0" stroke-width="2"/><path d="M14 10Q20 6 26 6V246Q18 246 14 240Z" fill="#fff" opacity=".5"/><rect x="18" y="252" width="84" height="8" rx="3" fill="#8f979b"/>`],
 cc:[272,128,`<defs>${G4('cc1',0,1,['#59b8aa','#2f7f76','#174a44'])}${G4('cc2',0,1,['#1e2c31','#5e7f88'])}<radialGradient id="cc3" cx=".4" cy=".35"><stop offset="0" stop-color="#f3f5f6"/><stop offset="1" stop-color="#7d878c"/></radialGradient></defs>
  <path d="M14 98C12 80 16 62 26 50L52 26C58 20 66 18 76 18H170C182 18 192 22 200 30L226 56C246 60 262 70 264 86V98C264 104 260 108 254 108H22C16 108 14 104 14 98Z" fill="url(#cc1)"/>
  <path d="M44 54L62 32C66 28 70 26 76 26H122V54Z" fill="url(#cc2)"/><path d="M130 26H168C178 26 186 30 192 36L212 54H130Z" fill="url(#cc2)"/>
  <path d="M126 58V102M204 60C206 80 204 96 202 104" stroke="#174a44" stroke-width="1.6" fill="none"/><rect x="104" y="64" width="14" height="4" rx="2" fill="#bfe3dc"/><rect x="184" y="64" width="14" height="4" rx="2" fill="#bfe3dc"/>
  <path d="M24 72H252" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M246 64C254 66 260 72 262 78H248Z" fill="#fff4cc"/><path d="M14 62H26V76H13Z" fill="#d9473b"/>
  <circle cx="70" cy="104" r="26" fill="#174a44"/><circle cx="208" cy="104" r="26" fill="#174a44"/>
  <g><circle cx="70" cy="106" r="21" fill="#15181a"/><circle cx="70" cy="106" r="12" fill="url(#cc3)"/><circle cx="70" cy="106" r="3.5" fill="#4b5459"/></g>
  <g><circle cx="208" cy="106" r="21" fill="#15181a"/><circle cx="208" cy="106" r="12" fill="url(#cc3)"/><circle cx="208" cy="106" r="3.5" fill="#4b5459"/></g>`],
 sd:[332,122,`<defs>${G4('sd1',0,1,['#7c868d','#3d454a','#1c2124'])}${G4('sd2',0,1,['#141b1e','#566b73'])}<radialGradient id="sd3" cx=".4" cy=".35"><stop offset="0" stop-color="#f3f5f6"/><stop offset="1" stop-color="#7d878c"/></radialGradient></defs>
  <path d="M10 86C10 74 22 66 42 64L72 60L106 30C112 24 120 22 130 22H202C216 22 226 26 236 34L264 58C294 60 320 68 324 80V92C324 98 320 102 314 102H18C12 102 10 98 10 92Z" fill="url(#sd1)"/>
  <path d="M86 58L112 32C116 28 122 28 128 28H162V58Z" fill="url(#sd2)"/><path d="M170 28H202C214 28 222 32 230 40L248 58H170Z" fill="url(#sd2)"/>
  <path d="M166 60V98M248 60C252 76 250 90 246 98" stroke="#1c2124" stroke-width="1.6" fill="none"/><rect x="140" y="66" width="15" height="4" rx="2" fill="#c3c9cc"/><rect x="224" y="66" width="15" height="4" rx="2" fill="#c3c9cc"/>
  <path d="M20 74H316" stroke="#fff" stroke-opacity=".3" stroke-width="2"/><path d="M304 66C314 68 320 72 323 78H306Z" fill="#fff4cc"/><path d="M10 68H24V78H10Z" fill="#d9473b"/>
  <circle cx="80" cy="98" r="24" fill="#1c2124"/><circle cx="262" cy="98" r="24" fill="#1c2124"/>
  <g><circle cx="80" cy="100" r="20" fill="#121517"/><circle cx="80" cy="100" r="12" fill="url(#sd3)"/><circle cx="80" cy="100" r="3.5" fill="#4b5459"/></g>
  <g><circle cx="262" cy="100" r="20" fill="#121517"/><circle cx="262" cy="100" r="12" fill="url(#sd3)"/><circle cx="262" cy="100" r="3.5" fill="#4b5459"/></g>`]
};
const PR=[
 {k:'cf',n:'원두커피 세트',p:30000,d:.62},{k:'sn',n:'러닝화',p:120000,d:.66},{k:'eb',n:'무선 이어폰',p:200000,d:.62},{k:'ap',n:'공기청정기',p:500000,d:.66},{k:'rv',n:'로봇청소기',p:800000,d:.72},{k:'ph',n:'스마트폰',p:1300000,d:.6},
 {k:'wm',n:'드럼 세탁기',p:1500000,d:.82},{k:'lt',n:'노트북',p:2000000,d:.78},{k:'ac',n:'스탠드 에어컨',p:2500000,d:.72},{k:'tv',n:'75인치 TV',p:2800000,d:.86},
 {k:'rf',n:'양문형 냉장고',p:3500000,d:.8},{k:'cc',n:'경차',p:15000000,d:.95},{k:'sd',n:'중형 세단',p:35000000,d:1}
];
const svgOf=k=>{const [w,h,inner]=ART[k];return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`};
PR.forEach(p=>{p.img=new Image();p.img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgOf(p.k))});
const PI_MAX=40,piDays=i=>i<11?Math.round((i+1)*30.4375):(i-10)*365,piLab=i=>i<11?`${i+1}개월`:`${i-10}년`;
let prIdx=15;try{const v=+localStorage.getItem('nq-per');if(v>=0&&v<=PI_MAX&&localStorage.getItem('nq-per')!==null)prIdx=v}catch(_){}
let prDays=piDays(prIdx),mode='cash';
const RY=.1425,MD=30.4375;
let myR=5;try{const v=parseFloat(localStorage.getItem('nq-rate'));if(v>=0&&v<=30)myR=v}catch(_){}
const mRate=y=>Math.pow(1+y,1/12)-1;
const fvR=(days,y)=>{const n=days/MD,c=daily()*MD,r=mRate(y);return r>0?Math.max(days*daily(),c*(Math.pow(1+r,n)-1)/r):days*daily()};
const fv=days=>fvR(days,RY);
const total=days=>mode==='ndx'?fv(days):mode==='my'?fvR(days,myR/100):days*daily();
const need=p=>{const y=mode==='ndx'?RY:mode==='my'?myR/100:0,r=mRate(y);return r>0?Math.log(p*r/(daily()*MD)+1)/Math.log(1+r)*MD:p/daily()};
$('seg').innerHTML=`<div class="per"><label for="per">금연 기간 <output id="perOut">${piLab(prIdx)}</output></label>
 <input type="range" id="per" min="0" max="${PI_MAX}" step="1" value="${prIdx}" aria-valuetext="${piLab(prIdx)}">
 <div class="ticks" aria-hidden="true">${[0,5,11,15,20,30,40].map(i=>`<span style="--i:${i}">${piLab(i)}</span>`).join('')}</div></div>`;
$('shelf').innerHTML=PR.map(p=>`<div class="pc" id="pc-${p.k}" data-k="${p.k}" tabindex="0">${svgOf(p.k).replace('<svg ','<svg aria-hidden="true" preserveAspectRatio="xMidYMid meet" ')}<b>${p.n}</b><span class="pr">약 ${(p.p/10000).toLocaleString('ko-KR')}만 원</span><br><span class="st"></span></div>`).join('');
const dlabel=d=>d<60?Math.ceil(d)+'일':d<730?Math.ceil(d/30)+'개월':(Math.ceil(d/365*10)/10)+'년';
const sc2=$('srC'),cx2=sc2.getContext('2d'),fx2=$('srFx').getContext('2d'),RC=new Map(),COARSE=matchMedia('(pointer: coarse)').matches;
if(COARSE)document.querySelector('.sr-head p').textContent='기간을 고르면 그동안 아낀 돈으로 살 수 있는 제품이 쇼룸에 떨어집니다. 화면을 톡 치면 충격파가 퍼지고, 아래 제품 카드를 누르면 하나씩 더 떨어뜨려 볼 수 있어요.';
const smkS=document.createElement('canvas');smkS.width=smkS.height=64;
{const g=smkS.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(96,106,110,.7)');gr.addColorStop(.45,'rgba(112,122,126,.3)');gr.addColorStop(1,'rgba(130,140,143,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
let smk=[],smkT=0,smkL=0;
let simT=0,dust=[],zeroG=false,JW=0,JH=0,FL=0,S=1,bodies=[],walls=[],arb=new Map(),queue=[],qT=0,srOn=false,srRun=false,drag=null,px=0,py=0,bid=0,waves=[];
/* 직접 구현한 2D 강체 물리엔진 (Box2D-lite 방식: SAT 충돌 + 접점 클리핑 + 누적 충격량 + 웜스타트, 회전·토크·마찰·반발) */
const GRAV=2200,REST=.4,FRIC=.55,ITER=12,SLOP=.8,BIAS=.2;
function mkBody(w,h,x,y,dens){const m=w*h*dens;return {w,h,x,y,a:0,vx:0,vy:0,va:0,im:dens?1/m:0,iI:dens?12/(m*(w*w+h*h)):0,id:++bid}}
function incident(hx,hy,B,c,s,nx,ny){const lx=-(c*nx+s*ny),ly=-(-s*nx+c*ny);let v;
 if(Math.abs(lx)>Math.abs(ly))v=lx>0?[[hx,-hy,[0,0,3,4]],[hx,hy,[0,0,4,1]]]:[[-hx,hy,[0,0,1,2]],[-hx,-hy,[0,0,2,3]]];
 else v=ly>0?[[hx,hy,[0,0,4,1]],[-hx,hy,[0,0,1,2]]]:[[-hx,-hy,[0,0,2,3]],[hx,-hy,[0,0,3,4]]];
 return v.map(([x,y,f])=>({x:B.x+c*x-s*y,y:B.y+s*x+c*y,f}))}
function clip(vi,nx,ny,off,edge){const o=[],d0=nx*vi[0].x+ny*vi[0].y-off,d1=nx*vi[1].x+ny*vi[1].y-off;
 if(d0<=0)o.push(vi[0]);if(d1<=0)o.push(vi[1]);
 if(d0*d1<0){const t=d0/(d0-d1);let f;if(d0>0){f=vi[0].f.slice();f[0]=edge;f[2]=0}else{f=vi[1].f.slice();f[1]=edge;f[3]=0}o.push({x:vi[0].x+t*(vi[1].x-vi[0].x),y:vi[0].y+t*(vi[1].y-vi[0].y),f})}
 return o}
function collide(A,B){
 const hax=A.w/2,hay=A.h/2,hbx=B.w/2,hby=B.h/2,cA=Math.cos(A.a),sA=Math.sin(A.a),cB=Math.cos(B.a),sB=Math.sin(B.a);
 const dx=B.x-A.x,dy=B.y-A.y,dAx=cA*dx+sA*dy,dAy=-sA*dx+cA*dy,dBx=cB*dx+sB*dy,dBy=-sB*dx+cB*dy;
 const a11=Math.abs(cA*cB+sA*sB),a12=Math.abs(-cA*sB+sA*cB),a21=Math.abs(-sA*cB+cA*sB),a22=Math.abs(sA*sB+cA*cB);
 const fAx=Math.abs(dAx)-hax-(a11*hbx+a12*hby),fAy=Math.abs(dAy)-hay-(a21*hbx+a22*hby);if(fAx>0||fAy>0)return [];
 const fBx=Math.abs(dBx)-(a11*hax+a21*hay)-hbx,fBy=Math.abs(dBy)-(a12*hax+a22*hay)-hby;if(fBx>0||fBy>0)return [];
 let ax=0,sep=fAx,nx=dAx>0?cA:-cA,ny=dAx>0?sA:-sA;
 if(fAy>.95*sep+.01*hay){ax=1;sep=fAy;nx=dAy>0?-sA:sA;ny=dAy>0?cA:-cA}
 if(fBx>.95*sep+.01*hbx){ax=2;sep=fBx;nx=dBx>0?cB:-cB;ny=dBx>0?sB:-sB}
 if(fBy>.95*sep+.01*hby){ax=3;sep=fBy;nx=dBy>0?-sB:sB;ny=dBy>0?cB:-cB}
 let fx,fy,front,snx,sny,side,neg,pos,ne,pe,inc;
 if(ax<2){fx=nx;fy=ny;if(ax===0){front=A.x*fx+A.y*fy+hax;snx=-sA;sny=cA;side=A.x*snx+A.y*sny;neg=-side+hay;pos=side+hay;ne=3;pe=1}
  else{front=A.x*fx+A.y*fy+hay;snx=cA;sny=sA;side=A.x*snx+A.y*sny;neg=-side+hax;pos=side+hax;ne=2;pe=4}inc=incident(hbx,hby,B,cB,sB,fx,fy)}
 else{fx=-nx;fy=-ny;if(ax===2){front=B.x*fx+B.y*fy+hbx;snx=-sB;sny=cB;side=B.x*snx+B.y*sny;neg=-side+hby;pos=side+hby;ne=3;pe=1}
  else{front=B.x*fx+B.y*fy+hby;snx=cB;sny=sB;side=B.x*snx+B.y*sny;neg=-side+hbx;pos=side+hbx;ne=2;pe=4}inc=incident(hax,hay,A,cA,sA,fx,fy)}
 const c1=clip(inc,-snx,-sny,neg,ne);if(c1.length<2)return [];
 const c2=clip(c1,snx,sny,pos,pe);if(c2.length<2)return [];
 const out=[];for(const v of c2){const sp=fx*v.x+fy*v.y-front;if(sp<=0){const f=ax>=2?[v.f[2],v.f[3],v.f[0],v.f[1]]:v.f;out.push({sep:sp,nx,ny,px:v.x-sp*fx,py:v.y-sp*fy,key:f.join(),Pn:0,Pt:0})}}
 return out}
function imp(A,B,c,Px,Py){A.vx-=A.im*Px;A.vy-=A.im*Py;A.va-=A.iI*(c.r1x*Py-c.r1y*Px);B.vx+=B.im*Px;B.vy+=B.im*Py;B.va+=B.iI*(c.r2x*Py-c.r2y*Px)}
const dvel=(A,B,c)=>[B.vx-B.va*c.r2y-A.vx+A.va*c.r1y,B.vy+B.va*c.r2x-A.vy-A.va*c.r1x];
function step(dt){
 qT-=dt;if(queue.length&&qT<=0){spawn(queue.shift());qT=.3}
 const all=(zeroG?walls:walls.slice(0,3)).concat(bodies),live=new Set();
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){let A=all[i],B=all[j];if(!A.im&&!B.im)continue;if(A.id>B.id)[A,B]=[B,A];
  const k=A.id+'-'+B.id,cs=collide(A,B);if(!cs.length)continue;live.add(k);const old=arb.get(k);
  for(const c of cs){const o=old&&old.cs.find(q=>q.key===c.key);if(o){c.Pn=o.Pn;c.Pt=o.Pt}else c.fresh=1}
  arb.set(k,{A,B,cs})}
 for(const k of [...arb.keys()])if(!live.has(k))arb.delete(k);
 for(const d of dust){d.vy+=900*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.t+=dt}dust=dust.filter(d=>d.t<d.life);
 simT+=dt;for(const b of bodies){if(zeroG){if(b.fy==null)b.fy=JH*(.22+Math.random()*.42);const ty=b.fy+Math.sin(simT*.6+b.id*1.9)*22;b.vy+=(ty-b.y)*.9*dt;b.vx+=Math.sin(simT*.45+b.id*2.3)*26*dt;b.va+=Math.sin(simT*.35+b.id)*.25*dt;b.vx*=.99;b.vy*=.985;b.va*=.995}else b.vy+=GRAV*dt;
  if(b===drag){const c=Math.cos(b.a),s=Math.sin(b.a),rx=c*b.gx-s*b.gy,ry=s*b.gx+c*b.gy,wx=b.x+rx,wy=b.y+ry,vx=b.vx-b.va*ry,vy=b.vy+b.va*rx,m=1/b.im,
   Jx=((px-wx)*22-vx)*m*.25,Jy=((py-wy)*22-vy)*m*.25;b.vx+=b.im*Jx;b.vy+=b.im*Jy;b.va+=b.iI*(rx*Jy-ry*Jx);b.va*=.96}}
 for(const {A,B,cs} of arb.values())for(const c of cs){c.r1x=c.px-A.x;c.r1y=c.py-A.y;c.r2x=c.px-B.x;c.r2y=c.py-B.y;
  const rn1=c.r1x*c.nx+c.r1y*c.ny,rn2=c.r2x*c.nx+c.r2y*c.ny,tx=c.ny,ty=-c.nx,rt1=c.r1x*tx+c.r1y*ty,rt2=c.r2x*tx+c.r2y*ty,r11=c.r1x*c.r1x+c.r1y*c.r1y,r22=c.r2x*c.r2x+c.r2y*c.r2y;
  c.mN=1/(A.im+B.im+A.iI*(r11-rn1*rn1)+B.iI*(r22-rn2*rn2));c.mT=1/(A.im+B.im+A.iI*(r11-rt1*rt1)+B.iI*(r22-rt2*rt2));
  c.bias=-BIAS/dt*Math.min(0,c.sep+SLOP);const [dx,dy]=dvel(A,B,c),vn=dx*c.nx+dy*c.ny;if(vn<-90)c.bias=Math.max(c.bias,-REST*vn);
  if(c.fresh&&vn<-260){c.fresh=0;const m=Math.max(A.im?1/A.im:0,B.im?1/B.im:0);impact(c.px,c.py,-vn,m)}else c.fresh=0;
  imp(A,B,c,c.Pn*c.nx+c.Pt*tx,c.Pn*c.ny+c.Pt*ty)}
 for(let it=0;it<ITER;it++)for(const {A,B,cs} of arb.values())for(const c of cs){
  let [dx,dy]=dvel(A,B,c);let d=c.mN*(-(dx*c.nx+dy*c.ny)+c.bias);const p0=c.Pn;c.Pn=Math.max(p0+d,0);d=c.Pn-p0;imp(A,B,c,d*c.nx,d*c.ny);
  [dx,dy]=dvel(A,B,c);const tx=c.ny,ty=-c.nx,mx=FRIC*c.Pn,t0=c.Pt;c.Pt=Math.max(-mx,Math.min(mx,t0+c.mT*-(dx*tx+dy*ty)));d=c.Pt-t0;imp(A,B,c,d*tx,d*ty)}
 for(const b of bodies){b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;b.va*=.999;if(b.y>JH+400||b.x<-300||b.x>JW+300){b.x=JW/2;b.y=-200;b.vx=b.vy=b.va=0}}
}
function srSize(){const d=Math.min(devicePixelRatio||1,2),nw=sc2.clientWidth,oFL=FL;JH=sc2.clientHeight;sc2.width=nw*d;sc2.height=JH*d;cx2.setTransform(d,0,0,d,0,0);$('srFx').width=nw;$('srFx').height=JH;FL=JH-40;
 if(nw!==JW||!walls.length){JW=nw;S=Math.max(.42,Math.min(1,JW/1050));
  walls=[mkBody(JW*4,400,JW/2,FL+200,0),mkBody(400,JH*8,-200,FL-JH*4,0),mkBody(400,JH*8,JW+200,FL-JH*4,0),mkBody(JW*4,400,JW/2,-200,0)];arb.clear();
  if(bodies.length){const ps=bodies.map(b=>b.p);bodies=[];ps.forEach(p=>queue.push(p))}}
 else if(FL!==oFL){const dy=FL-oFL;walls[0].y=FL+200;walls[1].y=walls[2].y=FL-JH*4;for(const b of bodies)b.y+=dy;arb.clear()}}
function spawn(p){const w=ART[p.k][0]*p.d*S,h=ART[p.k][1]*p.d*S,b=mkBody(w,h,w/2+Math.random()*Math.max(1,JW-w),zeroG?h/2+12:-h/2-20,1);
 b.p=p;b.a=(Math.random()-.5)*.7;b.va=(Math.random()-.5)*3;b.vx=(Math.random()-.5)*160;b.vy=180;bodies.push(b)}
function impact(x,y,v,m){const k=Math.min(1,(v-260)/1400),n=Math.min(7,2+Math.round(k*6));
 if(dust.length<220)for(let i=0;i<n;i++)dust.push({x:x+(Math.random()-.5)*10,y:y-2,vx:(Math.random()-.5)*(120+200*k),vy:-60-Math.random()*(120+180*k),t:0,life:.35+Math.random()*.35,r:1+Math.random()*2.2});
 SND.thud(k,m)}
function wave(x,y,str){waves.push({x,y,t:0});for(const b of bodies){const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||1;if(d<300){const f=(1-d/300)*str;b.vx+=dx/d*650*f;b.vy+=dy/d*250*f-800*f;b.va+=(Math.random()-.5)*9*f}}kick()}
function raster(b){const p=b.p;if(!p.img.complete)return null;const dd=Math.min(devicePixelRatio||1,2),key=p.k+'|'+Math.round(b.w*dd);let c=RC.get(key);
 if(!c){c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.w*dd));c.height=Math.max(1,Math.round(b.h*dd));c.getContext('2d').drawImage(p.img,0,0,c.width,c.height);RC.set(key,c)}return c}
function srDraw(fdt=1/60){cx2.clearRect(0,0,JW,JH);
 for(const b of bodies){const ext=(Math.abs(Math.cos(b.a))*b.h+Math.abs(Math.sin(b.a))*b.w)/2,gap=FL-(b.y+ext),a=Math.max(0,.3*(1-gap/260));
  if(a>0){const r=b.w*.55,g=cx2.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(20,40,45,${a})`);g.addColorStop(1,'rgba(20,40,45,0)');cx2.fillStyle=g;cx2.save();cx2.translate(b.x,FL);cx2.scale(1,.12);cx2.beginPath();cx2.arc(0,0,r,0,7);cx2.fill();cx2.restore()}}
 cx2.globalAlpha=zeroG?.42:1;for(const b of bodies){const im=raster(b);if(!im)continue;const c=Math.cos(b.a),s=Math.sin(b.a),dd=Math.min(devicePixelRatio||1,2);cx2.setTransform(c*dd,s*dd,-s*dd,c*dd,b.x*dd,b.y*dd);cx2.drawImage(im,-b.w/2,-b.h/2,b.w,b.h)}
 {const dd=Math.min(devicePixelRatio||1,2);cx2.setTransform(dd,0,0,dd,0,0)}cx2.globalAlpha=1;
 smkT+=fdt;if(zeroG&&!RM){let n=Math.min(8,Math.floor(smkT*60));smkT-=n/60;while(n-->0&&smk.length<220){const fromB=bodies.length&&Math.random()<.7,b=fromB?bodies[Math.floor(Math.random()*bodies.length)]:null;
  smk.push({x:b?b.x+(Math.random()-.5)*b.w*.7:Math.random()*JW,y:b?b.y+(Math.random()-.2)*b.h*.5:FL-4,vx:(Math.random()-.5)*12,vy:-12-Math.random()*22,r:16+Math.random()*16,t:0,life:4+Math.random()*3,ph:Math.random()*6.3})}}else smkT=0;
 smkL+=((zeroG&&!RM?1:0)-smkL)*Math.min(1,fdt*1.5);if(smk.length||smkL>.005||fx2.d){fx2.clearRect(0,0,JW,JH);fx2.d=smk.length||smkL>.005}
 if(smkL>.01){const g=fx2.createLinearGradient(0,0,0,JH);g.addColorStop(0,`rgba(120,128,132,${.08*smkL})`);g.addColorStop(1,`rgba(96,104,108,${.22*smkL})`);fx2.fillStyle=g;fx2.fillRect(0,0,JW,JH)}
 for(let i=smk.length-1;i>=0;i--){const q=smk[i];q.t+=fdt*(zeroG?1:3.5);if(q.t>=q.life){smk.splice(i,1);continue}
  q.vx+=Math.sin(simT*1.1+q.ph+q.y*.012)*16*fdt;q.vx*=.99;q.x+=q.vx*fdt;q.y+=q.vy*fdt;q.r+=(10+q.r*.16)*fdt;
  fx2.globalAlpha=.34*Math.sin(Math.PI*q.t/q.life);fx2.drawImage(smkS,q.x-q.r,q.y-q.r,q.r*2,q.r*2)}
 fx2.globalAlpha=1;
 for(const d of dust){cx2.globalAlpha=.55*(1-d.t/d.life);cx2.fillStyle='#8fa6aa';cx2.beginPath();cx2.arc(d.x,d.y,d.r,0,7);cx2.fill()}cx2.globalAlpha=1;
 waves=waves.filter(w=>(w.t+=fdt)<.6);for(const w of waves){cx2.strokeStyle=`rgba(16,185,129,${(1-w.t/.6)*.7})`;cx2.lineWidth=2;cx2.beginPath();cx2.arc(w.x,w.y,10+w.t*380,0,7);cx2.stroke()}}
let acc=0,lastT=0;const H=1/120;
function srLoop(now){if(!srOn){srRun=false;return}const fdt=lastT?Math.min(.1,(now-lastT)/1000):H;lastT=now;acc+=fdt;let n=0;
 while(acc>=H&&n<4){step(H);acc-=H;n++}if(n===4)acc=0;srDraw(fdt);requestAnimationFrame(srLoop)}
function kick(){if(srOn&&!srRun){srRun=true;lastT=0;acc=0;requestAnimationFrame(srLoop)}}
function ptr(e){const r=sc2.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top}
function hit(){for(let i=bodies.length-1;i>=0;i--){const b=bodies[i],c=Math.cos(b.a),s=Math.sin(b.a),dx=px-b.x,dy=py-b.y,lx=c*dx+s*dy,ly=-s*dx+c*dy;if(Math.abs(lx)<=b.w/2&&Math.abs(ly)<=b.h/2){b.gx=lx;b.gy=ly;return b}}return null}
if(COARSE){sc2.addEventListener('click',e=>{ptr(e);wave(px,py,1)})}
else{
 sc2.addEventListener('pointerdown',e=>{ptr(e);drag=hit();if(!drag)wave(px,py,1);
  try{sc2.setPointerCapture(e.pointerId)}catch(_){}sc2.style.cursor=drag?'grabbing':'grab';kick()});
 sc2.addEventListener('pointermove',ptr);
 ['pointerup','pointercancel'].forEach(t=>sc2.addEventListener(t,()=>{drag=null;sc2.style.cursor='grab'}));
}
function showroom(drop){
 const tot=total(prDays),lab=piLab(prIdx),cash=prDays*daily(),inv=fv(prDays),my=fvR(prDays,myR/100),mx=Math.max(cash,inv,my),pc=v=>Math.min(100,v/mx*100).toFixed(1)+'%';
 $('srLabel').textContent=lab+(mode==='ndx'?' 동안 매달 나스닥100에 넣었다면':mode==='my'?` 동안 매달 연 ${myR}% 복리로 모았다면`:' 동안 아낀 돈');$('srTotal').textContent=won(tot);
 $('vCash').textContent=won(cash);$('vNdx').textContent=won(inv);$('vMy').textContent=won(my);$('lMy').textContent=`내 이자율 연 ${myR}% 복리`;
 $('barCash').style.width=pc(cash);$('barNdx').style.width=pc(inv);$('barMy').style.width=pc(my);
 const own=PR.filter(p=>p.p<=tot);
 $('srBest').textContent=own.length?`${own[own.length-1].n}까지 살 수 있어요`:'';
 const em=$('srEmpty');em.hidden=!!own.length;em.textContent=own.length?'':`첫 제품인 ${PR[0].n}까지 ${won(PR[0].p-tot)} 남았어요. 조금만 더 버텨 볼까요?`;
 PR.forEach(p=>{const c=$('pc-'+p.k),ok=p.p<=tot;c.classList.toggle('lock',!ok);c.querySelector('.st').textContent=ok?'구매 가능 · + 추가':`${dlabel(need(p.p)-prDays)} 더 참으면`});
 bodies=bodies.filter(b=>own.includes(b.p));queue=queue.filter(p=>own.includes(p));arb.clear();
 if(drop!==false){const have=new Set(bodies.map(b=>b.p).concat(queue));own.filter(p=>!have.has(p)).sort((a,b)=>ART[b.k][0]*ART[b.k][1]*b.d-ART[a.k][0]*ART[a.k][1]*a.d).forEach(p=>queue.push(p))}
 kick();
}
$('zg').addEventListener('click',()=>{const b=$('zg');zeroG=!zeroG;b.classList.toggle('on',zeroG);b.setAttribute('aria-pressed',String(zeroG));b.textContent=zeroG?'금연으로 되돌리기':'계속 피운다면?';
  document.querySelector('.studio').classList.toggle('smoked',zeroG);arb.clear();
  for(const o of bodies){o.fy=null;if(zeroG){o.vy-=120+Math.random()*90;o.vx+=(Math.random()-.5)*50;o.va+=(Math.random()-.5)*.8}}
  {const st=document.querySelector('.studio'),r=st.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)st.scrollIntoView({block:r.height<innerHeight?'center':'start',behavior:RM?'auto':'smooth'})}
  kick()});
{const r=$('per'),upd=()=>{prIdx=+r.value;prDays=piDays(prIdx);const l=piLab(prIdx);$('perOut').textContent=l;r.setAttribute('aria-valuetext',l);r.style.setProperty('--p',(prIdx/PI_MAX*100)+'%');{const k=prIdx/PI_MAX;r.style.setProperty('--pc',`rgb(${k<.3?mix([255,90,31],[245,158,11],k/.3):mix([245,158,11],[16,185,129],Math.min(1,(k-.3)/.4))})`)}try{localStorage.setItem('nq-per',String(prIdx))}catch(_){}};
 r.addEventListener('input',()=>{upd();showroom(false)});r.addEventListener('change',()=>{upd();showroom()});upd()}
$('perDay').addEventListener('change',()=>showroom());$('price').addEventListener('change',()=>showroom());
const setMode=b=>{mode=b.dataset.m;document.querySelectorAll('.sr-mode [data-m]').forEach(x=>x.classList.toggle('on',x===b));showroom()};
document.querySelector('.sr-mode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||(b.dataset.m===mode))return;setMode(b);if(b.dataset.m==='my'&&e.target.id!=='myRate')$('myRate').focus()});
$('myRate').value=myR;
/* 툴팁(투자 계산 기준, 타임라인 출처): 마우스를 올리거나 키보드로 포커스하면 보이고, 누르면 고정 */
const tipify=(tb,tp)=>{let pin=false;
 const show=v=>{tp.hidden=!v;tb.setAttribute('aria-expanded',String(v));if(!v)return;
  const r=tb.getBoundingClientRect(),c=tp.parentElement.getBoundingClientRect(),ax=r.left+r.width/2-c.left;let lx=0;
  if(tp.classList.contains('stip')){lx=Math.max(0,Math.min(ax-22,c.width-tp.offsetWidth));tp.style.left=lx+'px'}
  tp.style.setProperty('--ax',Math.max(8,ax-lx-6)+'px')};
 tb.addEventListener('mouseenter',()=>show(true));tb.addEventListener('mouseleave',()=>{if(!pin)show(false)});
 tb.addEventListener('focus',()=>show(true));tb.addEventListener('blur',()=>{pin=false;show(false)});
 tb.addEventListener('click',e=>{e.stopPropagation();pin=!pin||tp.hidden;show(pin)});
 document.addEventListener('click',e=>{if(!tp.hidden&&!tp.contains(e.target)){pin=false;show(false)}});
 addEventListener('keydown',e=>{if(e.key==='Escape'){pin=false;show(false)}})};
tipify($('tipB'),$('ndxTip'));tipify($('srcB'),$('stSrc'));
const rateIn=()=>{const v=parseFloat($('myRate').value);if(isNaN(v))return;myR=Math.round(Math.max(0,Math.min(30,v))*100)/100;try{localStorage.setItem('nq-rate',String(myR))}catch(_){}
 if(mode!=='my')setMode(document.querySelector('.sr-mode [data-m=my]'));else showroom()};
$('myRate').addEventListener('input',rateIn);$('myRate').addEventListener('change',()=>{$('myRate').value=myR;rateIn()});
$('myRate').addEventListener('keydown',e=>{if(e.key==='Enter')$('myRate').blur()});
const dropOne=el=>{const c=el.closest('.pc');if(!c||c.classList.contains('lock'))return;if(bodies.length+queue.length>=24){c.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:220});return}
 queue.push(PR.find(p=>p.k===c.dataset.k));qT=Math.min(qT,0);c.animate([{transform:'scale(.96)'},{transform:'none'}],{duration:220});kick()};
$('shelf').addEventListener('click',e=>dropOne(e.target));
$('shelf').addEventListener('mousedown',e=>{if(e.target.closest('.pc'))e.preventDefault()});
$('shelf').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dropOne(e.target)}});
let srInit=false;
new IntersectionObserver(es=>{srOn=es[0].isIntersecting;if(srOn){if(!srInit){srInit=true;srSize();showroom()}kick()}}).observe(sc2);

/* ---------- 금연 시계 ---------- */
let qt=+st.get('nq-start')||0;
const pad=n=>String(n).padStart(2,'0');
const dur=h=>h<1?Math.ceil(h*60)+'분':h<48?Math.ceil(h)+'시간':h<24*60?Math.ceil(h/24)+'일':(h/8760).toFixed(1)+'년';
function setStart(t){qt=t;t?st.set('nq-start',String(t)):st.del('nq-start');if(t){const o=new Date(t).getTimezoneOffset();const v=new Date(t-o*6e4).toISOString().slice(0,16);if(v>$('qd').max)$('qd').max=v;$('qd').value=v}tick()}
$('startNow').addEventListener('click',()=>setStart(Date.now()));
$('qd').addEventListener('change',e=>{const t=new Date(e.target.value).getTime();if(t&&t<=Date.now())setStart(t)});
$('reset').addEventListener('click',()=>{$('qd').value='';setStart(0)});
function tick(){
 if(tick.s!==!!qt){tick.s=!!qt;$('saveCard').className=(qt?'btn':'ghost')+' cardbtn'}
 if(!qt){$('ct').textContent='아직 시작 전';$('cm').textContent='0원';$('cn').textContent='0개비';$('cnext').textContent='시작하면 첫 번째 변화(20분)까지 남은 시간을 알려 드립니다.';$('cbar').style.width='0';return}
 const ms=Math.max(0,Date.now()-qt),h=ms/36e5,s=Math.floor(ms/1000);
 $('ct').textContent=`${Math.floor(s/86400)}일 ${pad(Math.floor(s/3600)%24)}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`;
 $('cm').textContent=won(h*perHour());$('cn').textContent=Math.floor(h/24*perDay).toLocaleString('ko-KR')+'개비';
 const k=M.findIndex(m=>m.h>h);
 if(k<0){$('cnext').textContent='15년, 모든 이정표를 지났습니다. 축하합니다.';$('cbar').style.width='100%';return}
 const prev=k?M[k-1].h:0;$('cnext').textContent=`다음 변화까지 ${dur(M[k].h-h)} · ${M[k].t}: ${M[k].title}`;
 $('cbar').style.width=((h-prev)/(M[k].h-prev)*100).toFixed(1)+'%';
}
{const d=new Date(),o=d.getTimezoneOffset();$('qd').max=new Date(d-o*6e4).toISOString().slice(0,16)}
if(qt){const o=new Date(qt).getTimezoneOffset();$('qd').value=new Date(qt-o*6e4).toISOString().slice(0,16)}
setInterval(tick,1000);
async function makeCard(){try{await document.fonts.ready}catch(_){}
 const W=540,Hh=675,cv=document.createElement('canvas');cv.width=W*2;cv.height=Hh*2;const g=cv.getContext('2d');g.scale(2,2);const F='"IBM Plex Sans KR",system-ui,sans-serif';
 const bg=g.createLinearGradient(0,0,0,Hh);bg.addColorStop(0,'#1d2a2e');bg.addColorStop(1,'#121a1c');g.fillStyle=bg;g.fillRect(0,0,W,Hh);
 const gl=g.createRadialGradient(W*.85,Hh*.05,0,W*.85,Hh*.05,320);gl.addColorStop(0,'rgba(16,185,129,.2)');gl.addColorStop(1,'rgba(16,185,129,0)');g.fillStyle=gl;g.fillRect(0,0,W,Hh);
 const X=44;g.fillStyle='#8fb3b5';g.font=`400 15px ${F}`;g.fillText('금연 선언 · 마지막 한 개비 이후',X,64);
 g.fillStyle='#f4f7f7';g.font=`700 44px ${F}`;g.fillText('나는 오늘부터',X,136);g.fillText('담배를 끕니다.',X,190);
 const d=new Date(qt||Date.now()),ds=`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`+(qt?` ${pad(d.getHours())}:${pad(d.getMinutes())} 시작`:' 선언');
 g.fillStyle='#6ee7b7';g.font=`600 17px ${F}`;g.fillText(ds,X,232);
 g.save();g.translate(X,262);g.fillStyle='#c98a4b';g.fillRect(0,0,58,12);g.fillStyle='#e9e4dc';g.fillRect(58,0,130,12);g.fillStyle='#7d7873';g.fillRect(188,1,10,10);g.restore();
 g.strokeStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(X,306);g.lineTo(W-X,306);g.stroke();
 const row=(y,label,val,col,sub)=>{g.fillStyle='#9fb5b7';g.font=`400 15px ${F}`;g.fillText(label,X,y);g.fillStyle=col;g.font=`700 40px ${F}`;g.fillText(val,X,y+48);if(sub){g.fillStyle='#7f9799';g.font=`400 13px ${F}`;g.fillText(sub,X,y+74)}};
 row(350,'1년이면 아끼는 돈',won(daily()*365),'#f4f7f7');
 row(462,'10년 동안 매달 나스닥100에 넣었다면',won(fv(3650)),'#34d399','연 14.25% 복리 가정 · 과거 수익률은 미래를 보장하지 않습니다');
 g.fillStyle='#7f9799';g.font=`400 13px ${F}`;g.fillText(`하루 ${perDay}개비 · 한 갑 ${price.toLocaleString('ko-KR')}원 기준`,X,Hh-70);
 g.fillStyle='#10b981';g.fillRect(X,Hh-48,28,3);g.fillStyle='#cfdcdd';g.font=`600 14px ${F}`;g.fillText('금연상담전화 1544-9030',X+40,Hh-42);
 return cv}
const toast=t=>{const e=$('toast2');e.textContent=t;clearTimeout(toast.h);toast.h=setTimeout(()=>e.textContent='',4200)};
const pageURL=()=>/^https?:/.test(location.protocol)?location.href.split('#')[0]:'';
const shareMsg=()=>`오늘부터 담배를 끕니다. 1년이면 ${won(daily()*365)}, 10년 동안 나스닥100에 넣었다면 ${won(fv(3650))}. #마지막한개비이후`+(pageURL()?' '+pageURL():'');
const cardFile=async()=>{const cv=await makeCard();const b=await new Promise(r=>cv.toBlob(r,'image/png'));return new File([b],'금연-선언-카드.png',{type:'image/png'})};
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(_){return false}}
async function nativeShare(withFile){try{if(withFile&&navigator.canShare){const f=await cardFile();if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'금연 선언',text:shareMsg()});return true}}
 if(navigator.share){await navigator.share({title:'금연 선언',text:shareMsg(),url:pageURL()||undefined});return true}}catch(e){if(e&&e.name==='AbortError')return true}return false}
document.querySelectorAll('.share').forEach(g=>g.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.sh;
 if(k==='copy'){const ok=await copyText(pageURL()||shareMsg());toast(ok?(pageURL()?'링크를 복사했어요.':'공유 문구를 복사했어요.'):'복사하지 못했어요. 주소창의 링크를 직접 복사해 주세요.');return}
 if(k==='sms'){const a=document.createElement('a');a.href='sms:?&body='+encodeURIComponent(shareMsg());a.click();toast('문자 앱이 열리지 않으면 [링크 복사]로 붙여 넣어 주세요.');return}
 if(k==='kakao'){if(await nativeShare(true))return;const ok=await copyText(shareMsg());toast(ok?'공유 문구를 복사했어요. 카카오톡 대화창에 붙여 넣어 주세요.':'휴대폰에서 열면 카카오톡으로 바로 공유할 수 있어요.');return}
 if(k==='insta'){if(await nativeShare(true))return;if($('dlg').hidden)$('saveCard').click();else{const a=document.createElement('a');a.href=$('dlgImg').src;a.download='금연-선언-카드.png';a.click()}toast('카드 이미지를 저장했어요. 인스타그램 스토리나 피드에 올려 주세요.')}}));
$('saveCard').addEventListener('click',async()=>{const cv=await makeCard(),url=cv.toDataURL('image/png');
 try{const a=document.createElement('a');a.href=url;a.download='금연-선언-카드.png';document.body.appendChild(a);a.click();a.remove()}catch(_){}
 $('dlgImg').src=url;$('dlg').hidden=false;$('dlgX').focus()});
$('dlgX').addEventListener('click',()=>{$('dlg').hidden=true});
$('dlg').addEventListener('click',e=>{if(e.target.id==='dlg')$('dlg').hidden=true});
addEventListener('keydown',e=>{if(e.key==='Escape')$('dlg').hidden=true});

/* ---------- 공통 ---------- */
const rvo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');rvo.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>rvo.observe(el));
addEventListener('resize',()=>{sSize();bSize();if(srInit)srSize();updStory(true)});
sSize();setCig();habit();startSmoke();
}
