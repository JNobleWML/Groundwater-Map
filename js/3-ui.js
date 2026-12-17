// WA groundwater screening: ui (part 3 of 6). Loaded in order by index.html; all parts share one global scope.
function lines(chk,pane,major,index,ST,opacity,label,lazy){   // delta-coded polylines: major file + 0.5° tiles of minor lines
 const dec=a=>{const o=[];for(let i=0,x=0,y=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([y/1e5,x/1e5])}return o};
 let NM=[],lay={},minor={},MIX=null,started=false;
 const LIM=SMALL?12:30,trim=vis=>{const live=Object.keys(minor).filter(f=>minor[f]&&minor[f]!=='loading');if(live.length<=LIM)return;for(const f of live)if(!vis.has(f)){minor[f].remove();delete minor[f]}};   // keep at most LIM minor tiles in memory; drop off-screen ones beyond that
 const mk=(d,cls)=>{const st=ST[cls],nm=d.names||NM,G=new Map();   // one multi-part line per name and type: ~10x fewer map objects to redraw on each move
  for(const r of d.f){if(r[1]!==cls)continue;const k=r[0]+'|'+(r[2]?1:0);let g=G.get(k);if(!g)G.set(k,g={r,parts:[]});g.parts.push(dec(r[3]))}
  return L.layerGroup([...G.values()].map(({r,parts})=>{const pl=L.polyline(parts,{pane,color:st.color,weight:st.weight,opacity,dashArray:st.dash||(r[2]?'4 3':null)}),t=label(nm[r[0]],r,st);if(t)pl.bindTooltip(esc(t),{sticky:true});return pl}))};
 const upd=async()=>{const on=$(chk).checked,z=map.getZoom();
  if(on&&!started){started=true;await LINES_READY;const d=await gjson(major);NM=d.names;for(const c in ST)if(c!=='3')lay[c]=mk(d,+c);delete _gj[major];return upd()}   // the view may have moved while loading: re-run with the current zoom
  for(const c in lay)if(on&&z>=ST[c].minZ)lay[c].addTo(map);else lay[c].remove();
  if(!on||z<ST[3].minZ||!NM.length){Object.values(minor).forEach(l=>l?.remove?.());trim(new Set());return}
  if(!MIX){MIX=await gjson(index);for(const x of MIX)x[3]=L.latLngBounds([x[1],x[0]],[x[1]+.5,x[0]+.5])}const b=map.getBounds();
  for(const [tx,ty,fn,tb] of MIX){const vis=b.intersects(tb);
   if(vis&&!minor[fn]){minor[fn]='loading';gjson('data/'+fn).then(d=>{minor[fn]=mk(d,3);delete _gj['data/'+fn];upd()})}
   else if(minor[fn]&&minor[fn]!=='loading'){if(vis&&on&&map.getZoom()>=ST[3].minZ)minor[fn].addTo(map);else minor[fn].remove()}}
  trim(new Set(MIX.filter(x=>b.intersects(x[3])).map(x=>x[2])));};
 map.on('zoomend moveend',upd);$(chk).addEventListener('change',upd);if(!lazy)upd()}
lines('#lRd','roads','data/roads_major.json','data/roads_minor_index.json',{1:{color:'#b5651d',weight:2.6,minZ:7},2:{color:'#c98a4b',weight:1.6,minZ:9},3:{color:'#8a8a8a',weight:1,minZ:12}},.45,(n,r)=>n&&n+(r[2]?' (unsealed)':''));
lines('#lHy','hydro','data/hydro_major.json','data/hydro_minor_index.json',{1:{color:'#00d5ff',weight:1.92,minZ:7},2:{color:'#00d5ff',weight:1.12,minZ:9},3:{color:'#00d5ff',weight:.72,minZ:11},4:{color:'#6b5fb0',weight:1.28,minZ:7,dash:'6 4',t:' (palaeodrainage)'}},.5,(n,r,st)=>(n||st.t)&&(n||'Watercourse')+(st.t||''),true);
function boresVisible(){const b=map.getBounds();return map.getZoom()>=11||(b.getEast()-b.getWest())*(b.getNorth()-b.getSouth())<=16}   // dots from about a 10-sheet view (1:250k sheet = 1.5 x 1 degree)
const WMLK={w:['#ff3fa4','water logged'],s:['#ffa8d6','wet soil only'],d:['#ffffff','no groundwater encountered'],u:['#9a9a9a','water not recorded on log']};
const wmlTxt=(r,K)=>{const k=r[K.k],f=r[K.final]!=null?' (hole to '+r[K.final]+' m)':'';return k==='w'?(r[K.depth]!=null?'water at '+r[K.depth].toFixed(2)+' m':'water logged')+f:k==='s'?'wet soil'+(r[K.depth]!=null?' from '+r[K.depth].toFixed(1)+' m':'')+f:k==='d'?'no groundwater'+(r[K.final]!=null?' to '+r[K.final]+' m':''):'water not recorded'+f};
// Bore dots: one canvas for all points (thousands of Leaflet markers cost ~100 ms per pan and a lot of memory).
// Hover (or tap) finds the nearest dot through a pixel-grid index and shows one shared tooltip.
const DotLayer=L.Layer.extend({
 onAdd(m){this._c=L.DomUtil.create('canvas','dots');this._c.style.pointerEvents='none';this.getPane().appendChild(this._c);this.P=this.P||[];
  m.on('moveend zoomend resize viewreset',this._reset,this);m.on('zoomstart',this._hide,this);m.on('mousemove',this._hover,this);m.on('click',this._tap,this);m.on('mouseout',this._untip,this);this._reset()},
 onRemove(m){L.DomUtil.remove(this._c);m.off('moveend zoomend resize viewreset',this._reset,this);m.off('zoomstart',this._hide,this);m.off('mousemove',this._hover,this);m.off('click',this._tap,this);m.off('mouseout',this._untip,this);this._untip()},
 setPoints(P){this.P=P;this._draw()},
 _hide(){this._c.style.visibility='hidden';this._untip()},
 _reset(){const m=this._map,s=m.getSize(),r=this._r=Math.min(devicePixelRatio||1,2);L.DomUtil.setPosition(this._c,m.containerPointToLayerPoint([0,0]));
  if(this._c.width!==Math.round(s.x*r)||this._c.height!==Math.round(s.y*r)){this._c.width=Math.round(s.x*r);this._c.height=Math.round(s.y*r);this._c.style.width=s.x+'px';this._c.style.height=s.y+'px'}
  this._c.style.visibility='';this._draw()},
 _draw(){if(!this._map)return;const m=this._map,c=this._c.getContext('2d'),r=this._r||1,G=this._g=new Map();c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,this._c.width,this._c.height);
  this.P.forEach((p,i)=>{const q=m.latLngToContainerPoint([p.la,p.lo]);p.x=q.x;p.y=q.y;c.beginPath();
   if(p.sq){const h=p.r;c.moveTo(q.x,q.y-h);c.lineTo(q.x+h,q.y);c.lineTo(q.x,q.y+h);c.lineTo(q.x-h,q.y);c.closePath()}else c.arc(q.x,q.y,p.r,0,6.2832);
   c.fillStyle=p.f;c.fill();c.lineWidth=p.w;c.strokeStyle=p.s;c.stroke();const k=(q.x>>4)+'_'+(q.y>>4);(G.get(k)||G.set(k,[]).get(k)).push(i)})},
 _hit(pt){const G=this._g;if(!G)return null;let best=null,bd=1e9;const cx=pt.x>>4,cy=pt.y>>4;
  for(let a=cx-1;a<=cx+1;a++)for(let b=cy-1;b<=cy+1;b++)for(const i of G.get(a+'_'+b)||[]){const p=this.P[i],d=Math.hypot(p.x-pt.x,p.y-pt.y);if(d<=p.r+4&&d<=bd){bd=d;best=p}}return best},
 _hover(e){if(this._raf||!e.latlng)return;this._raf=requestAnimationFrame(()=>{this._raf=0;const p=this._hit(e.containerPoint||this._map.latLngToContainerPoint(e.latlng));this._map.getContainer().style.cursor=p?'pointer':'';p?this._tip(p):this._untip()})},
 _tap(e){if(!e.latlng)return;const p=this._hit(e.containerPoint||this._map.latLngToContainerPoint(e.latlng));if(p)this._tip(p)},
 _tip(p){if(this._tp===p)return;this._tp=p;this._tt??=L.tooltip({direction:'top',offset:[0,-4]});this._tt.setLatLng([p.la,p.lo]).setContent(p.t());if(!this._map.hasLayer(this._tt))this._tt.addTo(this._map)},
 _untip(){this._tp=null;if(this._tt&&this._map?.hasLayer(this._tt))this._tt.remove()}});
const dots=new DotLayer({pane:'bores'}).addTo(map);
function drawBores(){if(!boresVisible()){dots.setPoints([]);return}const bb=map.getBounds().pad(.1),S_=bb.getSouth(),N_=bb.getNorth(),W_=bb.getWest(),E_=bb.getEast(),inb=(la,lo)=>la>=S_&&la<=N_&&lo>=W_&&lo<=E_;
 const z=map.getZoom(),far=z<11,R0=far?(z<9?2.5:3):4,W0=far?.75:1,cell=far?(z<9?5:4):0,seen=new Set(),seenN=new Set(),seenW=new Set(),P=[];   // zoomed out: smaller dots, one per few-pixel cell so dense areas stay readable and fast
 const thin=(la,lo,S=seen,f=1)=>{if(!cell)return false;const q=map.latLngToContainerPoint([la,lo]),k=Math.floor(q.x/cell/f)+'_'+Math.floor(q.y/cell/f);if(S.has(k))return true;S.add(k);return false};
 const show={wt:$('#bWT').checked,sh:$('#bSH').checked,nw:$('#bNW').checked,art:$('#bNW').checked,qc:$('#bNW').checked};
 if(BR){const I=cols(BR),ord={wt:0,sh:1,nw:2,art:2,qc:2};const rows=BR.rows.filter(r=>show[r[I.kind]]&&inb(r[I.lat],r[I.lon])).sort((a,b)=>ord[a[I.kind]]-ord[b[I.kind]]);
  for(const r of rows){const k=r[I.kind];if(thin(r[I.lat],r[I.lon]))continue;
   P.push({la:r[I.lat],lo:r[I.lon],r:R0,f:KIND[k][0],s:'#fff',w:W0,t:()=>`${esc(r[I.ref])} ${esc(r[I.name])}<br>${r[I.txt]&&r[I.min]===0?'water at surface':r[I.min]+(r[I.max]!==r[I.min]?'–'+r[I.max]:'')+' m BGL'} · ${KIND[k][1]}${r[I.txt]?' (DWER site comment)':''}${r[I.ag]?' ('+esc(r[I.ag])+')':''}`})}}
 if($('#bWP').checked&&WP){const K=cols(WP);for(const r of WP.rows){if(!inb(r[K.lat],r[K.lon])||thin(r[K.lat],r[K.lon],seenW))continue;const k=r[K.k],w=WMLK[k];
  P.push({la:r[K.lat],lo:r[K.lon],r:far?R0:5,f:w[0],s:k==='d'?'#ff3fa4':'#fff',w:k==='d'?1.5:1,t:()=>`WML test hole · ${wmlTxt(r,K)}${r[K.model]!=null?'<br>Model highest: '+r[K.model].toFixed(1)+' m':''}`})}}
 if($('#bNT').checked&&NT){const J=cols(NT);for(const r of NT.rows){if(!inb(r[J.lat],r[J.lon]))continue;if(thin(r[J.lat],r[J.lon],seenN,2.5))continue;const q=NOTE[r[J.code]];
  P.push({la:r[J.lat],lo:r[J.lon],sq:1,r:far?3.6:5.6,f:q[0],s:'#fff',w:1,t:()=>`${esc(r[J.ref])} ${esc(r[J.name])}<br>${esc(q[1])}${r[J.depth]!=null&&r[J.code]!=='A'?': '+r[J.depth].toFixed(1)+' m':''}<br><span style="font-size:11px">“${esc(String(r[J.text]??'').slice(0,140))}”</span>`})}}
 dots.setPoints(P)}

// ---------- start-up: sheets, bores and overlays all load in parallel ----------
async function overlays(){   // rivers/roads, localities and bores fetched at the same time
 openLines();
 await Promise.all([
 Promise.all(['data/roads_major.json',...($('#lHy').checked?['data/hydro_major.json']:[])].map(u=>gjson(u).catch(e=>console.error(e)))),   // watercourses (5 MB) load only when switched on
 Promise.all([gjson('data/places.json').then(p=>{$('#places').innerHTML=p.map(x=>`<option value="${esc(x[0])}">`).join('');window._places=p;
  toggle(L.layerGroup(p.filter(x=>x[3]==='town').map(x=>L.marker([x[1],x[2]],{icon:L.divIcon({className:'lbl',html:esc(x[0]),iconSize:null}),interactive:false}))),'#lLoc',9)}),
 Promise.resolve(locBoundaries())].map(p=>p.catch(e=>console.error(e)))),
 (async()=>{const [parts,nt,wp]=await Promise.all([Promise.all(IDX.bore_files.map(gjson)),IDX.notes_file&&gjson(IDX.notes_file),IDX.wml_perched_file&&gjson(IDX.wml_perched_file)]);const C0=cols(parts[0]),own=(la,lo)=>IDX.sheets.find(m=>lo>=m.sheet[0]&&lo<m.sheet[2]&&la>=m.sheet[1]&&la<m.sheet[3])?.block,keep=new Map();
 IDX.bore_files.forEach((f,fi)=>{const blk=(f.match(/bores_(\w+)\.json/)||[])[1];for(const r of parts[fi].rows){const k=r[C0.ref]+'@'+r[C0.lat].toFixed(5)+','+r[C0.lon].toFixed(5),o=keep.get(k);
  if(!o||(o.b!==own(r[C0.lat],r[C0.lon])&&blk===own(r[C0.lat],r[C0.lon])))keep.set(k,{r,b:blk})}});   // a bore near a block edge is in each overlapping block's file
 BR={cols:parts[0].cols,rows:[...keep.values()].map(x=>x.r)};NT=nt||null;WP=wp||null;drawBores();if(last)query(last.ll,last.label);})()]);
}

async function boot(){IDX=await gjson('data/index.json');loadLand();const S=IDX.sheets;const H=readHash();
 if(H.b!=null)$('#base').value=H.b;if(H.sep!=null)$('#sep').value=H.sep;if(H.m&&['dmin','d2000','dmax','conf','sse'].includes(H.m)){mode=H.m;document.querySelectorAll('#mode button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===mode))}
 setBase(['topo','sat','none'].includes(H.bm)?H.bm:'topo');
 for(const m of S)if(m.ov8){m.ov4=m.ov;m.ov=m.ov8}   // every device opens on the 8x-coarse copy (10 MB for the state, not 35 MB); desktops sharpen sheets in view to 4x, then full
 if(H.s||H.c)map.setView(H.s||H.c,H.z||(H.s?13:8),{animate:false});else map.fitBounds(L.latLngBounds(S.map(m=>m.bounds).flat()),{padding:[10,10]});legend();
if(H.lot==='0')LOTMODE=false;if(H.v&&H.v!=='wt'){if(H.o&&H.o.split('.').some(isSw))SWRA_INIT=true;setView(H.v,true);if(H.d)setDepth(true)}if(H.o)H.o.split('.').forEach(id=>setOv(id,true));HASH_OK=true;if(H.s){last={ll:H.s,label:H.n||null};if(H.n)$('#q').value=H.n}
 const sl=L.layerGroup(),lb=L.layerGroup();for(const m of S){const [w,s_,e,n]=m.sheet;
  L.rectangle([[s_,w],[n,e]],{color:'#3c3c3a',weight:.7,opacity:.25,fill:false,dashArray:'3 4',interactive:false,pane:'loc'}).addTo(sl);
  L.marker([n-0.04,w+0.04],{icon:L.divIcon({className:'lbl',html:esc(m.name),iconSize:null,iconAnchor:[0,0]}),interactive:false}).addTo(lb)}
 const lbz=()=>{const on=map.getZoom()>=6;on?lb.addTo(map):lb.remove();on?sl.addTo(map):sl.remove()};map.on('zoomend',lbz);lbz();   // sheet names only from zoom 6 (whole-extent view stays readable)
 const caches_=window.caches;caches_?.keys().then(ks=>ks.filter(k=>k.startsWith('gw-')&&k!=='gw-'+CVER()).forEach(k=>caches_.delete(k))).catch(()=>{});
 const c0=map.getCenter(),dd=m=>(((m.sheet[0]+m.sheet[2])/2-c0.lng)**2+((m.sheet[1]+m.sheet[3])/2-c0.lat)**2),S2=[...S].sort((x,y)=>dd(x)-dd(y));
 await Promise.all([loadSheets(S2.slice(0,6),'ov','Map, rivers, localities and bores'),overlays()]);   // rivers, roads, localities and bores load with the first few sheets
 await loadSheets(S2.slice(6),'ov','Coarse map');
 const B_=IDX.blocks,sum=k=>Object.values(B_).reduce((t,b)=>t+b[k],0);
 const tbl=(k,t)=>`<h2>${t}</h2><table><tr><th>Domain</th><th class="n">Bores</th><th class="n">RMSE</th><th class="n">Typical</th></tr>${Object.entries(B_[k].cv_by_domain).map(([d,c])=>`<tr><td>${esc(d)}</td><td class="n">${c.n}</td><td class="n">${c.rmse.toFixed(1)} m</td><td class="n">±${c.medae.toFixed(1)} m</td></tr>`).join('')}<tr><td><b>All</b></td><td class="n">${B_[k].n_bores}</td><td class="n">${B_[k].cv.rmse.toFixed(1)} m</td><td class="n">±${B_[k].cv.medae.toFixed(1)} m</td></tr></table>`;
 $('#about').innerHTML=`<p>Nineteen models, blended over about 20 km where they meet. The first eleven are the south-west (Perth to Albany, 9 sheets), the Midwest (Geraldton, Dongara, Hill River), the Midwest east (Ajana, Murgoo, Cue, Yalgoo, Kirkalocka, Perenjori, Ninghan, Moora, Bencubbin), Goldfields north (Jackson, Kalgoorlie and Kurnalpi north to Sandstone, Sir Samuel and Duketon) and Goldfields-Esperance (Southern Cross to Esperance, with Newdegate and Bremer Bay); and, new in v9, six northern models covering 48 sheets from 27°S to Pender, Broome and Dampier: Gascoyne, Murchison–Earaheedy, Pilbara south, Pilbara west (Ashburton), North Pilbara–Canning and Broome–Pender. In the north, ground is GA DEM-H; Carnarvon and Canning Basin bores deeper than 100 m are treated as confined/artesian heads and kept out of the watertable surface. In v10 the Goldfields models also use 722 control points read from GSWA 1:250 000 hydrogeology maps (isopotentials in the Roe and Lefroy palaeochannels on Boorabbin, Kalgoorlie, Kurnalpi and Widgiemooltha, and watertable contours on Ravensthorpe), and the mapped palaeochannels as their own aquifer domain. Since v11 Goldfields north also uses 71 palaeochannel isopotential points from the WRC Leonora, Laverton and Sir Samuel hydrogeology maps, and the Paterson Range sheet uses 26 unconfined-aquifer bores at Havieron from the Telfer-Havieron EPA referral. Since v12 the Gascoyne model treats the coastal limestone and dunes (GSWA 1:500 000 Cenozoic geology unit Q-kt-WA) as their own aquifer domain, and the Shark Bay-Edel sheet runs south to 27.3°S to cover the Zuytdorp coast. Since v13 the model covers the whole state: 77 new sheets east of 123°E built the same way (BoM/DWER bores, DPIRD and Water Corporation levels, and 2,432 WAMEX drill-hole water levels), with new Eucla, Officer and Ord–Bonaparte aquifer domains. v14 adds the April–May 1998 watertable contours of Varma (2002), <i>Hydrogeology and groundwater resources of the Collie Basin</i> (Fig. 10), to the Collie sheet: 392 points every 250 m along the contours, used only as a floor on the highest surface where the model sat below the 1998 late-summer level (open-cut voids excluded). The lowest surface is unchanged. v15 changes the south-west block: 371 shallow (under 10 m) DPIRD and Rural Towns salinity piezometers on fractured rock and regolith, in valley floors and lower slopes (less than 2 m above the 2 km mean ground), are now used as watertable levels instead of being set aside as perched water. Before, the model was a median 3.4 m deeper than these bores; with them in, the held-out median error at them is 2.3 m, and at other bores within 3 km it went from 2.3 m to 1.95 m. Katanning town centre moved from 4.2 m to 2.9 m to the highest watertable; the town piezometers read 0 to 1.5 m, so treat valley-floor towns as shallower than mapped. v16 applies the same change to the Goldfields-Esperance block (31 piezometers, Southern Cross to Bremer Bay): median error at those bores 4.1 m to 2.9 m, at other bores within 3 km 3.0 m to 2.1 m. It was tested on the Midwest east block (15 piezometers) and not adopted, as nearby bores got slightly worse; the Goldfields north block has none. v17 extends it to shallow DWER piezometers in the same landscape positions, in the south-west, Goldfields-Esperance, Midwest east and Goldfields north blocks (about 5,400 bores). Held out, the median error at those bores fell from 2.3–6.1 m to 1.5–3.2 m depending on the block, and at other bores within 3 km by 0.04–0.4 m; the surface now sits on average 0.3–1.5 m above nearby deeper bores, so it leans shallow. Much of the Gibson, Great Sandy and Nullarbor plateau rests on very few bores, so check the confidence layer there. Where there is no LiDAR, ground is DEM-H less a constant offset, so m AHD values there are approximate. v6 added WAMEX company drill-hole water levels (measured water depths, and logged strikes only where they make the surface shallower or agree within 5 m; one 100 m cell median), DPIRD Bore Trends latest levels and LWMS/DWMS report bores; WAMEX wet-sample, no-water and dry records are checks only. Watertable elevation at ${sum('n_bores').toLocaleString()} bores (BoM Australian Groundwater Explorer: DWER levels to April 2026, plus DPIRD and Water Corporation monitoring bores; Water Corporation readings carry BoM quality code E, meaning their accuracy is not known, and stick-up is not recorded for these agency bores) is modelled as a per-domain trend on 1 km-smoothed ground plus local topographic position, with kriged residuals (500 m grid), then subtracted from the ground surface (GA 5 m LiDAR where available, otherwise GA 1-second DEM-H corrected to LiDAR). Domains come from DWER WRIMS groundwater resources (DWER-084) and, on the Geraldton sheet, the DWER HB1 aquifer map, whose depth classes also anchor the surface where no bore lies within 4 km. A further ${(IDX.n_text||0).toLocaleString()} undated water-level records were taken from DWER site comments at bores with no measured level ("water level: surface", quoted SWLs; QC as for measured bores) and used in the surface on the coastal plain and basement; on the northern Perth Basin uplands and Midwest basins they follow the shallow-bore rule. Driller notes and log descriptions (water struck, dry holes, first wet interval, flowing/deep bores) are shown as reference records only. Confined/deep heads, nested deeper piezometers and artesian bores are excluded; ${sum('n_shallow').toLocaleString()} shallow (&lt;10 m) bores on the uplands and basement are shown as shallow/perched records instead. "Highest since 2000" adds the kriged difference between each bore's highest level since 2000 and its highest ever level.</p>
 ${tbl('sw','South-west model')}${tbl('mw','Midwest model')}${tbl('me','Midwest east model')}${tbl('gn','Goldfields north model')}${tbl('gf','Goldfields-Esperance model')}${tbl('ga','Gascoyne model')}${tbl('mu','Murchison–Earaheedy model')}${tbl('ps','Pilbara south model')}${tbl('pw','Pilbara west (Ashburton) model')}${tbl('np','North Pilbara–Canning model')}${tbl('npn','Broome–Pender model')}${tbl('e1','South-east coast model (new)')}${tbl('e2','Nullarbor–Great Victoria model (new)')}${tbl('e3','Great Victoria Desert model (new)')}${tbl('e4','Gibson Desert model (new)')}${tbl('e5','Great Sandy Desert model (new)')}${tbl('e6','Kimberley south model (new)')}${tbl('e7','Kimberley model (new)')}${tbl('e8','Kimberley north model (new)')}
 <p>The map opens on a coarse copy of every sheet (about 680 m cells, sharpening to about 340 m as you zoom in), then loads rivers, roads, localities and bores, then the full-detail sheets, nearest the view first. Sheets are kept in your browser until the next model version, so later visits open without downloading them again. The hillshade is drawn in the browser from the model ground levels. The web map shows the model at about 85 m cells for speed; the QGIS package and GeoDesk hold the full 30 m grids. Errors are 10-fold cross-validation of watertable elevation at bores ("typical" = median absolute error). Least reliable: the Hamersley Basin iron-ore ranges (deep, variable water in banded iron formation), mine dewatering areas, the Perth Basin uplands (Dandaragan/Gingin/Arrowsmith and Blackwood plateaus), where the watertable is deep and bores sparse, and the Collie Basin (mine dewatering). Perched water above the regional watertable is common on clay and laterite: pink dots are WML test holes from the job archive (job details withheld): bright pink where water was logged, pale pink for wet soil only, white for no groundwater to the depth drilled, grey where water was not recorded; urban drainage is not modelled. In Perth–Peel, DWER's Perth Groundwater Map is the official reference. Regional screening only: confirm groundwater on site.</p>
 <p>Sources: Bureau of Meteorology Australian Groundwater Explorer (NGIS v1.9.0; DWER data); DWER-145, DWER-084, Landgate localities and Landgate Roads (Simplified) LGATE-195 (SLIP); DWER Hydrography Linear (Hierarchy) DWER-031 (SLIP); Department of Water (2017) HB1 Northern Perth Basin; Geoscience Australia DEM-H and 5 m LiDAR DEM (CC BY 4.0).</p>`;
 await ensureFull();let _ft;map.on('moveend',()=>{clearTimeout(_ft);_ft=setTimeout(ensureFull,600)});}

let _bt;map.on('moveend',()=>{cancelAnimationFrame(_bt);_bt=requestAnimationFrame(drawBores)});['#bWT','#bSH','#bNW','#bNT','#bWP'].forEach(s=>$(s).addEventListener('change',drawBores));
map.on('click',e=>query(e.latlng));
$('#mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setMode(b.dataset.m)});
function setMode(m){mode=m;document.querySelectorAll('#mode button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===m));renderAll();writeHash()}
document.querySelectorAll('#basemaps input').forEach(i=>i.addEventListener('change',()=>setBase(i.value)));
['#base','#sep'].forEach(s=>$(s).addEventListener('change',()=>{if(mode==='sse')renderAll();else legend();if(last)query(last.ll,last.label);writeHash()}));
// opacity on the whole layer, not each sheet image: overlapping sheet edges then join without seams
const setOp=()=>map.getPane('model').style.opacity=map.getPane('smooth').style.opacity=$('#op').value;setOp();map.getPane('hill').style.opacity=.5;
$('#op').addEventListener('input',setOp);
function go(){const t=$('#q').value.trim();if(!t)return;const P=window._places||[];
 const ZRE=/\b(?:mga|zone|z)\s*(49|50|51|52)\b/i;let zm=t.match(ZRE)?.[1];const nums=t.replace(ZRE,'').match(/-?\d+(\.\d+)?/g)?.map(Number);
 if(nums?.length>=2&&!/[a-z]{3,}/i.test(t.replace(/\b(?:mga|zone|z)\s*(49|50|51|52)\b/ig,'').replace(/\b(?:mga|zone)\b/ig,''))){let n=nums,ll;
  if(n.length===3&&!zm&&[49,50,51,52].includes(n[0])&&Math.abs(n[1])>1000&&Math.abs(n[2])>1000){zm=n[0];n=n.slice(1)}   // "50 392073 6464315"
  let [a,b]=n;
  if(Math.abs(a)>1000&&Math.abs(b)>1000){if(a>b)[a,b]=[b,a];const [lo,la]=proj4('MGA'+(zm||50),'WGS84',[a,b]);ll=L.latLng(la,lo)}
  else{const h=t.toUpperCase().match(/[NSEW]/g)||[];if(Math.abs(a)>90||(h[0]==='E'||h[0]==='W'))[a,b]=[b,a];if(/S/.test(h.join(''))&&a>0)a=-a;if(/W/.test(h.join(''))&&b>0)b=-b;
   if(Math.abs(a)>90||Math.abs(b)>180){openPanel();rescueReq();$('#out').innerHTML=`<div class="empty"><b>“${esc(t)}” is not a valid position</b>Latitude must be between -90 and 90 and longitude between -180 and 180 (WA is about -14 to -35 latitude, 113 to 129 longitude). For MGA give easting then northing, e.g. 392073 6464315 or Z51 356939 6594156.</div>`;$('#near').innerHTML='';return}
   ll=L.latLng(a,b)}
  map.setView(ll,Math.max(map.getZoom(),13));query(ll,t);return}
 const lt=t.toLowerCase().replace(/^mt\.?\s/,'mount '),p=P.find(x=>x[0].toLowerCase()===lt)||P.find(x=>x[0].toLowerCase().startsWith(lt));
 const addrLike=/\d/.test(t)&&/[a-z]{3,}/i.test(t);
 if(p&&!addrLike){const ll=L.latLng(p[1],p[2]);map.setView(ll,13);query(ll,p[0]);return}
 addressSearch(t).then(r=>{if(r){map.setView(r.ll,16);query(r.ll,r.label);if(r.note)$('#out .place').insertAdjacentHTML('beforeend',`<span class="sub refine" style="display:block">${esc(r.note)}</span>`)}
  else if(p){const ll=L.latLng(p[1],p[2]);map.setView(ll,13);query(ll,p[0])}
  else{openPanel();rescueReq();$('#out').innerHTML=`<div class="empty"><b>No match for “${esc(t)}”</b>Try a street address with the town (12 Austral Tce Katanning), a town or locality, latitude and longitude (-33.69 117.55), or MGA50 easting and northing (553600 6272600). Lot numbers can't be searched.</div>`;$('#near').innerHTML=''}})}
// street addresses: OpenStreetMap Nominatim (ODbL; light use, one request per search). Lot numbers are not in any free dataset.
async function addressSearch(t){const lot=/\blot\s*\d+[a-z]?\b/i.test(t),q=t.replace(/\blot\s*\d+[a-z]?\b,?/i,'').trim();
 const prev=$('#status').textContent;$('#status').textContent='Searching addresses…';
 try{const u='https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=au&viewbox=112.5,-13.5,129.1,-35.3&bounded=1&q='+encodeURIComponent(q+(/western australia|\bwa\b/i.test(q)?'':', Western Australia'));
  const r=await fetch(u,{headers:{'Accept-Language':'en-AU'}});if(!r.ok)throw 0;const a=await r.json();if(!a.length)return null;
  const x=a.find(y=>y.address?.house_number)||a[0],A=x.address||{},num=(q.match(/^\s*(\d+[a-z]?(?:[-\/]\d+[a-z]?)?)\s/i)||[])[1];
  const label=[A.house_number?A.house_number+' ':'',A.road||x.name||'',', ',A.suburb||A.town||A.village||A.city||A.hamlet||A.locality||''].join('').replace(/^, |, $/,'')||x.display_name;
  let note='';if(lot)note='Lot numbers can\'t be searched; located by street. ';if(num&&!A.house_number)note+=`House number ${num} isn't mapped in OpenStreetMap: the pin is on the street. Move it by tapping the site on the map.`;
  return{ll:L.latLng(+x.lat,+x.lon),label:(num&&!A.house_number?num+' ':'')+label,note:note.trim()}}
 catch(e){return null}finally{if($('#status').textContent==='Searching addresses…')$('#status').textContent=prev}}
$('#go').addEventListener('click',go);$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();$('#q').blur()}});
map.zoomControl.setPosition('bottomright');
const lb=$('#layersBtn'),ly=$('#layers'),setLy=o=>{ly.hidden=!o;lb.setAttribute('aria-expanded',o)};
lb.addEventListener('click',e=>{e.stopPropagation();setLy(ly.hidden)});
document.addEventListener('click',e=>{if(!ly.hidden&&!ly.contains(e.target))setLy(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setLy(false)});
$('#grip').addEventListener('click',()=>$('#panel').classList.toggle('open'));
map.on('dragstart',()=>{if(isPhone())$('#panel').classList.remove('open')});
// ---------- SLIP overlays and desktop-study lookups ----------
// Layer list as GeoDesk v11 (data_sources.py and map_images.py), checked against the live SLIP services on 13 Dec 2026.
// Every query asks for all fields (outFields=*): two GeoDesk layers (500K bedrock, 1% AEP floodway) now reject the old field lists.

// locality boundaries: drawn live from Landgate Localities (LGATE-234) for the area in view, simplified to about one screen pixel,
// so the lines follow the same roads and creeks as the base map at every zoom (a bundled, pre-simplified file drifted by tens of metres)
function locBoundaries(){const lay=window._locLay=L.geoJSON(null,{pane:'loc',style:{color:'#444',weight:.7,fill:false,opacity:.75},interactive:false});let tok=0,tm=null;
 const load=async()=>{if(!$('#lLoc').checked||map.getZoom()<10){lay.remove();return}lay.addTo(map);const t=++tok,b=map.getBounds().pad(.2),px=(b.getEast()-b.getWest())/map.getSize().x;
  const p=new URLSearchParams({geometry:[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()].map(v=>v.toFixed(5)).join(','),geometryType:'esriGeometryEnvelope',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:'name',returnGeometry:'true',outSR:'4326',maxAllowableOffset:(px*.8).toFixed(6),geometryPrecision:'6',f:'geojson'});
  try{const r=await fetch('https://public-services.slip.wa.gov.au/public/rest/services/SLIP_Public_Services/Boundaries/MapServer/16/query',{method:'POST',body:p});const g=await r.json();if(t!==tok)return;lay.clearLayers();lay.addData(g)}catch(e){console.warn('localities',e)}};
 const q=()=>{clearTimeout(tm);tm=setTimeout(load,250)};map.on('moveend',q);$('#lLoc').addEventListener('change',load);load()}
