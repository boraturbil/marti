// 2. parti: Vikiveri'den tür bazlı geniş liste (ad, yıl, bilinirlik). v3/ içinden: node rev/new200/ham2.js [id,id]
const fs=require('fs'),H=__dirname+'/work_M/ham/';const {querySparql,val}=require('../../tools/harvest/lib/sparql');
const film='wdt:P31/wdt:P279* wd:Q11424',oyun='wdt:P31 wd:Q7889',insan='wdt:P31 wd:Q5';
const S={ // id:[gövde, en az dil sayısı, yıl özelliği]
bilim_kurgu_filmi:[`?i wdt:P31 wd:Q11424; wdt:P136 wd:Q471839`,32,'P577'],ask_filmi:[`?i wdt:P31 wd:Q11424; wdt:P136 ?g. VALUES ?g {wd:Q1054574 wd:Q860626}`,32,'P577'],
muzikal_film:[`?i wdt:P31 wd:Q11424; wdt:P136 wd:Q842256`,25,'P577'],soygun_filmi:[`?i wdt:P31 wd:Q11424; wdt:P136 ?g. ?g rdfs:label ?gl. VALUES ?gl {"heist film"@en}`,10,'P577'],
hapishane_filmi:[`?i wdt:P31 wd:Q11424; wdt:P136 ?g. ?g rdfs:label ?gl. VALUES ?gl {"prison film"@en}`,8,'P577'],hapishane_konu:[`?i wdt:P31 wd:Q11424; wdt:P921 ?g. VALUES ?g {wd:Q40357 wd:Q2487768}`,15,'P577'],
film_serisi:[`?i wdt:P31 wd:Q24856`,18,'P577|wdt:P571|wdt:P580'],cizgi_dizi:[`?i wdt:P31 wd:Q581714`,30,'P580|wdt:P577|wdt:P571'],
rpg_oyunu:[`?i ${oyun}; wdt:P136/wdt:P279* wd:Q744038`,16,'P577'],dovus_oyunu:[`?i ${oyun}; wdt:P136/wdt:P279* wd:Q846224`,10,'P577'],
insa_oyunu:[`?i ${oyun}; wdt:P136 ?g. ?g rdfs:label ?gl. VALUES ?gl {"sandbox game"@en "city-building game"@en "construction and management simulation"@en "survival game"@en}`,10,'P577'],
mario_oyunu:[`?i ${oyun}; wdt:P179/wdt:P179* ?s. ?s rdfs:label ?sl2. VALUES ?sl2 {"Mario"@en "Super Mario"@en "Mario Kart"@en "Mario Party"@en "Mario & Luigi"@en "Paper Mario"@en}`,6,'P577'],
manken:[`?i ${insan}; wdt:P106 ?o. VALUES ?o {wd:Q4610556 wd:Q865851 wd:Q3357567}`,45,'P569'],komedyen:[`?i ${insan}; wdt:P106 wd:Q245068`,55,'P569'],
boksor:[`?i ${insan}; wdt:P106 ?o. VALUES ?o {wd:Q11338576 wd:Q11607585}`,30,'P569'],asci:[`?i ${insan}; wdt:P106 ?o. VALUES ?o {wd:Q3499072 wd:Q156839 wd:Q3400985}`,10,'P569'],
yabanci_oyuncu:[`?i ${insan}; wdt:P106 wd:Q10800557`,105,'P569'],
operator:[`?i wdt:P31/wdt:P279* ?c. VALUES ?c {wd:Q1941618 wd:Q2401749}`,14,'P571'],bulut_depolama:[`?i wdt:P31/wdt:P279* ?c. ?c rdfs:label ?gl. VALUES ?gl {"file hosting service"@en "cloud storage"@en "cloud storage service"@en "online backup service"@en}`,4,'P571|wdt:P577|wdt:P580'],
dondurma_markasi:[`?i wdt:P31|wdt:P1056|wdt:P452 ?c. VALUES ?c {wd:Q13233} ?i wikibase:sitelinks ?z`,3,'P571'],pizza_zinciri:[`?i wdt:P31/wdt:P279* ?c. ?c rdfs:label ?gl. VALUES ?gl {"pizza chain"@en "pizzeria chain"@en}`,2,'P571'],pizza_mutfak:[`?i wdt:P31 wd:Q18534542; wdt:P2012|wdt:P1056|wdt:P527 wd:Q177`,2,'P571'],
parfum_markasi:[`?i wdt:P1056|wdt:P452 ?c. VALUES ?c {wd:Q131746 wd:Q1504340}`,6,'P571'],canta_markasi:[`?i wdt:P1056|wdt:P452 ?c. VALUES ?c {wd:Q11410 wd:Q1323314 wd:Q5843 wd:Q182832 wd:Q235356 wd:Q201097}`,6,'P571'],
giyim_magazasi:[`?i wdt:P31|wdt:P452 ?c. VALUES ?c {wd:Q28135292 wd:Q507619 wd:Q27095213}. ?i wdt:P452|wdt:P1056 wd:Q11460`,10,'P571'],
kale_sur:[`?i wdt:P31 ?c. VALUES ?c {wd:Q23413 wd:Q57831 wd:Q57346 wd:Q16748868 wd:Q57821}`,38,'P571|wdt:P580|wdt:P1619'],kale_tr:[`?i wdt:P31/wdt:P279* ?c; wdt:P17 wd:Q43. VALUES ?c {wd:Q23413 wd:Q57831 wd:Q16748868}`,5,'P571|wdt:P580'],
};
(async()=>{const only=process.argv[2]&&process.argv[2].split(',');const ids=Object.keys(S).filter(k=>only?only.includes(k):!fs.existsSync(H+k+'.json'));let k=0;
 const is=async()=>{while(k<ids.length){const id=ids[k++],[g,n,y]=S[id];const t=Date.now();try{
  const R=await querySparql(`SELECT ?i ?s (MIN(YEAR(?t)) AS ?y) (SAMPLE(?a) AS ?tr) (SAMPLE(?b) AS ?en) (GROUP_CONCAT(DISTINCT ?k;separator="|") AS ?al) WHERE { { SELECT DISTINCT ?i ?s WHERE { ${g}. ?i wikibase:sitelinks ?s. FILTER(?s>=${n}) } ORDER BY DESC(?s) LIMIT 420 } OPTIONAL{?i wdt:${y} ?t} OPTIONAL{?i rdfs:label ?a. FILTER(LANG(?a)="tr")} OPTIONAL{?i rdfs:label ?b. FILTER(LANG(?b)="en")} OPTIONAL{?i skos:altLabel ?k. FILTER(LANG(?k)="tr")} } GROUP BY ?i ?s ORDER BY DESC(?s)`);
  const o=R.map(r=>({q:val(r,'i').split('/').pop(),sl:+val(r,'s'),y:val(r,'y')?+val(r,'y'):null,tr:val(r,'tr')||null,en:val(r,'en')||null,al:(val(r,'al')||'').split('|').filter(Boolean)}));
  fs.writeFileSync(H+id+'.json',JSON.stringify(o));console.log(id,o.length,'yılsız',o.filter(x=>x.y==null).length,Date.now()-t+'ms',o.slice(0,5).map(x=>x.tr||x.en).join(', '))}catch(e){console.log(id,'HATA',String(e.message).slice(0,140))}}};
 await Promise.all([is(),is(),is()])})();
