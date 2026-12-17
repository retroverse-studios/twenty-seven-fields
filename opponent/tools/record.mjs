// Records the moving picture on the landing page. Run by tools/record.py.
// Plays many duels with a made-up player and keeps the one with hits each way closest together.
import fs from 'node:fs';
import { load } from './sim.mjs';
const out=process.argv[2];
const rnd=(n)=>()=>((n=(n*1103515245+12345)&0x7fffffff)/0x7fffffff);
async function play(seed,save){ const s=await load('build/combat-8k.bin'), r=rnd(seed), fr=[]; let hold='';
 const go=(n,k=hold)=>{ hold=k; s.stick(0,k); for(let i=0;i<n;i++){ s.step(); if(save&&s.frame%4===0) fr.push(Buffer.from(s.img.buffer.slice(0))); } };
 const tap=(k)=>{go(5,k);go(16,'');};
 s.run(40); go(70,''); tap('D'); tap('R'); tap('R'); go(20,''); tap('D'); go(40,''); tap('F');
 const t0=s.frame, t0f=fr.length; let a=0,b=0; const hits=[]; 
 while(s.frame-t0<2400){ const k=r(); go(8+((r()*26)|0), k<.42?'U':k<.58?'UL':k<.74?'UR':k<.87?'F':'UF'); const x=s.peek(0xa1),y=s.peek(0xa2); if(x!==a&&s.frame-t0>60){hits.push(['you',s.frame-t0]);} a=x; if(y!==b&&s.frame-t0>60){hits.push(['cpu',s.frame-t0]);} b=y; }
 return {hits,start:Math.ceil(t0f),fr,W:s.W,H:s.H}; }
let best=null; for(let i=1;i<=80;i++){ const {hits}=await play(i*7919,false); const y=hits.filter(h=>h[0]==='you').length,c=hits.filter(h=>h[0]==='cpu').length; let v=-9999,cut=0; for(const h of hits) for(const g of hits) if(h[0]!==g[0]&&g[1]>=h[1]&&g[1]-h[1]<420&&h[1]>200&&-(g[1]-h[1])>v){v=-(g[1]-h[1]);cut=[h[1]-230,g[1]+110];} if(!best||v>best.v) best={v,i,hits,cut}; }
console.log(JSON.stringify(best)); const g=await play(best.i*7919,true); fs.writeFileSync(out+'/raw.bin',Buffer.concat(g.fr)); fs.writeFileSync(out+'/raw.json',JSON.stringify({W:g.W,H:g.H,n:g.fr.length,start:g.start,cut:best.cut}));
