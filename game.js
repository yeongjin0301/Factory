const cv=document.getElementById('cv'),cx=cv.getContext('2d'),$=id=>document.getElementById(id);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let ter,grid,blds,inv,lv,res,tool='hand',rot=1,down=false,last=null,hov=null,kc=null,msgT=0,rsHtml='';
function gen(){const r=rng(7),mx=W/2,my=H/2;ter=Array.from({length:H},()=>Array(W).fill(0));
const blob=(t,x,y,rad)=>{for(let j=-rad;j<=rad;j++)for(let i=-rad;i<=rad;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H&&i*i+j*j<=rad*rad+r()*rad&&r()<.9&&!(Math.abs(X-mx)<4&&Math.abs(Y-my)<4)&&(t!='water'||!ter[Y][X]))ter[Y][X]=t}};
blob('wood',mx-9,my-6,3);blob('stone',mx+8,my+4,3);blob('iron',mx+9,my-8,3);blob('oil',mx-14,my+10,2);blob('oil',mx+17,my+9,2);blob('water',mx-2,my+9,3);blob('water',mx+14,my-12,3);blob('plant',mx-8,my+4,3);blob('plant',mx+4,my-10,2);
for(const[t,n,lo,hi]of[['wood',18,2,4],['stone',10,2,3],['iron',10,2,3],['oil',5,2,3],['water',6,2,4],['plant',16,2,3]])for(let i=0;i<n;i++)blob(t,r()*W|0,r()*H|0,lo+(r()*(hi-lo+1)|0))}
function fresh(){grid=Array(W*H).fill(null);blds=[];inv=Object.fromEntries(Object.keys(R).map(k=>[k,0]));inv.wood=60;inv.stone=40;lv={};unl={};res=null;add('store',W/2,H/2,0,1)}
const at=(x,y)=>x>=0&&y>=0&&x<W&&y<H?grid[y*W+x]:null;
function add(k,x,y,d,core){const b={k,x,y,d:d||0,item:null,p:0,buf:{},w:0,t:0,q:[],rr:0,core:core||0};grid[y*W+x]=b;blds.push(b);return b}
const L=k=>lv[k]||1,mu=k=>1+.4*(L(k)-1);
const can=c=>Object.keys(c).every(k=>inv[k]>=c[k]);
const pay=(c,m)=>{for(const k in c)inv[k]+=m*c[k]};
function give(x,y,it,f){const b=at(x,y);if(!b)return false;const k=b.k;
if(k=='conveyor'){if(b.item||(b.x+D[b.d][0]==f.x&&b.y+D[b.d][1]==f.y))return false;b.item=it;b.p=0;return true}
if(k=='split'){if(b.item)return false;b.item=it;b.src=f.x+','+f.y;return true}
if(k=='boiler'){const m={water:'wa',wood:'fw',charcoal:'fc',fuel:'ff'}[it];if(m&&(b[m]||0)<4){b[m]=(b[m]||0)+1;return true}return false}
if(k=='lab'){if(res&&!res.run&&(res.got[it]||0)<(res.need[it]||0)){res.got[it]=(res.got[it]||0)+1;return true}return false}
if(k=='store'){inv[it]++;return true}
const rc0=k=='crafter'?RCP[b.rcp]:B[k],nd=rc0&&rc0.inp;if(nd&&nd[it]&&(b.buf[it]||0)<8){b.buf[it]=(b.buf[it]||0)+1;return true}return false}
function emit(b){for(let i=0;i<4;i++){const d=(b.rr+i)%4;if(b.k=='unload'&&at(b.x+D[d][0],b.y+D[d][1])?.k=='store')continue;if(give(b.x+D[d][0],b.y+D[d][1],b.q[0],b)){b.q.shift();b.rr=(d+1)%4;return}}}
const PW={s:0,d:0,r:1};
function armMove(b){const dx=D[b.d][0],dy=D[b.d][1],s0=at(b.x-dx,b.y-dy),tk=at(b.x+dx,b.y+dy);if(!s0||!tk)return false;const tx=b.x+dx,ty=b.y+dy,ok=i=>!b.sel||b.sel==i;
if(s0.k=='store'){if(tk.k=='store'||(!b.sel&&(tk.k=='conveyor'||tk.k=='split')))return false;for(const i of b.sel?[b.sel]:Object.keys(R))if(inv[i]>=1&&give(tx,ty,i,b)){inv[i]--;return true}return false}
if(s0.k=='conveyor'||s0.k=='split'){if(s0.item&&ok(s0.item)&&give(tx,ty,s0.item,b)){s0.item=null;s0.p=0;return true}return false}
if(s0.q&&s0.q.length){const i=s0.q.findIndex(ok);if(i>=0&&give(tx,ty,s0.q[i],b)){s0.q.splice(i,1);return true}}
return false}
function step(dt){let sp=0,dm=0;for(const b of blds){const df=B[b.k];dm+=df.pw||0;if(b.k=='hydro')sp+=8*mu('hydro');if(b.k=='boiler'&&b.burn>0)sp+=12*mu('boiler')}
PW.s=sp;PW.d=dm;const pr=dm?Math.min(1,sp/dm):1;PW.r=pr;
for(const b of blds){const k=b.k,df=k=='crafter'?(RCP[b.rcp]||{}):B[k];
if(k=='conveyor'){if(b.item){b.p=Math.min(1,b.p+dt*2.2*mu(k));if(b.p>=1&&give(b.x+D[b.d][0],b.y+D[b.d][1],b.item,b)){b.item=null;b.p=0}}continue}
if(k=='split'){if(b.item){for(let i=0;i<4;i++){const d=(b.rr+i)%4,X=b.x+D[d][0],Y=b.y+D[d][1];if(X+','+Y==b.src)continue;if(give(X,Y,b.item,b)){b.item=null;b.rr=(d+1)%4;break}}}continue}
if(k=='unload'){if(b.sel&&inv[b.sel]>=1&&b.q.length<2&&D.some(v=>at(b.x+v[0],b.y+v[1])?.k=='store')){b.t+=dt*pr;if(b.t>=.6){b.t=0;inv[b.sel]--;b.q.push(b.sel)}}if(b.q.length)emit(b);continue}
if(k=='arm'){b.t+=dt*mu('arm')*pr;if(b.t>=.8){b.t=.8;if(armMove(b))b.t=0}continue}
if(k=='boiler'){if(b.burn>0)b.burn-=dt;if(!(b.burn>0)&&b.wa>=1){const f=b.fw>=1?['fw',8]:b.fc>=1?['fc',14]:b.ff>=1?['ff',20]:0;if(f){b.wa--;b[f[0]]--;b.burn=b.bm=f[1]}}continue}
if(!df.p)continue;
if(df.on){if(b.q.length<3){b.t+=dt*mu(k)*pr;if(b.t>=df.p){b.t=0;b.q.push(df.out||ter[b.y][b.x])}}}
else{const nd=df.inp;if(!b.w&&b.q.length<6&&Object.keys(nd).every(i=>(b.buf[i]||0)>=nd[i])){for(const i in nd)b.buf[i]-=nd[i];b.w=1;b.t=0}
if(b.w){b.t+=dt*mu(k)*pr;if(b.t>=df.p){b.w=0;for(let n=0;n<(df.outn||1);n++)b.q.push(df.out)}}}
if(b.q.length)emit(b)}
if(res){if(!res.run&&Object.keys(res.need).every(i=>(res.got[i]||0)>=res.need[i])){res.run=1;res.tot=(res.u?12:10*L(res.k))/Math.max(1,labs())}
if(res.run){res.t+=dt*pr;if(res.t>=res.tot){if(res.u){unl[res.k]=1;toast(B[res.k].n+' 시설 해금 완료');ui()}else{lv[res.k]=L(res.k)+1;toast(B[res.k].n+' 레벨 '+L(res.k)+' 연구 완료')}res=null}}}}
const labs=()=>blds.filter(b=>b.k=='lab').length;
const lreq=k=>{const l=L(k),o={};for(const i in LREQ[k])o[i]=LREQ[k][i]*l;return o};
const fmt=c=>Object.keys(c).map(k=>R[k][0]+' '+c[k]).join(', ');
function toast(s){$('msg').textContent=s;clearTimeout(msgT);msgT=setTimeout(()=>$('msg').textContent='',2600)}
let cam={x:W*T/2+10,y:H*T/2+10,z:1.5},vw=innerWidth,vh=innerHeight,dpr=1;
function cell(e){return[Math.floor((cam.x+(e.clientX-vw/2)/cam.z)/T),Math.floor((cam.y+(e.clientY-vh/2)/cam.z)/T)]}
function resize(){dpr=Math.min(devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr)}
addEventListener('resize',resize);
function cyc(b){const ks=Object.keys(R);b.sel=ks[(ks.indexOf(b.sel)+1)%ks.length];toast('배출기가 내보낼 자원: '+R[b.sel][0])}
const TN={plant:'덤불'},tn=t=>TN[t]||R[t][0];
function setRcp(b,k){for(const i in b.buf)inv[i]+=b.buf[i];b.buf={};b.q=[];b.w=0;b.t=0;b.rcp=k}
function openPick(b){const Ls=$('pl');Ls.innerHTML='';$('pt2').textContent=B[b.k].n+(b.k=='crafter'?' · 제작 목록':' · 대상 자원');
const addB=(txt,on,fn,col)=>{const q=document.createElement('button');q.className=on?'on':'';q.innerHTML=(col?'<i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:'+col+'"></i>':'')+txt;q.onclick=()=>{fn();$('pick').classList.remove('open')};Ls.appendChild(q)};
if(b.k=='crafter'){for(const k in RCP){const r=RCP[k];addB(R[r.out][0]+' ×'+(r.outn||1)+'<small>'+fmt(r.inp)+' 필요</small>',b.rcp==k,()=>setRcp(b,k),R[r.out][1])}}
else{if(b.k=='arm')addB('제한 없음',!b.sel,()=>{b.sel=''});for(const k in R)addB(R[k][0],b.sel==k,()=>{b.sel=k},R[k][1])}
$('pick').classList.add('open')}
$('pcl').onclick=()=>$('pick').classList.remove('open');$('pick').onclick=e=>{if(e.target.id=='pick')$('pick').classList.remove('open')};
function subm(){if(!res||res.run)return toast('제출할 연구가 없습니다');for(const i in res.need)if((res.got[i]||0)<res.need[i]&&inv[i]>0){inv[i]--;res.got[i]=(res.got[i]||0)+1;return}toast('보관 중인 필요 물품이 없습니다')}
function act(x,y,drag){if(x<0||y<0||x>=W||y>=H)return;const b=at(x,y);
if(tool=='hand'){if(drag)return;if(b&&PICK.includes(b.k))openPick(b);else if(b&&b.k=='lab')subm();else if(!b&&ter[y][x]){const t=ter[y][x];if(t=='wood'||t=='stone')inv[t]++;else if(t=='plant')inv.fiber++;else toast(tn(t)+'은(는) 전용 채굴 시설로만 얻을 수 있습니다')}return}
if(tool=='erase'){if(b&&!b.core){grid[y*W+x]=null;blds.splice(blds.indexOf(b),1);for(const k in B[b.k].c)inv[k]+=Math.floor(B[b.k].c[k]/2)}return}
const df=B[tool];if(UK[tool]&&!unl[tool]){if(!drag)toast(df.n+'은(는) 연구소에서 해금 연구가 필요합니다');return}
if(b){if((tool=='conveyor'&&b.k=='conveyor')||(tool=='arm'&&b.k=='arm'))b.d=rot;else if(!drag&&tool==b.k&&PICK.includes(b.k))openPick(b);return}
if(df.on&&!df.on.includes(ter[y][x])){if(!drag)toast(df.n+'는 '+df.on.map(tn).join('·')+' 칸 위에만 놓을 수 있습니다');return}
if(!can(df.c)){toast('자원이 부족합니다: '+fmt(df.c));return}
pay(df.c,-1);const nb=add(tool,x,y,rot);if(tool=='unload')nb.sel='wood';if(tool=='crafter')nb.rcp='nail';if(PICK.includes(tool)&&!drag)openPick(nb)}
const ptrs=new Map();let gs=null,pinch=null;
const clampCam=()=>{cam.x=Math.max(0,Math.min(W*T,cam.x));cam.y=Math.max(0,Math.min(H*T,cam.y))};
function zoomAt(sx,sy,f){const wx=cam.x+(sx-vw/2)/cam.z,wy=cam.y+(sy-vh/2)/cam.z;cam.z=Math.max(.35,Math.min(3.5,cam.z*f));cam.x=wx-(sx-vw/2)/cam.z;cam.y=wy-(sy-vh/2)/cam.z;clampCam()}
const pinchOf=()=>{const[a,b]=[...ptrs.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,mx:(a.x+b.x)/2,my:(a.y+b.y)/2}};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(ptrs.size==1){const c=cell(e);gs={sx:e.clientX,sy:e.clientY,moved:false,paint:tool=='conveyor'||tool=='erase',last:c};if(gs.paint){kc=c;act(c[0],c[1],false)}}
else{gs=null;pinch=pinchOf()}});
cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')hov=cell(e);const p=ptrs.get(e.pointerId);if(!p)return;
const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
if(ptrs.size>=2){const n=pinchOf();if(pinch){zoomAt(n.mx,n.my,n.d/pinch.d);cam.x-=(n.mx-pinch.mx)/cam.z;cam.y-=(n.my-pinch.my)/cam.z;clampCam()}pinch=n}
else if(gs){if(gs.paint){const[x,y]=cell(e),l=gs.last;if(x!=l[0]||y!=l[1]){if(tool=='conveyor'){const d=D.findIndex(v=>v[0]==x-l[0]&&v[1]==y-l[1]);if(d>=0){rot=d;const q=at(l[0],l[1]);if(q&&q.k=='conveyor')q.d=d}}gs.last=[x,y];kc=[x,y];act(x,y,true)}}
else if(gs.moved||Math.hypot(e.clientX-gs.sx,e.clientY-gs.sy)>10){gs.moved=true;cam.x-=dx/cam.z;cam.y-=dy/cam.z;clampCam()}}});
const endP=(e,tap)=>{if(tap&&ptrs.size==1&&gs&&!gs.moved&&!gs.paint){const c=cell(e);kc=c;act(c[0],c[1],false)}ptrs.delete(e.pointerId);if(!ptrs.size)gs=null;pinch=null};
cv.addEventListener('pointerup',e=>endP(e,true));cv.addEventListener('pointercancel',e=>endP(e,false));
cv.addEventListener('pointerleave',()=>{hov=null});
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.1:1/1.1)},{passive:false});
$('rsb').onclick=()=>$('side').classList.toggle('open');$('cls').onclick=()=>$('side').classList.remove('open');
function kmove(d){if(!kc)kc=[W/2,H/2];if(tool=='conveyor'){rot=d;act(kc[0],kc[1],false);ui()}const nx=kc[0]+D[d][0],ny=kc[1]+D[d][1];if(nx>=0&&ny>=0&&nx<W&&ny<H)kc=[nx,ny];hov=kc}
$('pad').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.d;b.blur();if(v=='R'){rot=(rot+1)%4;ui()}else if(v=='P'){if(kc)act(kc[0],kc[1],false);else toast('방향키로 먼저 커서를 옮겨 주세요')}else kmove(+v)});
addEventListener('keydown',e=>{const k=e.key;if(k=='r'||k=='R'){rot=(rot+1)%4;ui()}if(k=='Escape'){tool='hand';ui();$('pick').classList.remove('open')}
const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k);
if(d>=0){e.preventDefault();kmove(d)}
if(kc&&e.target.tagName!='BUTTON'&&(k==' '||k=='Enter')){e.preventDefault();act(kc[0],kc[1],false)}
if(kc&&(k=='x'||k=='X'||k=='Delete')){const t=tool;tool='erase';act(kc[0],kc[1],false);tool=t}});
function ui(){const bar=$('bar');bar.innerHTML='';
const mk=(t,n,s)=>{const q=document.createElement('button');q.dataset.t=t;q.className=tool==t?'on':'';q.innerHTML=n+(s?'<small>'+s+'</small>':'');q.onclick=()=>{if(UK[t]&&!unl[t]){toast(B[t].n+'은(는) 연구소에서 해금 연구가 필요합니다');return}tool=t;ui()};bar.appendChild(q);return q};
mk('hand','✋ 손','채집·제출');mk('erase','🗑️ 철거','절반 환급');
for(const k in B){const lk=UK[k]&&!unl[k];const q=mk(k,(lk?'🔒 ':B[k].i+' ')+B[k].n,lk?'연구 필요':fmt(B[k].c));if(lk)q.classList.add('no')}
const r=document.createElement('button');r.textContent='방향 '+AR[rot]+' (R)';r.onclick=()=>{rot=(rot+1)%4;ui()};bar.appendChild(r);hud()}
function hud(){$('res').innerHTML=Object.keys(R).map(k=>'<span class="chip"><i style="background:'+R[k][1]+'"></i>'+R[k][0]+' <b>'+Math.floor(inv[k])+'</b></span>').join('')+'<span class="chip" style="border-color:'+(PW.r<1?'#e05050':'var(--bd)')+'"><i style="background:#f2b705"></i>동력 <b>'+Math.round(PW.s)+' / '+Math.round(PW.d)+(PW.r<1?' · 부족':'')+'</b></span>';
const n=labs();let h='';
if(!n)h='<p class="hint">연구소를 지으면 시설 레벨 상승과 새 시설 해금을 연구할 수 있습니다. 연구에는 필요한 물품을 컨베이어로 연구소에 공급해야 합니다.</p>';
else{for(const k of UP){const l=L(k),m=l>=MAXL;h+='<div class="rw"><div>'+B[k].n+' 레벨 '+l+'<small>'+(m?'최대 레벨':'필요 물품: '+fmt(lreq(k)))+'</small></div>'+(m?'':'<button data-k="'+k+'"'+(res?' class="no"':'')+'>시작</button>')+'</div>'}
let hu='';for(const k in UK)if(!unl[k])hu+='<div class="rw"><div>'+B[k].n+' 해금<small>필요 물품: '+fmt(UK[k])+'</small></div><button data-u="'+k+'"'+(res?' class="no"':'')+'>시작</button></div>';
if(hu)h+='<h2 style="margin:10px 0 0">시설 해금</h2>'+hu}
if(h!=rsHtml){rsHtml=h;$('rs').innerHTML=h}
let pt='',pc=0;
if(res){const ks=Object.keys(res.need),nm=B[res.k].n+(res.u?' 해금':' 레벨 연구');
if(!res.run){let g=0,t=0;for(const i of ks){g+=Math.min(res.got[i]||0,res.need[i]);t+=res.need[i]}pc=g/t*100;pt=nm+' · 연구소로 보낼 물품: '+ks.map(i=>R[i][0]+' '+(res.got[i]||0)+'/'+res.need[i]).join(', ')}
else{pc=res.t/res.tot*100;pt=nm+' 진행 중 · 연구소 '+n+'개'}}
$('pt').textContent=pt;$('pg').firstChild.style.width=Math.min(100,pc)+'%';$('cnc').style.display=res?'':'none'}
$('rs').addEventListener('click',e=>{const u=e.target.dataset.u,k=e.target.dataset.k;if(!u&&!k)return;if(res)return toast('이미 연구가 진행 중입니다');if(!labs())return toast('연구소가 필요합니다');
if(u){if(unl[u])return;res={k:u,u:1,need:{...UK[u]},got:{},run:0,t:0,tot:0}}else{if(L(k)>=MAXL)return;res={k,u:0,need:lreq(k),got:{},run:0,t:0,tot:0}}
rsHtml='';toast('필요한 물품을 연구소로 보내 주세요')});
$('cnc').onclick=()=>{if(!res)return;for(const i in res.got)inv[i]+=res.got[i];res=null;rsHtml='';toast('연구를 취소했습니다. 제출한 물품은 돌려받았습니다')};
function drawT(g,X,Y,t){
if(t=='wood'){g.fillStyle='#2e7a45';g.beginPath();g.arc(X+10,Y+10,8,0,7);g.fill();g.fillStyle='#3f9a5a';g.beginPath();g.arc(X+8,Y+8,4,0,7);g.fill()}
else if(t=='stone'){g.fillStyle='#78818a';g.fillRect(X+2,Y+2,16,16);g.fillStyle='#9aa3ab';g.fillRect(X+4,Y+4,7,6)}
else if(t=='iron'){g.fillStyle='#6a4a40';g.fillRect(X+2,Y+2,16,16);g.fillStyle='#d9805f';[[5,5],[11,7],[7,12],[13,13]].forEach(p=>g.fillRect(X+p[0],Y+p[1],4,4))}
else if(t=='water'){g.fillStyle='#2a5f8f';g.fillRect(X,Y,T,T);g.fillStyle='#4a8fc0';g.fillRect(X+3,Y+6,8,2);g.fillRect(X+9,Y+13,8,2)}
else if(t=='plant'){g.fillStyle='#4d7a2a';for(const p of[[5,12],[10,7],[14,13]]){g.beginPath();g.arc(X+p[0],Y+p[1],5,0,7);g.fill()}g.fillStyle='#86b04a';g.beginPath();g.arc(X+10,Y+11,3,0,7);g.fill()}
else{g.fillStyle='#1a1228';g.beginPath();g.arc(X+10,Y+10,9,0,7);g.fill();g.fillStyle='#8a6ac0';g.beginPath();g.arc(X+7,Y+7,3,0,7);g.fill()}}
function draw(){cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#142027';cx.fillRect(0,0,cv.width,cv.height);
const z=dpr*cam.z;cx.setTransform(z,0,0,z,dpr*(vw/2-cam.x*cam.z),dpr*(vh/2-cam.y*cam.z));
const hx=vw/2/cam.z,hy=vh/2/cam.z,x0=Math.max(0,Math.floor((cam.x-hx)/T)),x1=Math.min(W-1,Math.floor((cam.x+hx)/T)),y0=Math.max(0,Math.floor((cam.y-hy)/T)),y1=Math.min(H-1,Math.floor((cam.y+hy)/T));
cx.fillStyle='#22343c';cx.fillRect(0,0,W*T,H*T);cx.strokeStyle='#2a3f48';cx.lineWidth=1;cx.beginPath();
for(let i=x0;i<=x1+1;i++){cx.moveTo(i*T,y0*T);cx.lineTo(i*T,(y1+1)*T)}for(let j=y0;j<=y1+1;j++){cx.moveTo(x0*T,j*T);cx.lineTo((x1+1)*T,j*T)}cx.stroke();
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(ter[y][x])drawT(cx,x*T,y*T,ter[y][x]);
cx.textAlign='center';cx.textBaseline='middle';
for(const b of blds){if(b.x<x0||b.x>x1||b.y<y0||b.y>y1)continue;const X=b.x*T,Y=b.y*T,df=B[b.k];
if(b.k=='conveyor'){cx.fillStyle=df.col;cx.fillRect(X+1,Y+1,T-2,T-2);cx.save();cx.translate(X+10,Y+10);cx.rotate(b.d*Math.PI/2);cx.fillStyle='#8fa0aa';cx.beginPath();cx.moveTo(0,-6);cx.lineTo(5,3);cx.lineTo(-5,3);cx.fill();cx.restore();
if(b.item){cx.fillStyle=R[b.item][1];cx.strokeStyle='#000';cx.beginPath();cx.arc(X+10+(b.p-.5)*T*D[b.d][0],Y+10+(b.p-.5)*T*D[b.d][1],4,0,7);cx.fill();cx.stroke()}continue}
cx.fillStyle=df.col;cx.fillRect(X+1,Y+1,T-2,T-2);cx.strokeStyle=b.core?'#f2b705':'#0006';cx.strokeRect(X+1.5,Y+1.5,T-3,T-3);
cx.font='13px sans-serif';cx.fillStyle='#fff';cx.fillText(df.i,X+10,Y+10);
if((b.k=='unload'||b.k=='arm')&&b.sel){cx.fillStyle=R[b.sel][1];cx.beginPath();cx.arc(X+15,Y+15,3.5,0,7);cx.fill();cx.strokeStyle='#000';cx.stroke()}
if(b.k=='crafter'&&b.rcp){cx.fillStyle=R[RCP[b.rcp].out][1];cx.beginPath();cx.arc(X+15,Y+15,3.5,0,7);cx.fill();cx.strokeStyle='#000';cx.stroke()}
if(b.k=='arm'){const a=b.d*Math.PI/2+Math.PI*(1-Math.min(1,b.t/.8));cx.strokeStyle='#f2b705';cx.lineWidth=2;cx.beginPath();cx.moveTo(X+10,Y+10);cx.lineTo(X+10+Math.sin(a)*8,Y+10-Math.cos(a)*8);cx.stroke();cx.lineWidth=1}
if(b.k=='boiler'&&b.burn>0){cx.fillStyle='#f2b705';cx.fillRect(X+2,Y+T-4,Math.min(1,b.burn/(b.bm||20))*(T-4),2)}
if(PW.r<1&&df.pw){cx.fillStyle='rgba(224,80,80,.35)';cx.fillRect(X+1,Y+1,T-2,T-2)}
if(UP.includes(b.k)&&L(b.k)>1){cx.font='bold 9px sans-serif';cx.fillStyle='#f2b705';cx.fillText(L(b.k),X+16,Y+15)}
if(b.w||(df.on&&b.q.length<3)){cx.fillStyle='#f2b705';cx.fillRect(X+2,Y+T-4,(b.t/(df.p||1))*(T-4),2)}}
if(hov&&tool!='hand'){const[x,y]=hov;cx.globalAlpha=.55;if(tool=='erase'){cx.fillStyle='#e05050';cx.fillRect(x*T,y*T,T,T)}else{const ok=!at(x,y)&&(!B[tool].on||B[tool].on.includes(ter[y]?.[x]));cx.fillStyle=ok?B[tool].col:'#e05050';cx.fillRect(x*T+1,y*T+1,T-2,T-2);cx.globalAlpha=1;cx.font='13px sans-serif';cx.fillStyle='#fff';cx.fillText(tool=='conveyor'?AR[rot]:B[tool].i,x*T+10,y*T+10)}cx.globalAlpha=1}
if(kc){cx.strokeStyle='#f2b705';cx.lineWidth=2;cx.strokeRect(kc[0]*T+1,kc[1]*T+1,T-2,T-2);cx.lineWidth=1}}
function save(){try{localStorage.setItem('f2dm2',JSON.stringify({inv,lv,u:unl,r:res,b:blds.map(b=>({k:b.k,x:b.x,y:b.y,d:b.d,i:b.item,f:b.buf,q:b.q,c:b.core,s:b.sel,r:b.rcp}))}))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem('f2dm2')||'null');if(!s)return false;grid=Array(W*H).fill(null);blds=[];inv=s.inv;for(const k in R)inv[k]=inv[k]||0;lv=s.lv||{};unl=s.u||{};res=s.r&&B[s.r.k]?s.r:null;
for(const o of s.b){let k=o.k,rcp=o.r;if(MIG[k]){rcp=MIG[k];k='crafter';unl.crafter=1}if(!B[k])continue;const b=add(k,o.x,o.y,o.d,o.c);b.rcp=rcp;b.item=o.i;b.buf=o.f&&typeof o.f=='object'?o.f:{};b.q=o.q||[];b.sel=o.s;if(UK[k])unl[k]=1}return true}catch(e){return false}}
let pr=false;$('rst').onclick=e=>{if(!pr){pr=true;e.target.textContent='한 번 더 누르면 모두 초기화됩니다';setTimeout(()=>{pr=false;e.target.textContent='초기화'},3000);return}
try{localStorage.removeItem('f2dm2')}catch(x){}fresh();rsHtml='';pr=false;e.target.textContent='초기화';ui()};
gen();if(!load())fresh();resize();ui();
let lt=performance.now(),ha=0;function loop(n){const dt=Math.min(.1,(n-lt)/1000);lt=n;step(dt);draw();ha+=dt;if(ha>.25){ha=0;hud();}requestAnimationFrame(loop)}
requestAnimationFrame(loop);setInterval(save,8000);addEventListener('pagehide',save);
