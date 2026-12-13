// Mage carrier/wave tracing and cooperative inversion of piecewise weather paths.
(()=>{
 const rad=a=>a*Math.PI/180,finite=Number.isFinite,cache=new WeakMap();
 const maxTraces=256,maxCheapChecks=4096,budgetMs=8;
 const clock=()=>globalThis.performance?.now?.()??Date.now();
 function positionAt(start,timeMs,wave=1,jumps=[]){
  if(![1,2].includes(wave))throw RangeError('Mage accepts wave1/2');
  const k=globalThis.__reaDragonBallistics,p=k.positionAt(start,timeMs,jumps),s=k.segment(start,timeMs,jumps),back=s.t-.005;
  const bx=s.x+s.vx*back+s.ax*back*back/2,by=s.y+s.vy*back+s.ay*back*back/2;
  const a=Math.atan2(p.y-by,p.x-bx),theta=-a+(wave===1?Math.PI/2:-Math.PI/2),radius=15*Math.sin(timeMs/60);
  return{x:p.x+radius*Math.cos(theta),y:p.y-radius*Math.sin(theta),z:p.z};
 }
 function launch(m,o,power){
  const speed=m.speedQuantization==='round'?Math.round(power*m.ratio):m.speedQuantization==='floor'?Math.floor(power*m.ratio):power*m.ratio;
  return{x:Math.round(o.x+(m.dx||0)),y:Math.round(o.y+(m.dy||0)),ang:o.angle,power:speed,ax:m.ax,ay:m.ay};
 }
 function weatherPath(d,start,duration){
  if(!d.weathers?.some(w=>[7,8].includes(w.weather_type)))return{jumps:[],reflections:[]};
  return globalThis.__reaTornadoMethod?.predict(start,d.weathers,duration)??{jumps:[],reflections:[],unavailable:true};
 }
 function trace(api,d,m,origin,power,target,maxTime=6.5,options={}){
  const start=launch(m,origin,power),duration=Math.min(maxTime,m.maxTime??6.5),weather=weatherPath(d,start,duration),jumps=weather.jumps??[];
  const branches=(m.magePair?[1,2]:[0]).map(waveType=>({waveType,points:[],hit:null}));
  const dt=Math.max(.0015,Math.min(.007,2/(start.power+Math.hypot(m.ax,m.ay)*duration))),clearance=Math.max(0,Math.min(20,options.clearance??0)),k=globalThis.__reaDragonBallistics;
  const segments=[{time:0,...k.segment(start,0)},...jumps.map(j=>({time:j[0]/1000,...k.segment(start,j[0],jumps)}))];let segmentIndex=0;
  for(let t=0;t<=duration;t+=dt){
   while(segmentIndex+1<segments.length&&segments[segmentIndex+1].time<=t)segmentIndex++;
   const s=segments[segmentIndex],u=t-s.time,cx=s.x+s.vx*u+s.ax*u*u/2,cy=s.y+s.vy*u+s.ay*u*u/2;
   const dx=s.vx+s.ax*(u-.0025),dy=s.vy+s.ay*(u-.0025),norm=Math.hypot(dx,dy)||1,radius=m.magePair?15*Math.sin(t*1000/60):0,ox=radius*dy/norm,oy=-radius*dx/norm;
   for(const b of branches){
    if(b.hit)continue;
    const sign=b.waveType===1?1:b.waveType===2?-1:0,q={x:cx+sign*ox,y:cy+sign*oy,z:s.z,t},last=b.points.at(-1);
    if(!last||q.z!==last.z||Math.hypot(q.x-last.x,q.y-last.y)>2)b.points.push(q);
    const solid=t>.035&&api.terrain(d,q.x,q.y),margin=clearance>0&&t>.08&&Math.hypot(q.x-origin.x,q.y-origin.y)>35&&(!target||Math.hypot(q.x-target.x,q.y-target.y+14)>45)&&[[clearance,0],[-clearance,0],[0,clearance],[0,-clearance]].some(([x,y])=>api.terrain(d,q.x+x,q.y+y));
    if(solid||margin){b.hit={...q,type:'ground',clearanceOnly:!solid};b.points.push(b.hit);continue;}
    if(t>.025&&!options.ignorePlayerContact&&target&&Math.abs(q.x-target.x)<=22&&q.y>=target.y-36&&q.y<=target.y+3){b.hit={...q,type:'target',proximityOnly:true};b.points.push(b.hit);continue;}
    if(q.y>Math.max(2000,(d.ground?.h??0)+400)||q.x< -2000||q.x>(d.ground?.w??3000)+2000)b.hit={...q,type:'bounds'};
   }
   if(branches.every(b=>b.hit))break;
  }
  const hits=branches.filter(b=>b.hit?.type==='target'),end=Math.max(0,...branches.map(b=>b.hit?.t??duration));
  const used=jumps.filter(j=>j[0]/1000<=end),reflections=(weather.reflections??[]).filter(q=>q.timeMs/1000<=end);
  return{points:branches[0].points,branches,hit:hits[0]?.hit??branches.find(b=>b.hit)?.hit??null,mage:true,magePair:!!m.magePair,mageHits:hits.length,predictedHit:false,horizon:duration,jumps:used,weatherHandled:used.length>0,weatherUnavailable:!!weather.unavailable,weatherTransitions:used.length,tornadoEntry:null,mirrorReflections:reflections,tornadoTransitions:Math.max(0,used.length-reflections.length)};
 }
 function solutions(m,o,x,y){
  const s=Math.sin(rad(o.angle)),c=Math.cos(rad(o.angle)),dx=x-Math.round(o.x+(m.dx||0)),dy=y-Math.round(o.y+(m.dy||0));
  return globalThis.__reaDragonBallistics.roots((m.ax*s+m.ay*c)/2,0,-dx*s-dy*c).filter(t=>t>.07&&t<=(m.maxTime??6.5)).map(t=>{const v=Math.abs(c)>1e-6?(dx-m.ax*t*t/2)/(c*t):-(dy-m.ay*t*t/2)/(s*t);return{power:v/m.ratio,t};}).filter(q=>q.power>=.5&&q.power<=400.5);
 }
 function geometry(p,target,options){
  return JSON.stringify([p.mobile,p.selected_shot,p.x,p.y,p.body,p.minang,p.maxang,p.aim?.map(a=>[a.ang,a.size]),target.n,target.x,target.y,options.mode,options.fixedDisplay,options.fixedLook,options.clearance]);
 }
 function signature(m,d,p,target,options){
  return JSON.stringify([geometry(p,target,options),m.ratio,m.ax,m.ay,m.dx,m.dy,m.maxTime,m.speedQuantization,m.provisional,d.wind_power,d.wind_angle,d.weathers?.map(w=>[w.weather_type,w.x,w.size])]);
 }
 function anglesOf(p,look,options){
  const min=p.minang??0,max=p.maxang??180;
  const values=options.mode==='fixed'&&finite(options.fixedDisplay)?[options.fixedDisplay,180-options.fixedDisplay].map(a=>look===0?180-a-p.body:a+p.body):[min,...Array.from({length:Math.max(0,Math.floor(max)-Math.ceil(min)+1)},(_,i)=>Math.ceil(min)+i),max];
  return [...new Set(values)].filter(a=>a>=min-1e-6&&a<=max+1e-6);
 }
 function preference(c,anchor,options){
  return(options.mode==='high'?(90-c.displayAngle)*.05+c.t*.1:c.t)+Math.abs(c.angle-anchor.angle)*.001+(c.look===anchor.look?0:.02);
 }
 function prepare(api,d,m,p,target,options){
  const fixed=options.mode==='fixed'&&finite(options.fixedDisplay),looks=fixed&&[0,1].includes(options.fixedLook)?[options.fixedLook]:[0,1],groups=[],poses=[];
  const anchor={look:p.look,angle:p.ang},weather=!!d.weathers?.some(w=>[7,8].includes(w.weather_type));
  for(const look of looks)for(const angle of anglesOf(p,look,options)){
   const origin=api.launch({...p,ang:angle,look});if(!origin)continue;
   const displayAngle=origin.angle>90?180-origin.angle:origin.angle,pose={angle,look,origin,displayAngle};poses.push(pose);const items=[],unique=new Set();
   for(const y of [-6,-14,-24,-32])for(const x of [-12,0,12])for(const q of solutions(m,origin,target.x+x,target.y+y))for(const delta of [0,-1,1]){
    const power=Math.round(q.power)+delta;if(power<1||power>400||unique.has(power))continue;unique.add(power);
    const c={...pose,power,t:q.t,model:m};c.score=preference(c,anchor,options);items.push(c);
   }
   items.sort((a,b)=>a.score-b.score);if(items.length)groups.push(items);
  }
  groups.sort((a,b)=>a[0].score-b[0].score);const direct=[];
  for(let i=0;i<20;i++)for(const g of groups)if(g[i])direct.push(g[i]);
  const coarsePoses=poses.filter(q=>fixed||Math.abs(q.angle-(p.minang??0))<1e-6||Math.abs(q.angle-(p.maxang??180))<1e-6||Math.abs((q.angle-Math.ceil(p.minang??0))%4)<1e-6),coarse=[];
  if(weather)for(let power=10;power<=400;power+=10)for(const q of coarsePoses)coarse.push({...q,power,model:m});
  return{anchor,direct,directIndex:0,coarse,coarseIndex:0,refine:[],refineIndex:0,pool:[],weatherQueue:[],weatherIndex:0,weather,stage:'direct',traces:0,cheapChecks:0,best:null,angles:new Set(),evaluated:new Set(),poses,feasibleAngles:groups.length,legalAngles:poses.length};
 }
 // Inverse seeds use every piecewise segment, including the post-exit arc.
 function approach(start,jumps,target,duration){
  const k=globalThis.__reaDragonBallistics,segments=[0,...jumps.map(j=>j[0]/1000)].filter(t=>t<=duration);let best=null;
  for(let i=0;i<segments.length;i++){
   const time=segments[i],s=k.segment(start,time*1000,jumps),span=(segments[i+1]??duration)-time;
   const times=[0,span,...[target.x-30,target.x,target.x+30].flatMap(x=>k.roots(s.ax/2,s.vx,s.x-x)),...[target.y-40,target.y-14,target.y+8].flatMap(y=>k.roots(s.ay/2,s.vy,s.y-y))];
   for(const dt of times){if(dt<0||dt>span||time+dt<.07)continue;const x=s.x+s.vx*dt+s.ax*dt*dt/2,y=s.y+s.vy*dt+s.ay*dt*dt/2,error=Math.hypot(Math.max(0,Math.abs(x-target.x)-15),Math.max(0,Math.abs(y-target.y+14)-20));if(!best||error<best.error)best={error,t:time+dt};}
  }
  return best;
 }
 function evaluateWeather(c,d,m,target,q,options){
  const id=q.look+':'+q.angle+':'+q.power;if(c.evaluated.has(id))return;c.evaluated.add(id);c.cheapChecks++;
  const duration=m.maxTime??6.5,start=launch(m,q.origin,q.power),weather=weatherPath(d,start,duration);
  if(!weather.jumps?.length||weather.unavailable)return;
  const near=approach(start,weather.jumps,target,duration);if(!near||near.error>65)return;
  const candidate={...q,...near,model:m,weatherSeed:true};candidate.score=preference(candidate,c.anchor,options);c.pool.push(candidate);
 }
 function refinement(api,c,p){
  c.pool.sort((a,b)=>a.error-b.error||a.score-b.score);const seeds=[],bins=new Set();
  for(const q of c.pool){const bin=q.look+':'+Math.round(q.angle/3)+':'+Math.floor(q.power/20);if(bins.has(bin))continue;bins.add(bin);seeds.push(q);if(seeds.length>=12)break;}
  const fixed=c.options.mode==='fixed'&&finite(c.options.fixedDisplay),queue=[];
  for(const q of seeds)for(let dp=-9;dp<=9;dp++)for(let da=fixed?0:-3;da<=(fixed?0:3);da++){
   const angle=q.angle+da,power=q.power+dp;if(angle<(p.minang??0)||angle>(p.maxang??180)||power<1||power>400)continue;
   const origin=api.launch({...p,ang:angle,look:q.look});if(!origin)continue;
   queue.push({...q,angle,power,origin,displayAngle:origin.angle>90?180-origin.angle:origin.angle});
  }
  return queue;
 }
 function rememberTerrain(api,d,c,path,options){
  for(const b of path.branches??[])if(b.hit?.type==='ground'){
   const h=b.hit,margin=h.clearanceOnly?Math.max(0,Math.min(20,options.clearance??0)):0;
   for(const[x,y]of[[h.x,h.y],[h.x+margin,h.y],[h.x-margin,h.y],[h.x,h.y+margin],[h.x,h.y-margin]])if(api.terrain(d,x,y))(c.rejectedTerrain??=[]).push({x,y});
  }
 }
 function checkCandidate(api,d,m,p,target,c,q,options){
  c.traces++;c.angles.add(q.look+':'+q.angle);
  const horizon=c.weather?(m.maxTime??6.5):Math.min(m.maxTime??6.5,q.t+.5),path=trace(api,d,m,q.origin,q.power,target,horizon,{...options,searchOnly:true});
  rememberTerrain(api,d,c,path,options);if(!path.mageHits||path.weatherUnavailable)return;
  const actualTime=Math.max(0,...path.branches.filter(b=>b.hit?.type==='target').map(b=>b.hit.t)),candidate={...q,t:actualTime,path,mobile:13,mage:true,ready:true,targetNumber:target.n,target:{n:target.n,x:target.x,y:target.y},model:{...m,provisional:true,tornadoEstimate:path.tornadoTransitions>0,mirrorEstimate:!!path.mirrorReflections.length,randomWeatherIgnored:!!d.weathers?.some(w=>w.weather_type===6)},provisional:true,predictedHit:false,mageHits:path.mageHits};
  candidate.score=preference(candidate,c.anchor,options);
  // Keep a working pose unless a new candidate adds a branch or clearly improves it.
  if(!c.best||candidate.mageHits>c.best.mageHits||candidate.mageHits===c.best.mageHits&&candidate.score<c.best.score-.2){
   const terrainMask=path.branches.flatMap(b=>b.points).filter((_,i)=>i%4===0).map(q=>({x:q.x,y:q.y,solid:api.terrain(d,q.x,q.y)}));c.best={...candidate,terrainMask};
  }
 }
 function find(api,d,m,p,target,options={}){
  const begin=clock(),key=signature(m,d,p,target,options),scene=geometry(p,target,options),previous=cache.get(d);let c=previous;
  if(c&&(c.best?.terrainMask?.some(q=>api.terrain(d,q.x,q.y)!==q.solid)||c.rejectedTerrain?.some(q=>!api.terrain(d,q.x,q.y))||c.done&&!c.best&&clock()-(c.finishedAt??0)>1200))c=null;
  if(!c||c.key!==key||c.ground!==d.ground||c.data!==d.ground?.imageData?.data){
   c={...prepare(api,d,m,p,target,options),key,scene,ground:d.ground,data:d.ground?.imageData?.data,options:{...options}};
   if(previous?.scene===scene&&previous.best){
    const old=previous.best,origin=api.launch({...p,look:old.look,ang:old.angle}),guess=Math.round(old.power*old.model.ratio/m.ratio);
    if(origin){const values=[guess,...solutions(m,origin,target.x,target.y-14).map(q=>Math.round(q.power))],seeds=[];
     for(const power of new Set(values.flatMap(v=>[v,v-1,v+1])))if(power>=1&&power<=400)seeds.push({...old,origin,power,model:m,t:old.t,score:old.score});
     c.direct.unshift(...seeds);c.anchor=previous.anchor;
    }
   }
   cache.set(d,c);
  }
  let steps=0;
  while(!c.done){
   if(c.traces>=maxTraces){c.done=true;break;}
   if(c.stage==='direct'){
    const directLimit=c.weather?Math.min(32,c.direct.length):c.direct.length;
    if(c.directIndex>=directLimit){c.stage=c.weather?'weather-coarse':'done';continue;}
    checkCandidate(api,d,m,p,target,c,c.direct[c.directIndex++],options);
    if(!c.weather&&c.best?.mageHits===(m.magePair?2:1)&&c.angles.size>=Math.min(12,c.feasibleAngles))c.stage='done';
   }else if(c.stage==='weather-coarse'){
    if(c.coarseIndex>=c.coarse.length||c.cheapChecks>=maxCheapChecks){c.refine=refinement(api,c,p);c.stage='weather-refine';continue;}
    evaluateWeather(c,d,m,target,c.coarse[c.coarseIndex++],options);
   }else if(c.stage==='weather-refine'){
    if(c.refineIndex>=c.refine.length||c.cheapChecks>=maxCheapChecks){
     c.weatherQueue=c.pool.toSorted((a,b)=>a.error-b.error||a.score-b.score);c.stage='weather-trace';continue;
    }
    evaluateWeather(c,d,m,target,c.refine[c.refineIndex++],options);
   }else if(c.stage==='weather-trace'){
    if(c.weatherIndex>=c.weatherQueue.length){c.stage='done';continue;}
    checkCandidate(api,d,m,p,target,c,c.weatherQueue[c.weatherIndex++],options);
    if(c.best?.mageHits===(m.magePair?2:1)&&c.weatherIndex>=12)c.stage='done';
   }else{c.done=true;break;}
   if(options.cooperative!==false&&(++steps>=128||clock()-begin>=budgetMs))break;
  }
  if(c.done)c.finishedAt??=clock();
  const search={stage:c.stage,checkedAngles:c.angles.size,feasibleAngles:c.feasibleAngles,legalAngles:c.legalAngles,fullTraces:c.traces,maxTraces,weatherChecks:c.cheapChecks,maxWeatherChecks:maxCheapChecks};
  if(c.best){const{terrainMask,...best}=c.best;return{...best,pending:!c.done,mageRefining:!c.done,search};}
  return{ready:false,...(!c.done?{pending:true}:{}),mage:true,model:m,search,reason:c.done?'Mage: chưa tìm được quỹ đạo tới mục tiêu':'Mage: đang tìm góc/lực theo từng đoạn qua thời tiết'};
 }
 Object.defineProperty(globalThis,'__reaMageShot',{value:Object.freeze({version:2,positionAt,trace,find,solutions,approach,constants:{maxTraces,maxCheapChecks,budgetMs}}),configurable:true});return{installed:true,version:2};
})()
