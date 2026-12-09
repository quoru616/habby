const { chromium } = require('playwright');
const page = `
<style>*{margin:0}</style>
<svg id=s xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"></svg>
<script>
const NS='http://www.w3.org/2000/svg', svg=document.getElementById('s');
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const noise=()=>{const ph=[rnd()*6.28,rnd()*6.28,rnd()*6.28];return t=>(Math.sin(t*5+ph[0])+0.6*Math.sin(t*11+ph[1])+0.3*Math.sin(t*23+ph[2]))/1.9;};
function samples(d,n){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);svg.append(p);const L=p.getTotalLength(),a=[];for(let i=0;i<=n;i++)a.push(p.getPointAtLength(L*i/n));p.remove();return a;}
// variable-width ink line: tapered ends, pressure noise, slight wobble
function brush(d,w,{n=500,taper=.07,press=.35,wob=1.6,color='#121a3d',tf=''}={}){
  const a=samples(d,n),nw=noise(),nj=noise(),L=[],R=[];
  for(let i=0;i<=n;i++){const t=i/n,p=a[i],q=a[Math.min(n,i+1)],o=a[Math.max(0,i-1)];
    let dx=q.x-o.x,dy=q.y-o.y,l=Math.hypot(dx,dy)||1;const nx=-dy/l,ny=dx/l;
    const tp=Math.min(1,t/taper,(1-t)/taper);const ww=w*Math.pow(Math.max(tp,0.05),.7)*(1+press*nw(t));
    const j=wob*nj(t);const cx=p.x+nx*j,cy=p.y+ny*j;L.push([cx+nx*ww/2,cy+ny*ww/2]);R.push([cx-nx*ww/2,cy-ny*ww/2]);}
  add('path',{d:'M'+L.concat(R.reverse()).map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')+'Z',fill:color,transform:tf});
}
function blob(d,{fill='#faf9f5',wob=3,tf='',n=300}={}){const a=samples(d,n),nj=noise();
  const c=a.reduce((s,p)=>[s[0]+p.x/a.length,s[1]+p.y/a.length],[0,0]);
  add('path',{d:'M'+a.map((p,i)=>{const k=1+wob*nj(i/n)/100;return[(c[0]+(p.x-c[0])*k).toFixed(1),(c[1]+(p.y-c[1])*k).toFixed(1)].join(' ')}).join(' L')+'Z',fill,transform:tf});}
function add(tag,at){const e=document.createElementNS(NS,tag);for(const k in at)if(at[k]!=='')e.setAttribute(k,at[k]);svg.append(e);return e;}
function sakura(R,cx,cy,rot=0){const loc=[[-0.5,-0.3],[-0.62,-0.92],[-0.16,-1],[-0.07,-1],[-0.03,-0.92],[0,-0.88],[0.03,-0.92],[0.07,-1],[0.16,-1],[0.62,-0.92],[0.5,-0.3],[0,0]];
  let d='M'+cx+' '+cy;for(let i=0;i<5;i++){const a=i*2*Math.PI/5+rot,f=([x,y])=>[cx+(x*Math.cos(a)-y*Math.sin(a))*R,cy+(x*Math.sin(a)+y*Math.cos(a))*R];
  const q=loc.map(f).map(p=>p.map(v=>v.toFixed(1)).join(' '));d+=' C '+q[0]+' '+q[1]+' '+q[2]+' C '+q[3]+' '+q[4]+' '+q[5]+' C '+q[6]+' '+q[7]+' '+q[8]+' C '+q[9]+' '+q[10]+' '+q[11];}return d;}
function petalOutline(R,cx,cy,rot=0){ // outer silhouette only, for the cream fill
  let d='';for(let i=0;i<5;i++){const a=i*2*Math.PI/5+rot,f=([x,y])=>[cx+(x*Math.cos(a)-y*Math.sin(a))*R,cy+(x*Math.sin(a)+y*Math.cos(a))*R];
  const P=[[-0.62,-0.92],[-0.16,-1],[-0.07,-1],[-0.03,-0.92],[0,-0.88],[0.03,-0.92],[0.07,-1],[0.16,-1],[0.62,-0.92],[0.5,-0.3]].map(f).map(p=>p.map(v=>v.toFixed(1)).join(' '));
  const s=f([-0.5,-0.3]).map(v=>v.toFixed(1)).join(' ');
  d+=(i?' L ':'M ')+s+' C '+P[0]+' '+P[1]+' '+P[2]+' C '+P[3]+' '+P[4]+' '+P[5]+' C '+P[6]+' '+P[7]+' '+P[8]+' C '+P[8]+' '+P[9]+' '+P[9];}
  return d+'Z';}
function stamens(cx,cy,r,k=7){for(let i=0;i<k;i++){const a=i*2*Math.PI/k+0.3+rnd()*.3,rr=r*(0.75+rnd()*.4);const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
  brush('M'+cx+' '+cy+' Q '+(cx+Math.cos(a+.25)*rr*.5)+' '+(cy+Math.sin(a+.25)*rr*.5)+' '+x+' '+y,5,{n:60,taper:.2,wob:.4});add('circle',{cx:x,cy:y,r:5.5,fill:'#121a3d'});}}
window.draw=(kind)=>{svg.innerHTML='';seed=11;add('rect',{width:512,height:512,fill:'#3451b2'});
 if(kind==='bloom'){
  add('path',{d:sakura(170,264,270,0.07),fill:'#faf9f5'});
  add('circle',{cx:262,cy:266,r:46,fill:'#8fa6ff',opacity:.55});
  brush(sakura(172,252,258,0),13,{n:900,press:.45,wob:1});
  stamens(252,258,62);
 }
 if(kind==='branch'){
  brush('M60 470 C 140 400 200 360 270 330 C 330 304 390 250 440 150',22,{press:.3,wob:2,taper:.12});
  brush('M300 315 C 330 330 380 340 430 330',12,{taper:.2});
  brush('M210 355 C 200 300 170 260 120 230',11,{taper:.2});
  for(const [R,x,y,r] of [[112,300,190,.2],[78,150,330,-.3]]){add('path',{d:sakura(R,x+7,y+7,r+.08),fill:'#faf9f5'});add('circle',{cx:x+6,cy:y+6,r:R*.28,fill:'#8fa6ff',opacity:.55});brush(sakura(R,x,y,r),9,{n:900,press:.45,wob:.8});stamens(x,y,R*.36,6);}
  blob('M418 352 C 440 330 470 338 466 362 C 462 386 430 392 418 352Z',{wob:3});brush('M416 350 C 436 324 474 334 466 364 C 458 392 424 388 414 356',7,{taper:.15});
 }
 if(kind==='hleaf'){
  add('path',{d:'M360 330 C 372 250 410 170 486 104 C 500 240 430 330 300 324 C 320 326 344 328 360 330Z',fill:'#faf9f5',transform:'translate(-14 10)'});
  brush('M338 316 C 380 270 420 200 466 132',6,{taper:.25,press:.2,wob:.5});
  brush('M50 430 C 110 360 160 240 160 160 C 160 96 118 90 110 136 C 100 206 130 326 124 430 C 146 350 186 310 220 320 C 256 332 240 396 272 420 C 304 442 352 390 366 320 C 376 250 410 170 486 104 C 500 240 430 330 300 324',16,{n:900,press:.5,wob:1,taper:.06});
 }
};
</script>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 512, height: 512 } });
  await p.setContent(page);
  for (const k of ['bloom', 'branch', 'hleaf']) { await p.evaluate(k => draw(k), k); await p.screenshot({ path: `${process.argv[2]}/br-${k}.png` }); }
  await b.close();
})();
