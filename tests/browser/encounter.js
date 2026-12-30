// วัดว่าเดินในแต่ละโซนแล้วโดนมอนชนถี่แค่ไหน (ไม่สู้กลับ เดินไปจุดสุ่มเรื่อย ๆ / เดินตามทางหลัก) — ใช้เทียบก่อน/หลังปรับสมดุล
// ใช้หลังเข้าโหมดผจญภัย: eval(await (await fetch("tests/browser/encounter.js")).text())
(async()=>{
  const realNow=performance.now.bind(performance),sleep=ms=>new Promise(r=>setTimeout(r,ms));
  let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,oldRnd=Math.random;
  const out=[],fails=[];X.running=false;await sleep(80);let T=realNow()+1e5;performance.now=()=>T;Math.random=rnd;
  const path_=(sx,sy,gx,gy,z)=>{const K=(x,y)=>x+y*1000,prev=new Map([[K(sx,sy),null]]),q=[[sx,sy]];
    for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===gx&&y===gy){const p=[];let k=K(x,y);while(k!=null){p.unshift([k%1000,Math.floor(k/1000)]);k=prev.get(k)}return p}
      for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<z.x0||nx>z.x1||ny<z.y0||ny>z.y1||prev.has(K(nx,ny))||playerBlocked_(nx,ny)||z.den&&inRect_(z.den,nx,ny))continue;prev.set(K(nx,ny),K(x,y));q.push([nx,ny])}}
    return null};
  const inRect_=(d,x,y)=>x>=d.x0&&x<=d.x1&&y>=d.y0&&y<=d.y1;
  const run=async(map,z,mode,secs)=>{
    let hits=0,first=null,chased=0,n=0,maxCh=0;
    const cells=[];for(let y=z.y0;y<=z.y1;y++)for(let x=z.x0;x<=z.x1;x++)cells.push([x,y]);
    for(let rep=0;rep<4;rep++){
      loadMap_(map,EXPLORE_MAPS[map].spawn.x,EXPLORE_MAPS[map].spawn.y,"right");X.running=false;X.busy=false;X.nextAmbushAt=Infinity;
      const free=cells.filter(([x,y])=>!playerBlocked_(x,y)&&!(z.den&&inRect_(z.den,x,y))&&(mode!=="road"||onRoad_t(x,y)));if(free.length<5)return null;
      const far=free.filter(([x,y])=>X.mons.every(m=>Math.hypot(m.x-x,m.y-y)>5.5)||mode==="road"),s=(far.length?far:free)[Math.floor(rnd()*(far.length||free.length))];
      X.p.fx=X.p.x=s[0];X.p.fy=X.p.y=s[1];X.p.vx=X.p.vy=0;X.invulnUntil=0;let route=[],t0=T,nx=0;
      for(let i=0;i<secs*1000/33;i++){T+=33;n++;
        save.explore.hp=effMaxHp();if(X.busy){X.busy=false;closeAny_()}
        if(!route.length){for(let k=0;k<30&&!route.length;k++){const g=free[Math.floor(rnd()*free.length)],p=path_(X.p.x,X.p.y,g[0],g[1],z);if(p&&p.length>4)route=p.slice(1)}nx=T}
        if(route.length){const [gx,gy]=route[0],dx=gx-X.p.fx,dy=gy-X.p.fy,L=Math.hypot(dx,dy);if(L<0.25){route.shift();nx=T}else{EX_STICK.x=dx/L;EX_STICK.y=dy/L}if(T-nx>1500)route=[]}
        const iv=X.invulnUntil;updatePlayer_(T,33);updateCombat_(T,33);
        if(X.invulnUntil!==iv){hits++;if(first==null||first.rep!==rep)first={rep,t:(T-t0)/1000,sum:(first?first.sum:0)+(T-t0)/1000,k:(first?first.k:0)+1}}
        const c=X.mons.filter(m=>!m.dead&&m.state==="chase").length;if(c)chased++;maxCh=Math.max(maxCh,c);
      }
      EX_STICK.x=EX_STICK.y=0;await sleep(0);
    }
    const r={zone:z.id,mode,hitsPerMin:+(hits/(4*secs/60)).toFixed(1),firstHit:first?+(first.sum/first.k).toFixed(1):"-",chased:Math.round(chased/n*100)+"%",maxChase:maxCh};out.push(r);return r};
  const onRoad_t=(x,y)=>(X.m.rows[y]||"")[x]===":",closeAny_=()=>{};
  try{for(const map of["field","forest"])for(const z of EXPLORE_MAPS[map].zones)for(const mode of["walk","road"])await run(map,z,mode,30)}
  catch(e){fails.push(String(e.stack||e))}
  finally{performance.now=realNow;Math.random=oldRnd;EX_STICK.x=EX_STICK.y=0;X.running=true}
  const avg=(m,f)=>{const L=out.filter(r=>r.mode===m);return +(L.reduce((s,r)=>s+(parseFloat(r[f])||0),0)/L.length).toFixed(1)};
  return JSON.stringify({walk:{hits:avg("walk","hitsPerMin"),chased:avg("walk","chased")},road:{hits:avg("road","hitsPerMin"),chased:avg("road","chased")},rows:out.map(r=>Object.values(r).join(" ")),fails});
})()
