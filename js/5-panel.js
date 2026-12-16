// WA groundwater screening: panel (part 5 of 6). Loaded in order by index.html; all parts share one global scope.
const _lm={},layerMeta=(svc,id)=>_lm[svc+'/'+id]??=fetch(`${SLIPB}${svc}/MapServer/${id}?f=json`).then(r=>r.json()).catch(()=>({}));
const KEYF={ten:['fmt_tenid','type','tenstatus','holder1','holder2'],tdead:['fmt_tenid','type','tenstatus','holder1'],reg:['regcode','narrative'],mdx:['site_title','site_type_','site_stage','site_commo'],wmx:['anumber','report_year','operator','title'],brm50:['description','brm'],brm200:['description','brm'],brm100:['description','rsbrm'],gbs:['suitbty'],iron:['risk'],fhx:['hyd_name','ext_type','location','start_date'],catm:['catch_name','basin_name','management'],gwr:['aquifer','area_name','subarea','allocationplan'],lin:['feature','name'],lqp:['decode'],lqm:['decode'],lqsw:['decode'],lqrd:['decode'],lqc:['decode'],lqss:['decode'],lqsa:['decode'],lqua:['decode'],lqar:['decode'],lqal:['decode'],im_hap:['name','year_of_photography','scale','film_type','number_of_frames','date_start'],g250:['sheet_name','number_','edition'],gcz:['unitname','code','descriptn'],gbr:['unitname','code','descriptn'],s250:['sheet_name','number_'],s50:['sheet_name','sheet_numb'],dh:['holeid','holetype','maxdepth','operator'],
 wasg:['wasg_decode','muwasgs_p1','mu_symbol'],sl:['mu_name','mu_symbol','mu_sum_des'],sys:['mu_name','mu_sum_des'],szn:['mu_name'],ssite:['unique_id','map_unit'],ass:['risk_category','risk_class'],dtgw:['contour'],
 wis:['site_ref','site_name','site_type','tot_construct_depth_mbgl'],sal:['tds_mg_l_'],riwi:['name','status'],pdw:['name','priority'],whpz:['name','priority'],fl:['ext_type','hyd_name','hydronym','location'],flp:['fldlvl_100','location'],
 lps:['zone','scheme_nam','scheme_no'],spp:['feature_type','layer'],bpa:['designation','planningarea'],ach:['name','ach_identifier','place_type','place_status'],achp:['name'],csd:['classification','css_site_id','plan_lot_number'],cad:['road_number_1','road_name','road_type','locality','land_id'],
 sewd:['sd_number','sd_name'],pdw2:['name','priority','label'],whp2:['name','priority','label']};
LQL.forEach(q=>KEYF['lq'+q[1]]=['decode']);SWL.forEach(o=>KEYF[o[0]]??=['name']);
const LBL={code:'Code',descriptn:'Description',unitname:'Unit',mu_symbol:'Map unit',mu_name:'Name',mu_sum_des:'Description',muwasgs_p1:'Share of map unit (%)',wasg_decode:'WA Soil Group',site_ref:'Site',site_name:'Name',site_type:'Type',tot_construct_depth_mbgl:'Construction depth (m)',
 zone:'Zone',scheme_nam:'Scheme',scheme_no:'Scheme no.',designation:'Designation',planningarea:'Planning area',risk_category:'Risk',risk_class:'Class',tds_mg_l_:'TDS (mg/L)',name:'Name',status:'Status',priority:'Priority',ext_type:'Extent',hyd_name:'Waterway',hydronym:'Area',location:'Location',
 fldlvl_100:'1% AEP level (m AHD)',ach_identifier:'ID',place_type:'Type',place_status:'Status',classification:'Classification',css_site_id:'Site ID',plan_lot_number:'Lot',holeid:'Hole',holetype:'Type',maxdepth:'Depth (m)',operator:'Operator',contour:'Depth to groundwater (m)',
 sheet_name:'Sheet',number_:'Number',sheet_numb:'Number',edition:'Edition',decode:'Rating',sd_number:'District',sd_name:'Name',feature_type:'Feature',unique_id:'Site',map_unit:'Map unit',agefrom:'Age from',ageto:'Age to'};
const cap1_=x=>x?x[0].toUpperCase()+x.slice(1).toLowerCase():x;
const tc_=x=>/[a-z]/.test(x)||/\d/.test(x)||x.length<4?x:x.toLowerCase().replace(/\b([a-z])/g,c=>c.toUpperCase()).replace(/\b(Of|And|The|To|In)\b/g,w=>w.toLowerCase());
const SKIPF=/^(objectid|id|gid|shape|st_area|st_perimeter|globalid|ufi|.*_date|crt_|dev_by|cap_|data_srce|srce_id)/;
let _idTok=0;
async function identifyAt(ll,ids,lot){const z=map.getZoom(),tol=Math.max(5,Math.round(10*40075016*Math.cos(ll.lat*Math.PI/180)/(256*2**z)));
 const jobs=[];for(const id of ids){const o=typeof id==='object'?id:ALL.find(x=>x[0]===id);if(!o)continue;if(id==='g250')jobs.push([o,'Industry_and_Mining',40]);else if(id==='cad')jobs.push([o,'Places_and_Addresses',4]);else for(const l of o[4].split(','))jobs.push([o,o[3],+l])}
 return Promise.all(jobs.map(async([o,svc,lid])=>{const m=await layerMeta(svc,lid),thin=/Point|Polyline/.test(m.geometryType||'');
  const q={...geomParams(ll,lot),spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:'false',resultRecordCount:'5'};
  if(thin&&!lot){q.distance=tol;q.units='esriSRUnit_Meter'}
  try{const d=await slipPost(svc,lid,q,20000);return{o,m,lid,feats:(d.features||[]).map(f=>{const a={};for(const k in f.attributes)a[k.toLowerCase()]=f.attributes[k];return a})}}
  catch(e){return{o,m,lid,feats:[],failed:true}}}))}
function featHTML(id,m,a){const F={};for(const f of m.fields||[])F[f.name.toLowerCase()]=f;
 const val=k=>{let x=a[k];if(x==null)return'';x=String(x).trim();if(!x||x==='N/A'||x==='0'&&k==='scheme_no')return'';if(F[k]?.type==='esriFieldTypeDate'&&/^\d+$/.test(x))return new Date(+x).toLocaleDateString('en-AU');return tc_(x)};
 if(id==='ach'&&/^y/i.test(val('culturally_sensitive')))a={...a,name:'(culturally sensitive, not shown)'};
 let keys=(KEYF[id]||[]).filter(k=>k in a);if(!keys.length){const d=(m.displayField||'').toLowerCase();keys=[d,...Object.keys(a).filter(k=>k!==d&&!SKIPF.test(k))].filter(k=>k&&val(k)).slice(0,4)}
 if(id==='cad'){const ad=[a.road_number_1,tc_(String(a.road_name??'').trim()),cap1_(String(a.road_type??'').trim())].map(x=>String(x??'').trim()).filter(Boolean).join(' ');return`<div class="f"><b>${esc([ad,tc_(String(a.locality??'').trim())].filter(Boolean).join(', ')||'Lot')}</b>${a.land_id?` <span>· land ID ${esc(a.land_id)}</span>`:''}</div>`}
 const nrm=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,''),hd=nrm((ALL.find(o=>o[0]===id)||[])[2]||'');
 const vs=keys.map(k=>[k,val(k)]).filter(x=>x[1]&&!(isSw(id)&&(hd.startsWith(nrm(x[1]))||nrm(x[1]).startsWith(hd))));if(!vs.length)return'<div class="f">Mapped at this point</div>';
 const al=k=>{if(LBL[k])return LBL[k];const t=F[k]?.alias||k;const u=(t===k||t===t.toUpperCase()?k.replace(/_/g,' '):t).toLowerCase();return u[0].toUpperCase()+u.slice(1)};
 const lk=id==='im_hap'&&a.flight_diagram?`<br>${ext(String(a.flight_diagram),'Flight diagram')}`:id==='wis'&&a.site_ref?`<br>${ext(wirURL(a.site_ref),'DWER site report')}`:id==='dh'&&a.anumber?`<br>${ext(wamexURL(a.anumber),'WAMEX report A'+String(a.anumber).replace(/^A/i,''))}`:(id==='s250'||id==='g250')&&a.sheet_name?`<br>${ext(sheetURL(tc_(a.sheet_name)),'Find this map sheet (data.wa.gov.au)')}`:'';
 return`<div class="f"><b>${esc(vs[0][1])}</b>${vs.slice(1).map(([k,x])=>`<br><span>${esc(al(k))}:</span> ${esc(x.length>220?x.slice(0,220)+'…':x)}`).join('')}${lk}</div>`}
async function viewPanel(ll,label){rescueReq();const tok=++_idTok,lotP=LOTMODE?getLot(ll):null,v=last?.v,Z=mgaZ(ll.lng),[E,N]=proj4('WGS84','MGA'+Z,[ll.lng,ll.lat]),e=v?err(v.dom,v.block):null;
 const ids=VIEW==='swra'?SWL.map(o=>o[0]):[...OVON].filter(id=>!isSw(id)).concat(imgIdTargets());
 $('#out').innerHTML=`<p class="place"><b>${esc(label||`${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`)}</b>${label?`${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)} · `:''}MGA${Z} ${E.toFixed(0)} E ${N.toFixed(0)} N</p>
  <label class="lotsw"><input type="checkbox" id="lotOn"${LOTMODE?' checked':''}> Use the whole lot</label><p class="sub" id="lotInfo"${LOTMODE?'':' hidden'}>Finding the lot…</p>
  <h2 style="margin-top:14px">${VIEW==='swra'?'SPP 2.9 Water':'Mapped'} ${LOTMODE?'on this lot':'at this point'}</h2>${VIEW==='swra'?'<div class="swl" id="swv"><p class="sub">Looking up…</p></div>':''}<div class="idl" id="idl"${VIEW==='swra'?' hidden':''}>${ids.length?'<p class="sub">Looking up…</p>':`<p class="sub">Turn on SLIP layers in Layers to see what they map here, or generate the desktop study, which checks all ${QL.length} layers at once.</p>`}</div>
  ${v?`<dl class="kv"><dt>Modelled highest groundwater</dt><dd>${v.dmin.toFixed(1)} m below ground</dd><dd class="sub" style="grid-column:1/-1;font-weight:400;margin-top:-2px">±${e.medae.toFixed(1)} m typical model error · ${(v.ground-v.dmin).toFixed(1)} m AHD · ${esc(MODELV())}</dd></dl>`:''}
  ${VIEW==='desk'?`<h2 style="margin-top:14px">Key findings ${LOTMODE?'for the lot':'at this point'}</h2><div class="swl" id="keyf"><p class="sub">Checking…</p></div>`:`<h2 style="margin-top:14px">Distances ${LOTMODE?'from the lot':'from the site'}</h2><div class="swl" id="dist"><p class="sub">Measuring…</p></div>`}
  ${genHTML(VIEW==='swra'?'sse':'desk',false)}`;
 $('#lotOn').onchange=e=>{LOTMODE=e.target.checked;if(!LOTMODE){LOTSEL=null;drawLot()}writeHash();viewPanel(ll,label)};$('#rpSse').onclick=()=>openReport('sse');
 $('#rpDesk').onclick=()=>openReport('desk');$('#rpOpen').onclick=()=>openReport('gw');if(!v){$('#rpOpen').disabled=$('#rpDesk').disabled=$('#rpSse').disabled=true}
 $('#link').onclick=()=>{writeHash();navigator.clipboard.writeText(location.href).then(()=>$('#link').textContent='Link copied',()=>prompt('Copy this link',location.href))};
 let lot=null;if(lotP){lot=await lotP;if(tok!==_idTok)return;LOTSEL=lot;drawLot();const li=$('#lotInfo');if(li)li.textContent=lot?`${lot.address||'Lot'}${lot.lot_number?` (Lot ${lot.lot_number})`:''} · ${lot.area.toLocaleString('en-AU')} m²`:'No lot found at this point; using the point.'}
 if(VIEW==='desk')setTimeout(()=>{if(tok===_idTok&&VIEW==='desk')cachedStudy(ll,lot).catch(()=>{})},1500);
 if(VIEW==='desk')keyFindings(ll,lot).then(h=>{if(tok===_idTok&&$('#keyf'))$('#keyf').innerHTML=h}).catch(()=>{$('#keyf')&&($('#keyf').innerHTML='<p class="sub">Key findings could not be checked. Tap the map again.</p>')});
 else runDistances(ll,lot).then(D=>{if(tok!==_idTok||!$('#dist'))return;$('#dist').innerHTML=distRows(D,!!lot).map(([l,d,i])=>`<div><span>${esc(l)}</span><b>${esc(d)}</b>${i?` <i>· ${esc(i)}</i>`:''}</div>`).join('')}).catch(()=>{$('#dist')&&($('#dist').innerHTML='<p class="sub">Distances could not be measured. Tap the map again.</p>')});
 if(!ids.length)return;const R_=await identifyAt(ll,ids,lot);if(tok!==_idTok||!$('#idl'))return;
 const hits=R_.filter(r=>r.feats.length),fail=R_.filter(r=>r.failed),by=new Map();for(const r of hits){const k=r.o[0];if(!by.has(k))by.set(k,{o:r.o,rows:[]});by.get(k).rows.push(...r.feats.map(a=>featHTML(k,r.m,a)))}
 const extra=await localHits(ll);$('#idl').innerHTML=extra+(by.size||extra?[...by.values()].map(({o,rows})=>`<h3>${esc(o[2])}</h3>${[...new Set(rows)].slice(0,4).join('')}`).join(''):`<p class="sub">${VIEW==='swra'?'None of the SPP 2.9 Water layers is mapped at this point.':'None of the layers you have on is mapped at this point.'}</p>`)
  +(VIEW==='desk'&&ids.length<ALL.length?`<p class="sub">Only layers that are on are checked${ids.length?` (${[...new Set(ids)].length})`:''}.</p>`:'')+(fail.length?`<p class="sub">Could not check: ${esc([...new Set(fail.map(r=>r.o[2]))].join(', '))}. Try again.</p>`:'');
 if(VIEW==='swra'){const hit=id=>hits.find(r=>r.o[0]===id),sw=hits.filter(r=>/^sw[a-i]$/.test(r.o[0])).map(r=>r.o[2]),pd=hit('pdw2'),wh=hit('whp2'),sd=hit('sewd'),no=t=>`<i>Not within a mapped ${t}</i>`;
  const row=(t,v)=>`<div><span>${t}</span>${v}</div>`,nm=x=>esc(tc_(String(x??'').trim()));
  $('#swv').innerHTML=row('Sensitive water resource area',sw.length?sw.map(x=>`<b>${esc(x)}</b>`).join('<br>'):no('sensitive water resource area'))
   +row('Public drinking water source area',pd?`<b>${nm(pd.feats[0].name)}</b>${pd.feats[0].priority?` (${esc(pd.feats[0].priority)})`:''}`:no('public drinking water source area'))
   +row('Wellhead protection zone',wh?`<b>${nm(wh.feats[0].name)||'Mapped here'}</b>`:no('wellhead protection zone'))
   +(hit('phc')?row('Catchment','<b>Peel-Harvey Coastal Plain</b>'):'')+(hit('scd')?row('Swan Canning','<b>Development Control Area</b>'):'')
   +row('Water Corporation sewer district',sd?`<b>${esc(sd.feats[0].sd_number||'')} ${nm(sd.feats[0].sd_name)}</b>`:no('Water Corporation sewer district'));
  if(fail.length)$('#swv').insertAdjacentHTML('beforeend',`<p class="sub">Could not check: ${esc([...new Set(fail.map(r=>r.o[2]))].join(', '))}. Tap the map again.</p>`)}}
// ---------- distances, whole-lot mode, links out ----------
const XYF=o=>{const kx=111320*Math.cos(o.lat*Math.PI/180),ky=110574;return(lon,lat)=>[(lon-o.lng)*kx,(lat-o.lat)*ky]};
const segD=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;let t=L2?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2:0;t=t<0?0:t>1?1:t;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
const pip=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const inRings=(p,R)=>{let c=false;for(const r of R)if(pip(p,r))c=!c;return c};
function geomParts(g,f){const P=[],S=[],R=[];if(g.x!=null)P.push(f(g.x,g.y));for(const q of g.points||[])P.push(f(q[0],q[1]));
 for(const path of g.paths||[]){const a=path.map(q=>f(q[0],q[1]));for(let i=1;i<a.length;i++)S.push([a[i-1],a[i]])}
 if(g.rings){const rs=g.rings.map(r=>r.map(q=>f(q[0],q[1])));R.push(rs);for(const a of rs){for(let i=1;i<a.length;i++)S.push([a[i-1],a[i]]);P.push(...a)}}return{P,S,R}}
function makeSite(ll,lot){const f=XYF(ll),s={f,ll,lot:null};if(lot?.rings){const rings=lot.rings.map(r=>r.map(q=>f(q[0],q[1])));const segs=[];for(const a of rings)for(let i=1;i<a.length;i++)segs.push([a[i-1],a[i]]);s.lot={rings,segs,verts:rings.flat()}}return s}
function siteDist(site,g){const{P,S,R}=geomParts(g,site.f);
 if(!site.lot){const p=[0,0];for(const rs of R)if(inRings(p,rs))return 0;let d=Infinity;for(const q of P)d=Math.min(d,Math.hypot(q[0],q[1]));for(const[a,b]of S)d=Math.min(d,segD(p,a,b));return d}
 const Lt=site.lot;for(const q of P)if(inRings(q,Lt.rings))return 0;for(const[a]of S)if(inRings(a,Lt.rings))return 0;for(const rs of R)for(const v of Lt.verts)if(inRings(v,rs))return 0;
 let d=Infinity;for(const q of P)for(const[a,b]of Lt.segs)d=Math.min(d,segD(q,a,b));for(const v of Lt.verts)for(const[a,b]of S)d=Math.min(d,segD(v,a,b));return d}
// query geometry: the point, or the lot polygon (thinned to <= 80 vertices) when the whole lot is used
function geomParams(ll,lot){if(!lot?.rings)return{geometry:`${ll.lng.toFixed(6)},${ll.lat.toFixed(6)}`,geometryType:'esriGeometryPoint',inSR:'4326'};
 const rings=lot.rings.map(r=>{const k=Math.max(1,Math.ceil(r.length/80));const t=r.filter((_,i)=>i%k===0);t.push(r[r.length-1]);return t.map(q=>[+q[0].toFixed(6),+q[1].toFixed(6)])});
 return{geometry:JSON.stringify({rings,spatialReference:{wkid:4326}}),geometryType:'esriGeometryPolygon',inSR:'4326'}}
async function slipPost(svc,id,params,timeout=25000){let err='';for(let t=0;t<2;t++){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),timeout);
  try{const r=await fetch(`${SLIPB}${svc}/MapServer/${id}/query`,{method:'POST',body:new URLSearchParams({f:'json',...params}),signal:ac.signal});if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();if(d.error)throw new Error(d.error.message||'query error');return d}
  catch(e){err=e.name==='AbortError'?'timed out':String(e.message||e)}finally{clearTimeout(tm)}}throw new Error(err)}
const lowA=a=>{const o={};for(const k in a)o[k.toLowerCase()]=a[k];return o};
const DIST=[   // [key, label, service, layers, search radius m, source, keep(attrs), describe(attrs)]
 ['wc','Watercourse','Water',[7],1000,'DWER Hydrography Linear (DWER-031)',a=>!/coast/i.test(a.hyd_type||''),a=>[a.hyd_name&&a.hyd_name!=='N/A'?tc_(a.hyd_name):'',a.hyd_type]],
 ['wet','Wetland','Environment',[10,12,13,14,15,16,41,44,45,46,9],1000,'DBCA geomorphic wetlands (DBCA-013 to 019, 040, 043, 044), DIWA (DBCA-045), Ramsar (DBCA-010)',null,
  a=>[a.wgs_wetlandname?tc_(a.wgs_wetlandname):a.diw_name||a.name||'',a.wgs_wetlandclassification||a.wgs_wetlands_classification||a.diw_diwa_type||'',a.wgs_wetlandmanagementcategory||a.wgs_management_category||'']],
 ['sewg','Sewer gravity main','Infrastructure_and_Utilities',[17],500,'Water Corporation Sewer Gravity Pipe (WCORP-068)'],
 ['sewp','Sewer pressure main','Infrastructure_and_Utilities',[18],500,'Water Corporation Sewer Pressure Main (WCORP-069)'],
 ['wcb','Water Corporation bore','Infrastructure_and_Utilities',[9],2000,'Water Corporation Water Bore (WCORP-073)',null,a=>[a.well_function?tc_(a.well_function):'']],
 ['dws','DWER water information site','Water',[61],2000,'DWER Water Information Sites (DWER-145)',null,a=>[a.site_ref,a.site_type]],
 ['wm','Scheme water meter','Infrastructure_and_Utilities',[0],100,'Water Corporation Water Meter (WCORP-006)']];
// coast: Landgate Coastline (LGATE-070) is land polygons, so "within r m" is tested as "a circle of radius r is not wholly on land"
async function coastWithin(ll){const ring=r=>{const dy=r/110574,dx=r/(111320*Math.cos(ll.lat*Math.PI/180));return Array.from({length:33},(_,a)=>[+(ll.lng+dx*Math.cos(a*Math.PI/16)).toFixed(6),+(ll.lat+dy*Math.sin(a*Math.PI/16)).toFixed(6)])};
 const on=async r=>(await slipPost('Boundaries',28,{geometry:JSON.stringify({rings:[ring(r)],spatialReference:{wkid:4326}}),geometryType:'esriGeometryPolygon',inSR:'4326',spatialRel:'esriSpatialRelWithin',returnCountOnly:'true'})).count>0;
 if(await on(2000))return{within:null,searched:2000};let w=2000;for(const r of [1000,500,250,100]){if(await on(r))return{within:w,searched:2000};w=r}return{within:100,searched:2000}}
async function runDistances(ll,lot){const site=makeSite(ll,lot),out={};
 await Promise.all(DIST.map(async([k,lab,svc,ids,rad,src,keep,desc])=>{const res={label:lab,searched:rad,src,d:null,info:'',n:0,failed:false,within40:0};
  await Promise.all(ids.map(async id=>{try{const d=await slipPost(svc,id,{...geomParams(ll,lot),spatialRel:'esriSpatialRelIntersects',distance:rad,units:'esriSRUnit_Meter',outFields:'*',returnGeometry:'true',outSR:'4326',maxAllowableOffset:'0.00002',resultRecordCount:'200'});
   for(const f of d.features||[]){const a=lowA(f.attributes);if(keep&&!keep(a))continue;const dd=siteDist(site,f.geometry);if(!isFinite(dd))continue;res.n++;if(dd<=40)res.within40++;
    if(res.d==null||dd<res.d){res.d=dd;res.attrs=a;res.info=desc?desc(a).filter(x=>x&&String(x).trim()&&!/^(n\/a|unknown|null)$/i.test(String(x).trim())).map(String).join(', '):''}}}catch(e){res.failed=true}}));
  out[k]=res}).concat([coastWithin(lot?.centroid||ll).then(c=>{out.coast={label:'Coastline',src:'Landgate Coastline (LGATE-070), generalised',...c}}).catch(()=>{out.coast={label:'Coastline',failed:true}})]));
 return out}
const fmtDist=(r,lotOn)=>!r||r.failed?'Could not check':r.label==='Coastline'?(r.within==null?`More than ${r.searched.toLocaleString('en-AU')} m`:`Within ${r.within.toLocaleString('en-AU')} m`):
 r.d==null?`None within ${r.searched.toLocaleString('en-AU')} m`:r.d<1?(lotOn?'Within or touching the lot':'At the site'):`${Math.round(r.d).toLocaleString('en-AU')} m`;
const distRows=(D,lotOn)=>['wc','wet','coast','sewg','sewp','wm','wcb','dws'].filter(k=>D[k]).map(k=>{const r=D[k];return[r.label,fmtDist(r,lotOn),r.info||'',r.src||'']});
// links out
const wirURL=ref=>`https://wir.water.wa.gov.au/_vti_bin/oawi/ReportService.svc/SiteReport/${btoa(String(ref)+':SiteDetails')}`;
const wamexURL=a=>`https://wamex.dmp.wa.gov.au/WAMEX/ExternalTool/CreateReportAbstractDialog?aNumber=${String(a).replace(/^A/i,'')}`;
const sheetURL=n=>`https://catalogue.data.wa.gov.au/dataset?q=${encodeURIComponent('1:250,000 Geological series map '+n)}`;
const ext=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`;
// whole-lot mode
let LOTMODE=true,LOTSEL=null,LOTL=null;   // whole lot by default; the panel switch turns it off (lot=0 in the link)
const lotHas=(lot,ll)=>inRings([ll.lng,ll.lat],lot.rings);
async function getLot(ll){try{const d=await slipPost('Places_and_Addresses',4,{geometry:`${ll.lng.toFixed(6)},${ll.lat.toFixed(6)}`,geometryType:'esriGeometryPoint',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:'true',outSR:'4326',resultRecordCount:'2'});
  const f=d.features?.[0];if(!f?.geometry?.rings)return null;const a=lowA(f.attributes),rings=f.geometry.rings,Z='MGA'+mgaZ(ll.lng);
  const area=Math.abs(rings.reduce((t,ring)=>{const p=ring.map(q=>proj4('WGS84',Z,q));let A=0;for(let i=0,j=p.length-1;i<p.length;j=i++)A+=(p[j][0]+p[i][0])*(p[j][1]-p[i][1]);return t+A/2},0));
  const big=rings.reduce((m,r)=>r.length>m.length?r:m,[]),c=big.reduce((s,q)=>[s[0]+q[0]/big.length,s[1]+q[1]/big.length],[0,0]);
  return{rings,land_id:String(a.land_id??''),address:[[a.road_number_1,tc_(String(a.road_name??'').trim()),cap1_(String(a.road_type??'').trim())].map(x=>String(x??'').trim()).filter(Boolean).join(' '),tc_(String(a.locality??'').trim())].filter(Boolean).join(', '),lot_number:String(a.lot_number??'').trim(),area:Math.round(area),centroid:L.latLng(c[1],c[0])}}catch(e){return null}}
function drawLot(){LOTL?.remove();LOTL=null;if(LOTMODE&&LOTSEL&&VIEW!=='wt')LOTL=L.polygon(LOTSEL.rings.map(r=>r.map(q=>[q[1],q[0]])),{color:'#141413',weight:2.5,dashArray:'6 4',fill:true,fillOpacity:.06,interactive:false}).addTo(map)}

// ---------- climate: SILO DataDrill gridded daily rain and Class A pan evaporation, averaged by month over 1991–2020 ----------
const SILO_EMAIL='Jnoble@wml.com.au';
async function siloClimate(ll){const lat=(Math.round(ll.lat/.05)*.05).toFixed(2),lon=(Math.round(ll.lng/.05)*.05).toFixed(2);
 const u='https://www.longpaddock.qld.gov.au/cgi-bin/silo/DataDrillDataset.php?'+new URLSearchParams({lat,lon,start:'19910101',finish:'20201231',format:'csv',comment:'RE',username:SILO_EMAIL,password:'apirequest'});
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),45000);let t;try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw new Error('HTTP '+r.status);t=await r.text()}finally{clearTimeout(tm)}
 const L_=t.split(/\r?\n/).filter(x=>x.trim()),hi=L_.findIndex(x=>/rain/i.test(x)&&x.includes(','));if(hi<0)throw new Error('unexpected SILO reply');
 const H=L_[hi].split(',').map(x=>x.trim().toLowerCase()),di=H.findIndex(x=>/date|yyyy/.test(x)),ri=H.findIndex(x=>/rain/.test(x)&&!/source/.test(x)),ei=H.findIndex(x=>/evap/.test(x)&&!/source/.test(x));
 if(di<0||ri<0)throw new Error('unexpected SILO columns');const R=new Map,E=new Map;
 for(const line of L_.slice(hi+1)){const c=line.split(','),d=(c[di]||'').replace(/-/g,'');if(d.length<8)continue;const k=d.slice(0,6),r=+c[ri],e=ei>=0?+c[ei]:NaN;if(isFinite(r))R.set(k,(R.get(k)||0)+r);if(isFinite(e))E.set(k,(E.get(k)||0)+e)}
 const mon=M=>{const s=Array(12).fill(0),n=Array(12).fill(0);for(const[k,v]of M){const m=+k.slice(4,6)-1;s[m]+=v;n[m]++}return n.every(x=>x)?s.map((v,i)=>+(v/n[i]).toFixed(1)):null};
 const rm=mon(R),em=mon(E);if(!rm)throw new Error('no rainfall returned');return{rain_monthly:rm,evap_monthly:em,rain_annual:+rm.reduce((a,b)=>a+b,0).toFixed(1),lat,lon,years:'1991–2020'}}
// ---------- SSE desktop site assessment (port of the wml-sse-report skill's desktop_rows) ----------
const site_lot=st=>!!st.lot_used;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function sseRows(study,L_){const S=study.sections,R=study.raw,D=study.distances||{},lq=S.dpird_land_quality.qualities,so=S.soils,rows=[];
 const q=k=>lq[k]?.description||'',LOWD='Low (desktop, confirm on site)',FIELD='Rate on site';
 const NOMAP={'Landform and Drainage':'soil-landscape','Groundwater':'groundwater information','Vegetation':'native vegetation','Surface Water':'surface water','Erosion & Landslip':'land quality'},add=(feat,desc,rating,hint)=>rows.push({feat,desc:desc||`Not within a mapped ${NOMAP[feat]||feat.toLowerCase()} area.`,rating:rating||FIELD,hint:hint||''});
 {const c=study.climate;if(c&&!c.error){const rm=c.rain_monthly,top3=[...rm.keys()].sort((a,b)=>rm[b]-rm[a]).slice(0,3).sort((a,b)=>a-b),w3=+top3.reduce((t,i)=>t+rm[i],0).toFixed(1),ann=c.rain_annual,wet=top3.reduce((m,i)=>rm[i]>rm[m]?i:m,top3[0]);
   let t=`Average annual rainfall of ${ann.toFixed(1)} mm, with ${w3.toFixed(1)} mm (${(w3/ann*100).toFixed(0)}% of the annual total) falling in the three wettest months (${top3.map(i=>`${MON[i]} ${rm[i].toFixed(1)} mm`).join(', ')}) (SILO gridded data at ${c.lat}, ${c.lon}, ${c.years}).`,rt=null,basis='pan evaporation needed to compare with wettest-month rainfall';
   if(c.evap_monthly){const ev=c.evap_monthly,r_=rm[wet],e_=ev[wet];t+=` Class A pan evaporation ${Math.round(ev.reduce((a,b)=>a+b,0)).toLocaleString('en-AU')} mm/yr, ${MON[wet]} ${e_.toFixed(0)} mm (SILO).`;
    rt=r_>e_?'High (desktop, confirm on site)':r_>=.8*e_?'Moderate (desktop, confirm on site)':'Low (desktop, confirm on site)';basis=`${MON[wet]} rain ${r_.toFixed(0)} mm vs pan evaporation ${e_.toFixed(0)} mm; "approximates" taken as within 20% (WML convention)`}
   add('Climate',t,rt,basis)}
  else add('Climate',`SILO climate data could not be fetched${c?.error?` (${c.error})`:''}. Add the nearest BoM station with at least 30 years of record: average annual rainfall, and the three wettest months with their share of the annual total.`,null,'pan evaporation needed to compare with wettest-month rainfall')}
 {const b=[];if(so.map_unit_name||so.map_unit_description)b.push(`Mapped as ${[so.map_unit_name,so.map_unit&&`(${so.map_unit})`].filter(Boolean).join(' ')}${so.map_unit_description?`: ${tidy_(so.map_unit_description).replace(/\.$/,'')}`:''}`);
  if(q('site_drainage'))b.push(`site drainage potential: ${q('site_drainage')}`);if(q('waterlogging'))b.push(`waterlogging: ${q('waterlogging')}`);
  add('Landform and Drainage',b.length?b.join('; ')+' (DPIRD soil-landscape mapping, DPIRD-027 and land-quality layers).':'',null,'landform position and drainage are field ratings')}
 {const w=D.wc;if(w&&!w.failed){const near=w.d!=null&&w.d<=100;add('Watercourses',`Nearest mapped watercourse ${w.d==null?`not within ${w.searched} m`:`about ${Math.round(w.d)} m`}${w.d!=null&&w.info?` (${w.info})`:''} (DWER Hydrography Linear, DWER-031).`,near?null:LOWD,near?'within 100 m: Moderate or High depends on whether a reduced setback is supported (Guidelines s 8.7.8)':'DoH Table 6: > 100 m to water resources = Low')}
  else add('Watercourses','Watercourse distance could not be checked.',null,'check DWER-031 hydrography')}
 {const b=[];let rt=null;const dt=S.groundwater.depth_to_groundwater_m,model=L_?.v;
  if(dt){b.push(`DWER 2019 minimum depth-to-groundwater contours indicate about ${g_(dt.min)} m bgl (DWER-095)`);rt=dt.min>2?LOWD:dt.min>=0.6?'Moderate (desktop, confirm on site)':'High (desktop, confirm on site)'}
  if(model)b.push(`the WML regional groundwater model gives the highest recorded groundwater at about ${model.dmin.toFixed(1)} m bgl (typical model error ±${L_.e.medae.toFixed(1)} m)`);
  const bores=S.groundwater.bores.filter(x=>x.depth_m!=null).slice(0,4);if(bores.length)b.push('DWER water information sites within 2 km: '+bores.map(x=>`${x.name||x.id} (${x.id}, ${x.depth_m} m deep, ${x.distance_m} m away)`).join('; '));
  else if(S.groundwater.bores_nearby===0)b.push('no DWER water information sites within 2 km');
  const gs=b.join('; ');add('Groundwater',gs?gs[0].toUpperCase()+gs.slice(1)+'.':'',rt,dt?'DoH Table 6 groundwater bands applied to the DWER-095 contour value':'measure in the wettest season or use reliable nearby monitoring (Guidelines s 8.7.6)')}
 {const el=[...new Set((R['2 m Contours']?.features||[]).map(a=>num_(a.elevation_m)).filter(x=>x!=null))].sort((a,b)=>a-b),r=50;
  if(R['2 m Contours']?.success){if(el.length<=1)add('Slope',`Indicative only: ${el.length} DPIRD 2 m contour(s) within ${r} m of the site, i.e. average fall under about ${(4*50/r).toFixed(0)}% across the area (DPIRD-072). Measured around the site point.`,LOWD,'DoH Table 6 trench slope bands applied to contour-derived fall; measure over the LAA with an inclinometer (AS/NZS 1547 Table D1)');
   else{const sm=(el[el.length-1]-el[0])/(2*r)*100;add('Slope',`Indicative only: DPIRD 2 m contours ${g_(el[0])}–${g_(el[el.length-1])} m within ${r} m of the site, i.e. average fall of at least about ${sm.toFixed(0)}% (DPIRD-072). Measured around the site point.`,sm>15?'High (desktop, confirm on site)':sm>=5?'Moderate (desktop, confirm on site)':null,'measure slope over the LAA with an inclinometer (AS/NZS 1547 Table D1)')}}
  else add('Slope','2 m contours could not be checked.',null,'measure slope over the LAA with an inclinometer (AS/NZS 1547 Table D1)')}
 for(const f of ['Exposure & Aspect','Rock Outcrops'])add(f,'Field assessment.',null,'field-only item');
 {const nv=R['Native Vegetation Extent'],pe=R['Pre-European Vegetation'],b=[];if(nv?.success)b.push(nv.count?`mapped as native vegetation (${[nv.features[0].comments,nv.features[0].orthophoto].filter(x=>x&&x!=='N/A').map(String).join(', ')}, DPIRD-005)`:'not mapped as native vegetation extent (DPIRD-005)');
  const p=pe?.features?.[0];if(p){const t=[p.system?`${tc_(String(p.system).trim())} system`:'',p.struct_des].map(x=>String(x??'').trim()).filter(x=>x&&x!=='N/A'&&!/^\d+$/.test(x));if(t.length)b.push(`pre-European vegetation: ${t.join('; ')} (DPIRD-006)`)}
  const vt=b.join('; ');add('Vegetation',vt?vt[0].toUpperCase()+vt.slice(1)+'.':'',null,'vegetation cover is a field rating')}
 add('Imported fill','Field assessment.',null,'field-only item');
 {const c=D.coast,w=D.wet,b=[],near=[];if(c&&!c.failed){b.push(`coastline ${c.within==null?`not within ${c.searched} m`:`within ${c.within} m`} (Landgate Coastline, LGATE-070, generalised and not a surveyed high-water mark)`);near.push(c.within)}
  if(w&&!w.failed){b.push(w.d==null?`no mapped wetland within ${w.searched} m`:`${w.info||'mapped wetland'} ${w.d<1?(site_lot(study)?'within or touching the lot':'at the site'):`about ${Math.round(w.d)} m away`} (DBCA wetland mapping)`);near.push(w.d)}
  const n=near.filter(x=>x!=null),low=!n.length||Math.min(...n)>100;
  add('Surface Water',b.length?'Mapped '+b.join('; ')+'.':'',b.length&&low?LOWD:null,low?'DoH Table 6: > 100 m to water resources = Low':'within 100 m: judge against Guidelines s 8.7.8 (open coast not listed; AS/NZS 1547 Table R1 Note 4 includes coastal marine area)')}
 {const b=[['water_erosion','water erosion'],['wind_erosion','wind erosion'],['land_instability','land instability']].filter(([k])=>q(k)).map(([k,l])=>`${l}: ${q(k)}`);
  add('Erosion & Landslip',b.length?'DPIRD land qualities: '+b.join('; ')+'.':'',null,'erosion and landslip are field ratings')}
 {let t,rt=null;if(fe_(R,'Floodplain 1 in 100 AEP').length)t='Within DWER mapped 1% AEP floodway/flood fringe (DWER-014).';else if(fe_(R,'Floodplain Area within 2 km').length){t='Outside DWER mapped 1% AEP floodplain; floodplain mapping exists within 2 km (DWER-014/020).';rt=LOWD}
  else t='No DWER floodplain mapping within 2 km of the site; flood frequency not mapped.';if(q('flood_risk'))t+=` DPIRD flood risk: ${q('flood_risk')}.`;
  add('Flooding',t,rt,rt?'DoH Table 6: < 1 in 100 AEP = Low':'check local government flood mapping; Guidelines s 8.7.8(6) 10% AEP exclusion')}
 add('Run-on & Runoff','Field assessment.',null,'field-only item');
 return rows}

// ---------- Word (.docx) download of any report, in the GeoDesk report style (Arial, A4, 2.5 cm margins) ----------
let _docxP=null;const loadDocx=()=>_docxP??=new Promise((ok,no)=>{if(window.docx)return ok(window.docx);const t=document.createElement('script');t.src='docx.min.js?v=9.16.2';t.onload=()=>ok(window.docx);t.onerror=()=>{_docxP=null;no(new Error('Word library did not load'))};document.head.append(t)});
async function downloadWord(W,title,site){const bt=W.document.getElementById('rpDocx'),t0=bt.textContent;bt.textContent='Preparing…';bt.disabled=true;
 try{const X=await loadDocx(),{Document,Packer,Paragraph,TextRun,HeadingLevel,Table,TableRow,TableCell,WidthType,ImageRun,ExternalHyperlink,Footer,AlignmentType,PageNumber,ShadingType,BorderStyle}=X;
  const ACC='1B4F72',INK='2C3E50',GREY='7F8C8D',kids=[];
  const runs=(node,st={})=>{const out=[];for(const n of node.childNodes){if(n.nodeType===3){const t=n.textContent.replace(/\s+/g,' ');if(t.trim()||t===' ')out.push(new TextRun({text:t,...st}))}
    else if(n.nodeType===1){const tg=n.tagName;if(tg==='BR')out.push(new TextRun({text:'',break:1,...st}));else if(tg==='B'||tg==='STRONG')out.push(...runs(n,{...st,bold:true}));else if(tg==='I'||tg==='EM')out.push(...runs(n,{...st,italics:true}));
     else if(tg==='A')out.push(new ExternalHyperlink({link:n.href,children:[new TextRun({text:n.textContent,style:'Hyperlink',...st})]}));else if(tg==='IMG');else out.push(...runs(n,st))}}return out};
  const para=(n,st={},o={})=>new Paragraph({children:runs(n,st),spacing:{after:120},...o});
  const img=im=>{const u=im.src;if(!u.startsWith('data:image/'))return null;const type=u.startsWith('data:image/png')?'png':'jpg',b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
    const w=Math.min(600,im.naturalWidth||600),h=Math.round(w*(im.naturalHeight||400)/(im.naturalWidth||600)),sc=im.closest('figure')?1:Math.min(1,(im.width||w)/w);return new Paragraph({children:[new ImageRun({type,data:a,transformation:{width:Math.round(w*sc),height:Math.round(h*sc)}})],spacing:{after:60}})};
  const table=tb=>{const rows=[...tb.rows].map((tr,ri)=>new TableRow({tableHeader:ri===0&&tr.cells[0]?.tagName==='TH',children:[...tr.cells].map(td=>new TableCell({columnSpan:td.colSpan||1,
    shading:td.tagName==='TH'?{type:ShadingType.CLEAR,color:'auto',fill:'E8EEF3'}:undefined,margins:{top:40,bottom:40,left:80,right:80},
    children:[new Paragraph({children:runs(td,{size:18,bold:td.tagName==='TH'}),alignment:td.classList.contains('n')?AlignmentType.RIGHT:AlignmentType.LEFT})]}))}));
   const hw=[...(tb.rows[0]?.cells||[])].map(c=>c.offsetWidth||1),tw=hw.reduce((a,b)=>a+b,0),cw=hw.map(w=>Math.max(500,Math.round(9072*w/tw)));
   return new Table({rows,width:{size:9072,type:WidthType.DXA},columnWidths:cw})};
  const walk=el=>{for(const n of el.children){const tg=n.tagName,cl=n.classList;
   if(tg==='H1')kids.push(new Paragraph({children:[new TextRun({text:n.textContent,bold:true,size:36,color:ACC})],spacing:{after:80}}));
   else if(tg==='H2')kids.push(new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun({text:n.textContent})]}));
   else if(tg==='H3')kids.push(new Paragraph({heading:HeadingLevel.HEADING_2,children:[new TextRun({text:n.textContent})]}));
   else if(tg==='P')kids.push(cl.contains('cap')?para(n,{italics:true,size:18,color:GREY}):cl.contains('small')||cl.contains('rp-sub')?para(n,{size:18,color:GREY}):para(n));
   else if(tg==='TABLE'){kids.push(table(n));kids.push(new Paragraph({text:'',spacing:{after:60}}))}
   else if(tg==='UL'||tg==='OL')for(const li of n.children)kids.push(new Paragraph({children:runs(li),bullet:{level:0},spacing:{after:60}}));
   else if(tg==='FIGURE'){const im=n.querySelector('img');const p=im&&img(im);if(p)kids.push(p);const fc=n.querySelector('figcaption');if(fc)kids.push(para(fc,{italics:true,size:18,color:GREY}))}
   else if(tg==='IMG'){const p=img(n);if(p)kids.push(p)}
   else if(cl.contains('rp-chk'))kids.push(para(n,{bold:true},{border:{left:{style:BorderStyle.SINGLE,size:12,color:ACC,space:6}}}));
   else if(tg==='DIV')walk(n)}};
  walk(W.document.getElementById('rp'));
  const doc=new Document({creator:'WML Consultants',title:`${title}: ${site}`,
   styles:{default:{document:{run:{font:'Arial',size:22,color:INK}}},paragraphStyles:[{id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',run:{font:'Arial',size:28,bold:true,color:ACC},paragraph:{spacing:{before:240,after:120}}},{id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',run:{font:'Arial',size:24,bold:true,color:ACC},paragraph:{spacing:{before:180,after:80}}}]},
   sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1417,bottom:1417,left:1417,right:1417}}},
    footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[new TextRun({text:`${title} · ${site} · page `,size:16,color:GREY}),new TextRun({children:[PageNumber.CURRENT],size:16,color:GREY})]})]})},children:kids}]});
  const blob=await Packer.toBlob(doc),a=W.document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${title} ${site}`.replace(/[^A-Za-z0-9 ._-]+/g,' ').replace(/\s+/g,' ').trim().slice(0,90)+'.docx';W.document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);bt.textContent='Downloaded'}
 catch(e){bt.textContent='Word download failed';console.error(e)}finally{bt.disabled=false;setTimeout(()=>{bt.textContent=t0},2500)}}

// Desktop study panel: the main desktop-study findings for the lot or point, from a subset of the report's lookups
const KF_LAYERS=['Geology 1:500K Cenozoic','Geology 1:100K Bedrock','WA Soil Groups','Soil Landscape (Best Available)',...ASSR.map(a=>'ASS Risk '+a[1]),'Perth Depth to Groundwater Contours','Groundwater Salinity',
 'Region Scheme Zones','Bushfire Prone Areas','Floodplain Area','Floodplain 1 in 100 AEP','Floodplain Development Control','Public Drinking Water Source Area','Aboriginal Heritage Register','Contaminated Sites'];
async function keyFindings(ll,lot){const raw={};let KF_AMF=null;await Promise.all([AMF.near(ll,1000).then(f=>{KF_AMF=AMF.summary(f)}).catch(()=>{}),...QL.filter(q=>KF_LAYERS.includes(q[0])).map(async q=>{raw[q[0]]=await slipQuery(q,ll,lot)})]);
 const S=buildStudy(raw,ll).sections,no=t=>`<i>Not within a mapped ${t}</i>`,bad=k=>KF_LAYERS.filter(n=>(SECTION_LAYERS[k]||[]).includes(n)).some(n=>raw[n]&&!raw[n].success),row=(t,v,k)=>`<div><span>${t}</span>${k&&bad(k)?'<i>Could not check</i>':v}</div>`,B=x=>`<b>${esc(x)}</b>`;
 const g=S.geology,so=S.soils,a=S.acid_sulfate_soils,gw=S.groundwater,z=S.zoning,h=S.aboriginal_heritage,c=S.contamination,w=S.water_resources,f=S.flooding;
 return row('Surface geology',g.surficial?B(g.surficial.unit_name)+(g.surficial.code?` <i>· ${esc(g.surficial.code)}</i>`:''):g.bedrock?`${B(g.bedrock.unit_name)} <i>· bedrock, no Cenozoic cover mapped</i>`:no('surface geology unit'),'geology')
  +row('Soil',so.soil_group||so.map_unit_name?B(so.soil_group||so.map_unit_name)+(so.map_unit_name&&so.soil_group?` <i>· ${esc(so.map_unit_name)}</i>`:''):no('soil-landscape unit'),'soils')
  +row('Acid sulfate soils',a.risk_class?B(`Class ${a.risk_class}`)+` <i>· ${esc(a.risk_class===1?'high to moderate risk within 3 m':'moderate to low within 3 m, high to moderate beyond 3 m')}</i>`:no('acid sulfate soil risk area'),'acid_sulfate_soils')
  +(gw.depth_to_groundwater_m?row('Mapped depth to groundwater',B(`${g_(gw.depth_to_groundwater_m.min)} m minimum`)+' <i>· DWER 2019 contours</i>'):'')
  +(last?.v?row('Modelled highest groundwater',B(`${last.v.dmin.toFixed(1)} m below ground`)+` <i>· WML model ±${err(last.v.dom,last.v.block).medae.toFixed(1)} m</i>`):'')
  +row('Groundwater salinity',S.gw_salinity.salinity_range?B(S.gw_salinity.salinity_range+' mg/L TDS'):no('groundwater salinity area'),'gw_salinity')
  +row('Region scheme',z.zone?B(z.zone)+(z.scheme?` <i>· ${esc(z.scheme)}</i>`:''):no('region scheme area'),'zoning')
  +row('Bushfire prone area',S.bushfire.in_bpa?B('Yes')+(raw['Bushfire Prone Areas']?.features?.[0]?.planningarea?` <i>· ${esc(raw['Bushfire Prone Areas'].features[0].planningarea)}</i>`:''):no('bushfire prone area'),'bushfire')
  +row('Flooding',f.in_floodplain?B('In DWER mapped floodplain')+` <i>· ${esc(f.zone.split(';')[0])}</i>`:no('DWER floodplain area'),'flooding')
  +row('Drinking water source area',w.in_pdwsa?B(tc_(w.pdwsa_name||'Yes'))+(w.pdwsa_priority?` <i>· ${esc(w.pdwsa_priority)}</i>`:''):no('public drinking water source area'),'water_resources')
  +row('Aboriginal heritage, within 1 km',h.sites_nearby?B(`${h.sites_nearby} registered place${h.sites_nearby>1?'s':''}`):'<i>None registered</i>','aboriginal_heritage')
  +row('Contaminated sites, within 500 m',c.sites_nearby?B(`${c.sites_nearby} parcel${c.sites_nearby>1?'s':''}`)+` <i>· ${esc([...new Set(c.sites.map(x=>x.classification).filter(Boolean))].join('; '))}</i>`:'<i>None on the public database</i>','contamination')+(KF_AMF?row('Abandoned mine features, within 1 km',KF_AMF.n?B(`${KF_AMF.voids} void${KF_AMF.voids===1?'':'s'}`)+(KF_AMF.nearest?` <i>· nearest ${esc(AMF.title(KF_AMF.nearest.a).toLowerCase())} ${Math.round(KF_AMF.nearest.d)} m</i>`:'')+(KF_AMF.reh?` <i>· ${KF_AMF.reh} rehabilitated${KF_AMF.nearestReh?` (nearest ${Math.round(KF_AMF.nearestReh.d)} m)`:''}</i>`:'')+(KF_AMF.other?` <i>· ${KF_AMF.other} other feature${KF_AMF.other===1?'':'s'}</i>`:''):'<i>None in the DMPE inventory</i>'):'')}

{const q0=query;query=function(ll,label){q0(ll,label);if(VIEW!=='wt'&&IDX)viewPanel(ll,label)}}

// ---- Abandoned mine features: DMPE Abandoned Mines Inventory (CC BY 4.0), packed by tools/amf_pack.py ----
var AMF={meta:null,tiles:{},on:new Set(),lg:null,busy:0,
 G:{ug:['Shafts, stopes and adits','#b3261e',1],col:['Collapsed shafts and subsidence','#e66101',1],oc:['Pits and costeans','#c99a06',1],sw:['Shallow workings','#8c6d31',1],
    dump:['Dumps and tailings','#6a51a3',0],inf:['Infrastructure and equipment','#525252',0],reh:['Rehabilitated (backfilled or capped)','#1a9850',0]}};
AMF.VOID=new Set(['ug','col','oc','sw']);
AMF.load=async()=>AMF.meta||(AMF.meta=await gjson('data/amf/index.json'));
AMF.tile=async k=>AMF.tiles[k]||(AMF.tiles[k]=gjson(`data/amf/t/${k}.json`).catch(()=>[]));
AMF.keys=b=>{const m=AMF.meta,t=m.tile,o=[];for(let x=Math.floor((b.getWest()-112)/t);x<=Math.floor((b.getEast()-112)/t);x++)for(let y=Math.floor((b.getSouth()+36)/t);y<=Math.floor((b.getNorth()+36)/t);y++)if(m.tiles[`${x}_${y}`])o.push(`${x}_${y}`);return o};
AMF.gk=r=>AMF.meta.groups[r[2]];
AMF.rec=r=>{const m=AMF.meta,o={'Site code':'S'+String(r[3]).padStart(7,'0'),'WABMINES no':r[4]};m.fields.forEach((f,i)=>{const c=r[5+i];if(c)o[f]=m.dict[f][c]});return o};
AMF.title=a=>a['Feature type']||a['Site sub type']&&a['Site sub type']!=='Unspecified'&&a['Site sub type']||a['Feature group']||'Mine feature';
AMF.num=(r,f)=>{const m=AMF.meta,i=m.fields.indexOf(f),c=r[5+i];return c?parseFloat(m.dict[f][c]):NaN};
// approximate footprint from recorded length x width; rotated to strike (else azimuth) where recorded, else a circle of the larger dimension
AMF.foot=(r,col)=>{const L_=AMF.num(r,'Length (m)'),W_=AMF.num(r,'Width (m)');if(!(L_>0&&W_>0)||Math.max(L_,W_)<1.5)return null;const la=r[0]/1e5,lo=r[1]/1e5;
 let o=AMF.num(r,'Strike (deg)');if(!isFinite(o))o=AMF.num(r,'Azimuth (deg)');const st={color:col,weight:1,fillColor:col,fillOpacity:.25,interactive:false};
 if(!isFinite(o))return L.circle([la,lo],{...st,radius:Math.max(L_,W_)/2,dashArray:'3 3'});
 const a=o*Math.PI/180,kx=1/(111320*Math.cos(la*Math.PI/180)),ky=1/111320,hl=Math.max(L_,W_)/2,hw=Math.min(L_,W_)/2,ux=Math.sin(a),uy=Math.cos(a),vx=Math.cos(a),vy=-Math.sin(a);
 return L.polygon([[1,1],[1,-1],[-1,-1],[-1,1]].map(([p,q])=>[la+(p*hl*uy+q*hw*vy)*ky,lo+(p*hl*ux+q*hw*vx)*kx]),st)};
AMF.pop=r=>{const a=AMF.rec(r),g=AMF.G[AMF.gk(r)],skip=new Set(['Site code','WABMINES no']);
 return `<div class="amfp"><b>${esc(AMF.title(a))}</b><div class="small">${dot(g[1])} ${esc(g[0])}</div><table>${Object.entries(a).filter(([k])=>!skip.has(k)).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}
 <tr><td>Location</td><td>${(r[0]/1e5).toFixed(5)}, ${(r[1]/1e5).toFixed(5)}</td></tr></table>${AMF.num(r,'Length (m)')>0&&AMF.num(r,'Width (m)')>0?`<div class="small">Footprint on the map is drawn from the recorded length and width${isFinite(AMF.num(r,'Strike (deg)'))||isFinite(AMF.num(r,'Azimuth (deg)'))?', turned to the recorded strike':' (orientation not recorded, shown as a dashed circle)'}; it is approximate, not surveyed.</div>`:''}
 <div class="small">${ext(`https://minedex.dmirs.wa.gov.au/Web/common/jump.jsp?jumpType=SITE&id=${a['Site code']}`,'MINEDEX record '+a['Site code'])} · DMPE Abandoned Mines Inventory, CC BY 4.0</div></div>`};
AMF.draw=async()=>{const tok=++AMF.busy;if(!AMF.on.size){AMF.lg?.clearLayers();return}await AMF.load();if(tok!==AMF.busy)return;
 const z=map.getZoom(),b=map.getBounds().pad(.15),out=[],gi=AMF.meta.groups;
 if(z<11){const ov=AMF.ov||(AMF.ov=await gjson('data/amf/ov.json'));if(tok!==AMF.busy)return;const cell={};
  for(const[la,lo,g,n]of ov){const k=gi[g];if(!AMF.on.has(k)||!b.contains([la,lo]))continue;const c=cell[la+','+lo]||(cell[la+','+lo]={la,lo,n:0,best:null,bn:0});c.n+=n;if(n>c.bn){c.bn=n;c.best=k}}
  for(const c of Object.values(cell))out.push(L.circleMarker([c.la,c.lo],{radius:Math.min(14,2.5+Math.sqrt(c.n)*.6),color:'#fff',weight:.6,fillColor:AMF.G[c.best][1],fillOpacity:.8,bubblingMouseEvents:false}).bindTooltip(`${c.n.toLocaleString()} feature${c.n>1?'s':''} · zoom in for detail`));
 }else{const fps=[];AMF._fps=fps;const ks=AMF.keys(b);const T=await Promise.all(ks.map(AMF.tile));if(tok!==AMF.busy)return;const r_=z>=15?6:z>=13?4.5:3.2;
  for(const t of T)for(const r of t){const k=gi[r[2]];if(!AMF.on.has(k))continue;const la=r[0]/1e5,lo=r[1]/1e5;if(!b.contains([la,lo]))continue;
   if(z>=14){const fp=AMF.foot(r,AMF.G[k][1]);if(fp)fps.push(fp)}const m=L.circleMarker([la,lo],{radius:r_,color:'#fff',weight:.7,fillColor:AMF.G[k][1],fillOpacity:.9,bubblingMouseEvents:false});m.on('click',()=>m.bindPopup(AMF.pop(r),{maxWidth:320,maxHeight:340}).openPopup());out.push(m)}}
 if(tok!==AMF.busy)return;AMF.lg.clearLayers();if(z>=11)for(const f of AMF._fps||[])AMF.lg.addLayer(f);for(const m of out)AMF.lg.addLayer(m)};
AMF.set=(k,on)=>{on?AMF.on.add(k):AMF.on.delete(k);const cb=document.querySelector(`#amfL input[data-amf="${k}"]`);if(cb)cb.checked=on;
 const n=$('#amfGrp .n');if(n)n.textContent=AMF.on.size?` · ${AMF.on.size}`:'';if(AMF.on.size)map.attributionControl.addAttribution(AMF.ATT);else map.attributionControl.removeAttribution(AMF.ATT);AMF.draw();writeHash()};
AMF.ATT='Abandoned mines © State of WA (DMPE), CC BY 4.0';
// features within r metres of a point, nearest first
AMF.near=async(ll,r=1000)=>{await AMF.load();const k=1/Math.cos(ll.lat*Math.PI/180),dl=r/111320,b=L.latLngBounds([ll.lat-dl,ll.lng-dl*k],[ll.lat+dl,ll.lng+dl*k]);
 const T=await Promise.all(AMF.keys(b).map(AMF.tile)),o=[];for(const t of T)for(const r_ of t){const d=map.distance(ll,[r_[0]/1e5,r_[1]/1e5]);if(d<=r)o.push({d,g:AMF.gk(r_),a:AMF.rec(r_),r:r_})}return o.sort((x,y)=>x.d-y.d)};
AMF.summary=f=>{const v=f.filter(x=>AMF.VOID.has(x.g)),rh=f.filter(x=>x.g==='reh'),nv=v[0],nr=rh[0],ot=f.length-v.length-rh.length,pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;return{n:f.length,voids:v.length,nearest:nv,reh:rh.length,nearestReh:nr,other:ot,
 text:f.length?`Within 1 km of the site the DMPE Abandoned Mines Inventory records ${pl(v.length,'mine void')} (shafts, stopes, pits, costeans, shallow workings or collapsed workings)`+(nv?`, the nearest a ${AMF.title(nv.a).toLowerCase()} about ${Math.round(nv.d)} m away`:'')+`; ${pl(rh.length,'rehabilitated working')} (backfilled or capped)`+(nr?`, the nearest a ${AMF.title(nr.a).toLowerCase()} about ${Math.round(nr.d)} m away`:'')+`; and ${pl(ot,'other feature')} (dumps, tailings and infrastructure). Rehabilitated workings are not counted as voids, but backfill can settle and caps can fail, so they should be located before construction. The inventory was compiled from field surveys in 1999–2011, covers about 76% of high-priority historic mine sites and does not record every working, so unrecorded shafts and voids may be present.`
 :'No features in the DMPE Abandoned Mines Inventory are recorded within 1 km of the site. The inventory covers about 76% of high-priority historic mine sites (field surveys 1999–2011), so a nil result does not rule out unrecorded workings.'}};
AMF.init=()=>{AMF.lg=L.layerGroup().addTo(map);$('#amfL').innerHTML=Object.entries(AMF.G).map(([k,g])=>`<label><input type="checkbox" data-amf="${k}"><span class="sw" style="background:${g[1]};border-radius:50%"></span> ${esc(g[0])}</label>`).join('')+'<p class="sub" style="margin:4px 0 0">DMPE Abandoned Mines Inventory, 192,523 features recorded 1999–2011. From closer zoom, recorded length × width is drawn as an approximate footprint.</p>';
 $('#amfL').addEventListener('change',e=>{const k=e.target.dataset.amf;if(k)AMF.set(k,e.target.checked)});
 let _t;map.on('moveend',()=>{if(!AMF.on.size)return;clearTimeout(_t);_t=setTimeout(AMF.draw,150)});
 const a=new URLSearchParams(location.hash.slice(1)).get('a');if(a)for(const k of a.split('.'))if(AMF.G[k])AMF.set(k,true)};
AMF.init();
function MODELV(){const t=$('#hdr')?.textContent||'';const m=t.match(/model (v\d+)/);return 'WML model '+(m?m[1]:'')}
