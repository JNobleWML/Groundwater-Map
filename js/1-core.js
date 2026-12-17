// WA groundwater screening: core (part 1 of 6). Loaded in order by index.html; all parts share one global scope.
var APPCSS='';fetch('css/app.css?v=20261217c').then(r=>r.text()).then(t=>APPCSS=t).catch(()=>{});
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const z of [49,50,51,52])proj4.defs('MGA'+z,`+proj=utm +zone=${z} +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs`);
const mgaZ=lon=>Math.min(52,Math.max(49,Math.floor((lon+180)/6)+1));
const BINS=[0,20,50,100,200,300,400,500,750,1000,1500], COL=['#1f4e9e','#3b82c4','#6bb3d6','#a6dba0','#d9ef8b','#fee08b','#fdae61','#f46d43','#d73027','#a50026','#67001f'];
const LAB=['0–2','2–5','5–10','10–20','20–30','30–40','40–50','50–75','75–100','100–150','>150'];
const CONF={1:['#f4a582','Low (>5 km)'],2:['#fddbc7','Moderate (2–5 km)'],3:['#92c5de','High (<2 km)']};
const SSEC={ok:['#1f7a3a','Meets with margin'],mid:['#e0a000','Within model error'],bad:['#b3261e','Groundwater likely within']};
const NOTE={S:['#1f78b4','Water struck while drilling'],W:['#33a02c','First wet / water-bearing log interval'],D:['#b15928','Dry hole (watertable deeper)'],A:['#1aa3c8','Flowing / deep-bore level (confined)'],J:['#8a8a8a','Level in an adjacent bore/well'],L:['#8a8a8a','Quoted level, not used'],U:['#8a8a8a','Water at surface, not used']};
const KIND={wt:['#111','Watertable bore'],sh:['#d01c8b','Shallow / perched record'],nw:['#8a8a8a','Deep / confined head'],art:['#1aa3c8','Artesian / flowing'],qc:['#e08a00','Record flagged CHECK']};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), CRGB=COL.map(hex), dot=(c,s=9)=>`<i style="display:inline-block;width:${s}px;height:${s}px;border-radius:50%;background:${c}"></i>`;
const cols=t=>{const I={};t.cols.forEach((k,i)=>I[k]=i);return I};
let IDX,SHEETS=[],BR=null,NT=null,WP=null,mode='dmin',marker=null,last=null;
const _gj={},gjson=u=>_gj[u]??=fetch(u).then(r=>{if(!r.ok){delete _gj[u];throw new Error(u+' '+r.status)}return r.json()});let openLines;const LINES_READY=new Promise(r=>openLines=r);
const map=L.map('map',{preferCanvas:true,minZoom:4,maxZoom:17,zoomSnap:0.25,zoomDelta:0.5}).setView([-31,119],6);window._map=map;
for(const [p,z] of [['base',150],['hill',250],['model',300],['smooth',305],['roads',340],['hydro',345],['loc',350],['bores',420]])map.createPane(p).style.zIndex=z;
map.attributionControl.setPrefix(false).addAttribution('Model © WML · © OpenStreetMap contributors');
// background maps: both CC BY 4.0, free for commercial use with attribution
const BASE={topo:L.tileLayer('https://services.ga.gov.au/gis/rest/services/NationalBaseMap/MapServer/tile/{z}/{y}/{x}',{pane:'base',maxNativeZoom:16,maxZoom:17,attribution:'Base map © Geoscience Australia (CC BY 4.0)'}),
 sat:L.tileLayer.wms('https://ows.dea.ga.gov.au/',{pane:'base',layers:'ga_ls8cls9c_gm_cyear_3',format:'image/png',version:'1.3.0',time:'2024-01-01',maxZoom:17,attribution:'Imagery © Geoscience Australia, DEA Landsat 2024 (CC BY 4.0)'})};
// GA tiles sometimes fail (outage, or blocked by a network): after repeated errors with nothing loaded, swap in OpenStreetMap so the map is never blank
BASE.osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{pane:'base',maxZoom:19,attribution:'Base map © OpenStreetMap contributors'});
let topoDead=false;{let bad=0,good=0;BASE.topo.on('tileload',()=>good++).on('tileerror',()=>{if(++bad>=6&&!good&&!topoDead){topoDead=true;if(bm!=='topo')return;BASE.topo.remove();BASE.osm.addTo(map);const l=document.querySelector('#basemaps input[value=topo]')?.parentElement;if(l)l.lastChild.textContent=' Topographic (OpenStreetMap; Geoscience Australia map not reachable)'}})}
let bm='topo';const setBase=k=>{bm=k;for(const x in BASE)BASE[x].remove();const kk=k==='topo'&&topoDead?'osm':k;if(BASE[kk])BASE[kk].addTo(map);document.querySelectorAll('#basemaps input').forEach(i=>i.checked=i.value===k);$('#map').classList.toggle('sat',k==='sat');writeHash()};
const BLK=k=>IDX?.blocks[k]||{domains:{},cv_by_domain:{},cv:{rmse:5,medae:2}}, domName=(d,k)=>BLK(k).domains[d]||'';
const err=(d,k)=>{const b=BLK(k),c=b.cv_by_domain[domName(d,k)]||b.cv;return{rmse:c.rmse,medae:c.medae}};
const req=()=>Math.max(0,(+$('#base').value||0)+(+$('#sep').value||0));
const legend=()=>{$('#legendbox').className='legendbox '+(mode==='conf'?'conf':mode==='sse'?'sse':'');const it=mode==='conf'?Object.values(CONF):mode==='sse'?Object.values(SSEC):LAB.map((t,i)=>[COL[i],i===LAB.length-1?t:t.split('–')[0]]);
 $('#legend').innerHTML=it.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('');$('#legcap').textContent=mode==='sse'?`SSE check: required ${req().toFixed(1)} m against the highest recorded level`:mode==='conf'?'Model confidence':`Depth to ${mode==='dmax'?'lowest recorded':mode==='d2000'?'highest groundwater since 2000':'highest recorded groundwater'}, m below ground`};

// ---------- model sheets: decoded in worker threads, all loaded, rendered as each arrives ----------
// Sheet grids run a little past the sheet line, but data stops at the line, so neighbouring sheets' data overlap by ~1 cell.
// Zoomed out, one screen pixel spans several cells and can fall on the empty margin of both images: a 1 px seam.
// In the drawn image only, colours are carried a few cells out past the sheet line into that margin (the neighbour covers it).
function bleed(px,m,K){const P=L.CRS.EPSG3857,[w,s,e,n]=m.sheet,nx=m.nx,ny=m.ny,
  c0=Math.max(0,Math.floor((P.project(L.latLng(0,w)).x-m.x0)/m.px)),c1=Math.min(nx-1,Math.ceil((P.project(L.latLng(0,e)).x-m.x0)/m.px)-1),
  r0=Math.max(0,Math.floor((m.y1-P.project(L.latLng(n,0)).y)/m.px)),r1=Math.min(ny-1,Math.ceil((m.y1-P.project(L.latLng(s,0)).y)/m.px)-1);
 const cp=(to,fr)=>{px[to*4]=px[fr*4];px[to*4+1]=px[fr*4+1];px[to*4+2]=px[fr*4+2];px[to*4+3]=px[fr*4+3]};
 for(let r=0;r<ny;r++){const b=r*nx;for(let c=c1+1;c<=Math.min(nx-1,c1+K);c++)if(!px[(b+c)*4+3])cp(b+c,b+c-1);for(let c=c0-1;c>=Math.max(0,c0-K);c--)if(!px[(b+c)*4+3])cp(b+c,b+c+1)}
 for(let r=r1+1;r<=Math.min(ny-1,r1+K);r++)for(let c=0;c<nx;c++)if(!px[(r*nx+c)*4+3])cp(r*nx+c,(r-1)*nx+c);
 for(let r=r0-1;r>=Math.max(0,r0-K);r--)for(let c=0;c<nx;c++)if(!px[(r*nx+c)*4+3])cp(r*nx+c,(r+1)*nx+c);return px}
const bleedK=s=>s.tier==='full'?2:4;
// ---- coastline: model and hillshade panes are clipped to the land outline (data/land.json: Landgate 250k coast less GA estuaries and tidal river reaches),
// and each image's colours are carried a few cells into its no-data margin, so the visible edge follows the coast and rivers instead of the cell steps
const CLIP=typeof CSS!=='undefined'&&CSS.supports&&(CSS.supports('clip-path','path("M0 0L1 0L1 1Z")')||CSS.supports('-webkit-clip-path','path("M0 0L1 0L1 1Z")'));
function dilate(px,nx,ny,K){if(!CLIP)return px;const n=nx*ny,a=i=>px[i*4+3],mk=new Uint8Array(n);let f=[];
 for(let i=0;i<n;i++){if(a(i))continue;const x=i%nx;if((x>0&&a(i-1))||(x<nx-1&&a(i+1))||(i>=nx&&a(i-nx))||(i<n-nx&&a(i+nx))){f.push(i);mk[i]=1}}
 for(let k=0;k<K&&f.length;k++){const src=f.map(i=>{const x=i%nx;return x>0&&a(i-1)?i-1:x<nx-1&&a(i+1)?i+1:i>=nx&&a(i-nx)?i-nx:i<n-nx&&a(i+nx)?i+nx:-1});
  f.forEach((i,t)=>{const j=src[t];if(j>=0){px[i*4]=px[j*4];px[i*4+1]=px[j*4+1];px[i*4+2]=px[j*4+2];px[i*4+3]=255}});
  const nf=[];for(const i of f){const x=i%nx;for(const j of [x>0?i-1:-1,x<nx-1?i+1:-1,i>=nx?i-nx:-1,i<n-nx?i+nx:-1])if(j>=0&&!mk[j]&&!a(j)){mk[j]=1;nf.push(j)}}f=nf}
 return px}
const dilK=s=>s.tier==='full'?4:2;
let LAND=null;
async function loadLand(){if(!CLIP)return;try{const j=await gjson('data/land.json?v='+encodeURIComponent(CVER())),R=6378137,D=Math.PI/180;
 LAND=j.rings.map(a=>{const n=(a.length-4)/2,X=new Float64Array(n),Y=new Float64Array(n);let x=a[4],y=a[5];
  for(let i=0;i<n;i++){if(i){x+=a[4+2*i];y+=a[5+2*i]}X[i]=R*x/1e5*D;Y[i]=R*Math.log(Math.tan(Math.PI/4+y/1e5*D/2))}
  return{b:[a[0]/1e5,a[1]/1e5,a[2]/1e5,a[3]/1e5],X,Y}});clipPanes()}catch(e){console.warn('land outline',e)}}
function landPath(ax,bx,ay,by,box){let d='';const[x0,y0,x1,y1]=box,cl=(v,a,b)=>v<a?a:v>b?b:v;   // vertices clamped to the padded box, then thinned to ~0.7 px
 for(const r of LAND){const[w,s_,e,n_]=r.b,ll0=box.ll;if(e<ll0[0]||w>ll0[2]||n_<ll0[1]||s_>ll0[3])continue;let lx=1e9,ly=1e9,m=0,seg='';
  const RX=r.X,RY=r.Y;for(let i=0;i<RX.length;i++){const x=cl(RX[i]*ax+bx,x0,x1),y=cl(RY[i]*ay+by,y0,y1);if(m&&Math.abs(x-lx)<.7&&Math.abs(y-ly)<.7)continue;seg+=(m?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);lx=x;ly=y;m++}
  if(m>=3)d+=seg+'Z'}return d}
function clipPanes(){if(!LAND)return;const S=256*2**map.getZoom(),k=.5/(Math.PI*6378137),o=map.getPixelOrigin(),pb=map.getPixelBounds(),w=pb.max.x-pb.min.x,h=pb.max.y-pb.min.y,
  vb=map.getBounds().pad(1.2),box=[pb.min.x-o.x-w,pb.min.y-o.y-h,pb.max.x-o.x+w,pb.max.y-o.y+h];box.ll=[vb.getWest(),vb.getSouth(),vb.getEast(),vb.getNorth()];
 const d=landPath(k*S,.5*S-o.x,-k*S,.5*S-o.y,box),v=d?`path(evenodd,'${d}')`:'polygon(0 0,0 0,0 0)';
 for(const p of ['model','hill']){const st=map.getPane(p).style;st.clipPath=v;st.webkitClipPath=v}}
let SMOK=false;const panesVis=v=>{map.getPane('hill').style.visibility=v?'':'hidden';map.getPane('model').style.visibility=v&&!SMOK?'':'hidden'};
map.on('zoomstart',()=>panesVis(false));map.on('zoomend',()=>{clipPanes();panesVis(true)});map.on('moveend viewreset resize',clipPanes);
const DEPTH_ON=()=>document.getElementById('lDepth')?.checked!==false;
function render(s){if(!DEPTH_ON()){s.dirty=true;return}s.dirty=false;const m=s.meta,n=m.nx*m.ny,cv=document.createElement('canvas');cv.width=m.nx;cv.height=m.ny;
 const cx=cv.getContext('2d'),px=new Uint8ClampedArray(n*4),R10=req()*10,arr=s[mode==='d2000'||mode==='dmax'?mode:'dmin'];
 const sse=[SSEC.ok,SSEC.mid,SSEC.bad].map(x=>hex(x[0])),conf=[0,1,2,3].map(k=>hex(CONF[k]?.[0]||'#ffffff')),E10=Array.from({length:32},(_,d)=>err(d,m.block).medae*10);
 for(let i=0;i<n;i++){const v=s.dmin[i];if(v===65535)continue;let c;
  if(mode==='conf'){const q=s.flags[i]&3;if(!q)continue;c=conf[q]}   // class 0 (no confidence set: sheet-edge margin cells) left empty so the neighbouring sheet shows, instead of drawing white lines
  else if(mode==='sse'){const e=E10[s.flags[i]>>4];c=sse[v>=R10+e?0:v>=R10?1:2]}
  else{const d=arr[i];let k=0;while(k<10&&d>=BINS[k+1])k++;c=CRGB[k]}
  const j=i*4;px[j]=c[0];px[j+1]=c[1];px[j+2]=c[2];px[j+3]=255}
 cx.putImageData(new ImageData(dilate(bleed(px,m,bleedK(s)),m.nx,m.ny,dilK(s)),m.nx,m.ny),0,0);const PB=L.latLngBounds(m.bounds);
 smooth();cv.toBlob(b=>{cv.width=cv.height=0;const u=URL.createObjectURL(b),old=s.url;s.url=u;if(s.ov){s.ov.setUrl(u);s.ov.setBounds(PB)}else{s.ov=L.imageOverlay(u,PB,{pane:'model'});if(nearView(m.bounds))s.ov.addTo(map);queueMicrotask(cull)}if(old)setTimeout(()=>URL.revokeObjectURL(old),2000)})}
const nearView=(b)=>map.getBounds().pad(0.5).intersects(b);
function cull(){if(!DEPTH_ON()){for(const s of SHEETS)for(const o of [s.ov,s.hov])if(o&&map.hasLayer(o))o.remove();return}const V=map.getBounds().pad(0.5),mpp=40075016.7/256/2**map.getZoom();for(const s of SHEETS){const on=V.intersects(L.latLngBounds(s.meta.bounds));for(const o of [s.ov,s.hov])if(o){if(on&&!map.hasLayer(o))o.addTo(map);else if(!on&&map.hasLayer(o))o.remove();
  const el=o.getElement?.();if(el)el.style.imageRendering=s.meta.px/mpp<3?'pixelated':''}}}   // cells under ~3 screen px: no smoothing, which otherwise fades sheet edges into 1 px seams   // sheets far off screen are detached so the browser doesn't composite ~170 large images on every pan
map.on('moveend',cull);
const renderAll=()=>{legend();SHEETS.forEach(s=>s.dmin&&render(s));smooth()};
// ---- smooth layer: one screen-sized canvas redrawn after each move. Values are interpolated bilinearly between cell centres before
// classing, so colour boundaries follow the surface instead of the cell steps. Sheet images stay underneath (shown while panning/zooming
// and wherever cells are smaller than ~1.5 screen px, where they are already finer than the screen).
const SM=document.createElement('canvas');SM.className='leaflet-zoom-animated';SM.style.cssText='position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0';map.getPane('smooth').appendChild(SM);let smQ=0,SMB=null;
const smooth=()=>{if(!smQ)smQ=requestAnimationFrame(smoothDraw)};
function smoothDraw(){smQ=0;if(!DEPTH_ON())return;const sz=map.getSize();if(!sz.x||!sz.y)return;const pw=Math.round(sz.x/2),ph=Math.round(sz.y/2),W=sz.x+2*pw,H=sz.y+2*ph;   // half a view of margin each side, so zooming out one level or panning still shows smooth colours
 if(SM.width!==W||SM.height!==H){SM.width=W;SM.height=H}
 const cx=SM.getContext('2d'),im=cx.createImageData(W,H),D=im.data,FL=!!LAND,S=256*2**map.getZoom(),k=.5/(Math.PI*6378137),pb0=map.getPixelBounds(),pb={min:{x:pb0.min.x-pw,y:pb0.min.y-ph}},mpp=1/(k*S);
 const tl=map.containerPointToLayerPoint([-pw,-ph]);L.DomUtil.setPosition(SM,tl);SMB=L.latLngBounds(map.containerPointToLatLng([-pw,H-ph]),map.containerPointToLatLng([W-pw,-ph]));
 const R10=req()*10,isS=mode==='sse',isC=mode==='conf',key=mode==='d2000'||mode==='dmax'?mode:'dmin',
  sse=[SSEC.ok,SSEC.mid,SSEC.bad].map(x=>hex(x[0])),conf=[0,1,2,3].map(q=>hex(CONF[q]?.[0]||'#ffffff'));
 if(FL)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4,h=(x+y)%4===0;D[p]=h?194:217;D[p+1]=h?192:215;D[p+2]=h?184:208;D[p+3]=255}   // hatched grey: land with no model value (tidal / salt flats below the model's sea level cut); sea is masked off below
 const LUTN=BINS[10]|0,LUT=new Uint8Array(LUTN);for(let x=0,kk=0;x<LUTN;x++){while(kk<10&&x>=BINS[kk+1])kk++;LUT[x]=kk}
 for(const s of SHEETS){if(!s.dmin)continue;const m=s.meta;
  const[w,so,e,n]=m.sheet,a=map.latLngToContainerPoint([n,w]).add([pw,ph]),b=map.latLngToContainerPoint([so,e]).add([pw,ph]);
  const x0=Math.max(0,Math.round(a.x)),x1=Math.min(W,Math.round(b.x)),y0=Math.max(0,Math.round(a.y)),y1=Math.min(H,Math.round(b.y));if(x0>=x1||y0>=y1)continue;
  const A=s[key],V=s.dmin,F=s.flags,nx=m.nx,ny=m.ny,E10=isS?Array.from({length:32},(_,d)=>err(d,m.block).medae*10):null,
   ax=mpp/m.px,bx=(((pb.min.x+.5)/S-.5)/k-m.x0)/m.px-.5,by=(m.y1-(.5-(pb.min.y+.5)/S)/k)/m.px-.5;
  for(let py=y0;py<y1;py++){const fy=ax*py+by,j=Math.floor(fy),ty=fy-j;if(j<-1||j>=ny)continue;const j0=j<0?0:j,j1=j+1>=ny?ny-1:j+1;
   for(let px=x0;px<x1;px++){const fx=ax*px+bx,i=Math.floor(fx),tx=fx-i;if(i<-1||i>=nx)continue;const i0=i<0?0:i,i1=i+1>=nx?nx-1:i+1;
    const q0=j0*nx+i0,q1=j0*nx+i1,q2=j1*nx+i0,q3=j1*nx+i1,w0=(1-tx)*(1-ty),w1=tx*(1-ty),w2=(1-tx)*ty,w3=tx*ty;
    let sw=0,sv=0,bq=q0;
    if(isC){let c;if(V[q0]!==65535&&(c=F[q0]&3)){sw+=w0;sv+=w0*c}if(V[q1]!==65535&&(c=F[q1]&3)){sw+=w1;sv+=w1*c}if(V[q2]!==65535&&(c=F[q2]&3)){sw+=w2;sv+=w2*c}if(V[q3]!==65535&&(c=F[q3]&3)){sw+=w3;sv+=w3*c}}
    else{const B_=isS?V:A;if(V[q0]!==65535){sw+=w0;sv+=w0*B_[q0]}if(V[q1]!==65535){sw+=w1;sv+=w1*B_[q1]}if(V[q2]!==65535){sw+=w2;sv+=w2*B_[q2]}if(V[q3]!==65535){sw+=w3;sv+=w3*B_[q3]}
     if(isS)bq=tx<.5?(ty<.5?q0:q2):(ty<.5?q1:q3)}
    if(sw<(FL?.25:.5))continue;const v=sv/sw;let c;
    if(isC)c=conf[Math.round(v)];else if(isS){const ee=E10[F[bq]>>4];c=sse[v>=R10+ee?0:v>=R10?1:2]}else c=CRGB[v>=LUTN?10:LUT[v|0]];
    const p=(py*W+px)*4;if(FL&&sw<.75){const t=(sw-.25)*2;D[p]=D[p]+(c[0]-D[p])*t;D[p+1]=D[p+1]+(c[1]-D[p+1])*t;D[p+2]=D[p+2]+(c[2]-D[p+2])*t}else{D[p]=c[0];D[p+1]=c[1];D[p+2]=c[2]}D[p+3]=255}}}   // soft edge against the flats
 cx.putImageData(im,0,0);if(!SMOK){SMOK=true;map.getPane('model').style.visibility='hidden'}   // sheet images are only a stand-in until the smooth layer has drawn
 if(LAND){const o=map.getPixelOrigin(),box=[0,0,W,H];box.ll=[SMB.getWest(),SMB.getSouth(),SMB.getEast(),SMB.getNorth()];   // keep land only (coast and tidal rivers)
  const d=landPath(k*S,.5*S-o.x-tl.x,-k*S,.5*S-o.y-tl.y,box);cx.globalCompositeOperation='destination-in';cx.fillStyle='#000';cx.fill(new Path2D(d||'M0 0Z'),'evenodd');cx.globalCompositeOperation='source-over'}}
map.on('moveend zoomend resize',smooth);
map.on('zoomanim',e=>{if(SMB)L.DomUtil.setTransform(SM,map._latLngBoundsToNewLayerBounds(SMB,e.zoom,e.center).min,map.getZoomScale(e.zoom))});
const BYNAME={},ovMeta=(m,o=m.ov)=>{P=L.CRS.EPSG3857,a=P.unproject(L.point(m.x0,m.y1)),b=P.unproject(L.point(m.x0+o.nx*o.px,m.y1-o.ny*o.px));
 return Object.assign({},m,{nx:o.nx,ny:o.ny,px:o.px,bounds:[[b.lat,a.lng],[a.lat,b.lng]]})};
function hillshade(s,rgba){if(!DEPTH_ON()){s.hillData=rgba;return}s.hillData=null;const m=s.meta,cv=document.createElement('canvas'),PB=L.latLngBounds(m.bounds);cv.width=m.nx;cv.height=m.ny;cv.getContext('2d').putImageData(new ImageData(dilate(bleed(rgba,m,bleedK(s)),m.nx,m.ny,dilK(s)),m.nx,m.ny),0,0);
 cv.toBlob(b=>{cv.width=cv.height=0;const u=URL.createObjectURL(b),old=s.hurl;s.hurl=u;if(s.tier==='ov')s.ovhurl=u;if(s.hov){s.hov.setUrl(u);s.hov.setBounds(PB)}else{s.hov=L.imageOverlay(u,PB,{pane:'hill',interactive:false});if(nearView(m.bounds))s.hov.addTo(map);queueMicrotask(cull)}if(old&&old!==s.ovhurl)setTimeout(()=>URL.revokeObjectURL(old),2000)})}
const CVER=()=>IDX.model_version+(IDX.cache_rev?'-r'+IDX.cache_rev:'');   // device cache key: bump cache_rev in index.json when data files change within a model version
const SMALL=matchMedia('(pointer:coarse)').matches||(navigator.deviceMemory||8)<=4||Math.min(screen.width,screen.height)<700;   // phone / small-memory device
function loadSheets(list,tier,label){const src=URL.createObjectURL(new Blob([$('#decoder').textContent],{type:'text/javascript'}));
 const q=list.map((m,id)=>({m,id})),pend={},nW=SMALL?2:Math.min(4,Math.max(2,(navigator.hardwareConcurrency||4)-1));let done=0;
 return new Promise(ok=>{const next=w=>{const t=q.shift();if(!t){w.terminate();return}pend[t.id]=t.m;const d=tier==='full'?t.m:tier==='ov4'?t.m.ov4:t.m.ov,lat=(t.m.sheet[1]+t.m.sheet[3])/2;
   w.postMessage({url:new URL(d.data+'?v='+encodeURIComponent(CVER()),location.href).href,nx:d.nx,ny:d.ny,id:t.id,cs:d.px*Math.cos(lat*Math.PI/180),ver:CVER()})};
  for(let k=0;k<nW;k++){const w=new Worker(src);w.onmessage=({data})=>{const m=pend[data.id];
    if(data.s){const meta=tier==='full'?m:ovMeta(m,tier==='ov4'?m.ov4:m.ov),lev=tier==='full'?1:tier==='ov4'?4:8;let s=BYNAME[m.name];
     if(s&&s.tier==='full'&&tier!=='full'){s.ovd=data.s;s.ovmeta=meta;s.lev=lev;next(w);$('#status').textContent=++done<list.length?`${label} ${done} of ${list.length}`:`${label} done`;if(done===list.length)ok();return}   // a sharper coarse copy arrived after the full sheet: keep it for when the full sheet is released
     const tr=tier==='full'?'full':'ov';
     if(s)Object.assign(s,data.s,{meta,tier:tr,lev});else{s=Object.assign({meta,tier:tr,lev},data.s);SHEETS.push(s);BYNAME[m.name]=s}
     if(tr==='ov'){s.ovd=data.s;s.ovmeta=meta}
     render(s);if(!(SMALL&&tier!=='full'))hillshade(s,data.hill);if(last&&(!last.v||(tier==='full'&&last.v.sheet===m.name)))query(last.ll,last.label);   // phones: hillshade only on full-detail sheets (saves ~100 MB of decoded images)
    }else console.error(m.name,data.err);
    $('#status').textContent=++done<list.length?`${label} ${done} of ${list.length}`:`${label} done`;
    if(done===list.length)ok();next(w)};next(w)}})}
const FULL_BUDGET=SMALL?7e6:60e6;   // phones: about three sheets at full detail (each ~2.3 M cells at 100 m, ~18 bytes/cell once drawn), so the tab stays well under mobile memory limits
let fullBusy=false,fullAgain=false;   // cells held at full detail (~10 bytes each); farther sheets fall back to the coarse copy
function evict(s){if(s.tier!=='full')return;Object.assign(s,s.ovd,{meta:s.ovmeta,tier:'ov'});render(s);const u=s.hurl;s.hurl=s.ovhurl;
 if(s.hov){if(s.ovhurl){s.hov.setUrl(s.ovhurl);s.hov.setBounds(L.latLngBounds(s.meta.bounds))}else{s.hov.remove();s.hov=null}}if(u&&u!==s.ovhurl)setTimeout(()=>URL.revokeObjectURL(u),2000)}
let HOLDT=0;   // a report is waiting on full-detail sheets until this time
async function ensureFull(force){if(force)HOLDT=Date.now()+150000;if(!force&&Date.now()>HOLDT&&!$('#lDepth').checked){if(!fullBusy)for(const s of SHEETS)if(s.tier==='full')evict(s);return}   // depth layer hidden: free the full-detail sheets
 if(fullBusy){fullAgain=true;return}fullBusy=true;
 try{do{fullAgain=false;const B=map.getBounds().pad(SMALL?0.3:1),c=map.getCenter(),d=m=>(((m.sheet[0]+m.sheet[2])/2-c.lng)**2+((m.sheet[1]+m.sheet[3])/2-c.lat)**2);
  const dpr=Math.min(devicePixelRatio||1,2),onScreen=m=>(map.latLngToContainerPoint([m.sheet[1],m.sheet[2]]).x-map.latLngToContainerPoint([m.sheet[1],m.sheet[0]]).x)*dpr;
  const cand=IDX.sheets.filter(m=>B.intersects(L.latLngBounds([m.sheet[1],m.sheet[0]],[m.sheet[3],m.sheet[2]]))&&(!m.ov||onScreen(m)>(m.ov4||m.ov).nx*1.25)).sort((x,y)=>d(x)-d(y));   // full detail only once the coarse copy would look blocky on screen
  const want=new Set();let cells=0;for(const m of cand){if(cells+m.nx*m.ny>FULL_BUDGET&&want.size)break;want.add(m.name);cells+=m.nx*m.ny}
  for(const s of SHEETS)if(s.tier==='full'&&!want.has(s.meta.name))evict(s);
  const need=cand.filter(m=>want.has(m.name)&&BYNAME[m.name]?.tier!=='full');
  if(need.length)await loadSheets(need,'full','Full detail');
  const up=SMALL?[]:IDX.sheets.filter(m=>m.ov4&&!want.has(m.name)&&BYNAME[m.name]?.tier==='ov'&&BYNAME[m.name].lev===8&&B.intersects(L.latLngBounds([m.sheet[1],m.sheet[0]],[m.sheet[3],m.sheet[2]]))&&onScreen(m)>m.ov.nx*1.25).sort((x,y)=>d(x)-d(y));
  if(up.length)await loadSheets(up,'ov4','Sharper map')}while(fullAgain)}finally{fullBusy=false}
 $('#status').textContent='';$('#status').title=`${IDX.sheets.length} sheets · full detail for ${SHEETS.filter(s=>s.tier==='full').length} near the view${BR?` · ${BR.rows.length.toLocaleString()} bores with levels`:''}`;document.body.dataset.ready=1}
function sample(ll){const p=L.CRS.EPSG3857.project(ll);
 for(const s of SHEETS){const m=s.meta,c=Math.floor((p.x-m.x0)/m.px),r=Math.floor((m.y1-p.y)/m.px);
  if(c<0||r<0||c>=m.nx||r>=m.ny)continue;const i=r*m.nx+c;if(s.dmin[i]===65535)continue;
  const f=s.flags[i];return{sheet:m.name,block:m.block,dmin:s.dmin[i]/10,d2000:s.d2000[i]/10,dmax:s.dmax[i]/10,ground:s.ground[i]/10,sd:s.sd[i]===255?null:s.sd[i]/10,conf:f&3,src:(f>>2)&3,dom:f>>4}}return null}

// ---------- point records near a site ----------
const hav=(a,b,c,d)=>{const t=Math.PI/180;return 6371000*Math.hypot((c-a)*t,(d-b)*t*Math.cos((a+c)/2*t))};
function near(T,lat,lon,dmax,f=()=>null){if(!T)return[];const I=cols(T),dl=dmax/9e4,out=[];
 for(const r of T.rows){if(Math.abs(r[I.lat]-lat)>dl||Math.abs(r[I.lon]-lon)>dl*1.25)continue;const d=hav(lat,lon,r[I.lat],r[I.lon]);if(d<=dmax)out.push({r,d,I,eq:f(r,I)})}
 return out.sort((a,b)=>a.d-b.d)}
// site readout drawn as a bore log: depth down the page, groundwater marked with the log's triangle
function logSVG(v,rq,e,shal){const W=132,H=250,T=22,B=14,X=30,CW=30,m=e.medae;
 let D=Math.max(v.dmax,rq,v.dmin+m,shal??0,2)*1.18;const st=[1,2,5,10,20,50,100].find(s=>D/s<=6)||200;D=Math.ceil(D/st)*st;
 const y=d=>T+(Math.min(d,D)/D)*(H-T-B),xr=X+CW,c=getComputedStyle(document.body),water=c.getPropertyValue('--water').trim()||'#1d5fae';
 const tri=(d,fill)=>`<path d="M${xr+4} ${y(d)-6}h10l-5 7z" fill="${fill?water:'var(--bg)'}" stroke="${water}" stroke-width="1.4"/>`;
 let lab=[[v.dmin,`${v.dmin.toFixed(1)} highest`,'var(--ink)',700],[v.d2000,`${v.d2000.toFixed(1)} since 2000`,'var(--mute)',500],[v.dmax,`${v.dmax.toFixed(1)} lowest`,'var(--mute)',500],[rq,`${rq.toFixed(1)} required`,'var(--ink)',600],...(shal!=null?[[shal,`bores 1 km: ${shal<0.05?'surface':shal.toFixed(1)}`,'#c2187a',600]]:[])].sort((a,b)=>a[0]-b[0]);
 let py=-99;lab=lab.map(l=>{let yy=Math.max(y(l[0])+4,py+12);py=yy;return [...l,yy]});
 let s=`<svg class="log" viewBox="0 0 ${W+70} ${H}" width="${W+70}" height="${H}" role="img" aria-label="Depth log: highest ${v.dmin.toFixed(1)} m, required ${rq.toFixed(1)} m">`;
 for(let d=0;d<=D+1e-6;d+=st)s+=`<line x1="${X-4}" x2="${X}" y1="${y(d)}" y2="${y(d)}" stroke="var(--mute)"/><text x="${X-7}" y="${y(d)+4}" font-size="10" text-anchor="end" fill="var(--mute)">${d}</text>`;
 s+=`<rect x="${X}" y="${T}" width="${CW}" height="${y(v.dmin)-T}" fill="var(--plane)"/><rect x="${X}" y="${y(v.dmin)}" width="${CW}" height="${H-B-y(v.dmin)}" fill="${water}" opacity=".28"/>`;
 s+=`<rect x="${X}" y="${y(Math.max(0,v.dmin-m))}" width="${CW}" height="${y(v.dmin+m)-y(Math.max(0,v.dmin-m))}" fill="${water}" opacity=".22"/>`;
 s+=`<rect x="${X}" y="${T}" width="${CW}" height="${H-B-T}" fill="none" stroke="var(--rule)"/>`;
 for(let i=0;i<6;i++)s+=`<line x1="${X+i*6}" y1="${T}" x2="${X+i*6-6}" y2="${T-6}" stroke="var(--mute)"/>`;
 s+=`<line x1="${X-6}" x2="${xr+6}" y1="${T}" y2="${T}" stroke="var(--ink)" stroke-width="2"/><text x="${X}" y="${T-9}" font-size="10" fill="var(--mute)" dx="34">ground</text>`;
 s+=`<line x1="${X-4}" x2="${xr+4}" y1="${y(rq)}" y2="${y(rq)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
 s+=`<line x1="${X}" x2="${xr}" y1="${y(v.dmin)}" y2="${y(v.dmin)}" stroke="${water}" stroke-width="2"/>`+tri(v.dmin,1)+tri(v.dmax,0);
 if(Math.abs(v.d2000-v.dmin)>.05)s+=`<line x1="${X}" x2="${xr}" y1="${y(v.d2000)}" y2="${y(v.d2000)}" stroke="${water}" stroke-dasharray="2 2"/>`;
 if(shal!=null)s+=`<path d="M${xr+9} ${y(shal)-5}l5 5-5 5-5-5z" fill="#c2187a" stroke="#fff"/>`;   // nearby-bores estimate, labelled (not part of the model's own levels)
 for(const [,txt,col,wt,yy] of lab)s+=`<text x="${xr+20}" y="${yy}" font-size="11" font-weight="${wt}" fill="${col}">${txt}</text>`;
 return s+`<text x="${X-7}" y="${H-2}" font-size="10" text-anchor="end" fill="var(--mute)">m</text></svg>`}
const rescueReq=()=>{const r=$('#reqbox');if(r&&$('#out').contains(r))$('#out').after(r)};   // the requirement inputs live inside the readout; keep them when it is redrawn
const isPhone=()=>matchMedia('(max-width:900px)').matches,openPanel=()=>{if(!isPhone())return;const P=$('#panel'),was=P.classList.contains('open');P.classList.add('open');   // phones: keep the picked site visible above the sheet
 if(marker)setTimeout(()=>{const y=map.latLngToContainerPoint(marker.getLatLng()).y,top=innerHeight*.38;if(y>top-20)map.panBy([0,y-top*.6])},450)};
new MutationObserver(()=>{$('#status2').textContent=$('#status').textContent}).observe($('#status'),{childList:true,characterData:true,subtree:true});
// shareable links: #s=lat,lon&z=..&m=mode&b=base&sep=..&bm=basemap (or c=lat,lon for a view with no site)
let HASH_OK=false,MORE=false;
function writeHash(){if(!HASH_OK)return;const q=new URLSearchParams();
 if(last?.ll)q.set('s',last.ll.lat.toFixed(5)+','+last.ll.lng.toFixed(5));else{const c=map.getCenter();q.set('c',c.lat.toFixed(4)+','+c.lng.toFixed(4))}
 q.set('z',map.getZoom().toFixed(2).replace(/\.?0+$/,''));if(mode!=='dmin')q.set('m',mode);if(+$('#base').value!==.5)q.set('b',$('#base').value);if(+$('#sep').value!==1.5)q.set('sep',$('#sep').value);if(bm!=='topo')q.set('bm',bm);if(OVON.size)q.set('o',[...OVON].join('.'));if(VIEW!=='wt'){q.set('v',VIEW);if($('#lDepth').checked)q.set('d','1')}if(!LOTMODE)q.set('lot','0');if(AMF.on?.size)q.set('a',[...AMF.on].join('.'));if(typeof IMGON!=='undefined'&&Object.keys(IMGON).length)q.set('im',Object.entries(IMGON).map(([k,v])=>k+'*'+encodeURIComponent(v)).join('~'));if(typeof MFP!=='undefined'&&MFP.on)q.set('mf','1');
 if(last?.label&&!/^-?\d/.test(last.label))q.set('n',last.label);history.replaceState(null,'','#'+q.toString())}
function readHash(){const q=new URLSearchParams(location.hash.slice(1)),ll=s=>{const a=(s||'').split(',').map(Number);return a.length===2&&a.every(isFinite)?L.latLng(a[0],a[1]):null};
 return{s:ll(q.get('s')),c:ll(q.get('c')),z:+q.get('z')||null,m:q.get('m'),b:q.get('b'),sep:q.get('sep'),bm:q.get('bm'),n:q.get('n'),o:q.get('o'),v:q.get('v'),d:q.get('d'),lot:q.get('lot')}}
map.on('moveend',()=>writeHash());
const genHTML=(pri,copy)=>`<div class="gen"><p>Generate:</p><div class="genb">
 <button id="rpOpen"${pri==='gw'?' class="pri"':''}><b>Groundwater report</b><span>Modelled depth and nearby bores</span></button>
 <button id="rpDesk"${pri==='desk'?' class="pri"':''}><b>Desktop study</b><span>Geology, soils and planning</span></button>
 <button id="rpSse"${pri==='sse'?' class="pri"':''}><b>SSE assessment</b><span>Onsite wastewater site checks</span></button></div>
 <div class="share">${copy?'<button id="copy">Copy text</button>':''}<button id="link">Copy link</button></div></div>`;
function query(ll,label){if(!IDX){last={ll,label};return}rescueReq();if(marker)marker.setLatLng(ll);else marker=L.circleMarker(ll,{radius:8,color:'#111',weight:3,fillColor:'#ffe600',fillOpacity:1}).addTo(map);
 const v=sample(ll),Z=mgaZ(ll.lng),[E,N]=proj4('WGS84','MGA'+Z,[ll.lng,ll.lat]);last={ll,label};
 openPanel();if(!v){$('#out').innerHTML=`<div class="empty"><b>${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}</b>${SHEETS.length<IDX.sheets.length?'This sheet is still loading. Try again in a moment.':'Outside the model: sea, or outside the mapped sheets.'}</div>`;$('#near').innerHTML='';return}
 const e=err(v.dom,v.block),rq=req(),g=v.ground;
 // a record's level carried to the site along the model's shape: model at the site + (record − model at the record).
 // The watertable is not assumed flat: tested on 42,600 bores, a flat carry-over and the shallowest-of-all rule warned at half of all sites, 60% falsely.
 const carry=(la,lo,lvl,gr)=>{const vb=sample(L.latLng(la,lo));return vb?Math.max(0,v.dmin+(lvl-vb.dmin)):gr!=null?Math.max(0,lvl+0.47*(g-gr)):null};
 const nb=near(BR,ll.lat,ll.lng,2000,(r,I)=>r[I.kind]==='wt'?carry(r[I.lat],r[I.lon],r[I.min],r[I.ground]):null);
 const nn=near(NT,ll.lat,ll.lng,1000,(r,I)=>r[I.code]==='S'&&r[I.depth]!=null?carry(r[I.lat],r[I.lon],r[I.depth],r[I.ground]):null);
 const wp=near(WP,ll.lat,ll.lng,1000);
 const ev=nb.filter(x=>x.r[x.I.kind]==='wt'&&x.d<=1000&&x.eq!=null).map(x=>x.eq).sort((a,b)=>a-b),
  q25=a=>{const h=(a.length-1)*.25,i=Math.floor(h);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(h-i)},
  nbe=ev.length?{q:q25(ev),lo:ev[0],hi:ev[ev.length-1],n:ev.length}:null,shal=nbe?nbe.q:null;
 // local water (perched or seasonal) within 250 m, shown on its own, not folded into the estimate
 const loc=[...nb.filter(x=>x.r[x.I.kind]==='sh'&&x.d<=250&&x.r[x.I.min]!=null).map(x=>({d:x.r[x.I.min],dist:x.d,what:'a shallow/perched bore record'})),
  ...wp.filter(x=>x.d<=250&&x.r[x.I.k]==='w'&&x.r[x.I.depth]!=null).map(x=>({d:x.r[x.I.depth],dist:x.d,what:'a WML test hole logged water'}))].sort((a,b)=>a.d-b.d)[0]||null;
 const ver=v.dmin>=rq+e.medae?['v-ok',`Meets ${rq.toFixed(1)} m: highest groundwater is modelled ${(v.dmin-rq).toFixed(1)} m below the requirement (typical model error ±${e.medae.toFixed(1)} m).`]:
  v.dmin>=rq?['v-mid',`Marginal: modelled highest groundwater meets ${rq.toFixed(1)} m by only ${(v.dmin-rq).toFixed(1)} m, inside the typical model error (±${e.medae.toFixed(1)} m). Confirm on site.`]:
  ['v-bad',`Does not meet ${rq.toFixed(1)} m: highest groundwater is modelled at ${v.dmin.toFixed(1)} m. Expect groundwater within the required separation.`];
 const nbW=nbe&&nbe.q<rq,lcW=loc&&loc.d<rq,vcls=ver[0]==='v-bad'?'v-bad':(nbW||lcW||ver[0]==='v-mid')?'v-mid':'v-ok';   // one verdict box, coloured by the worst finding
 const tr=(cells)=>`<tr>${cells.map((c,i)=>`<td${i?' class="n"':''}>${c}</td>`).join('')}</tr>`, tab=(h,rows,note)=>`<table>${tr(h).replace(/td/g,'th')}${rows.join('')}</table><p class="sub">${note}</p>`;
 const bores=nb.slice(0,10).map(({r,d,eq,I})=>{const k=r[I.kind],lv=r[I.min]===r[I.max]?r[I.min]:`${r[I.min]}–${r[I.max]}`,yr=r[I.first]&&r[I.first]!=='1900'?(r[I.first]===r[I.last]?r[I.first]:`${r[I.first]}–${r[I.last]}`):'undated';
  return tr([`${dot(KIND[k][0])} ${esc(r[I.ref])}<div class="sub">${esc(r[I.name])}${r[I.cls]?' · '+esc(r[I.cls]):''}${r[I.txt]?' · from DWER site comment':''}${r[I.ag]?' · '+esc(r[I.ag]):''}</div>`,`${Math.round(d)} m`,
   `${r[I.txt]&&r[I.min]===0?'surface':esc(lv)+' m'}<div class="sub">${esc(yr)}${r[I.n]>1?' · '+r[I.n]+' rdgs':''}</div>`,eq==null?(k==='sh'?'local':'–'):eq.toFixed(1)+' m'])});
 const wps=wp.slice(0,8).map(({r,d,I})=>tr([`${dot(WMLK[r[I.k]][0])} WML test hole<div class="sub">${esc(WMLK[r[I.k]][1])}${r[I.final]!=null?' · hole to '+r[I.final]+' m':''}</div>`,`${Math.round(d)} m`,r[I.k]==='w'&&r[I.depth]!=null?`${r[I.depth].toFixed(2)} m`:r[I.k]==='d'?'dry':'–',r[I.model]!=null?`${r[I.model].toFixed(1)} m`:'–']));
 const notes=nn.slice(0,8).map(({r,d,eq,I})=>{const c=r[I.code];return tr([`<i style="display:inline-block;width:9px;height:9px;background:${NOTE[c][0]}"></i> ${esc(NOTE[c][1])}<div class="sub">${esc(r[I.ref])} ${esc(r[I.name])}${r[I.year]?' · '+esc(r[I.year]):''} · ${r[I.src]==='C'?'DWER site comment':'NGIS log'}: “${esc(r[I.text])}”</div>`,`${Math.round(d)} m`,
  `${c==='A'?'flowing':r[I.depth]==null?'–':c==='W'?esc(r[I.rec]):r[I.depth].toFixed(1)+' m'}${r[I.rec]&&c!=='W'&&c!=='A'?`<div class="sub">${esc(r[I.rec])}</div>`:''}`,eq==null?'–':eq.toFixed(1)+' m'])});
 const sec=(t,n,rows,body)=>`<h2>${t} (${n})</h2>${n?body:`<p class="sub">${rows}</p>`}`;
 const place=label?esc(label):`${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`;
 $('#out').innerHTML=`<p class="place"><b>${place}</b>${label?`${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)} · `:''}MGA${Z} ${E.toFixed(0)} E ${N.toFixed(0)} N · ${esc(v.sheet)} sheet</p>
  <div class="read"><div><div class="big">${v.dmin.toFixed(1)}<small>m</small></div><div class="sub">to the highest recorded groundwater</div><div class="sub">±${e.medae.toFixed(1)} m typical model error</div>${BYNAME[v.sheet]?.tier==='ov'?'<div class="sub refine">Coarse preview, sharpening…</div>':''}</div>
   ${logSVG(v,rq,e,shal)}</div>
  <dl class="kv"><dt>Highest since 2000</dt><dd>${v.d2000.toFixed(1)} m</dd><dt>Lowest recorded</dt><dd>${v.dmax.toFixed(1)} m</dd><dt>Bores within 1 km imply</dt><dd>${nbe?`${nbe.q<0.05?'near surface':nbe.q.toFixed(1)+' m'}<div class="sub">${nbe.n>1?`${nbe.lo.toFixed(1)}–${nbe.hi.toFixed(1)} m, ${nbe.n} bores`:'1 bore'}</div>`:'no bores'}</dd></dl>
  <div id="reqslot"></div>
  <div class="verdict ${vcls}">${ver[1]}${nbW?`<span class="vline">Bores within 1 km imply ${nbe.q<0.05?'groundwater near the surface':`about ${nbe.q.toFixed(1)} m`} at this site${nbe.n>1?` (lower quartile of ${nbe.n})`:''}, shallower than ${rq.toFixed(1)} m.</span>`:''}${lcW?`<span class="vline">Local water ${Math.round(loc.dist)} m away: ${loc.what} at ${loc.d.toFixed(1)} m. It may be perched or seasonal; check on site.</span>`:''}</div>
  <dl class="kv"><dt>Watertable (highest)</dt><dd>${(g-v.dmin).toFixed(1)} m AHD</dd><dt>Confidence</dt><dd>${CONF[v.conf]?.[1]||''}</dd></dl>
  <details class="more"${MORE?' open':''}><summary>More detail</summary><dl class="kv"><dt>Ground (${v.src===1?'5 m LiDAR':'bias-corrected DEM-H'})</dt><dd>${g.toFixed(1)} m AHD</dd><dt>Aquifer domain</dt><dd>${esc(domName(v.dom,v.block))}</dd>
   <dt>Model error in this domain</dt><dd>±${e.medae.toFixed(1)} m typical, ${e.rmse.toFixed(1)} m RMSE</dd>${v.sd!=null?`<dt>Kriging SD</dt><dd>${v.sd.toFixed(1)} m</dd>`:''}</dl></details>
  ${genHTML('gw',true)}`;
 $('#near').innerHTML=`${sec('Bores within 2 km',nb.length,'No bores with water levels within 2 km.',tab(['Bore','Dist.','Level (m BGL)','At site*'],bores,"*Level carried to this site along the model's shape: model at the site + (bore level − model at the bore), so the watertable follows the ground as the model does rather than staying flat. Shallow/perched records are local and are not carried over."))}
  ${sec('WML test holes within 1 km',wp.length,'None within 1 km.',tab(['WML hole','Dist.','Water','Model'],wps,'WML site-log test holes (job details withheld). Water logged in a hole within 250 m is flagged as local water (it may be perched or seasonal). Dry holes show no groundwater to the depth drilled at the time; holes drilled in summer or autumn may miss a winter watertable.'))}
  ${sec('Driller notes and logs within 1 km',nn.length,'None within 1 km.',tab(['Record','Dist.','Depth','At site*'],notes,"*Water struck, carried to this site the same way as bore levels. A strike in rock is often below the watertable (water rises); a dry hole means water is deeper than the depth shown."))}`;
 $('#reqslot').replaceWith($('#reqbox'));$('#out details.more').addEventListener('toggle',e=>MORE=e.target.open);
 Object.assign(last,{E,N,Z,v,e,shal,nbe,loc,nb,nn,rq,ver});writeHash();
 $('#rpOpen').onclick=()=>openReport('gw');$('#rpDesk').onclick=()=>openReport('desk');$('#rpSse').onclick=()=>openReport('sse');$('#link').onclick=()=>{writeHash();navigator.clipboard.writeText(location.href).then(()=>$('#link').textContent='Link copied',()=>prompt('Copy this link',location.href))};
 $('#copy').onclick=()=>{const t=summary(last);navigator.clipboard.writeText(t).then(()=>{$('#copy').textContent='Copied'},()=>{$('#copy').textContent='Copy blocked: select text below';$('#out').insertAdjacentHTML('beforeend',`<pre style="white-space:pre-wrap;font-size:12px">${esc(t)}</pre>`)})}}
// ---------- site report: figure, log, tables and a report-ready paragraph ----------
const RPC={ink:'#141413',mute:'#55554f',rule:'#c9c8c2',plane:'#f1f0ec',water:'#1d5fae',acc:'#ffe600'};
const decL=a=>{const o=[];for(let i=0,x=0,y=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([y/1e5,x/1e5])}return o};
async function linesIn(major,index,B){const out=[];try{const d=await gjson(major);for(const r of d.f)out.push([r[1],decL(r[3])]);
 const MIX=await gjson(index);for(const [tx,ty,fn] of MIX){if(!B.intersects(L.latLngBounds([ty,tx],[ty+.5,tx+.5])))continue;const m=await gjson('data/'+fn);for(const r of m.f)out.push([r[1],decL(r[3])])}}catch(e){}return out}
const fmtE=v=>Math.round(v).toLocaleString('en-AU').replace(/,/g,' ');
async function siteFigure(ll){const S=2,W=900*S,MW=840*S,MH=560*S,X0=30*S,Y0=16*S,H=Y0+MH+118*S,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const k=1/Math.cos(ll.lat*Math.PI/180),P=L.CRS.EPSG3857,o=P.project(ll),hx=3000*k,hy=2000*k,sc=MW/(2*hx),
  toXY=q=>{const p=P.project(q);return[X0+(p.x-(o.x-hx))*sc,Y0+((o.y+hy)-p.y)*sc]},
  B=L.latLngBounds(P.unproject(L.point(o.x-hx,o.y-hy)),P.unproject(L.point(o.x+hx,o.y+hy)));
 const F=(sz,w=400)=>`${w} ${sz*S}px "Hanken Grotesk",Arial,sans-serif`;
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 // model raster: 50 m samples, smoothed to the figure
 const nx=121,ny=81,G=new Float32Array(nx*ny).fill(NaN);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=sample(P.unproject(L.point(o.x-hx+i*2*hx/(nx-1),o.y+hy-j*2*hy/(ny-1))));if(v)G[j*nx+i]=v.dmin}
 for(let it=0;it<5;it++){const G2=G.slice();for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*nx+i;if(!isNaN(G[q]))continue;let sm_=0,c_=0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a>=0&&a<nx&&b>=0&&b<ny&&!isNaN(G[b*nx+a])){sm_+=G[b*nx+a];c_++}}if(c_)G2[q]=sm_/c_}G.set(G2)}   // carry values 250 m past the model edge; the coastline mask below sets the real edge
 // values interpolated bilinearly onto a 4x finer grid before classing, so class edges follow the surface instead of the 100 m cells
 const U=4,ux=(nx-1)*U,uy=(ny-1)*U,sm=document.createElement('canvas');sm.width=ux;sm.height=uy;const sx=sm.getContext('2d'),im=sx.createImageData(ux,uy);
 for(let y=0;y<uy;y++){const fy=y/U,j=Math.min(ny-2,fy|0),ty=fy-j;for(let x=0;x<ux;x++){const fx=x/U,i=Math.min(nx-2,fx|0),tx=fx-i,a=G[j*nx+i],b_=G[j*nx+i+1],c_=G[(j+1)*nx+i],d_=G[(j+1)*nx+i+1];
  let v=(a*(1-tx)+b_*tx)*(1-ty)+(c_*(1-tx)+d_*tx)*ty;if(isNaN(v))v=[[a,(1-tx)*(1-ty)],[b_,tx*(1-ty)],[c_,(1-tx)*ty],[d_,tx*ty]].filter(q=>!isNaN(q[0])).sort((p_,q)=>q[1]-p_[1])[0]?.[0]??NaN;
  const p=(y*ux+x)*4;let col=[223,232,238];if(!isNaN(v)){let k_=0;while(k_<10&&v*10>=BINS[k_+1])k_++;col=CRGB[k_]}im.data[p]=col[0];im.data[p+1]=col[1];im.data[p+2]=col[2];im.data[p+3]=255}}
 sx.putImageData(im,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.globalAlpha=.88;c.drawImage(sm,X0,Y0,MW,MH);c.globalAlpha=1;sm.width=sm.height=0;
 if(LAND){const box=[X0,Y0,X0+MW,Y0+MH];box.ll=[B.getWest(),B.getSouth(),B.getEast(),B.getNorth()];
  const d=landPath(sc,X0-(o.x-hx)*sc,-sc,Y0+(o.y+hy)*sc,box);c.save();const pth=new Path2D(`M${X0} ${Y0}H${X0+MW}V${Y0+MH}H${X0}Z`+d);c.fillStyle='#dfe8ee';c.fill(pth,'evenodd');c.restore()}
 c.save();c.beginPath();c.rect(X0,Y0,MW,MH);c.clip();
 const draw=(ls,styl)=>{for(const [cls,pts] of ls){const st=styl[cls];if(!st)continue;c.strokeStyle=st[0];c.lineWidth=st[1]*S;c.setLineDash(st[2]?st[2].map(x=>x*S):[]);c.beginPath();pts.forEach((q,i)=>{const [x,y]=toXY(L.latLng(q[0],q[1]));i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}c.setLineDash([])};
 const [hy_,rd]=await Promise.all([linesIn('data/hydro_major.json','data/hydro_minor_index.json',B),linesIn('data/roads_major.json','data/roads_minor_index.json',B)]);
 draw(hy_,{1:['#1a9fd6',2.2],2:['#1a9fd6',1.5],3:['#1a9fd6',1],4:['#6b5fb0',1.4,[6,4]]});
 draw(rd,{1:['#5a4632',2.6],2:['#7a6248',1.8],3:['#8c8c86',1.1]});
 const dotp=(x,y,r,f,s,w=1.5)=>{c.beginPath();c.arc(x,y,r*S,0,7);c.fillStyle=f;c.fill();c.lineWidth=w*S;c.strokeStyle=s;c.stroke()};
 if(WP){const I=cols(WP);for(const r of WP.rows){const q=L.latLng(r[I.lat],r[I.lon]);if(!B.contains(q))continue;const [x,y]=toXY(q),kk=r[I.k];dotp(x,y,4.2,kk==='d'?'#fff':kk==='u'?'#9a9a9a':kk==='s'?'#ffa8d6':'#ff3fa4',kk==='d'?'#ff3fa4':'#fff')}}
 if(BR){const I=cols(BR);for(const r of BR.rows){const kk=r[I.kind];if(!['wt','sh','nw'].includes(kk))continue;const q=L.latLng(r[I.lat],r[I.lon]);if(!B.contains(q))continue;const [x,y]=toXY(q);dotp(x,y,4,KIND[kk][0],'#fff')}}
 const [sx_,sy_]=toXY(ll);dotp(sx_,sy_,9,RPC.acc,RPC.ink,3);
 c.font=F(13,700);c.lineWidth=4*S;c.strokeStyle='#fff';c.strokeText('Site',sx_+13*S,sy_-9*S);c.fillStyle=RPC.ink;c.fillText('Site',sx_+13*S,sy_-9*S);
 // scale bar (1 km) and north arrow
 const kmpx=1000*k*sc,bx=X0+14*S,by=Y0+MH-16*S;c.fillStyle='rgba(255,255,255,.9)';c.fillRect(bx-8*S,by-30*S,kmpx+40*S,40*S);
 c.fillStyle=RPC.ink;c.fillRect(bx,by-6*S,kmpx/2,6*S);c.strokeStyle=RPC.ink;c.lineWidth=1.2*S;c.strokeRect(bx,by-6*S,kmpx,6*S);
 c.font=F(11);c.textAlign='center';c.fillText('0',bx,by-11*S);c.fillText('500',bx+kmpx/2,by-11*S);c.fillText('1 km',bx+kmpx,by-11*S);
 const nxp=X0+MW-28*S,nyp=Y0+18*S;c.fillStyle='rgba(255,255,255,.9)';c.fillRect(nxp-16*S,nyp-6*S,32*S,48*S);c.fillStyle=RPC.ink;c.beginPath();c.moveTo(nxp,nyp);c.lineTo(nxp+9*S,nyp+26*S);c.lineTo(nxp,nyp+20*S);c.lineTo(nxp-9*S,nyp+26*S);c.closePath();c.fill();c.font=F(12,700);c.fillText('N',nxp,nyp+40*S);
 c.restore();c.strokeStyle=RPC.ink;c.lineWidth=1.2*S;c.strokeRect(X0,Y0,MW,MH);
 // corner coordinates (MGA zone 50)
 const ZZ='MGA'+mgaZ(ll.lng),sw=proj4('WGS84',ZZ,[B.getWest(),B.getSouth()]),ne=proj4('WGS84',ZZ,[B.getEast(),B.getNorth()]);
 c.font=F(10);c.fillStyle=RPC.mute;c.textAlign='left';c.fillText(`${fmtE(sw[0])} mE  ${fmtE(sw[1])} mN`,X0,Y0+MH+14*S);c.textAlign='right';c.fillText(`${fmtE(ne[0])} mE  ${fmtE(ne[1])} mN  (MGA zone ${mgaZ(ll.lng)})`,X0+MW,Y0+MH+14*S);
 // legend
 let ly=Y0+MH+40*S;c.textAlign='left';c.fillStyle=RPC.ink;c.font=F(12,600);c.fillText('Depth to highest recorded groundwater (m below ground)',X0,ly);ly+=10*S;
 const cw=MW*0.62/11;COL.forEach((col,i)=>{c.fillStyle=col;c.fillRect(X0+i*cw,ly,cw,13*S)});c.font=F(10.5);c.fillStyle=RPC.ink;
 LAB.forEach((t,i)=>{c.fillText(i===10?t:t.split('–')[0],X0+i*cw+1*S,ly+27*S)});
 let lx=X0+MW*0.665,lyy=Y0+MH+40*S;const col2=()=>{lx+=MW*0.175;lyy=Y0+MH+40*S};const sym=(f,s,txt,line)=>{if(line){c.strokeStyle=f;c.lineWidth=(line[0])*S;c.setLineDash(line[1]?line[1].map(x=>x*S):[]);c.beginPath();c.moveTo(lx,lyy-4*S);c.lineTo(lx+18*S,lyy-4*S);c.stroke();c.setLineDash([])}else dotp(lx+9*S,lyy-4*S,f===RPC.acc?6:4.5,f,s,f===RPC.acc?2.5:1.5);c.fillStyle=RPC.ink;c.font=F(11);c.fillText(txt,lx+26*S,lyy);lyy+=17*S};
 sym(RPC.acc,RPC.ink,'Site');sym('#111','#fff','Watertable bore');sym('#d01c8b','#fff','Shallow or perched');sym('#8a8a8a','#fff','Deep or confined');col2();sym('#ff3fa4','#fff','WML hole, water');sym('#fff','#ff3fa4','WML hole, dry');sym('#1a9fd6',0,'Watercourse',[2]);sym('#7a6248',0,'Road',[2]);
 c.font=F(9.5);c.fillStyle=RPC.mute;c.fillText(`WML regional groundwater model ${IDX.model_version||''} (30 m grid, shown at about 85 m). Bores: BoM NGIS (incl. DWER), DPIRD, Water Corporation.`,X0,H-12*S);
 return cv}
async function logPNG(v,rq,e,shal){let s=logSVG(v,rq,e,shal).replace(/var\(--ink\)/g,RPC.ink).replace(/var\(--mute\)/g,RPC.mute).replace(/var\(--plane\)/g,RPC.plane).replace(/var\(--rule\)/g,RPC.rule).replace(/var\(--bg\)/g,'#ffffff');
 const wv=+s.match(/width="(\d+)"/)[1],hv=+s.match(/height="(\d+)"/)[1];s=s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" font-family="Hanken Grotesk, Arial, sans-serif" ').replace(/fill="[^"]*" opacity/g,m=>m).replace(/stroke="#[0-9a-f]{3,6}"/gi,m=>m);
 s=s.replace(/<path d="([^"]+)" fill="([^"]+)" stroke="([^"]+)"/g,(m,d,f,st)=>`<path d="${d}" fill="${f.replace(/^\s*$/,'#fff')}" stroke="${RPC.water}"`).replace(/\$\{water\}/g,RPC.water);
 const img=new Image(),u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=u});
 const K=3,cv=document.createElement('canvas');cv.width=wv*K;cv.height=hv*K;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);return{url:cv.toDataURL('image/png'),w:wv,h:hv}}
function reportText(L_){const{v,e,nb,nbe,loc,rq}=L_,conf=(CONF[v.conf]?.[1]||'').replace(/\s*\(.*\)/,'').toLowerCase(),cdist={1:'more than 5 km',2:'2 to 5 km',3:'less than 2 km'}[v.conf];
 let t=`Based on the regional groundwater model, the highest recorded groundwater level at the site is about ${v.dmin.toFixed(1)} m below ground level (${(v.ground-v.dmin).toFixed(1)} m AHD).`;
 if(nbe&&nbe.q<v.dmin-0.5)t+=` Water levels at ${nbe.n>1?`${nbe.n} bores`:'one bore'} within 1 km imply groundwater ${nbe.q<0.05?'near the ground surface, shallower than the model estimate':`about ${(v.dmin-nbe.q).toFixed(1)} m shallower than the model estimate`}.`;
 const w=nb.find(x=>x.r[x.I.kind]==='wt');if(w){const{r,I}=w;t+=` The nearest watertable bore, ${r[I.ref]}${r[I.name]&&r[I.name]!==r[I.ref]?' ('+r[I.name]+')':''}, is ${Math.round(w.d)} m from the site and recorded groundwater ${r[I.min]===r[I.max]?`at ${r[I.min]} m`:`between ${r[I.min]} and ${r[I.max]} m`} below its ground level${r[I.first]&&r[I.first]!=='1900'?` (${r[I.first]===r[I.last]?r[I.first]:r[I.first]+' to '+r[I.last]})`:''}.`}
 if(loc)t+=` Within 250 m, ${loc.what} at ${loc.d.toFixed(1)} m${loc.what.startsWith('a WML')?'':' below ground'}; this may be perched or seasonal water.`;
 t+=` The site is in the ${domName(v.dom,v.block)} aquifer domain, where the model's typical error is ±${e.medae.toFixed(1)} m (cross-validation RMSE ${e.rmse.toFixed(1)} m); confidence is ${conf}, with the nearest bore record ${cdist} away.`;
 const d=v.dmin-rq;t+=` For a land application area, the required separation ${d>=0?`is met by ${d.toFixed(1)} m${d<e.medae?', which is within the typical model error, so groundwater should be confirmed on site':''}`:`is not met by ${(-d).toFixed(1)} m`}.`;
 return t+` These are regional screening estimates and should be confirmed by site investigation, preferably with groundwater observations in late winter or spring.`}
const RPT={gw:'Groundwater report',desk:'Preliminary desktop study',sse:'SSE desktop site assessment'};
