'use strict';
// bilinirlik.json: Türkiye'de bilinirlik sırası. Havuz satırlarının sl değerini (yalnız ölçüm önceliği ve kapsama
// kapısı için) buna göre yazar; pay/oran ÜRETMEZ. 60_emit'ten sonra çalıştırılır. Kullanım (v3/): node tools/harvest/61_bilinirlik.js
const fs=require('fs'),path=require('path');const {normFold}=require('../../matcher');const R=path.resolve(__dirname,'../..');global.window=global;
const B=JSON.parse(fs.readFileSync(path.join(__dirname,'bilinirlik.json'),'utf8'));
// Latince/teknik görünen adların herkesin bildiği karşılığı; eski ad takma ad olarak kalır.
const AD={meyve:{Fragaria:'Çilek','Malta eriği':'Yenidünya'},hayvan:{'kuzey zürafası':'Zürafa','çift hörgüçlü deve':'Deve'},meslek:{'savaşçı':'Asker',itfaiye:'İtfaiyeci','hayvan yetiştiricisi':'Çoban'},corba:{'Toğga':'Toyga çorbası'}};
for(const id in B){const f=path.join(R,'data/pool',id+'.js');require(f);const P=global.PUSULLA_POOLS[id];let s=fs.readFileSync(f,'utf8');const m=new Map();
 for(const r of P.rows){const y=(AD[id]||{})[r[0]];if(y){r[1]=[r[0],...(r[1]||[]).filter(a=>normFold(a)!==normFold(y))];r[0]=y}}for(const r of P.rows){const k=normFold(r[0]);if(!m.has(k))m.set(k,r)}for(const r of P.rows)for(const a of r[1]||[]){const k=normFold(a);if(!m.has(k))m.set(k,r)}
 for(const r of P.rows)r[4]=Math.min(r[4]||0,400);const yok=[],seen=new Set();let i=0;
 for(const l of B[id]){const r=m.get(normFold(l));if(!r){yok.push(l);continue}if(seen.has(r))continue;seen.add(r);r[4]=1000-(i++)}
 const nl=s.includes('\r\n')?'\r\n':'\n',a=s.search(/rows:\s*\[/),b=s.lastIndexOf(']');if(a<0||b<a)throw new Error('biçim '+id);
 fs.writeFileSync(f,s.slice(0,a)+'rows: ['+nl+P.rows.map(r=>'    '+JSON.stringify(r)).join(','+nl)+nl+'  '+s.slice(b));console.log(id,'sıralanan',i,'havuzda yok:',yok.join(', ')||'-')}
