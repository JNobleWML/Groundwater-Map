import pandas as pd, sys
src=sys.argv[1]
d=pd.read_csv(src,dtype=str,keep_default_na=False)
d=d.apply(lambda s:s.str.strip())
for c in d.columns: d.loc[d[c]=='-9999',c]=''
g={'Underground':'ug','Under Infrastructure':'ug','Collapsed Shaft':'col','Opencut':'oc','Shallow Workings':'sw','Dump':'dump','Infrastructure':'inf','Rehabilitated':'reh'}
d['GROUP']=d.FEATURE_GR.map(g).fillna('other')
d.loc[(d.FEATURE_GR=='Underground')&(d.FEATURE_TY=='Subsidence'),'GROUP']='col'
d.loc[d.DEPTH.str.startswith('Discontinued'),'DEPTH']=''
ren={'SITE_CODE':'Site code','WABMINES_N':'WABMINES no','FEATURE_GR':'Feature group','FEATURE_TY':'Feature type','SITE_TYPE':'Site type','SITE_SUB_T':'Site sub type',
'COMMODITIE':'Commodities','COMMODITY_':'Commodity group','TARGET_COM':'Target commodity','OBSERVATIO':'Observed','ORIGINATOR':'Recorded by','BUND':'Bund','BUND_MAX':'Bund max (m)','BUND_MIN':'Bund min (m)',
'CONDITION':'Condition','VISIBILITY':'Visibility','VISUAL_IMP':'Visual impact','LENGTH':'Length (m)','WIDTH':'Width (m)','DEPTH':'Depth','HEIGHT':'Height (m)','STRIKE':'Strike (deg)','AZIMUTH':'Azimuth (deg)','DIP':'Dip (deg)',
'EDGE_STABI':'Edge stability','BASE_CONDI':'Base condition','EXCAVATION':'Excavation','FENCES':'Fences','SIGNS':'Warning signs','MF_SHAPE':'Shape','REVEGETATI':'Revegetation','UG_TIMBERS':'Underground timbers',
'UG_ACCESS':'Underground access','HEADFRAME':'Headframe','UG_SEAL_TY':'Seal type','UG_SEAL_CO':'Seal condition','OPEN_CUT_O':'Openings in pit','WATER_COND':'Pit water colour','RAMP':'Ramp','DUMP_MATER':'Dump material',
'DUMP_OTHER':'Dump other material','DISPERSION':'Dispersion direction','DISPERSI00':'Dispersion distance (m)','LATITUDE':'LATITUDE','LONGITUDE':'LONGITUDE','GROUP':'GROUP'}
d=d[list(ren)].rename(columns=ren)
d.to_csv('amf_clean.csv',index=False)
print(d.GROUP.value_counts().to_string())
