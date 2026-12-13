// Nak S2 carrier -> terrain handoff -> curved underground exit estimate.
(()=>{
 const UG=-1440,GRID=25,MAX_TRACES=64,MAX_PROBES=1280;let cache=new WeakMap();
 const stats={searches:0,cacheHits:0,fullTraces:0,terrainChecks:0},now=()=>globalThis.performance?.now?.()??Date.now();
 const speed=(m,p)=>m.speedQuantization==='round'?Math.round(p*m.ratio):m.speedQuantization==='floor'?Math.floor(p*m.ratio):p*m.ratio;
 function startOf(m,o,power){return{x:Math.round(o.x),y:Math.round(o.y),ang:o.angle,power:speed(m,power),ax:m.ax,ay:m.ay};}
 function handoff(start,contact,jumps=[]){const k=globalThis.__reaDragonBallistics,timeMs=Math.ceil((contact.t*1000-1e-7)/GRID)*GRID,v=k.velocityAt(start,timeMs,jumps);return{x:Math.round(contact.x),y:Math.round(contact.y),vx:v.x,vy:v.y,ax:0,ay:UG,t:timeMs/1000,timeMs,contactTime:contact.t};}
 function weather(start,d,horizon){return d.weathers?.some(w=>[7,8].includes(w.weather_type))?globalThis.__reaTornadoMethod?.predict(start,d.weathers,horizon)??{jumps:[],unavailable:true}:{jumps:[]};}
 function terrain(api,d,x,y){stats.terrainChecks++;return api.terrain(d,x,y);}
 // At most 0.85px of estimated travel per step; refine the first solid contact.
 function airTrace(api,d,m,origin,power,horizon,draw=true){
  const k=globalThis.__reaDragonBallistics,start=startOf(m,origin,power),predicted=weather(start,d,horizon),jumps=predicted.jumps??[];
  const segments=[{time:0,...k.segment(start,0)},...jumps.map(j=>({time:j[0]/1000,...k.segment(start,j[0],jumps)}))];
  const points=[];let t=0,lastT=0,index=0,hit=null;
  while(t<=horizon){
   while(index+1<segments.length&&segments[index+1].time<=t)index++;
   const s=segments[index],u=t-s.time,vx=s.vx+s.ax*u,vy=s.vy+s.ay*u,q={x:s.x+s.vx*u+s.ax*u*u/2,y:s.y+s.vy*u+s.ay*u*u/2,z:s.z,t};
   const last=points.at(-1);if(draw&&(!last||q.z!==last.z||Math.hypot(q.x-last.x,q.y-last.y)>2))points.push(q);
   if(t>.035&&terrain(api,d,q.x,q.y)){
    let lo=Math.max(.035,lastT),hi=t;for(let i=0;i<11;i++){const mid=(lo+hi)/2,p=k.positionAt(start,mid*1000,jumps);if(terrain(api,d,p.x,p.y))hi=mid;else lo=mid;}
    hit={...k.positionAt(start,hi*1000,jumps),t:hi,type:'ground',clearanceOnly:false};if(draw)points.push(hit);break;
   }
   const g=d.ground;if(q.x< -2000||q.x>(g?.w??3000)+2000||q.y>Math.max(2000,(g?.h??0)+400))break;
   const step=Math.min(.008,.85/(Math.hypot(vx,vy)+Math.hypot(s.ax,s.ay)*.008+1));
   lastT=t;const next=segments[index+1]?.time;t=next!==undefined&&t+step>next?next:t+step;
  }
  const end=hit?.t??t,used=jumps.filter(j=>j[0]/1000<=end),reflections=(predicted.reflections??[]).filter(r=>r.timeMs/1000<=end);
  return{points,hit,start,jumps,weatherHandled:used.length>0,weatherUnavailable:!!predicted.unavailable,weatherTransitions:used.length,mirrorReflections:reflections,tornadoTransitions:Math.max(0,used.length-reflections.length),horizon};
 }
 function trace(api,d,m,origin,power,target,maxTime=12,options={}){
  const air=airTrace(api,d,m,origin,power,Math.min(maxTime,m.maxTime??6.5),!options.probeOnly);
  if(!air.hit||air.weatherUnavailable)return{...air,hit:null,nakS2:true,nakNoEntry:true,branches:[{...air,hit:null,nakAir:true}]};
  const s=handoff(air.start,air.hit,air.jumps),points=[{x:s.x,y:s.y,t:s.t}],limit=3;
  const pos=t=>({x:s.x+s.vx*t,y:s.y+s.vy*t+UG*t*t/2,t});
  let t=0,last={x:s.x,y:s.y,t:0},hit=null,entered=terrain(api,d,s.x,s.y),lastDraw=last;
  while(t<limit){
   const velocity=Math.hypot(s.vx,s.vy+UG*t),step=Math.min(.004,1.7/(velocity+Math.sqrt(velocity*velocity+2*1440*.85)+1));t=Math.min(limit,t+step);
   const q=pos(t),solid=terrain(api,d,q.x,q.y);if(solid)entered=true;
   if(entered&&!solid){
    let lo=last.t,hi=t;for(let i=0;i<11;i++){const mid=(lo+hi)/2,p=pos(mid);if(terrain(api,d,p.x,p.y))lo=mid;else hi=mid;}
    const contact=pos(hi),endMs=Math.ceil((hi*1000-1e-7)/GRID)*GRID;
    hit={x:contact.x,y:contact.y,t:s.t+endMs/1000,type:'ground',clearanceOnly:false,nakExit:true,contactTime:s.t+hi};points.push(hit);break;
   }
   if(!entered&&t>.05)break;
   if(!options.probeOnly&&Math.hypot(q.x-lastDraw.x,q.y-lastDraw.y)>2){points.push({...q,t:s.t+t});lastDraw=q;}last=q;
   const g=d.ground,left=g.position?.x??0,top=g.position?.y??0;if(q.x<left||q.x>=left+g.w||q.y<top||q.y>=top+g.h)break;
  }
  const airBranch={...air,nakAir:true,hit:null},under={points,hit,nakUnderground:true,start:s};
  return{points:air.points,hit,branches:[airBranch,under],nakS2:true,nakEntry:{x:s.x,y:s.y,t:s.t},nakUndergroundStart:s,mirrorReflections:air.mirrorReflections,tornadoTransitions:air.tornadoTransitions,weatherHandled:air.weatherHandled,weatherTransitions:air.weatherTransitions,horizon:s.t+limit,provisional:true};
 }
 function planeGuess(start,jumps,height,horizon){
  const k=globalThis.__reaDragonBallistics,edges=[0,...jumps.map(j=>j[0]/1000).filter(t=>t>0&&t<horizon),horizon];
  for(let i=0;i<edges.length-1;i++){const at=edges[i],s=k.segment(start,at*1000,jumps);for(const dt of k.roots(s.ay/2,s.vy,s.y-height)){
   if(dt<0||at+dt<.04||at+dt>edges[i+1]||s.vy+s.ay*dt<=0)continue;
   return{x:s.x+s.vx*dt+s.ax*dt*dt/2,y:height,t:at+dt};
  }}return null;
 }
 function exitGuesses(start,contact,jumps,heights){
  const s=handoff(start,contact,jumps),k=globalThis.__reaDragonBallistics,out=[];
  for(const y of heights)for(const t of k.roots(UG/2,s.vy,s.y-y))if(t>=0&&t<=3)out.push({x:s.x+s.vx*t,y,t:s.t+t,entry:contact});return out;
 }
 function identity(d,m,p,target,options){return JSON.stringify([p.mobile,p.selected_shot,p.x,p.y,p.body,p.minang,p.maxang,p.aim?.[1]?.ang,p.aim?.[1]?.size,target.n,target.x,target.y,m.ratio,m.speedQuantization,m.ax,m.ay,m.dx,m.dy,m.maxTime,d.wind_power,d.wind_angle,d.weathers?.map(w=>[w.weather_type,w.x,w.size]),options.mode,options.fixedDisplay,options.fixedLook]);}
 function legalAngles(p,look,options){
  const min=p.minang??0,max=p.maxang??180,fixed=options.mode==='fixed'&&Number.isFinite(options.fixedDisplay),angles=fixed?[options.fixedDisplay,180-options.fixedDisplay].map(a=>look===0?180-a-p.body:a+p.body):[min,...Array.from({length:Math.max(0,Math.floor(max)-Math.ceil(min)+1)},(_,i)=>Math.ceil(min)+i),max];return[...new Set(angles)].filter(a=>a>=min-1e-6&&a<=max+1e-6);
 }
 function terrainHeights(api,d,p,target){
  const heights=[target.y],lo=Math.min(p.x,target.x),hi=Math.max(p.x,target.x);
  for(let i=0;i<=8;i++){const x=lo+(hi-lo)*i/8;let last=terrain(api,d,x,target.y-96);for(let y=target.y-92;y<=target.y+96;y+=4){const solid=terrain(api,d,x,y);if(solid&&!last)heights.push(y);last=solid;}}
  return[...new Set(heights.map(y=>Math.round(y/4)*4))].toSorted((a,b)=>Math.abs(a-target.y)-Math.abs(b-target.y)).slice(0,5).map((y,i)=>i===0?target.y:y);
 }
 function create(api,d,m,p,target,options){
  const fixed=options.mode==='fixed'&&Number.isFinite(options.fixedDisplay),looks=fixed&&[0,1].includes(options.fixedLook)?[options.fixedLook]:[0,1],poses=[];
  for(const look of looks)for(const angle of legalAngles(p,look,options)){const origin=api.launch({...p,look,ang:angle});if(!origin)continue;origin.x+=m.dx||0;origin.y+=m.dy||0;poses.push({look,angle,origin,displayAngle:origin.angle>90?180-origin.angle:origin.angle});}
  const quickPoses=poses.filter(q=>fixed||q.angle===p.minang||q.angle===p.maxang||Math.abs((q.angle-Math.ceil(p.minang??0))%8)<1e-6),coarsePoses=poses.filter(q=>fixed||q.angle===p.minang||q.angle===p.maxang||Math.abs((q.angle-Math.ceil(p.minang??0))%4)<1e-6),quick=[],coarse=[];
  for(let power=8;power<=400;power+=32){for(const pose of quickPoses)quick.push({...pose,power});for(const pose of coarsePoses)coarse.push({...pose,power});}
  for(const pose of coarsePoses)coarse.push({...pose,power:400});
  return{stage:'quick',quick,quickIndex:0,coarse,coarseIndex:0,refine:[],refineIndex:0,queue:[],queueIndex:0,pool:[],seen:new Set(),tested:new Set(),traces:0,probes:0,angles:new Set(),heights:terrainHeights(api,d,p,target),mode:options.mode,anchor:{angle:p.ang,look:p.look},best:null,closest:null,poses,terrainMask:[],rejected:[],samples:[],done:false};
 }
 function evaluate(api,d,m,target,c,q,useTerrain){
  const tag=q.look+':'+q.angle+':'+q.power+':'+useTerrain;if(c.seen.has(tag)||c.probes>=MAX_PROBES)return;c.seen.add(tag);c.probes++;
  const start=startOf(m,q.origin,q.power),horizon=m.maxTime??6.5,predicted=useTerrain?null:weather(start,d,horizon);let contacts,jumps;
  if(useTerrain){const air=airTrace(api,d,m,q.origin,q.power,horizon,false);if(!air.hit||air.weatherUnavailable)return;contacts=[air.hit];jumps=air.jumps;}
  else{jumps=predicted.jumps??[];contacts=c.heights.map(y=>planeGuess(start,jumps,y,horizon)).filter(Boolean);}
  let best=null;for(const contact of contacts)for(const flat of exitGuesses(start,contact,jumps,c.heights)){const error=Math.hypot(flat.x-target.x,flat.y-target.y),rank=error+Math.abs(q.angle-c.anchor.angle)*.002+(c.mode==='high'?Math.max(0,90-q.displayAngle)*2:0);if(!best||rank<best.rank)best={...q,flat,rank,error,terrainSeed:useTerrain};}
  if(best)c.pool.push(best);
 }
 function select(c,limit){
  const ordered=c.pool.toSorted((a,b)=>a.rank-b.rank),out=[],angles=new Set(),tags=new Set();
  for(const q of ordered){const tag=q.look+':'+q.angle;if(angles.has(tag))continue;angles.add(tag);out.push(q);tags.add(q.look+':'+q.angle+':'+q.power);if(out.length>=Math.ceil(limit/2))break;}
  for(const q of ordered){const tag=q.look+':'+q.angle+':'+q.power;if(tags.has(tag))continue;out.push(q);tags.add(tag);if(out.length>=limit)break;}return out;
 }
 function refineQueue(api,c,p,options,m){
  const out=[],fixed=options.mode==='fixed'&&Number.isFinite(options.fixedDisplay);
  for(const seed of select(c,4))for(let dp=-15;dp<=15;dp++)for(let da=fixed?0:-1;da<=(fixed?0:1);da++){
   const angle=seed.angle+da,power=seed.power+dp;if(angle<(p.minang??0)||angle>(p.maxang??180)||power<1||power>400)continue;const origin=api.launch({...p,look:seed.look,ang:angle});if(origin){origin.x+=m.dx||0;origin.y+=m.dy||0;out.push({...seed,angle,power,origin,displayAngle:origin.angle>90?180-origin.angle:origin.angle});}
  }return out;
 }
 function full(api,d,m,p,target,c,q,options){
  const tag=q.look+':'+q.angle+':'+q.power;if(c.tested.has(tag))return;c.tested.add(tag);c.traces++;c.angles.add(q.look+':'+q.angle);stats.fullTraces++;
  const path=trace(api,d,m,q.origin,q.power,target,12,options);for(const branch of path.branches??[]){if(branch.nakAir&&path.nakEntry)c.rejected.push({x:path.nakEntry.x,y:path.nakEntry.y,solid:terrain(api,d,path.nakEntry.x,path.nakEntry.y)});}
  if(!path.hit?.nakExit)return;const error=Math.hypot(path.hit.x-target.x,path.hit.y-target.y),r={...q,path,error};if(!c.closest||error<c.closest.error)c.closest=r;
  if(Math.abs(path.hit.x-target.x)>18||Math.abs(path.hit.y-target.y)>22)return;
  const rank=options.mode==='high'?Math.floor(error/6)*1000+Math.max(0,90-q.displayAngle)*2+error*.1:error;
  if(c.best&&rank>=c.best.rank-1)return;
  c.best={...q,rank,ready:true,mobile:11,targetNumber:target.n,target:{n:target.n,x:target.x,y:target.y},model:{...m,nakUnderground:true,provisional:true,mirrorEstimate:!!path.mirrorReflections?.length,tornadoEstimate:path.tornadoTransitions>0,randomWeatherIgnored:d.weathers?.some(w=>w.weather_type===6)},path,t:path.hit.t,impactError:error,predictedHit:false,provisional:true,nakS2:true};
  c.terrainMask=path.branches.flatMap(b=>b.points).filter((_,i)=>i%4===0).map(q=>({x:q.x,y:q.y,solid:terrain(api,d,q.x,q.y)}));
 }
 function find(api,d,m,p,target,options={}){
  if(!m?.valid||!target||p.selected_shot!==1)return{ready:false,reason:'Nak S2: chờ mô hình và mục tiêu'};
  const pixels=d.ground?.imageData?.data;if((Array.isArray(pixels)||ArrayBuffer.isView(pixels))&&pixels.length===0)return{ready:false,nakS2:true,provisional:true,reason:'Nak S2: đang chờ dữ liệu địa hình'};
  const begin=now(),key=identity(d,m,p,target,options);let c=cache.get(d);
  if(c&&(c.terrainMask.some(q=>terrain(api,d,q.x,q.y)!==q.solid)||c.rejected.some(q=>terrain(api,d,q.x,q.y)!==q.solid)||c.done&&!c.best&&now()-(c.finishedAt??0)>1200))c=null;
  if(!c||c.key!==key||c.ground!==d.ground||c.pixels!==pixels){c={...create(api,d,m,p,target,options),key,ground:d.ground,pixels};cache.set(d,c);stats.searches++;}else stats.cacheHits++;
  let steps=0;
  while(!c.done){
   if(c.traces>=MAX_TRACES){c.done=true;break;}
   if(c.stage==='quick'){
    if(c.quickIndex>=c.quick.length){c.queue=select(c,8);c.queueIndex=0;c.stage='quick-trace';continue;}
    evaluate(api,d,m,target,c,c.quick[c.quickIndex++],false);
   }else if(c.stage==='quick-trace'){
    if(c.queueIndex>=c.queue.length){const seed=c.best??c.closest;if(seed){c.queue=[-1,1,-2,2,-4,4,-8,8].map(v=>({...seed,power:seed.power+v})).filter(q=>q.power>=1&&q.power<=400);c.queueIndex=0;c.stage='quick-local';}else c.stage='terrain';continue;}full(api,d,m,p,target,c,c.queue[c.queueIndex++],options);
    if(c.best?.impactError<=2.5&&options.mode!=='high')c.stage='done';
   }else if(c.stage==='quick-local'){
    if(c.queueIndex>=c.queue.length){c.stage=c.best?.impactError<=6&&options.mode!=='high'?'done':'terrain';continue;}
    full(api,d,m,p,target,c,c.queue[c.queueIndex++],options);if(c.best?.impactError<=2.5&&options.mode!=='high')c.stage='done';
   }else if(c.stage==='terrain'){
    if(c.coarseIndex>=c.coarse.length||c.probes>=MAX_PROBES){c.refine=refineQueue(api,c,p,options,m);c.stage='refine';continue;}
    evaluate(api,d,m,target,c,c.coarse[c.coarseIndex++],true);
   }else if(c.stage==='refine'){
    if(c.refineIndex>=c.refine.length||c.probes>=MAX_PROBES){c.queue=select(c,48);c.queueIndex=0;c.stage='trace';continue;}
    evaluate(api,d,m,target,c,c.refine[c.refineIndex++],true);
   }else if(c.stage==='trace'){
    if(c.queueIndex>=c.queue.length){const seed=c.closest;if(seed&&!c.localQueued){c.queue=[-8,8,-4,4,-2,2,-1,1].map(v=>({...seed,power:seed.power+v})).filter(q=>q.power>=1&&q.power<=400);c.queueIndex=0;c.localQueued=true;continue;}c.stage='done';continue;}
    full(api,d,m,p,target,c,c.queue[c.queueIndex++],options);if(c.best?.impactError<=2.5&&options.mode!=='high')c.stage='done';
   }else{c.done=true;break;}
   if(options.cooperative!==false&&(++steps>=64||now()-begin>=8))break;
  }
  if(c.done)c.finishedAt??=now();const search={stage:c.stage,analyticCandidates:c.pool.length,terrainProbes:c.probes,maxTerrainProbes:MAX_PROBES,checkedAngles:c.angles.size,legalAngles:c.poses.length,fullTraces:c.traces,maxTraces:MAX_TRACES};
  if(c.best)return{...c.best,pending:!c.done,nakRefining:!c.done,search};
  return{ready:false,...(!c.done?{pending:true}:{}),nakS2:true,provisional:true,closestExit:c.closest?.path.hit,search,reason:c.done?'Nak S2: chưa có điểm thoát đất sát mục tiêu':'Nak S2: đang tìm điểm vào đất và bật lên'};
 }
 Object.defineProperty(globalThis,'__reaNakShot',{value:Object.freeze({version:2,constants:Object.freeze({undergroundAcceleration:UG,gridMs:GRID,observedPairs:20,provisional:true,maxTraces:MAX_TRACES,maxTerrainProbes:MAX_PROBES}),handoff,trace,find,stats:()=>({...stats}),clearCache(d){if(d)cache.delete(d);else cache=new WeakMap();}}),configurable:true});return{installed:true,version:2};
})()
