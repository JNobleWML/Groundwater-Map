// WA groundwater screening: layers (part 4 of 6). Loaded in order by index.html; all parts share one global scope.
const SLIPB='https://public-services.slip.wa.gov.au/public/rest/services/SLIP_Public_Services/';
map.createPane('slip').style.zIndex=320;
const LQL=[['ease_of_excavation',20,'Ease of excavation','DPIRD-044'],['site_drainage',19,'Site drainage potential','DPIRD-043'],['waterlogging',7,'Waterlogging risk','DPIRD-015'],['land_instability',18,'Land instability risk','DPIRD-042'],
 ['flood_risk',0,'Flood risk (soil-landscape)','DPIRD-007'],['salinity_risk',2,'Salinity risk','DPIRD-009'],['water_erosion',5,'Water erosion risk','DPIRD-013'],['wind_erosion',8,'Wind erosion risk','DPIRD-016'],['water_repellence',6,'Water repellence risk','DPIRD-014']];
const OVL=[   // [id, group, label, service, layers shown, opacity, min zoom]
 ['g250','Geology','GSWA 1:250 000 geological series maps (DMIRS-097)','DMIRS_Imagery_Service','9',.9,7],
 ['gcz','Geology','Surface geology 1:500 000, Cenozoic (DMIRS-078)','Geology_and_Soils_Map','26',.6,5],
 ['gbr','Geology','Bedrock geology 1:100 000 and 1:500 000 (DMIRS-038, DMIRS-016)','Geology_and_Soils_Map','4,21',.6,5],
 ['s250','Geology','1:250 000 geological sheet index (DMIRS-049)','Industry_and_Mining','40',1,5],
 ['s50','Geology','1:50 000 geological sheet index (DMIRS-094)','Industry_and_Mining','45',1,8],
 ['dh','Geology','Mineral exploration drillholes, open file (DMIRS-046)','Industry_and_Mining','28',1,12],
 ['wasg','Soils','WA Soil Groups (DPIRD-076)','Soil_Landscape','26',.6,6],
 ['sl','Soils','Soil-landscape map units, best available (DPIRD-027)','Soil_Landscape','10',.6,8],
 ['sys','Soils','Soil-landscape systems (DPIRD-064)','Soil_Landscape','23',.5,6],
 ['szn','Soils','Soil-landscape zones (DPIRD-017)','Soil_Landscape','9',.5,5],
 ['ssite','Soils','Soil sites (DPIRD-071)','Soil_Landscape','25',1,11],
 ...LQL.map(([k,id,lab,ref])=>['lq'+id,'Land qualities',`${lab} (${ref})`,'Soil_Landscape',String(id),.6,6]),
 ['ass','Water','Acid sulfate soil risk (DWER-050 to DWER-055)','Soil_Risk_Map','3,4,5,6,7,8',.6,5],
 ['dtgw','Water','Perth depth to groundwater, 2019 minimum contours (DWER-095)','Environment','67',1,13],
 ['wis','Water','DWER water information sites (DWER-145)','Water','61',1,11],
 ['sal','Water','Groundwater salinity (DWER-026)','Water','40',.6,5],
 ['riwi','Water','Proclaimed groundwater areas, RIWI Act (DWER-034)','Water','28',.5,5],
 ['pdw','Water','Public drinking water source areas (DWER-033)','Water','24',.6,5],
 ['whpz','Water','Wellhead protection zones (DPLH-116)','Property_and_Planning','145',.7,9],
 ['fl','Water','Floodplain mapping (DWER-020, DWER-014, DWER-003)','Water','21,23,54',.6,8],
 ['flp','Water','Flood level points (DWER-019)','Water','0',1,12],
 ['spp','Planning','SPP 2.6 coastal planning (DPLH-055)','Property_and_Planning','74',1,9],
 ['bpa','Planning','Bushfire prone areas (OBRM-026)','Bush_Fire_Prone_Areas','23',.5,8],
 ['ach','Planning','Aboriginal cultural heritage register (DPLH-099)','People_and_Society','18',.7,7],
 ['achp','Planning','Aboriginal heritage protected areas (DPLH-108)','Property_and_Planning','138',.7,7],
 ['csd','Planning','Contaminated sites database (DWER-059)','Environment','5',.8,10],
 ['cad','Planning','Cadastre lot boundaries (LGATE-001)','Property_and_Planning','2',.8,14]];
OVL.push(...[["rsz","Planning","Region scheme zones and reserves: MRS, PRS, GBRS (DPLH-023)","Property_and_Planning","48",.5,9],["reg","Geology","Regolith of WA, 500 m grid (DMIRS-017)","Geology_and_Soils_Map","5",0.6,6],["lin","Geology","Faults, dykes and other linear structures, 1:100 000 and 1:500 000 (DMIRS-053, DMIRS-015)","Geology_and_Soils_Map","23,1",1,7],["gbl","Geology","Bedrock geology boundaries 1:100 000 (DMIRS-052)","Geology_and_Soils_Map","22",1,9],["g2m","Geology","State geology 1:2 500 000, bedrock and dyke suites (DMIRS-014, DMIRS-013, DMIRS-077)","Geology_and_Soils_Map","3,2,25",0.6,4],["gcz2","Geology","State Cenozoic geology 1:2 500 000 (DMIRS-076)","Geology_and_Soils_Map","24",0.6,4],["tect","Geology","Tectonic units 1:500 000 (DMIRS-037)","Geology_and_Soils_Map","14",0.5,5],["crust","Geology","Major crustal boundaries, 2021 (DMIRS-082)","Geology_and_Soils_Map","28",1,4],["gchem","Geology","GSWA geochemistry samples (DMIRS-047)","Geology_and_Soils_Map","20",1,10],["gchron","Geology","GSWA geochronology samples (DMIRS-029)","Geology_and_Soils_Map","13",1,8],["core","Geology","DMIRS core library drillholes (DMIRS-004)","Industry_and_Mining","1",1,10],["tizr","Geology","Titanium-zircon (mineral sands) mineralisation (DMIRS-012)","Geology_and_Soils_Map","11",0.7,7],["brm50","Basic raw materials","Basic raw materials 1:50 000 (DMIRS-042)","Geology_and_Soils_Map","18",0.6,9],["brm100","Basic raw materials","Regionally significant basic raw materials 1:100 000 (DMIRS-050)","Geology_and_Soils_Map","12",0.6,8],["brm200","Basic raw materials","Basic raw materials 1:200 000 (DMIRS-043)","Geology_and_Soils_Map","19",0.6,7],["sgs","Basic raw materials","Sand and gravel sample analyses (DMIRS-040)","Geology_and_Soils_Map","16",1,9],["clys","Basic raw materials","Clay sample analyses (DMIRS-041)","Geology_and_Soils_Map","17",1,9],["lims","Basic raw materials","Lime sample analyses (DMIRS-039)","Geology_and_Soils_Map","15",1,9],["rng","Soils","Soil-landscape mapping, rangelands (DPIRD-063)","Soil_Landscape","22",0.5,6],["sproj","Soils","Soil survey project areas (DPIRD-070)","Soil_Landscape","24",0.5,6],["dsg","Soils","Dominant soil group, highest probability (DPIRD-077)","Geology_and_Soils_Map","7",0.6,6],["lqp","Land qualities","Phosphorus export risk (DPIRD-010)","Soil_Landscape","1",0.6,6],["lqm","Land qualities","Microbial purification (DPIRD-045)","Soil_Landscape","21",0.6,6],["lqsw","Land qualities","Soil water storage (DPIRD-041)","Soil_Landscape","17",0.6,6],["lqrd","Land qualities","Physical rooting depth (DPIRD-040)","Soil_Landscape","16",0.6,6],["lqc","Land qualities","Subsurface compaction risk (DPIRD-012)","Soil_Landscape","4",0.6,6],["lqss","Land qualities","Surface salinity, current (DPIRD-039)","Soil_Landscape","15",0.6,6],["lqsa","Land qualities","Surface acidity, current (DPIRD-035)","Soil_Landscape","11",0.6,6],["lqua","Land qualities","Subsurface acidity, current (DPIRD-036)","Soil_Landscape","12",0.6,6],["lqar","Land qualities","Subsurface acidification risk (DPIRD-011)","Soil_Landscape","3",0.6,6],["lqal","Land qualities","Surface and subsurface alkalinity, current (DPIRD-037, DPIRD-038)","Soil_Landscape","13,14",0.6,6],["hyd","Water","Rivers and streams by stream order (DWER-031)","Water","7",1,9],["catm","Water","Hydrographic basins, catchments and subcatchments (DWER-027, 028, 030)","Water","31,32,33",0.8,6],["gwr","Water","Groundwater resource areas, subareas and aquifers, WRIMS (DWER-083 to 085)","Water","50,48,49",0.5,6],["swr","Water","Surface water areas and subareas, WRIMS (DWER-080 to 082)","Water","47,45,46",0.5,6],["riws","Water","Proclaimed surface water areas, irrigation districts and rivers, RIWI Act (DWER-036, 037)","Water","30,6",0.5,6],["gbs","Water","Garden bore suitability (DWER-025)","Water","25",0.6,10],["iron","Water","Iron staining risk from bore water (DWER-032)","Water","26",0.6,10],["fhx","Water","Recorded flood extents, flood level contours and levee banks (DWER-017, 018, 021, 015)","Water","8,11,9,12",0.6,9],["swi2","Water","Seawater interface, Cockburn and Esperance (DWER-133 to 135)","Water","58,59,60",1,9],["dams","Water","Farm dams (DPIRD-083)","Water","52",1,13],["hbore","Water","DPIRD hydrological bores (DPIRD-068)","Water","43",1,10],["hzone","Water","Hydrological zones (DPIRD-069)","Water","44",0.5,5],["uwms","Water","Urban water management strategies and plans (DWER-043)","Water","41",0.6,9],["wplan","Water","Water allocation plans and use restriction areas (DWER-086, DWER-044)","Water","51,27",0.5,6],["cawsa","Water","Clearing control catchments, CAWSA Part 2A (DWER-004)","Water","39",0.5,6],["wca","Water","Waterways Conservation Act management areas (DWER-072)","Water","42",0.5,7],["rwq","Water","River water quality assessment (DWER-038)","Water","5",1,7],["wbw","Water","Wheatbelt wetlands (DBCA-021)","Environment","19",0.6,9],["wild","Water","Wild rivers (DWER-087)","Environment","61",0.8,6],["c10","Terrain","10 m contours (DPIRD-073)","Terrain","1",1,12],["c2","Terrain","2 m contours (DPIRD-072)","Terrain","0",1,14],["hav","Terrain","Height above valley floor (DPIRD-074)","Terrain","2",0.6,7],["ten","Mining and resources","Live mining tenements (DMIRS-003)","Industry_and_Mining","3",0.6,8],["tdead","Mining and resources","Dead (historic) mining tenements (DMIRS-026)","Industry_and_Mining","15",0.6,10],["mdx","Mining and resources","MINEDEX mines and deposits (DMIRS-001)","Industry_and_Mining","0",1,8],["wmx","Mining and resources","WAMEX exploration report areas (DMIRS-033)","Industry_and_Mining","22",0.5,9],["mfb","Mining and resources","Mineral field boundaries (DMIRS-005)","Industry_and_Mining","4",1,5],["gca","Mining and resources","General clearance areas, Mining Act (DMIRS-022)","Industry_and_Mining","14",0.5,7],["s19","Mining and resources","Land closed to mining, Section 19 and Section 57 (DMIRS-023, 044, 045)","Industry_and_Mining","12,25,26",0.5,6],["magx","Mining and resources","Geophysical survey areas, locations and lines, MAGIX (DMIRS-055 to 057)","Industry_and_Mining","31,32,33",0.6,6],["pwl","Mining and resources","Petroleum wells (DMIRS-025)","Industry_and_Mining","13",1,7],["ptl","Mining and resources","Petroleum titles and historical titles (DMIRS-011, DMIRS-051)","Industry_and_Mining","9,29",0.5,6],["ppl","Mining and resources","Petroleum pipelines (DMIRS-007)","Industry_and_Mining","5",1,6],["seis","Mining and resources","Seismic surveys, 2D lines and 3D areas (DMIRS-034, DMIRS-035)","Industry_and_Mining","23,24",0.6,6],["fpc","Mining and resources","Forest Products Commission plantations (FPC-001)","Industry_and_Mining","30",0.6,8]]);
// ArcGIS dynamic map export, drawn as 512 px tiles in web mercator
// SPP 2.9 Water (DPLH-116) layers for the SWRA mode, and Water Corporation sewer districts
const SWL=[['swa','a) Estuary catchments on the Swan and Scott Coastal Plains','152'],['swb','b) Brockman River catchment','153'],['swc','c) Within 2 km of selected estuaries and inlets','154'],['swd','d) Within 2 km of the estuarine areas of selected rivers','155'],
 ['swe','e) Within 2 km of selected coastal embayments','156'],['swf','f) Within 1 km of significant wetlands','157'],['swg','g) Habitats of threatened and priority ecological communities and water-dependent fauna','158'],['swh','h) Wild rivers catchments','159'],
 ['swi','i) Land that drains to and is within 1 km of other estuarine areas','160'],['pdw2','Public drinking water source areas','146'],['whp2','Wellhead protection zones','145'],['phc','Peel-Harvey Coastal Plain Catchment','147'],['scd','Swan Canning Development Control Area','149']]
 .map(([id,lab,l])=>[id,'SWRA',lab,'Property_and_Planning',l,.55,id==='scd'?10:5,'swra']).concat([['sewd','SWRA','Water Corporation sewer districts (WCORP-345)','Infrastructure_and_Utilities','80',.45,8,'swra']]);
const SWRA_DEFAULT=['swa','swb','swc','swd','swe','swf','swg','swh','swi','pdw2','whp2'];
const ALL=OVL.concat(SWL),isSw=id=>ALL.find(o=>o[0]===id)?.[7]==='swra';
// drawing order (higher on top): rasters and broad areas, soils, regional water, ASS, zones and hazards, small areas, lines, points
const RANK={g250:1,gcz:2,gbr:2,szn:3,sys:3,wasg:4,sl:4,sal:5,riwi:5,pdw:6,ass:7,fl:8,bpa:8,lps:8,achp:9,ach:9,whpz:10,csd:11,s250:12,s50:12,spp:13,dtgw:13,cad:14,wis:15,flp:15,dh:15,ssite:15,
 sewd:1,phc:2,swa:3,swb:3,swh:3,swi:4,swc:4,swd:4,swe:4,swf:5,swg:5,scd:6,pdw2:7,whp2:8};LQL.forEach(q=>RANK['lq'+q[1]]=4);
const viewOk=id=>isSw(id)?VIEW==='swra':VIEW==='desk';
const SWG={};
function swraSync(){const by={};for(const o of SWL)if(OVON.has(o[0]))(by[o[3]]??=[]).push(o[4]);
 for(const svc of new Set(SWL.map(o=>o[3]))){const show=(by[svc]||[]).join(',');let Ly=SWG[svc];if(!show){Ly?.remove();continue}
  if(!Ly)Ly=SWG[svc]=new SlipLayer('',{svc,show,opacity:.6,minZoom:5,tileSize:512,pane:'slip',zIndex:svc==='Infrastructure_and_Utilities'?1:5,updateWhenZooming:false,keepBuffer:0,attribution:'Overlays © State of WA (SLIP)'});
  else if(Ly.options.show!==show){Ly.options.show=show;if(Ly._map)Ly.redraw()}
  VIEW==='swra'?Ly.addTo(map):Ly.remove()}}
const SlipLayer=L.TileLayer.extend({getTileUrl(c){const s=this.getTileSize(),nw=c.scaleBy(s),z=c.z,P=L.CRS.EPSG3857,a=P.project(this._map.unproject(nw,z)),b=P.project(this._map.unproject(nw.add(s),z));
 return `${SLIPB}${this.options.svc}/MapServer/export?bbox=${a.x.toFixed(1)},${b.y.toFixed(1)},${b.x.toFixed(1)},${a.y.toFixed(1)}&bboxSR=3857&imageSR=3857&size=${s.x},${s.y}&dpi=96&format=png32&transparent=true&layers=show:${this.options.show}&f=image`}});
// Sheet indexes are drawn as outlines with sheet names (the SLIP export fills every sheet solid, hiding the map beneath)
const SHEETIX={s250:'#2f6b3a',s50:'#5b3aa0'};
function sheetIndexLayer(o){const id=o[0],g=L.geoJSON(null,{pane:'slip',interactive:false,style:{color:SHEETIX[id],weight:id==='s50'?1.6:1.2,opacity:.9,fill:false},
  onEachFeature:(f,l)=>{const p=f.properties||{},t=[tc_(String(p.name||p.sheet_name||'').trim()),id==='s250'?(p.number_||''):''].filter(Boolean).join(' ');if(t)l.bindTooltip(esc(t),{permanent:true,direction:'center',className:'shlab shlab-'+id,opacity:1,interactive:false})}});
 const lab=()=>{if(!g._map)return;const on=map.getZoom()>=o[6]+1;g.eachLayer(l=>{if(l.getTooltip())on?l.openTooltip():l.closeTooltip()})};
 g.on('add',()=>{if(!g._got){g._got=fetch(`${SLIPB}${o[3]}/MapServer/${o[4]}/query?where=1%3D1&outFields=name,number_&returnGeometry=true&outSR=4326&maxAllowableOffset=0.0005&geometryPrecision=5&f=geojson`).then(r=>r.json()).then(j=>{g.addData(j);g.eachLayer(l=>l.getElement?.()?.style.setProperty('color',SHEETIX[id]));lab()}).catch(()=>{g._got=null})}setTimeout(lab,0)});
 map.on('zoomend',lab);return g}
const OVLAY={},OVON=new Set(),_leg={};let VIEW='wt',SWRA_INIT=false;
const legendFor=async(svc,ids)=>{const d=await(_leg[svc]??=fetch(`${SLIPB}${svc}/MapServer/legend?f=json`).then(r=>r.json()).catch(()=>({layers:[]})));const want=ids.split(',').map(Number);
 const seen=new Set();return(d.layers||[]).filter(l=>want.includes(l.layerId)).flatMap(l=>(l.legend||[]).map(x=>({img:`data:${x.contentType};base64,${x.imageData}`,t:x.label||(want.length>1?l.layerName:'')}))).filter(x=>{const k=x.t||x.img;if(seen.has(k))return false;seen.add(k);return true})};
function slipPanel(){const G=[...new Set(OVL.map(o=>o[1]))];
 $('#slipL').innerHTML=G.map(g=>`<details class="sg" data-g="${esc(g)}"><summary>${esc(g)}<span class="n"></span></summary><div class="chk">${OVL.filter(o=>o[1]===g).map(o=>`<label><input type="checkbox" data-ov="${o[0]}"> <span>${esc(o[2])}<span class="zh" hidden> · zoom in to see</span></span></label><div class="slg" data-lg="${o[0]}" hidden></div>`).join('')}</div></details>`).join('');
 $('#swraL').innerHTML=SWL.map(o=>`<label><input type="checkbox" data-ov="${o[0]}"> <span>${esc(o[2])}<span class="zh" hidden> · zoom in to see</span></span></label><div class="slg" data-lg="${o[0]}" hidden></div>`).join('');
 $('#layers').addEventListener('change',e=>{const id=e.target.dataset?.ov;if(id)setOv(id,e.target.checked)});slipCounts()}
function slipCounts(){document.querySelectorAll('#slipL details.sg').forEach(d=>{const n=[...d.querySelectorAll('input[data-ov]')].filter(i=>i.checked).length;d.querySelector('.n').textContent=n?` · ${n} on`:''});
 const z=map.getZoom();for(const o of ALL){const h=document.querySelector(`#layers input[data-ov="${o[0]}"]`)?.parentNode.querySelector('.zh');if(h)h.hidden=!(OVON.has(o[0])&&z<o[6])}}
async function setOv(id,on){const o=ALL.find(x=>x[0]===id);if(!o)return;const cb=document.querySelector(`#layers input[data-ov="${id}"]`);if(cb)cb.checked=on;const lg=document.querySelector(`#layers [data-lg="${id}"]`);
 if(on){OVON.add(id);if(isSw(id))swraSync();else (OVLAY[id]??=SHEETIX[id]?sheetIndexLayer(o):new SlipLayer('',{svc:o[3],show:o[4],opacity:o[5],minZoom:o[6],tileSize:512,pane:'slip',zIndex:RANK[id]||6,updateWhenZooming:false,keepBuffer:0,attribution:'Overlays © State of WA (SLIP)'}));if(!isSw(id)&&viewOk(id))OVLAY[id].addTo(map);
  if(lg&&SHEETIX[id]){lg.hidden=false;lg.innerHTML=`<span><i style="display:inline-block;width:16px;height:10px;border:1.6px solid ${SHEETIX[id]};margin-right:6px"></i>Sheet outline and name</span>`}
  else if(lg){lg.hidden=false;lg.innerHTML='<span class="sub">Loading legend…</span>';const it=await legendFor(o[3],o[4]);const lab=cb?.closest('label');lab?.querySelector('.lgi')?.remove();if(it.length===1&&!it[0].t&&lab){lg.hidden=true;lg.innerHTML='';lab.querySelector('input').insertAdjacentHTML('afterend',`<img class="lgi" src="${it[0].img}" alt="">`)}else lg.innerHTML=it.slice(0,14).map(x=>`<span><img src="${x.img}" alt="">${esc(x.t)}</span>`).join('')+(it.length>14?`<span class="sub">+ ${it.length-14} more classes</span>`:'')}}
 else{OVON.delete(id);isSw(id)?swraSync():OVLAY[id]?.remove();cb?.closest('label')?.querySelector('.lgi')?.remove();if(lg){lg.hidden=true;lg.innerHTML=''}}
 slipCounts();writeHash()}
map.on('zoomend',slipCounts);

// ---------- desktop-study lookups at the site (GeoDesk v11 DESKTOP_STUDY_EXTENDED + SSE layers) ----------
const ASSR=[[1,'Swan Coastal Plain','DWER-055'],[2,'Albany-Torbay','DWER-054'],[3,'Estuaries','DWER-050'],[4,'Geraldton','DWER-051'],[5,'Lower South West','DWER-052'],[6,'Pilbara Coastline','DWER-053']];
const QL=[   // [name, service, layer, description, {r: search radius m, n: max records, g: return geometry (for distances and lot area)}]
 ...ASSR.map(([i,n,ref])=>['ASS Risk '+n,'Soil_Risk_Map_WFS',i,`Acid Sulfate Soil Risk Map, ${n} (${ref})`]),
 ['Geology 1:100K Bedrock','Geology_and_Soils_Map',21,'1:100 000 Interpreted Bedrock Geology (DMIRS-038)'],
 ['Geology 1:500K Cenozoic','Geology_and_Soils_Map_WFS',11,'1:500 000 State Cenozoic geology (DMIRS-078)'],
 ['Geology 1:500K Bedrock','Geology_and_Soils_Map',4,'1:500 000 State interpreted bedrock geology (DMIRS-016)'],
 ['WA Soil Groups','Soil_Landscape',26,'Soil landscape mapping attributed by WA Soil Group (DPIRD-076)'],
 ['Soil Landscape (Best Available)','Soil_Landscape',10,'Soil Landscape Mapping - Best Available (DPIRD-027)'],
 ['DPIRD Soil Landscape Systems','Soil_Landscape',23,'Soil Landscape Mapping - Systems (DPIRD-064)'],
 ['DPIRD Soil Landscape Zones','Soil_Landscape',9,'Soil landscape mapping - Zones (DPIRD-017)'],
 ['DPIRD Soil Sites','Soil_Landscape',25,'Soil Landscape Mapping - Soil Sites (DPIRD-071), within 2 km',{r:2000,n:50}],
 ...LQL.map(([k,id,lab,ref])=>['DPIRD '+lab,'Soil_Landscape',id,`Soil landscape land quality - ${lab} (${ref})`]),
 ['DWER Water Information Sites','Water',61,'DWER Water Information Sites (DWER-145), within 2 km',{r:2000,n:60,g:1}],
 ['Perth Depth to Groundwater Contours','Environment',67,'Gnangara Jandakot Depth to Groundwater (Contours) - 2019 Min (DWER-095), within 300 m',{r:300,n:20}],
 ['Groundwater Areas','Water',28,'RIWI Act, Groundwater Areas (DWER-034)'],
 ['Groundwater Salinity','Water',40,'Groundwater Salinity Statewide (DWER-026)'],
 ['Floodplain Area','Water',21,'FPM Floodplain Area (DWER-020)'],
 ['Floodplain 1 in 100 AEP','Water',23,'FPM 1 in 100 (1%) AEP Floodway and Flood Fringe Area (DWER-014)'],
 ['Floodplain Development Control','Water',54,'FPM 1 in 100 (1%) AEP Floodplain Development Control Area (DWER-003)'],
 ['Flood Level Points','Water',0,'FPM Flood Level Points (DWER-019), within 1 km',{r:1000,n:10,g:1}],
 ['Bushfire Prone Areas','Bush_Fire_Prone_Areas_FS',0,'Bushfire Prone Areas (OBRM-026)'],
 ['Aboriginal Heritage Register','People_and_Society',18,'Aboriginal Cultural Heritage - Register (DPLH-099), within 1 km',{r:1000,n:20}],
 ['Aboriginal Heritage Protected Areas','Property_and_Planning',138,'Aboriginal Heritage - Protected Areas (DPLH-108), within 500 m',{r:500,n:10}],
 ['Public Drinking Water Source Area','Water',24,'Public Drinking Water Source Areas (DWER-033)'],
 ['Wellhead Protection Zones','Property_and_Planning',145,'Wellhead Protection Zones, SPP 2.9 Water layer (DPLH-116), within 500 m',{r:500,n:5}],
 ['Region Scheme Zones','Property_and_Planning',48,'Region Scheme - Zones and Reserves (DPLH-023)'],
 ['SPP 2.6 Coastal Planning','Property_and_Planning',74,'State Planning Policy 2.6 State Coastal Planning (DPLH-055), within 300 m',{r:300,n:3}],
 ['Contaminated Sites','Environment',5,'Contaminated Sites Database (DWER-059), within 500 m',{r:500,n:20}],
 ['Mineral Exploration Drillholes','Industry_and_Mining',28,'Mineral Exploration Drillholes, open file (DMIRS-046), within 2 km',{r:2000,n:40,g:1}],
 ['1:50K Sheet Index','Industry_and_Mining',45,'1:50 000 Geological Map Sheet Index (DMIRS-094)'],
 ['1:250K Sheet Index','Industry_and_Mining',40,'1:250 000 Geological Map Sheet Index (DMIRS-049)'],
 ['Local Government','Boundaries',14,'Local Government Authority Boundaries (LGATE-233)'],
 ['Cadastre','Places_and_Addresses',4,'Landgate Cadastre Address (LGATE-002)',{g:1}],
 ...[['a) Estuary catchments on the Swan and Scott Coastal Plains',152],['b) Brockman River catchment',153],['c) Within 2 km of selected estuaries and inlets',154],['d) Within 2 km of the estuarine areas of selected rivers',155],['e) Within 2 km of selected coastal embayments',156],
  ['f) Within 1 km of significant wetlands',157],['g) Habitats of threatened and priority ecological communities and water-dependent fauna',158],['h) Wild rivers catchments',159],['i) Land that drains to and is within 1 km of other estuarine areas',160]]
  .map(([lab,l])=>['SWRA '+lab,'Property_and_Planning',l,`SPP 2.9 Water, sensitive water resource area ${lab} (DPLH-116)`]),
 ['Peel-Harvey Coastal Plain Catchment','Property_and_Planning',147,'SPP 2.9 Water, Peel-Harvey Coastal Plain Catchment (DPLH-116)'],
 ['Swan Canning Development Control Area','Property_and_Planning',149,'SPP 2.9 Water, Swan Canning Development Control Area (DPLH-116)'],
 ['Sewer District','Infrastructure_and_Utilities',80,'Water Corporation Sewer Districts (WCORP-345)'],
 ['Native Vegetation Extent','Environment',18,'Native Vegetation Extent (DPIRD-005)'],
 ['Pre-European Vegetation','Environment',17,'Pre-European Vegetation (DPIRD-006)'],
 ['2 m Contours','Terrain',0,'2 metre contours (DPIRD-072), within 50 m of the site point',{r:50,n:100,pt:1}],
 ['Floodplain Area within 2 km','Water',21,'FPM Floodplain Area (DWER-020), within 2 km',{r:2000,n:1}],
 ['Mining Tenements','Industry_and_Mining',3,'Mining tenements, live (DMIRS-003)',{n:20}],
 ['MINEDEX Sites','Industry_and_Mining',0,'MINEDEX mines and mineral deposits (DMIRS-001), within 2 km',{r:2000,n:20,g:1,pt:1}],
 ['WAMEX Report Areas','Industry_and_Mining',22,'Mineral exploration report areas, WAMEX (DMIRS-033)',{n:50,pt:1}],
 ['BRM 1:50K','Geology_and_Soils_Map',18,'Basic raw materials 1:50 000 (DMIRS-042)',{pt:1}],
 ['BRM Regionally Significant','Geology_and_Soils_Map',12,'Regionally significant basic raw materials 1:100 000 (DMIRS-050)',{pt:1}],
 ['BRM 1:200K','Geology_and_Soils_Map',19,'Basic raw materials 1:200 000 (DMIRS-043)',{pt:1}],
 ['Garden Bore Suitability','Water',25,'Garden bore suitability (DWER-025)',{pt:1}],
 ['Iron Staining Risk','Water',26,'Iron staining risk (DWER-032)',{pt:1}],
 ['Recorded Flood Extents','Water',8,'FPM extent of flooding, recorded floods (DWER-017), within 100 m',{r:100,n:10}],
 ['LQ Phosphorus export risk','Soil_Landscape',1,'Soil landscape land quality - Phosphorus Export Risk (DPIRD-010)',{pt:1}],
 ['LQ Microbial purification','Soil_Landscape',21,'Soil landscape land quality - Microbial Purification (DPIRD-045)',{pt:1}],
 ['LQ Soil water storage','Soil_Landscape',17,'Soil landscape land quality - Soil Water Storage (DPIRD-041)',{pt:1}],
 ['Hydrographic Subcatchment','Water',33,'Hydrographic catchments - subcatchments (DWER-030)',{pt:1}],
 ['WRIMS Groundwater Resource','Water',49,'WRIMS groundwater resources (DWER-084)',{n:5,pt:1}],
 ['Regolith 500 m','Geology_and_Soils_Map',5,'Regolith of WA, 500 m grid (DMIRS-017)',{pt:1}],
 ['Faults and Dykes within 500 m','Geology_and_Soils_Map',23,'Linear structures 1:100 000 (DMIRS-053), within 500 m',{r:500,n:10,pt:1}]];
function extraInfo(R){const rows=[],y=v=>{const n=+v;return isFinite(n)&&n?new Date(n).getFullYear():''},F=k=>fe_(R,k),fail=[];
 const add=(k,lab,f)=>{if(st_(R,k)==='failed'){fail.push(lab);return}const a=F(k);if(a.length){const v=f(a);if(v)rows.push([lab,v])}};
 add('Mining Tenements','Mining tenements over the site',a=>a.slice(0,6).map(t=>esc(`${txt_(t.fmt_tenid)} ${lcf_(txt_(t.type))}${t.holder1?', '+txt_(t.holder1):''}`)).join('<br>')+(a.length>6?`<br>and ${a.length-6} more`:''));
 add('MINEDEX Sites','Mines and deposits within 2 km (MINEDEX)',a=>a.slice(0,6).map(t=>`${t.web_link?ext(t.web_link,esc(txt_(t.site_title))):esc(txt_(t.site_title))}: ${esc(txt_(t.site_type_))}, ${esc(txt_(t.site_stage))}, ${esc(txt_(t.site_commo))}${t._distance_m!=null?`, ${t._distance_m} m`:''}`).join('<br>'));
 add('WAMEX Report Areas','Exploration reports covering the site (WAMEX)',a=>`${a.length}${a.length>=50?'+':''} report${a.length>1?'s':''}, e.g. `+a.sort((p,q)=>(q.report_year||0)-(p.report_year||0)).slice(0,4).map(t=>`${ext(t.dpxe_rep||`https://wamex.dmp.wa.gov.au/Wamex/Search/ReportDetails?ANumber=${t.anumber}`,'A'+t.anumber)} (${t.report_year||''}, ${esc(txt_(t.operator))})`).join('; '));
 const brm=[['BRM 1:50K','1:50 000'],['BRM Regionally Significant','regionally significant'],['BRM 1:200K','1:200 000']].flatMap(([k,l])=>F(k).map(t=>`${esc(txt_(t.description||t.brm||t.rsbrm||t.code))} (${l})`));
 if(brm.length)rows.push(['Basic raw materials mapped at the site',[...new Set(brm)].join('<br>')]);
 add('Garden Bore Suitability','Garden bore suitability',a=>esc(txt_(a[0].suitbty)));
 add('Iron Staining Risk','Iron staining risk from bore water',a=>esc(txt_(a[0].risk)));
 add('Recorded Flood Extents','Recorded flood extents within 100 m',a=>[...new Set(a.map(t=>`${esc(txt_(t.hyd_name||t.location))}${y(t.start_date)?' ('+y(t.start_date)+')':''}${t.ext_type?', '+esc(txt_(t.ext_type)):''}`))].join('<br>'));
 for(const[k,l]of[['LQ Phosphorus export risk','Phosphorus export risk (DPIRD)'],['LQ Microbial purification','Microbial purification (DPIRD)'],['LQ Soil water storage','Soil water storage (DPIRD)']])add(k,l,a=>esc(txt_(a[0].decode)));
 add('Hydrographic Subcatchment','Surface water catchment',a=>esc([a[0].catch_name,a[0].basin_name&&(/basin/i.test(a[0].basin_name)?a[0].basin_name:a[0].basin_name+' basin'),a[0].management].filter(Boolean).map(txt_).join(', ')));
 add('WRIMS Groundwater Resource','Groundwater resources (WRIMS)',a=>a.map(t=>esc(`${txt_(t.aquifer)}, ${txt_(t.area_name)}${t.subarea?' / '+txt_(t.subarea):''}${t.allocationplan?' ('+txt_(t.allocationplan)+')':''}`)).join('<br>'));
 add('Regolith 500 m','Regolith (500 m grid)',a=>esc(`${txt_(a[0].regcode)}${a[0].narrative?': '+txt_(a[0].narrative):''}`));
 add('Faults and Dykes within 500 m','Faults and dykes within 500 m',a=>[...new Set(a.map(t=>esc(`${txt_(t.feature)}${t.name?' ('+txt_(t.name)+')':''}`)))].join('<br>'));
 return{rows,fail}}
async function slipQuery([name,svc,id,desc,o={}],ll,lot){
 const p={...geomParams(ll,o.pt?null:lot),spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:o.g?'true':'false',outSR:'4326'};if(o.r){p.distance=o.r;p.units='esriSRUnit_Meter'}if(o.n)p.resultRecordCount=Math.max(2,o.n);
 try{const d=await slipPost(svc,id,p);
  const F=(d.features||[]).map(f=>{const a=lowA(f.attributes);const g=f.geometry;if(g){a._geom=g;if(g.x!=null)a._distance_m=Math.round(map.distance(ll,L.latLng(g.y,g.x)))}return a});
  F.sort((a,b)=>(a._distance_m??0)-(b._distance_m??0));return{success:true,count:F.length,features:F}}
 catch(e){return{success:false,error:String(e.message||e)}}}
const STC=new Map();function cachedStudy(ll,lot,onProg){const k=`${ll.lat.toFixed(5)},${ll.lng.toFixed(5)}|${lot?.land_id||lot?.area||''}`,h=STC.get(k);
 if(h&&Date.now()-h.t<30*60e3){if(onProg)h.cb.push(onProg);h.p.then(()=>onProg?.(QL.length,QL.length));return h.p}
 const e={t:Date.now(),cb:onProg?[onProg]:[]};const p=e.p=runStudy(ll,(i,n)=>{for(const f of e.cb)try{f(i,n)}catch(_){}},lot);STC.set(k,e);p.catch(()=>STC.delete(k));if(STC.size>20)STC.delete(STC.keys().next().value);return p}
async function runStudy(ll,onProg,lot){const raw={};let i=0,done=0;const dP=runDistances(ll,lot).catch(()=>({}));
 const work=async()=>{while(i<QL.length){const q=QL[i++];raw[q[0]]=await slipQuery(q,ll,lot);onProg?.(++done,QL.length)}};
 const cP=siloClimate(ll).catch(e=>({error:String(e.message||e)}));await Promise.all(Array.from({length:12},work));const st=buildStudy(raw,ll);st.raw=raw;st.distances=await dP;st.climate=await cP;
 if(lot){st.lot_used=true;st.sections.lot={land_id:lot.land_id,address:lot.address,area_m2:lot.area,lot_number:lot.lot_number}}return st}

// ---- interpretation: a JavaScript port of GeoDesk v11 desktop_study.py (interpret_*) and interpret_rules.py ----
const st_=(R,k)=>{const r=R[k];return r==null?'not_queried':!r.success?'failed':r.count>0?'ok':'empty'},
 fe_=(R,k)=>R[k]?.success?R[k].features:[], f1_=(R,k)=>fe_(R,k)[0]||{},
 num_=v=>{const x=parseFloat(v);return isFinite(x)?x:null}, txt_=v=>v==null?'':String(v).trim(),
 has_=(t,...w)=>{t=(t||'').toLowerCase();return w.some(x=>t.includes(x))}, g_=x=>String(+(+x).toFixed(2)),
 lcf_=s=>{if(!s)return s;const w=s.split(/\s/)[0];return w.length>1&&w===w.toUpperCase()&&/[A-Z]/.test(w)?s:s[0].toLowerCase()+s.slice(1)},
 tidy_=s=>String(s||'').split(/\s+/).join(' ').trim(), title_=s=>String(s||'').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
const ASS_TXT={1:'High to moderate risk of ASS occurring within 3 m of natural soil surface',2:'Moderate to low risk of ASS occurring within 3 m of natural soil surface, but high to moderate risk of ASS beyond 3 m of natural soil surface'};
const SECTION_LAYERS={acid_sulfate_soils:ASSR.map(a=>'ASS Risk '+a[1]),geology:['Geology 1:500K Cenozoic','Geology 1:100K Bedrock','Geology 1:500K Bedrock'],
 soils:['WA Soil Groups','Soil Landscape (Best Available)','DPIRD Soil Landscape Systems','DPIRD Soil Landscape Zones'],groundwater:['DWER Water Information Sites','Perth Depth to Groundwater Contours','Groundwater Areas'],
 gw_salinity:['Groundwater Salinity'],flooding:['Floodplain Area','Floodplain 1 in 100 AEP','Floodplain Development Control'],bushfire:['Bushfire Prone Areas'],aboriginal_heritage:['Aboriginal Heritage Register','Aboriginal Heritage Protected Areas'],
 water_resources:['Public Drinking Water Source Area','Peel-Harvey Coastal Plain Catchment','Swan Canning Development Control Area','Sewer District'],wellhead_protection:['Wellhead Protection Zones'],zoning:['Region Scheme Zones'],coastal:['SPP 2.6 Coastal Planning'],
 dpird_land_quality:LQL.map(q=>'DPIRD '+q[2]),contamination:['Contaminated Sites'],drillholes:['Mineral Exploration Drillholes']};
function buildStudy(R,ll){const s={},flags=[],gaps=[];
 // acid sulfate soils
 {const S={risk:'',risk_class:null,mapped_region:'',details:'',flags:[]},keys=SECTION_LAYERS.acid_sulfate_soils;let best=null;
  for(const k of keys)for(const f of fe_(R,k)){const rc=num_(f.risk_class);if(rc==null)continue;if(!best||rc<best[0])best=[Math.round(rc),k.replace('ASS Risk ',''),txt_(f.risk_category)]}
  if(best){const[rc,reg,cat]=best;Object.assign(S,{risk_class:rc,mapped_region:reg,risk:`Class ${rc} - `+(ASS_TXT[rc]||cat),details:`The DWER Acid Sulfate Soil Risk Map (${reg}) shows the site within a Class ${rc} area: ${lcf_(ASS_TXT[rc]||cat)}.`});
   if(rc===1)S.flags.push('ASS: site mapped as Class 1 (high to moderate risk within 3 m). ASS sampling should be allowed for where excavation or dewatering is proposed.');
   if(rc===2)S.flags.push('ASS: site mapped as Class 2 (moderate to low risk within 3 m, high to moderate beyond 3 m). Relevant to excavation or dewatering deeper than 3 m.')}
  else if(keys.every(k=>st_(R,k)==='failed')){S.risk='Not determined - ASS risk mapping could not be queried';S.details=S.risk+'.'}
  else{S.risk='No ASS risk class mapped at the site';S.details='The site is not within a Class 1 or Class 2 area on the DWER regional Acid Sulfate Soil risk maps (Swan Coastal Plain, Albany-Torbay, Estuaries, Geraldton, Lower South West, Pilbara Coastline). This means either a low to nil mapped risk or that the site is outside the mapped regions; it is not a site-specific assessment.'}
  s.acid_sulfate_soils=S}
 // geology
 {const S={units:[],surficial:null,bedrock:null,details:'',flags:[]};
  for(const[k,role]of[['Geology 1:500K Cenozoic','surficial'],['Geology 1:100K Bedrock','bedrock'],['Geology 1:500K Bedrock','bedrock']]){const a=f1_(R,k);if(!txt_(a.unitname))continue;
   const u={source:k,role,unit_name:txt_(a.unitname),code:txt_(a.code),description:txt_(a.descriptn),age:[a.agefrom,a.ageto].filter(Boolean).join(' to ')};S.units.push(u);if(!S[role])S[role]=u}
  if(!S.units.length)S.details='No GSWA geology mapping was returned for this location.';s.geology=S}
 // soils
 {const S={soil_group:'',map_unit:'',map_unit_name:'',map_unit_description:'',landscape_zone:'',landscape_system:'',system_description:'',zone_description:'',mapping_project:'',mapping_reliability:'',details:'',flags:[]};
  let a=f1_(R,'WA Soil Groups');if(a.wasg_decode){S.soil_group=txt_(a.wasg_decode);S.map_unit=txt_(a.mu_symbol);const p=num_(a.muwasgs_p1);S.soil_group_percent=p;
   S.details=`Dominant WA Soil Group: ${S.soil_group}`+(p!=null?` (${g_(p)}% of map unit ${S.map_unit})`:'')+(p!=null&&p<50?'. The dominant group covers less than half of the map unit, so soil conditions across the unit are variable':'')+'.'}
  a=f1_(R,'Soil Landscape (Best Available)');if(Object.keys(a).length){S.map_unit=S.map_unit||txt_(a.mu_symbol);S.map_unit_name=txt_(a.mu_name);S.map_unit_description=txt_(a.mu_sum_des);S.mapping_project=txt_(a.proj_name);S.mapping_reliability=txt_(a.proj_relia)}
  a=f1_(R,'DPIRD Soil Landscape Systems');if(a.mu_name){S.landscape_system=txt_(a.mu_name);S.system_description=txt_(a.mu_sum_des)}
  a=f1_(R,'DPIRD Soil Landscape Zones');if(a.mu_name){S.landscape_zone=txt_(a.mu_name);S.zone_description=txt_(a.mu_sum_des)}
  S.soil_sites_nearby=R['DPIRD Soil Sites']?.success?R['DPIRD Soil Sites'].count:null;s.soils=S}
 // groundwater (SLIP part; the WML model sits alongside it in the report)
 {const S={bores:[],bores_nearby:0,depth_to_groundwater_m:null,details:'',flags:[]},P=[];
  const B=fe_(R,'DWER Water Information Sites').map(f=>({id:txt_(f.site_ref),name:txt_(f.site_name),type:[f.site_type,f.site_subtype].map(txt_).filter(x=>x&&x!=='N/A').join(' - '),distance_m:f._distance_m,
   depth_m:num_(f.tot_construct_depth_mbgl)??num_(f.drilled_depth_mbgl),aquifers:txt_(f.aquifers)==='N/A'?'':txt_(f.aquifers),lithology_log:txt_(f.lithology_logs_avail)}));
  S.bores=B.slice(0,10);S.bores_nearby=B.length;
  if(B.length){const n=B[0];P.push(`${B.length}${B.length>=60?' or more':''} DWER water information site(s) are recorded within 2 km of the site`+(n.distance_m!=null?`, the nearest (${n.id}${n.type?', '+n.type:''}) approximately ${n.distance_m} m away`:'')+'.');
   if(B.some(b=>/^y/i.test(b.lithology_log)))P.push('Lithology logs are flagged as available for one or more of these sites (DWER Water Information Reporting).')}
  else if(st_(R,'DWER Water Information Sites')==='empty')P.push('No DWER water information sites are recorded within 2 km of the site.');
  const C=fe_(R,'Perth Depth to Groundwater Contours').map(f=>num_(f.contour)).filter(x=>x!=null).sort((a,b)=>a-b);
  if(C.length){const lo=C[0],hi=C[C.length-1];S.depth_to_groundwater_m={min:lo,max:hi,source:'DWER-095 (2019 minimum depth contours)'};
   P.push(`DWER Gnangara-Jandakot mapping (2019, minimum depth to groundwater contours) within 300 m of the site indicates a minimum (shallowest) depth to groundwater in the order of ${lo===hi?g_(lo)+' m':g_(lo)+' m to '+g_(hi)+' m'} below ground level.`);
   if(lo<=3)S.flags.push(`GROUNDWATER: mapped minimum depth to groundwater about ${g_(lo)} m near the site. Allow for groundwater in excavations and footing design; confirm on site.`)}
  const ga=f1_(R,'Groundwater Areas');if(ga.name){S.groundwater_area=txt_(ga.name);P.push(`The site is within the ${S.groundwater_area} Groundwater Area proclaimed under the RIWI Act 1914.`)}
  S.details=P.join(' ');s.groundwater=S}
 // groundwater salinity
 {const S={salinity_range:'',details:'',flags:[]},t=txt_(f1_(R,'Groundwater Salinity').tds_mg_l_);
  if(t){S.salinity_range=t;S.details=`DWER statewide mapping indicates groundwater salinity in the range ${t} mg/L total dissolved solids.`;const n=t.replace(/[<>]/g,'').split('-').map(num_).filter(x=>x!=null);
   if(n.length&&Math.min(...n)>=3000)S.flags.push(`GW SALINITY: mapped groundwater salinity ${t} mg/L TDS. Allow for soil and groundwater aggressivity testing for concrete and steel exposure classification.`)}
  s.gw_salinity=S}
 // flooding
 {const S={in_floodplain:false,zone:'',details:'',flags:[]},H=[];
  for(const[k,lab]of[['Floodplain 1 in 100 AEP','1 in 100 (1%) AEP floodway / flood fringe'],['Floodplain Area','FPM floodplain area'],['Floodplain Development Control','1% AEP floodplain development control area']]){const a=f1_(R,k);if(!Object.keys(a).length)continue;
   H.push([lab,txt_(a.ext_type),txt_(a.hyd_name||a.hydronym||a.location)].filter(Boolean).join(' - '))}
  if(H.length){S.in_floodplain=true;S.zone=H.join('; ');S.details=`The site is within DWER floodplain mapping (${S.zone}).`;S.flags.push('FLOODING: site within DWER mapped floodplain. Finished floor and fill levels should be checked against DWER flood levels.')}
  else if(['Floodplain Area','Floodplain 1 in 100 AEP'].some(k=>st_(R,k)==='empty'))S.details='The site is not within DWER Floodplain Mapping (FPM) areas. FPM covers selected waterways only; absence of mapping does not mean absence of flood risk.';
  const lv=f1_(R,'Flood Level Points');if(lv.fldlvl_100!=null){S.flood_level_1pc_mahd=lv.fldlvl_100;S.details+=` The nearest FPM flood level point within 1 km (${lv._distance_m} m away) gives a 1% AEP level of ${lv.fldlvl_100} m AHD.`}
  s.flooding=S}
 // bushfire
 {const S={in_bpa:false,details:'',flags:[]},a=f1_(R,'Bushfire Prone Areas');
  if(Object.keys(a).length){S.in_bpa=true;const d=[a.designation,a.planningarea].map(txt_).filter(Boolean).join(', ');S.designation=d;S.details='The site is within a designated Bushfire Prone Area'+(d?` (${d})`:'')+' on the DFES/OBRM map.';
   S.flags.push('BUSHFIRE: site in a designated Bushfire Prone Area. A BAL assessment by an accredited practitioner may be required under SPP 3.7 (not part of this scope).')}
  else if(st_(R,'Bushfire Prone Areas')==='empty')S.details='The site is not within a designated Bushfire Prone Area.';s.bushfire=S}
 // heritage
 {const S={sites_nearby:0,sites:[],details:'',flags:[]},F=fe_(R,'Aboriginal Heritage Register');
  if(F.length){S.sites_nearby=F.length;S.sites=F.slice(0,8).map(f=>({id:txt_(f.ach_identifier),name:/^y/i.test(txt_(f.culturally_sensitive))?'(culturally sensitive, not shown)':txt_(f.name),status:txt_(f.place_status),type:txt_(f.place_type)}));
   S.details=`${F.length} place(s) on the DPLH Aboriginal Cultural Heritage Register are mapped within 1 km of the site.`;S.flags.push(`HERITAGE: ${F.length} registered Aboriginal cultural heritage place(s) within 1 km. An ACHIS search is recommended before ground disturbance.`)}
  else if(st_(R,'Aboriginal Heritage Register')==='empty')S.details='No places on the DPLH Aboriginal Cultural Heritage Register are mapped within 1 km of the site. A formal ACHIS search should still be undertaken for due diligence.';
  if(fe_(R,'Aboriginal Heritage Protected Areas').length){S.in_protected_area=true;S.details+=' An Aboriginal Heritage Protected Area is mapped within 500 m.';S.flags.push('HERITAGE: an Aboriginal Heritage Protected Area is mapped within 500 m. Consult DPLH before any ground-disturbing work.')}
  s.aboriginal_heritage=S}
 // water resources
 {const S={in_pdwsa:false,details:'',flags:[]},a=f1_(R,'Public Drinking Water Source Area');
  if(Object.keys(a).length){S.in_pdwsa=true;S.pdwsa_name=txt_(a.name);S.pdwsa_priority=txt_(a.priority);const pr=S.pdwsa_priority?` (Priority ${S.pdwsa_priority.replace(/^P(?=\d)/,'')})`:'';
   S.details=`The site is within the ${S.pdwsa_name||'a'} Public Drinking Water Source Area${pr}.`;S.flags.push(`PDWSA: site within ${S.pdwsa_name||'a'} drinking water source area${pr}. Land use and fieldwork controls under DWER water quality protection notes apply.`)}
  else if(st_(R,'Public Drinking Water Source Area')==='empty')S.details='The site is not within a Public Drinking Water Source Area.';
  const swk=QL.filter(q=>q[0].startsWith('SWRA ')).map(q=>q[0]);S.swra=swk.filter(k=>fe_(R,k).length).map(k=>k.slice(5));S.swra_failed=swk.some(k=>st_(R,k)==='failed');
  if(S.swra.length){S.details+=` SPP 2.9 Water mapping shows the site within the following sensitive water resource area criteria: ${S.swra.join('; ')}. The mapping is indicative; the Planning for Water Guidelines definition governs.`;
   S.flags.push(`SWRA: site within mapped sensitive water resource area criteria ${S.swra.map(x=>x.split(')')[0]+')').join(', ')} (SPP 2.9). Relevant to onsite wastewater design; confirm against the Planning for Water Guidelines.`)}
  else if(!S.swra_failed)S.details+=' The site is not within a mapped SPP 2.9 sensitive water resource area (indicative mapping; the Planning for Water Guidelines definition governs).';
  if(fe_(R,'Peel-Harvey Coastal Plain Catchment').length){S.peel=true;S.details+=' The site is within the Peel-Harvey Coastal Plain Catchment.'}
  if(fe_(R,'Swan Canning Development Control Area').length){S.swan_dca=true;S.details+=' The site is within the Swan Canning Development Control Area.'}
  const sd=f1_(R,'Sewer District');if(Object.keys(sd).length){S.sewer=[txt_(sd.sd_number),tc_(txt_(sd.sd_name))].filter(Boolean).join(' ');S.details+=` The site is within Water Corporation sewer district ${S.sewer}; connection availability should be confirmed with the Water Corporation.`}
  else if(st_(R,'Sewer District')==='empty')S.details+=' The site is not within a mapped Water Corporation sewer district.';
  s.water_resources=S}
 {const S={in_wellhead_zone:false,details:'',flags:[]},a=f1_(R,'Wellhead Protection Zones');
  if(Object.keys(a).length){S.in_wellhead_zone=true;const nm=txt_(a.name||a.label);S.details='A Wellhead Protection Zone'+(nm?` (${nm})`:'')+' is mapped within 500 m of the site.';S.flags.push('WELLHEAD: Wellhead Protection Zone within 500 m. Onsite wastewater disposal is constrained; confirm against the Planning for Water Guidelines.')}
  else if(st_(R,'Wellhead Protection Zones')==='empty')S.details='No Wellhead Protection Zone is mapped within 500 m of the site.';s.wellhead_protection=S}
 // zoning
 {const S={zone:'',scheme:'',lga:'',details:'',flags:[]},a=f1_(R,'Region Scheme Zones'),RSN={MRS:'Metropolitan Region Scheme',PRS:'Peel Region Scheme',GBRS:'Greater Bunbury Region Scheme'};
  const LOC=' Local planning scheme zoning and R-Codes are no longer published on the public SLIP service; check the local government scheme map or PlanWA.';
  if(Object.keys(a).length){S.zone=txt_(a.descriptio);const cl=txt_(a.rs_class);S.scheme=RSN[txt_(a.reg_scheme)]||txt_(a.reg_scheme);
   if(S.zone)S.details=`Under the ${S.scheme||'region scheme'} the site is ${/reserve/i.test(cl)?'reserved for':'in the'} ${S.zone} ${/reserve/i.test(cl)?'reserve':'zone'}.`+LOC;
   if(has_(S.zone,'industr'))S.flags.push(`ZONING: region scheme ${S.zone}. Past land use should be reviewed for potential contamination.`)}
  else if(st_(R,'Region Scheme Zones')==='empty')S.details='The site is outside the Perth, Peel and Greater Bunbury region schemes.'+LOC;
  const lga=txt_(f1_(R,'Local Government').name);if(lga)S.lga_name=(lga.includes(',')?title_(lga.split(',')[1].trim()+' '+lga.split(',')[0].trim()):title_(lga)).replace(/\bOf\b/g,'of');s.zoning=S}
 // coastal
 {const S={in_coastal_zone:false,details:'',flags:[]};if(fe_(R,'SPP 2.6 Coastal Planning').length){S.in_coastal_zone=true;S.details='A State Planning Policy 2.6 (State Coastal Planning) mapped feature lies within 300 m of the site.';
   S.flags.push('COASTAL: SPP 2.6 mapping within 300 m. A coastal hazard assessment may be required by the approving authority.')}
  else if(st_(R,'SPP 2.6 Coastal Planning')==='empty')S.details='No State Planning Policy 2.6 mapped feature lies within 300 m of the site.';s.coastal=S}
 // DPIRD land qualities
 {const S={qualities:{},details:'',flags:[]};
  for(const[k,id,lab]of LQL){const a=f1_(R,'DPIRD '+lab);if(!a.decode)continue;const ck=Object.keys(a).find(x=>/_cod|_code|^drain_pot|^land_insta/.test(x));S.qualities[k]={label:lab,code:txt_(ck?a[ck]:''),description:txt_(a.decode)}}
  for(const[k,w]of[['waterlogging','waterlogging'],['land_instability','land instability'],['flood_risk','flooding']]){const q=S.qualities[k];if(q&&/^H/i.test(q.code))S.flags.push(`${w.toUpperCase()}: DPIRD land-quality mapping rates the map unit high for ${w} (${q.description}).`)}
  const q=S.qualities.ease_of_excavation;if(q&&/^H/i.test(q.code))S.flags.push(`EXCAVATION: DPIRD land-quality mapping indicates difficult excavation over much of the map unit (${q.description}). Rock or hardpan refusal is possible.`);
  s.dpird_land_quality=S}
 // contamination
 {const S={sites_nearby:0,sites:[],details:'',flags:[]},F=fe_(R,'Contaminated Sites');
  if(F.length){S.sites_nearby=F.length;S.sites=F.slice(0,8).map(f=>({name:`Site ${txt_(f.css_site_id)}`,classification:txt_(f.classification),lot:txt_(f.plan_lot_number)}));const cl=[...new Set(S.sites.map(x=>x.classification).filter(Boolean))].sort();
   S.details=`${F.length} parcel(s) on the DWER Contaminated Sites Database are mapped within 500 m of the site`+(cl.length?` (classifications: ${cl.join('; ')})`:'')+'.';
   S.flags.push(`CONTAMINATION: ${F.length} DWER Contaminated Sites Database parcel(s) within 500 m. A Basic Summary of Records should be obtained.`)}
  else if(st_(R,'Contaminated Sites')==='empty')S.details='No parcels on the public DWER Contaminated Sites Database are mapped within 500 m. The public database lists only certain classifications; a nil result does not confirm the absence of contamination.';
  s.contamination=S}
 // drillholes
 {const F=fe_(R,'Mineral Exploration Drillholes');s.drillholes={holes_nearby:F.length,holes:F.slice(0,8).map(f=>({id:txt_(f.holeid),depth_m:num_(f.maxdepth),type:txt_(f.holetype),distance_m:f._distance_m,anumber:txt_(f.anumber)})),
   details:F.length?`${F.length}${F.length>=40?' or more':''} open-file mineral exploration drillhole(s) are recorded within 2 km (DMIRS-046).`:st_(R,'Mineral Exploration Drillholes')==='empty'?'No open-file mineral exploration drillholes are recorded within 2 km.':'',flags:[]}}
 // map sheets and lot
 s.map_sheets={sheets_50k:fe_(R,'1:50K Sheet Index').map(f=>({name:title_(f.sheet_name||f.name),number:txt_(f.sheet_numb||f.number_)})),sheets_250k:fe_(R,'1:250K Sheet Index').map(f=>({name:title_(f.sheet_name||f.name),number:txt_(f.number_||f.sheet_numb)}))};
 {const a=f1_(R,'Cadastre'),rg=a._geom?.rings;let area=null;if(rg){const Z='MGA'+mgaZ(ll.lng);area=Math.abs(rg.reduce((t,ring)=>{const p=ring.map(q=>proj4('WGS84',Z,q));let A=0;for(let i=0,j=p.length-1;i<p.length;j=i++)A+=(p[j][0]+p[i][0])*(p[j][1]-p[i][1]);return t+A/2},0))}
  s.lot={land_id:txt_(a.land_id),address:[[a.road_number_1,tc_(txt_(a.road_name)),cap1_(txt_(a.road_type))].map(txt_).filter(Boolean).join(' '),tc_(txt_(a.locality))].filter(Boolean).join(', '),area_m2:area?Math.round(area):null}}
 for(const[k,S]of Object.entries(s)){if(!S||typeof S!=='object')continue;flags.push(...(S.flags||[]));const f=(SECTION_LAYERS[k]||[]).filter(n=>st_(R,n)==='failed');
  if(f.length){S.data_gap=`The following data source(s) could not be queried at the time of the study and should be checked manually: ${f.join(', ')}.`;gaps.push(`${title_(k.replace(/_/g,' '))}: ${S.data_gap}`)}}
 return{schema:'geodesk-11-web',coordinates:{lat:ll.lat,lon:ll.lng},date:new Date().toISOString(),sections:s,flags,data_gaps:gaps,
  sources:QL.map(q=>({name:q[0],description:q[3],status:st_(R,q[0]),count:R[q[0]]?.count??null,error:R[q[0]]?.error||''}))}}

function interpretRules(study,jobType){const s=study.sections,so=s.soils,geo=s.geology,gw=s.groundwater,ass=s.acid_sulfate_soils,lq=s.dpird_land_quality.qualities,I={};
 // site context
 const P1=[];if(so.landscape_zone||so.landscape_system)P1.push(`DPIRD soil-landscape mapping places the site within the ${[so.landscape_zone&&so.landscape_zone+' soil-landscape zone',so.landscape_system].filter(Boolean).join(' and the ')}.`);
 const desc=tidy_(so.map_unit_description);if(desc){const lab=[so.map_unit&&'map unit '+so.map_unit,so.map_unit_name&&`(${so.map_unit_name})`].filter(Boolean).join(' ');P1.push(`The mapped ${lab||'soil-landscape unit'} is described by DPIRD as: "${desc.replace(/\.$/,'')}".`)}
 else if(so.system_description)P1.push(`The system is described by DPIRD as: "${tidy_(so.system_description).replace(/\.$/,'')}".`);
 if(so.soil_group)P1.push(`The dominant WA Soil Group in the map unit is ${lcf_(so.soil_group)}`+(so.soil_group_percent!=null?` (${g_(so.soil_group_percent)}% of the unit).`:'.'));
 if(has_(so.mapping_reliability,'low'))P1.push('DPIRD rates this mapping as low reliability (mid-scale or imprecise), so it is indicative only at lot scale.');
 const P2=[],su=geo.surficial,be=geo.bedrock;if(su)P2.push(`GSWA 1:500 000 Cenozoic geology mapping shows the surficial unit at the site as ${su.unit_name}${su.description?` (${lcf_(su.description).replace(/\.$/,'')})`:''}.`);
 if(be)P2.push(`${su?'The underlying interpreted bedrock':'The interpreted bedrock'} on GSWA ${be.source.includes('100K')?'1:100 000':'1:500 000'} mapping is ${be.unit_name}${be.description?` (${lcf_(be.description).replace(/\.$/,'')})`:''}.`);
 if(P2.length)P2.push('This mapping is regional in scale and does not replace site investigation.');
 const P3=[gw.details,s.gw_salinity.details,ass.details].filter(Boolean);
 I.site_context=[P1.join(' '),P2.join(' '),P3.join(' ')].filter(Boolean);
 // preliminary ground considerations (worded as items for the investigation to confirm)
 const soilT=[so.soil_group,so.map_unit_description,so.map_unit_name,so.system_description].join(' '),surfT=su?`${su.unit_name} ${su.description}`:'',bedT=be?`${be.unit_name} ${be.description}`:'',C=[],N=[];
 if(has_(soilT+surfT,'limestone','calcarenite','calcareous')){C.push('Limestone or calcareous material is indicated by the mapping. Depth to limestone can vary over short distances, so borehole refusal depth and the presence of pinnacles or solution features should be checked across the building area.');N.push('Limestone mapped: expect variable refusal.')}
 if(has_(soilT,'clay','duplex','loamy','loam'))C.push('Clayey or duplex (sand over clay) soils are indicated by the mapping. The depth to and reactivity of any clay should be established by sampling and laboratory testing for site classification to AS 2870.');
 if(/\bsand(?!stone)/i.test(soilT+' '+surfT)&&!has_(soilT,'clay','duplex'))C.push('Sandy soils are indicated by the mapping. The in-situ density of the sand should be assessed with penetrometer testing, as loose sand near the surface affects footing performance and may require compaction.');
 if(has_(soilT+surfT,'gravel','laterit','ironstone','duricrust','ferricrete'))C.push('Gravelly, lateritic or cemented materials are indicated by the mapping. Cemented layers can cause shallow auger refusal and difficult excavation.');
 if(has_(soilT+surfT,'wet','swamp','peat','organic','estuarine','lagoonal','alluvi','lacustrine'))C.push('Alluvial, swamp or seasonally wet soils are indicated by the mapping. Soft or organic layers and shallow groundwater should be checked for.');
 if(!su&&has_(bedT,'granit','gneiss','dolerite','basalt','greenstone','migmatite','granulite','schist','quartzite'))C.push(`No Cenozoic cover is mapped at 1:500 000 and the interpreted bedrock is ${be.unit_name}. Residual soils over weathered rock, with variable depth to rock, should be anticipated and confirmed.`);
 for(const[k,w]of[['ease_of_excavation','ease of excavation'],['site_drainage','site drainage potential'],['waterlogging','waterlogging']]){const q=lq[k];if(q&&/^[MH]/i.test(q.code))C.push(`DPIRD land-quality mapping for ${w}: ${lcf_(q.description)}.`)}
 const d=gw.depth_to_groundwater_m;if(d&&d.min<=3)C.push(`Mapped minimum depth to groundwater near the site is about ${g_(d.min)} m. Groundwater may be encountered in the investigation and in service or footing excavations.`);
 if(ass.risk_class===1)C.push('The site is mapped as Class 1 for acid sulfate soils (high to moderate risk within 3 m). Soil disturbed below the water table, or dewatering, would need ASS assessment.');
 else if(ass.risk_class===2)C.push('The site is mapped as Class 2 for acid sulfate soils (moderate to low risk within 3 m, high to moderate beyond 3 m). This is relevant only to excavation or dewatering deeper than about 3 m.');
 if(jobType==='sse'&&so.soil_group)C.push('For onsite wastewater disposal, soil category and permeability must be determined on site in accordance with AS/NZS 1547:2012; the mapping above only indicates the likely soil type.');
 I.key_risks=C;
 // additional scopes
 const A=[];if(ass.risk_class===1)A.push('Acid sulfate soil sampling and laboratory analysis, if excavation below the water table or dewatering is proposed (provisional).');
 if(d&&d.min<=3)A.push('Installation of a groundwater monitoring well to record groundwater level (provisional).');
 if(s.contamination.sites_nearby)A.push('Contamination assessment by specialist environmental consultants we work closely with, if required by the approving authority.');
 if(s.flooding.in_floodplain)A.push('Review of DWER flood levels against proposed finished floor and fill levels.');
 if(s.coastal.in_coastal_zone)A.push('Coastal hazard assessment under State Planning Policy 2.6, if required by the approving authority.');
 if(s.aboriginal_heritage.sites_nearby)A.push('Aboriginal Cultural Heritage Inquiry System (ACHIS) search prior to ground disturbance (by the client or on request).');
 if(s.bushfire.in_bpa)A.push('Bushfire Attack Level (BAL) assessment by an accredited practitioner (by others).');
 if(s.gw_salinity.flags.length)A.push('Soil and groundwater aggressivity testing for concrete and steel exposure classification.');
 I.additional_scopes=A;
 // summary sentence (GeoDesk proposal_summary)
 const b=[];if(so.soil_group)b.push(`DPIRD mapping indicates ${lcf_(so.soil_group)} as the dominant soil group`);if(su)b.push(`GSWA mapping shows ${su.unit_name} at surface`);else if(be)b.push(`GSWA mapping shows ${be.unit_name} as the interpreted bedrock`);
 let o=b.length?'Our desktop review of public mapping found that '+b.join(' and ')+'.':'';if(d)o+=` Mapped minimum depth to groundwater near the site is about ${g_(d.min)} m.`;if(ass.risk_class===1||ass.risk_class===2)o+=` The site is within a Class ${ass.risk_class} acid sulfate soil risk area.`;
 I.proposal_summary=o.trim();
 // expected profile: mapped descriptions only, top down
 const Lr=[];if(desc)Lr.push(['DPIRD soil-landscape map unit',desc]);else if(so.soil_group)Lr.push(['DPIRD WA Soil Group',so.soil_group]);if(su)Lr.push(['GSWA 1:500K Cenozoic',[su.unit_name,su.description].filter(Boolean).join(': ')]);if(be)Lr.push([be.source,[be.unit_name,be.description].filter(Boolean).join(': ')]);
 I.expected_profile=Lr;return I}

// GeoDesk scope estimator (geodesk-report generate_docs.py estimate_boreholes; hole counts only: the lab allowance and fees stay in GeoDesk)
const HOLE_LBL={hand_auger_2m:['hand-augered borehole','hand-augered boreholes','2.0 m'],solid_auger_4m:['machine-augered borehole','machine-augered boreholes','4.0 m'],'solid_auger_6.5m':['machine-augered borehole','machine-augered boreholes','6.5 m'],
 dcp_1m:['dynamic cone penetrometer (DCP) test','dynamic cone penetrometer (DCP) tests','1.0 m'],dcp_2m:['dynamic cone penetrometer (DCP) test','dynamic cone penetrometer (DCP) tests','2.0 m'],perm_test:['in-situ constant-head permeability test','in-situ constant-head permeability tests','']};
const NW_=['zero','one','two','three','four','five','six','seven','eight','nine','ten'],nw_=n=>n>=0&&n<=10?NW_[n]:String(n);
function estimateHoles(area,jt){area=area||800;
 if(jt==='site_class')return area<500?{solid_auger_4m:2,dcp_1m:2}:area<1500?{solid_auger_4m:3,dcp_1m:3}:{solid_auger_4m:4,dcp_1m:4};
 if(jt==='sse'){const n=area<2000?3:area<10000?5:Math.max(6,Math.floor(area/2000));return{hand_auger_2m:n,perm_test:n,dcp_1m:n}}
 if(area<500)return{solid_auger_4m:2,dcp_2m:2};if(area<2000)return{solid_auger_4m:3,dcp_2m:3};if(area<10000)return{'solid_auger_6.5m':4,dcp_2m:4};const n=Math.max(5,Math.floor(Math.sqrt(area)/50));return{'solid_auger_6.5m':n,dcp_2m:n}}
function scopeProse(h,jt){const p=Object.entries(h).filter(([,c])=>c).map(([k,c])=>{const[s1,pl,dp]=HOLE_LBL[k];return`${nw_(c)} ${c===1?s1:pl}${dp?' to '+dp:''}`});
 const j=p.length===1?p[0]:p.slice(0,-1).join(', ')+' and '+p[p.length-1];
 const purpose={sse:' The investigation is to characterise the soil profile, soil category and permeability for onsite wastewater disposal.',site_class:' The investigation is to characterise the soil profile for site classification to AS 2870.'}[jt]||' The investigation is to characterise the subsurface profile and provide geotechnical recommendations for the proposed development.';
 return `The proposed investigation comprises ${j}, with laboratory testing to suit the soils encountered, followed by reporting.${purpose}`}

// figures in the GeoDesk style: SLIP map export over the GA topographic map, with cadastre, site crosshair, scale bar and north arrow
const imgOf=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);const b=await r.blob();if(!/^image\//.test(b.type))throw new Error('not an image');return createImageBitmap(b)};
let FIGLOT=null;
async function slipFigure(ll,svc,show,buf,title,siteTxt,op=.8,cad=true){const S=2,W=800*S,H=500*S,T=34*S,F=(sz,w=400)=>`${w} ${sz*S}px "Hanken Grotesk",Arial,sans-serif`;
 const P=L.CRS.EPSG3857,o=P.project(ll),k=1/Math.cos(ll.lat*Math.PI/180),hx=buf*k,hy=hx*(H-T)/W,bb=`${(o.x-hx).toFixed(1)},${(o.y-hy).toFixed(1)},${(o.x+hx).toFixed(1)},${(o.y+hy).toFixed(1)}`;
 const ex=(base,lay,trans)=>`${base}/export?bbox=${bb}&bboxSR=3857&imageSR=3857&size=${W},${H-T}&dpi=${96*S}&format=png32&transparent=${trans}${lay?'&layers=show:'+lay:''}&f=image`;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,W,H);
 const [bm,th,cd]=await Promise.all([imgOf(ex('https://services.ga.gov.au/gis/rest/services/NationalBaseMap/MapServer','',false)).catch(()=>null),
  imgOf(ex(SLIPB+svc+'/MapServer',show,true)).catch(()=>null),cad&&buf<=1500?imgOf(ex(SLIPB+'Property_and_Planning/MapServer','2',true)).catch(()=>null):null]);
 if(!th)return null;
 if(bm){c.globalAlpha=.55;c.drawImage(bm,0,T);c.globalAlpha=1}c.globalAlpha=op;c.drawImage(th,0,T);c.globalAlpha=1;if(cd){c.globalAlpha=.55;c.drawImage(cd,0,T);c.globalAlpha=1}
 if(FIGLOT){const px=q=>{const m_=P.project(L.latLng(q[1],q[0]));return[(m_.x-(o.x-hx))/(2*hx)*W,T+((o.y+hy)-m_.y)/(2*hy)*(H-T)]};c.beginPath();for(const r of FIGLOT.rings)r.forEach((q,i)=>{const[x,y]=px(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.lineWidth=7*S;c.strokeStyle='rgba(255,255,255,.85)';c.stroke();c.lineWidth=3*S;c.setLineDash([10*S,6*S]);c.strokeStyle='#141413';c.stroke();c.setLineDash([])}
 const sx=W/2,sy=T+(H-T)/2;c.strokeStyle='#fff';c.lineWidth=9*S;c.beginPath();c.arc(sx,sy,15*S,0,7);c.moveTo(sx-26*S,sy);c.lineTo(sx+26*S,sy);c.moveTo(sx,sy-26*S);c.lineTo(sx,sy+26*S);c.stroke();
 c.strokeStyle='#e00000';c.lineWidth=3*S;c.beginPath();c.arc(sx,sy,15*S,0,7);c.moveTo(sx-26*S,sy);c.lineTo(sx-7*S,sy);c.moveTo(sx+7*S,sy);c.lineTo(sx+26*S,sy);c.moveTo(sx,sy-26*S);c.lineTo(sx,sy-7*S);c.moveTo(sx,sy+7*S);c.lineTo(sx,sy+26*S);c.stroke();
 c.fillStyle='#141413';c.fillRect(0,0,W,T);c.fillStyle='#fff';c.font=F(13,600);c.textBaseline='middle';c.fillText(title,12*S,T/2);
 const m=buf>=4000?2000:buf>=1500?1000:buf>=800?500:buf>=400?200:100,px=m*W/(2*buf),bx=14*S,by=H-16*S;c.fillStyle='rgba(255,255,255,.9)';c.fillRect(bx-8*S,by-30*S,px+52*S,40*S);
 c.fillStyle='#141413';c.fillRect(bx,by-6*S,px/2,6*S);c.strokeStyle='#141413';c.lineWidth=1.2*S;c.strokeRect(bx,by-6*S,px,6*S);c.font=F(11);c.textAlign='center';c.textBaseline='alphabetic';
 c.fillText('0',bx,by-11*S);c.fillText(m>=1000?m/1000+' km':m+' m',bx+px,by-11*S);
 const nx=W-28*S,ny=T+14*S;c.fillStyle='rgba(255,255,255,.9)';c.fillRect(nx-16*S,ny-6*S,32*S,48*S);c.fillStyle='#141413';c.beginPath();c.moveTo(nx,ny);c.lineTo(nx+9*S,ny+26*S);c.lineTo(nx,ny+20*S);c.lineTo(nx-9*S,ny+26*S);c.closePath();c.fill();c.font=F(12,700);c.fillText('N',nx,ny+40*S);
 if(siteTxt){c.font=F(11.5,600);const tw=Math.min(c.measureText('Site: '+siteTxt).width,W*.6);c.textAlign='left';c.fillStyle='rgba(255,255,255,.92)';c.fillRect(W-tw-30*S,H-34*S,tw+20*S,24*S);c.fillStyle='#141413';c.fillText('Site: '+siteTxt,W-tw-20*S,H-17*S,W*.6)}
 c.font=F(9);c.textAlign='right';c.fillStyle='#55554f';c.fillText('SLIP © State of WA (CC BY 4.0) · Base map © Geoscience Australia',W-10*S,H-40*S);
 const u=cv.toDataURL('image/jpeg',.88);cv.width=cv.height=0;return u}

// ---------- map types: Water table (the screening map), Desktop study (SLIP layers), SWRA (SPP 2.9 Water) ----------
const DEPTH_PANES=['model','smooth','hill'],BORECB=['#bWT','#bSH','#bNW','#bNT','#bWP'],WTSAVE={};
function setDepth(on){$('#lDepth').checked=on;for(const p of DEPTH_PANES)map.getPane(p).style.display=on?'':'none';document.body.classList.toggle('nodepth',!on);gwCount();writeHash();
 if(on){for(const s of SHEETS){if(s.dirty)render(s);if(s.hillData)hillshade(s,s.hillData)}smooth()}cull();if(IDX)ensureFull()}
$('#lDepth').addEventListener('change',e=>setDepth(e.target.checked));
function setView(v,init){if(!['wt','desk','swra'].includes(v))v='wt';const prev=init?'wt':VIEW;if(v===VIEW&&!init)return;VIEW=v;
 document.body.classList.remove('v-wt','v-desk','v-swra');document.body.classList.add('v-'+v);
 document.querySelectorAll('#view button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
 if(v==='wt'){setDepth(true);if(WTSAVE.b)BORECB.forEach((q,i)=>$(q).checked=WTSAVE.b[i])}
 else if(prev==='wt'){WTSAVE.b=BORECB.map(q=>$(q).checked);setDepth(false);BORECB.forEach(q=>$(q).checked=false)}   // depth and bores off; one tick in Layers brings them back
 for(const id of OVON){const L_=OVLAY[id];if(L_)viewOk(id)?L_.addTo(map):L_.remove()}swraSync();
 if(v==='swra'&&!SWRA_INIT){SWRA_INIT=true;SWRA_DEFAULT.forEach(id=>setOv(id,true))}
 $('#gwGrp').open=v==='wt';drawLot();gwCount();slipCounts();drawBores();if(last?.ll&&!init)query(last.ll,last.label);writeHash()}
function gwCount(){const n=['#lDepth',...BORECB].filter(q=>$(q).checked).length;$('#gwGrp .n').textContent=n?` · ${n} on`:''}
['#lDepth',...BORECB].forEach(q=>$(q).addEventListener('change',gwCount));
$('#view').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)});
// what is mapped at the clicked point: every overlay on in this view (all SPP 2.9 layers in the SWRA view)
