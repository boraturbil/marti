// Nobel yılları (P166+P585) ve kurgusal karakterlerin ilk göründüğü eserin yılı (P4584->P577) -> work_N/ek_dogru.json
const {querySparql,val}=require('../../tools/harvest/lib/sparql');const fs=require('fs'),W=__dirname+'/work_N/';
const D=JSON.parse(fs.readFileSync(W+'dogrulama.json','utf8')),out={};const ad=n=>n.replace(/ \([^)]*\)$/,'');
const KAR=['disney_kotu','kadin_oyun_karakteri','disney_prensesi','anime_karakteri','kurgusal_ikili','kurgusal_aile','cizgi_hayvan','kurgusal_robot','kurgusal_uzayli','buyucu_vampir','kahraman_ekibi','kurgusal_yer','kahraman_gucsuz'];
(async()=>{const t0=Date.now();
 const q=names=>names.flatMap(n=>['tr','en','mul'].map(l=>JSON.stringify(n)+'@'+l)).join(' ');
 const nb=D.filter(x=>x.pool==='nobel_odullu');const nn=[...new Set(nb.flatMap(x=>[x.label,...x.al]))];
 const is=[];for(let i=0;i<nn.length;i+=70)is.push(['N',nn.slice(i,i+70)]);
 const kk=D.filter(x=>KAR.includes(x.pool)&&!x.ok);const kn=[...new Set(kk.flatMap(x=>[x.label,...x.al].map(ad)))].filter(n=>n.length>1);for(let i=0;i<kn.length;i+=60)is.push(['K',kn.slice(i,i+60)]);
 const R={};let hata=0;
 for(const [t,n] of is){if(Date.now()-t0>75000){console.log('süre');break}
  const S=t==='N'?`SELECT ?l ?i ?y WHERE { VALUES ?l { ${q(n)} } ?i rdfs:label|skos:altLabel ?l ; p:P166 ?s . ?s ps:P166 ?a ; pq:P585 ?t . VALUES ?a { wd:Q35637 wd:Q37922 wd:Q38104 wd:Q44585 wd:Q80061 wd:Q47170 } BIND(YEAR(?t) AS ?y) }`
  :`SELECT ?l ?i ?y ?d WHERE { VALUES ?l { ${q(n)} } ?i rdfs:label|skos:altLabel ?l ; wikibase:sitelinks ?sl . FILTER(?sl>1) { ?i wdt:P4584 ?w . ?w wdt:P577|wdt:P580 ?t } UNION { ?i wdt:P4584 ?t . FILTER(DATATYPE(?t)=xsd:dateTime) } UNION { ?i wdt:P1441 ?w . ?w wdt:P577|wdt:P580 ?t } BIND(YEAR(?t) AS ?y) OPTIONAL { ?i schema:description ?d . FILTER(LANG(?d)="en") } }`;
  try{for(const r of await querySparql(S)){const k=t+'|'+val(r,'l');const e=(R[k]=R[k]||{});const o=e[val(r,'i').split('/').pop()]=e[val(r,'i').split('/').pop()]||{y:[],d:val(r,'d')||''};const y=+val(r,'y');if(!o.y.includes(y))o.y.push(y)}}catch(e){hata++;console.log('HATA',String(e.message).slice(0,80))}}
 const say={};for(const x of [...nb,...kk]){const t=x.pool==='nobel_odullu'?'N':'K';const s=say[x.pool]=say[x.pool]||[0,0,[]];s[1]++;let hit=null,gor=[];for(const n of [x.label,...x.al]){const e=R[t+'|'+(t==='K'?ad(n):n)];if(!e)continue;for(const q in e){gor.push(e[q].y.sort().slice(0,3).join('/'));if(e[q].y.some(y=>Math.abs(y-x.y)<=(t==='N'?0:1))&&!hit)hit={q,d:e[q].d}}}if(hit){out[x.pool+'|'+x.label]=hit.q;s[0]++}else if(t==='N')s[2].push(x.label+' '+x.y+'('+gor.join(',')+')')}
 fs.writeFileSync(W+'ek_dogru.json',JSON.stringify(out));for(const p in say)console.log(p,say[p][0]+'/'+say[p][1],say[p][2].join('; '));console.log((Date.now()-t0)/1000|0,'sn hata',hata)})()
