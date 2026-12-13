(() => {
 const previous=globalThis.__reaDragonAim;
 const _prefsKey='__reaAimPrefs_v1';
 let _savedPrefs={};try{_savedPrefs=JSON.parse(globalThis.localStorage?.getItem(_prefsKey)||'{}')||{};}catch{}
 const preferences={targetNumber:previous?.targetNumber??null,autoAdjust:previous?.panel?.querySelector('#rea-aduka-auto-adjust')?.checked??true,hidden:previous?.hidden??false,guiHidden:previous?.guiHidden??false,settings:{mode:'auto',fixedDisplay:null,fixedLook:null,clearance:4,allowLongArc:false,preferMirror:true,boomerMethod:'auto',turtleSSMode:'auto',bungeDepth:12,targetMode:'manual',showEsp:true,autoFire:false,autoFireDelay:1.8,fireKey:'F7',autoReady:false,autoStart:false,..._savedPrefs,...previous?.settings}};
 function _savePrefs(){try{globalThis.localStorage?.setItem(_prefsKey,JSON.stringify({bungeDepth:aim.settings.bungeDepth,targetMode:aim.settings.targetMode,showEsp:aim.settings.showEsp,autoFire:aim.settings.autoFire,autoFireDelay:aim.settings.autoFireDelay,fireKey:aim.settings.fireKey,autoReady:aim.settings.autoReady,autoStart:aim.settings.autoStart}));}catch{}}
 if(previous?.destroy)previous.destroy();
 if(!globalThis.__reaDragonCollector)throw Error('Projectile observer must be installed first');
 const ballistics=globalThis.__reaDragonBallistics;if(!ballistics)throw Error('Ballistics v2 must be installed first');
 const collector=new Proxy({}, {get:(_,key)=>globalThis.__reaDragonCollector[key]});
 const canvas=document.createElement('canvas');canvas.id='rea-dragon-trajectory';
 Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',pointerEvents:'none',zIndex:'2147483645'});
 document.documentElement.append(canvas);const ctx=canvas.getContext('2d');
 const panel=document.createElement('div');panel.id='rea-dragon-aim-panel';
 Object.assign(panel.style,{position:'fixed',right:'10px',top:'48px',width:'214px',padding:'9px 10px',border:'1px solid #35586b',borderRadius:'9px',background:'rgba(9,18,26,.93)',color:'#edfaff',font:'11px/1.35 Arial,sans-serif',zIndex:'2147483646',boxShadow:'0 6px 22px rgba(0,0,0,.55)',pointerEvents:'auto'});
 Object.assign(panel.style,{maxHeight:'calc(100vh - 76px)',overflowY:'auto',scrollbarWidth:'thin'});
 const title=document.createElement('div');title.textContent='AUTO AIM · SALA';title.title='Arrastra aquí para mover el panel';Object.assign(title.style,{fontWeight:'bold',fontSize:'14px',color:'#6affac',letterSpacing:'0.3px',cursor:'move',userSelect:'none'});panel.append(title);
 const _posKey='__reaAimPanelPos_v1';
 function _clampPanelPos(left,top){
  const r=panel.getBoundingClientRect();
  const w=r.width||214,h=Math.min(r.height||160,innerHeight-16);
  return{left:Math.max(4,Math.min(Math.max(4,innerWidth-w-4),left)),top:Math.max(4,Math.min(Math.max(4,innerHeight-h-4),top))};
 }
 function _applyPanelPos(left,top){
  const p=_clampPanelPos(left,top);
  panel.style.right='auto';panel.style.bottom='auto';
  panel.style.left=Math.round(p.left)+'px';panel.style.top=Math.round(p.top)+'px';
  return p;
 }
 try{
  const sp=JSON.parse(globalThis.localStorage?.getItem(_posKey)||'null');
  if(sp&&Number.isFinite(sp.left)&&Number.isFinite(sp.top))requestAnimationFrame(()=>_applyPanelPos(sp.left,sp.top));
 }catch{}
 let _dragState=null;
 const _onDragStart=e=>{
  if(e.button!==0)return;
  e.preventDefault();e.stopPropagation();
  const r=panel.getBoundingClientRect();
  _dragState={dx:e.clientX-r.left,dy:e.clientY-r.top};
  panel.style.opacity='0.96';
 };
 const _onDragMove=e=>{
  if(!_dragState)return;
  _applyPanelPos(e.clientX-_dragState.dx,e.clientY-_dragState.dy);
 };
 const _onDragEnd=()=>{
  if(!_dragState)return;
  _dragState=null;panel.style.opacity='';
  const r=panel.getBoundingClientRect();
  try{globalThis.localStorage?.setItem(_posKey,JSON.stringify({left:Math.round(r.left),top:Math.round(r.top)}));}catch{}
 };
 const _onDragResize=()=>{
  if(panel.style.left&&panel.style.top)_applyPanelPos(parseFloat(panel.style.left),parseFloat(panel.style.top));
 };
 title.addEventListener('mousedown',_onDragStart);
 window.addEventListener('mousemove',_onDragMove,true);
 window.addEventListener('mouseup',_onDragEnd,true);
 window.addEventListener('resize',_onDragResize);
 const toggle=document.createElement('button');toggle.textContent='Ocultar líneas';Object.assign(toggle.style,{float:'right',marginTop:'6px',background:'#254453',color:'white',border:'1px solid #567381',borderRadius:'4px',padding:'2px 6px',fontSize:'11px',cursor:'pointer'});panel.append(toggle);
 const hideGui=document.createElement('button');hideGui.id='rea-gui-hide';hideGui.textContent='Ocultar GUI (F9)';hideGui.title='Ocultar panel; pulsa F9 para mostrarlo';Object.assign(hideGui.style,{float:'right',margin:'6px 5px 0 0',background:'#254453',color:'white',border:'1px solid #567381',borderRadius:'4px',padding:'2px 6px',fontSize:'11px',cursor:'pointer'});panel.append(hideGui);
 const showGui=document.createElement('button');showGui.id='rea-gui-show';showGui.textContent='MOSTRAR GUI (F9)';showGui.title='Mostrar panel (F9)';Object.assign(showGui.style,{position:'fixed',right:'12px',top:'54px',zIndex:'2147483646',padding:'7px 10px',border:'1px solid #567381',borderRadius:'5px',background:'rgba(10,22,31,.94)',color:'#edfaff',font:'bold 12px Arial,sans-serif',cursor:'pointer',pointerEvents:'auto'});document.documentElement.append(showGui);
 const windRow=document.createElement('div');Object.assign(windRow.style,{display:'flex',alignItems:'center',gap:'9px',clear:'both',paddingTop:'4px'});const windCanvas=document.createElement('canvas');windCanvas.id='rea-wind-clock';windCanvas.width=windCanvas.height=64;Object.assign(windCanvas.style,{width:'64px',height:'64px',flexShrink:'0'});const windText=document.createElement('div');windText.id='rea-wind-readout';Object.assign(windText.style,{whiteSpace:'pre-line',fontWeight:'bold',color:'#98ecff'});windRow.append(windCanvas,windText);panel.append(windRow);
 const select=document.createElement('select');Object.assign(select.style,{width:'100%',margin:'7px 0 4px',background:'#18303f',color:'white',border:'1px solid #466171',padding:'3px'});panel.append(select);
 const targetModeSelect=document.createElement('select');targetModeSelect.id='rea-target-mode';for(const[v,l]of[['manual','Objetivo: Manual (clic o F4)'],['lowhp','Auto-objetivo: Menos HP'],['nearest','Auto-objetivo: Más cercano']]){const o=document.createElement('option');o.value=v;o.textContent=l;targetModeSelect.append(o);}targetModeSelect.value=preferences.settings.targetMode??'manual';Object.assign(targetModeSelect.style,{width:'100%',marginBottom:'6px',background:'#18303f',color:'#cde8f6',border:'1px solid #466171',padding:'3px',fontSize:'11px'});panel.append(targetModeSelect);
 select.setAttribute('aria-label','Objetivo Autoaim');
 const autoStatus=document.createElement('div');autoStatus.id='rea-aduka-auto-status';Object.assign(autoStatus.style,{padding:'7px',background:'#163a2b',borderRadius:'5px',whiteSpace:'pre-line',marginBottom:'7px',fontWeight:'bold'});panel.append(autoStatus);
 const ssBox=document.createElement('div');ssBox.id='rea-turtle-ss-timing';Object.assign(ssBox.style,{display:'none',whiteSpace:'pre-line',padding:'6px',marginBottom:'7px',border:'1px solid #b78b52',borderRadius:'5px',background:'#3f3221',color:'#ffe5af',fontWeight:'bold'});panel.append(ssBox);
 const modeSelect=document.createElement('select');modeSelect.id='rea-arc-mode';for(const [value,label]of [['auto','Automático (F2)'],['high','Tiro alto (evitar terreno)'],['gp70','Bonus GP (Ángulo ≥ 70°)'],['fixed','Ángulo fijo, buscar fuerza'],['bunge','Modo Bunge / Cavar (F3)']]){const option=document.createElement('option');option.value=value;option.textContent=label;modeSelect.append(option);}modeSelect.value=preferences.settings.mode;Object.assign(modeSelect.style,{width:'100%',padding:'4px',background:'#18303f',color:'white',marginBottom:'5px'});panel.append(modeSelect);
 const bungeRow=document.createElement('label'),bungeInput=document.createElement('input');bungeInput.id='rea-bunge-depth';bungeInput.type='number';bungeInput.min='0';bungeInput.max='40';bungeInput.step='2';bungeInput.value=String(preferences.settings.bungeDepth??12);Object.assign(bungeInput.style,{width:'48px',background:'#18303f',color:'#ffd166',border:'1px solid #9a6d2a',padding:'2px 4px',margin:'0 4px'});bungeRow.append(document.createTextNode('Profundidad Bunge '),bungeInput,document.createTextNode(' px'));Object.assign(bungeRow.style,{display:preferences.settings.mode==='bunge'?'block':'none',marginBottom:'5px',fontSize:'11px',color:'#ffd166'});panel.append(bungeRow);
 const boomerRow=document.createElement('label'),boomerSelect=document.createElement('select');boomerRow.style.display='none';boomerRow.append(document.createTextNode('Modo Boomer '));boomerSelect.id='rea-boomer-method';for(const [value,label] of [['auto','Automático + fórmula si falta modelo'],['physics','Solo modelo físico'],['hook400','HOOK · fuerza 400 · tabla viento'],['back250','BACKSHOT · fuerza 250 · tabla viento'],['fix50','FIX 50 · distancia + viento'],['fix70','FIX 70 · distancia + viento'],['shotgun400','SHOTGUN · fuerza 400'],['normal35','Ángulo 35 · fórmula'],['lob','LOB · fuerza fija'],['high','ÁNGULO ALTO · fuerza 400']]){const o=document.createElement('option');o.value=value;o.textContent=label;boomerSelect.append(o);}boomerSelect.value=preferences.settings.boomerMethod;Object.assign(boomerSelect.style,{display:'block',width:'100%',padding:'4px',margin:'4px 0 7px',background:'#18303f',color:'#edfaff'});boomerRow.append(boomerSelect);panel.append(boomerRow);
 const turtleRow=document.createElement('label'),turtleSelect=document.createElement('select');turtleRow.style.display='none';turtleRow.append(document.createTextNode('Turtle SS '));turtleSelect.id='rea-turtle-ss-mode';for(const [value,label]of [['auto','Automático · Timebomb / Skybomb'],['skybomb','Skybomb · abrir en altura (est.)'],['timebomb','Timebomb · abrir cerca (est.)'],['direct','Impacto directo al objetivo']]){const o=document.createElement('option');o.value=value;o.textContent=label;turtleSelect.append(o);}turtleSelect.value=preferences.settings.turtleSSMode;Object.assign(turtleSelect.style,{display:'block',width:'100%',padding:'4px',margin:'4px 0 7px',background:'#18303f',color:'#edfaff'});turtleRow.append(turtleSelect);const turtleGuide=document.createElement('a');turtleGuide.href='https://creedo.gbgl-hq.com/turtleguide/turtleguide21.php';turtleGuide.target='_blank';turtleGuide.rel='noopener noreferrer';turtleGuide.textContent='Guía Timebomb / viento / tornado';turtleGuide.style.color='#8ddaff';turtleGuide.title='Tài liệu Gunbound tham khảo; mô hình gió và tiempo dùng dữ liệu DragonBound hiện tại';turtleRow.append(turtleGuide);panel.append(turtleRow);
 const mirrorRow=document.createElement('label'),mirrorInput=document.createElement('input');mirrorInput.id='rea-prefer-mirror';mirrorInput.type='checkbox';mirrorInput.checked=aimSettingMirror();function aimSettingMirror(){return preferences.settings.preferMirror!==false;}mirrorRow.append(mirrorInput,document.createTextNode(' Priorizar espejo'));mirrorRow.style.display='none';mirrorRow.style.marginBottom='7px';panel.append(mirrorRow);
 let learnMessage='';const learnBox=document.createElement('div');learnBox.id='rea-boomer-learn-controls';Object.assign(learnBox.style,{border:'1px solid #80612b',padding:'6px',marginBottom:'7px',display:'none'});const learnTitle=document.createElement('div');learnTitle.textContent='AUTO LEARN · sala de bots';learnTitle.style.fontWeight='bold';learnBox.append(learnTitle);const learnLimit=document.createElement('input');learnLimit.type='number';learnLimit.min='1';learnLimit.max='40';learnLimit.value='40';learnLimit.id='rea-boomer-learn-limit';learnLimit.style.width='42px';learnBox.append(document.createTextNode('Máx. '),learnLimit,document.createTextNode(' intentos / 10 min'));const learnStart=document.createElement('button'),learnStop=document.createElement('button');learnStart.id='rea-boomer-learn-start';learnStop.id='rea-boomer-learn-stop';learnStart.textContent='AUTO START → AUTO SHOOT';learnStop.textContent='DETENER AUTO LEARN';for(const button of [learnStart,learnStop]){Object.assign(button.style,{width:'100%',padding:'5px',marginTop:'4px',fontWeight:'bold',color:'white',background:button===learnStart?'#296e52':'#843b35'});learnBox.append(button);}const learnStatus=document.createElement('div');learnStatus.id='rea-boomer-learn-status';learnStatus.style.whiteSpace='pre-line';learnStatus.style.fontSize='11px';learnStatus.textContent='Apagado. Se detiene al terminar intentos o si entra un jugador.';learnBox.append(learnStatus);panel.append(learnBox);
 const angleRow=document.createElement('div');Object.assign(angleRow.style,{display:'flex',gap:'5px',alignItems:'center',marginBottom:'5px'});const minus=document.createElement('button'),plus=document.createElement('button'),angleInput=document.createElement('input');minus.textContent='−1°';plus.textContent='+1°';angleInput.id='rea-angle-input';angleInput.type='number';angleInput.min='-90';angleInput.max='90';angleInput.step='1';angleInput.value=String(preferences.settings.fixedDisplay??0);angleInput.setAttribute('aria-label','Ángulo mostrado en el juego');Object.assign(angleInput.style,{width:'72px',background:'#18303f',color:'white',padding:'4px'});angleRow.append(document.createTextNode('Ángulo ° '),minus,angleInput,plus);panel.append(angleRow);
 const clearanceRow=document.createElement('label'),clearanceInput=document.createElement('input');clearanceInput.id='rea-terrain-clearance';clearanceInput.type='number';clearanceInput.min='0';clearanceInput.max='20';clearanceInput.step='1';clearanceInput.value=String(preferences.settings.clearance);clearanceInput.style.width='45px';clearanceRow.append(document.createTextNode('Margen terreno '),clearanceInput,document.createTextNode(' px'));clearanceRow.style.display='block';clearanceRow.style.marginBottom='5px';panel.append(clearanceRow);
 const longRow=document.createElement('label'),longInput=document.createElement('input');longInput.id='rea-long-arc';longInput.type='checkbox';longInput.checked=preferences.settings.allowLongArc;longRow.append(longInput,document.createTextNode(' Arco alto largo (sin viento)'));longRow.style.display='block';longRow.style.marginBottom='7px';panel.append(longRow);
 const applyButton=document.createElement('button');applyButton.id='rea-aduka-apply';applyButton.textContent='APLICAR ÁNGULO + FUERZA (F8)';
 const fireButton=document.createElement('button');fireButton.id='rea-aduka-fire';fireButton.textContent='DISPARAR CON AIM';
 for(const button of [applyButton,fireButton]){Object.assign(button.style,{width:'100%',padding:'7px 3px',marginBottom:'5px',background:'#256d4a',color:'white',border:'1px solid #6cba90',borderRadius:'5px',fontWeight:'bold',cursor:'pointer'});panel.append(button);}
 const autoLabel=document.createElement('label'),autoAdjust=document.createElement('input');autoAdjust.type='checkbox';autoAdjust.id='rea-aduka-auto-adjust';autoAdjust.checked=preferences.autoAdjust;autoLabel.append(autoAdjust,document.createTextNode(' Auto-ajustar ángulo/fuerza en mi turno'));autoLabel.style.display='block';autoLabel.style.marginBottom='7px';panel.append(autoLabel);
 const detail=document.createElement('div');detail.style.whiteSpace='pre-line';panel.append(detail);
 const hint=document.createElement('div');hint.textContent='Cian: dirección · Verde/amarillo: trayectoria';Object.assign(hint.style,{marginTop:'7px',fontSize:'11px',color:'#a8c7d7',whiteSpace:'pre-line'});panel.append(hint);
 const battleBox=document.createElement('div');battleBox.id='rea-battle-box';battleBox.style.display='none';
 for(const el of [windRow,select,targetModeSelect,autoStatus,ssBox,modeSelect,bungeRow,boomerRow,turtleRow,mirrorRow,learnBox,angleRow,clearanceRow,longRow,applyButton,fireButton,autoLabel,detail,hint])battleBox.append(el);
 panel.append(battleBox);
 const extraBox=document.createElement('div');extraBox.id='rea-extra-controls';Object.assign(extraBox.style,{clear:'both',marginTop:'7px',paddingTop:'6px',borderTop:'1px solid #355061',fontSize:'11px'});
 const extraTitle=document.createElement('div');extraTitle.textContent='ESTRATEGIA Y AUTOMATIZACIÓN';Object.assign(extraTitle.style,{fontSize:'10px',fontWeight:'700',color:'#7ee8fa',marginBottom:'4px'});
 const espLabel=document.createElement('label'),espInput=document.createElement('input');espInput.type='checkbox';espInput.checked=preferences.settings.showEsp!==false;espLabel.append(espInput,document.createTextNode(' Mostrar HP / SD y aim en mapa'));Object.assign(espLabel.style,{display:'block',marginBottom:'4px',cursor:'pointer'});
 const autoFireRow=document.createElement('div');Object.assign(autoFireRow.style,{display:'flex',alignItems:'center',gap:'4px',marginBottom:'4px'});
 const autoFireLabel=document.createElement('label'),autoFireInput=document.createElement('input');autoFireInput.type='checkbox';autoFireInput.checked=!!preferences.settings.autoFire;autoFireLabel.append(autoFireInput,document.createTextNode(' Auto-disparo'));Object.assign(autoFireLabel.style,{cursor:'pointer',flex:'1'});
 const autoFireDelayInput=document.createElement('input');autoFireDelayInput.type='number';autoFireDelayInput.min='0.5';autoFireDelayInput.max='8';autoFireDelayInput.step='0.1';autoFireDelayInput.value=String(preferences.settings.autoFireDelay??1.8);autoFireDelayInput.title='Retardo en segundos al empezar tu turno';Object.assign(autoFireDelayInput.style,{width:'42px',background:'#18303f',color:'white',border:'1px solid #466173',borderRadius:'3px',padding:'1px 3px',fontSize:'11px',textAlign:'center'});
 autoFireRow.append(autoFireLabel,autoFireDelayInput,document.createTextNode('s'));
 const fireKeyRow=document.createElement('label'),fireKeySelect=document.createElement('select');for(const[k,l]of[['F7','F7'],['F6','F6'],['KeyX','X'],['KeyQ','Q'],['ControlRight','Ctrl Der'],['none','Solo Mouse 5']]){const o=document.createElement('option');o.value=k;o.textContent=l;fireKeySelect.append(o);}fireKeySelect.value=preferences.settings.fireKey??'F7';Object.assign(fireKeySelect.style,{marginLeft:'4px',background:'#18303f',color:'white',border:'1px solid #466173',borderRadius:'3px',padding:'1px 3px',fontSize:'11px'});fireKeyRow.append(document.createTextNode('Tecla disparo:'),fireKeySelect);Object.assign(fireKeyRow.style,{display:'block',marginBottom:'4px'});
 const roomRow=document.createElement('div');Object.assign(roomRow.style,{display:'flex',gap:'8px',marginBottom:'3px'});
 const readyLabel=document.createElement('label'),readyInput=document.createElement('input');readyInput.type='checkbox';readyInput.checked=!!preferences.settings.autoReady;readyLabel.append(readyInput,document.createTextNode(' Auto-Ready'));readyLabel.style.cursor='pointer';
 const startLabel=document.createElement('label'),startInput=document.createElement('input');startInput.type='checkbox';startInput.checked=!!preferences.settings.autoStart;startLabel.append(startInput,document.createTextNode(' Auto-Start'));startLabel.style.cursor='pointer';
 roomRow.append(readyLabel,startLabel);
 const hotkeyHint=document.createElement('div');hotkeyHint.textContent='Atajos: F2 modo · F3 Bunge · F4 objetivo · F8 aplicar · F9 GUI';Object.assign(hotkeyHint.style,{fontSize:'10px',color:'#8eb3c7',marginTop:'2px'});
 extraBox.append(extraTitle,espLabel,autoFireRow,fireKeyRow,roomRow,hotkeyHint);panel.append(extraBox);
 const hiddenBox=document.createElement('div');hiddenBox.id='rea-hidden-mobiles';Object.assign(hiddenBox.style,{marginTop:'7px',paddingTop:'6px',borderTop:'1px solid #355061'});
 const hiddenTitle=document.createElement('div');hiddenTitle.textContent='MÓVILES OCULTOS (SALA)';Object.assign(hiddenTitle.style,{fontSize:'10px',fontWeight:'700',color:'#ffd166',marginBottom:'4px'});
 const hiddenSelect=document.createElement('select');hiddenSelect.id='rea-hidden-mobile-select';Object.assign(hiddenSelect.style,{width:'100%',marginBottom:'4px',background:'#18303f',color:'white',border:'1px solid #466173',borderRadius:'4px',padding:'3px',fontSize:'11px'});
 const hiddenRow=document.createElement('div');Object.assign(hiddenRow.style,{display:'flex',gap:'4px'});
 const hiddenIdInput=document.createElement('input');hiddenIdInput.type='number';hiddenIdInput.min='0';hiddenIdInput.max='99';hiddenIdInput.placeholder='ID';hiddenIdInput.title='Opcional: escribe cualquier ID (ej. 20)';Object.assign(hiddenIdInput.style,{width:'42px',background:'#18303f',color:'white',border:'1px solid #466173',borderRadius:'4px',padding:'3px 4px',fontSize:'11px',textAlign:'center'});
 const hiddenPickBtn=document.createElement('button');hiddenPickBtn.textContent='ELEGIR';Object.assign(hiddenPickBtn.style,{flex:'1',padding:'5px 4px',background:'#7a4b14',color:'white',border:'1px solid #d4a34a',borderRadius:'4px',cursor:'pointer',fontWeight:'700',fontSize:'10px'});
 const hiddenUnlockBtn=document.createElement('button');hiddenUnlockBtn.textContent='MOSTRAR LISTA';hiddenUnlockBtn.title='Agrega los móviles ocultos al selector del juego';Object.assign(hiddenUnlockBtn.style,{flex:'1',padding:'5px 4px',background:'#244357',color:'white',border:'1px solid #5c7f94',borderRadius:'4px',cursor:'pointer',fontWeight:'700',fontSize:'10px'});
 const hiddenStatus=document.createElement('div');Object.assign(hiddenStatus.style,{marginTop:'3px',fontSize:'10px',color:'#b8d4e3',minHeight:'12px'});
 hiddenRow.append(hiddenIdInput,hiddenPickBtn,hiddenUnlockBtn);hiddenBox.append(hiddenTitle,hiddenSelect,hiddenRow,hiddenStatus);panel.append(hiddenBox);
 const footerBrand=document.createElement('div');Object.assign(footerBrand.style,{marginTop:'8px',paddingTop:'6px',borderTop:'1px solid #2b4656',textAlign:'center'});const footerLink=document.createElement('a');footerLink.href='https://peruvianhosting.net/';footerLink.target='_blank';footerLink.rel='noopener noreferrer';footerLink.textContent='PeruvianHosting.Net';Object.assign(footerLink.style,{fontSize:'11px',fontWeight:'700',letterSpacing:'0.4px',color:'#7ee8fa',textDecoration:'none',cursor:'pointer'});footerLink.addEventListener('mouseenter',()=>{footerLink.style.textDecoration='underline';});footerLink.addEventListener('mouseleave',()=>{footerLink.style.textDecoration='none';});footerBrand.append(footerLink);panel.append(footerBrand);document.documentElement.append(panel);
 hiddenSelect.onchange=()=>{hiddenIdInput.value=hiddenSelect.value;};
 let _hiddenListSig='';
 function _refreshHiddenMobiles(){
  const bag=globalThis.__reaDragonMobiles;
  const byId=new Map();
  const selSet=new Set(Array.isArray(bag?.SELECTABLE_MOBILES)?bag.SELECTABLE_MOBILES:[]);
  if(bag?.MOBILE&&typeof bag.MOBILE==='object'){
   for(const [k,v] of Object.entries(bag.MOBILE)){
    if(!Number.isFinite(v)||k==='RANDOM')continue;
    const isHidden=selSet.size?!selSet.has(v):['KNIGHT','FOX','DRAGON','DRAGON2','ELECTRICO','BARNEY'].includes(k);
    const nice=k==='DRAGON2'?'Dragon2 / Barney':k==='ELECTRICO'?'Eléctrico':(bag?.MOBILES?.[v]?.name||k);
    byId.set(v,{id:v,name:nice,hidden:isHidden});
   }
  }
  if(bag?.MOBILES&&typeof bag.MOBILES==='object'){
   for(const [k,m] of Object.entries(bag.MOBILES)){
    const v=Number(k);
    if(!Number.isFinite(v)||byId.has(v))continue;
    const isHidden=selSet.size?!selSet.has(v):true;
    byId.set(v,{id:v,name:m?.name||('Móvil '+v),hidden:isHidden});
   }
  }
  if(!byId.size){
   for(const e of [{id:10,name:'Dragon',hidden:true},{id:18,name:'Dragon2 / Barney',hidden:true},{id:20,name:'Móvil 20',hidden:true},{id:8,name:'Knight',hidden:true},{id:9,name:'Fox',hidden:true},{id:16,name:'Eléctrico',hidden:true}])byId.set(e.id,e);
  }
  const entries=[...byId.values()].sort((a,b)=>(b.hidden-a.hidden)||(a.id-b.id));
  const sig=entries.map(e=>`${e.id}:${e.name}:${e.hidden?1:0}`).join('|');
  if(sig===_hiddenListSig)return;
  _hiddenListSig=sig;
  const prev=hiddenSelect.value;
  hiddenSelect.innerHTML='';
  for(const e of entries){
   const opt=document.createElement('option');opt.value=String(e.id);
   opt.textContent=(e.hidden?'★ ':'')+e.name+' (ID '+e.id+')';
   hiddenSelect.append(opt);
  }
  if(prev&&[...hiddenSelect.options].some(o=>o.value===prev))hiddenSelect.value=prev;
  if(!hiddenIdInput.value&&hiddenSelect.value)hiddenIdInput.value=hiddenSelect.value;
 }
 _refreshHiddenMobiles();
 hiddenPickBtn.onclick=()=>{
  _refreshHiddenMobiles();
  const raw=hiddenIdInput.value.trim();
  const id=raw!==''?Number(raw):Number(hiddenSelect.value);
  if(!Number.isFinite(id)){hiddenStatus.textContent='ID inválido.';return;}
  const n=globalThis.__reaDragonNetwork;
  if(!n){hiddenStatus.textContent='Red no conectada aún.';return;}
  if(typeof n.SendRoomChangeMobile==='function'){
   n.SendRoomChangeMobile(id);
   hiddenStatus.textContent='Enviado: ID '+id;
  }else{
   hiddenStatus.textContent='SendRoomChangeMobile no disponible.';
  }
 };
 hiddenUnlockBtn.onclick=()=>{
  const bag=globalThis.__reaDragonMobiles;
  if(!bag?.SELECTABLE_MOBILES||!bag?.MOBILE){hiddenStatus.textContent='Entra a una sala primero para leer la lista.';return;}
  let added=0;
  for(const [k,v] of Object.entries(bag.MOBILE)){
   if(!Number.isFinite(v)||k==='RANDOM'||k==='RANDOMIZER')continue;
   if(!bag.SELECTABLE_MOBILES.includes(v)){bag.SELECTABLE_MOBILES.push(v);added++;}
  }
  _hiddenListSig='';_refreshHiddenMobiles();
  hiddenStatus.textContent=added>0?`+${added} móviles agregados al selector del juego`:'Todos los móviles ya están en la lista.';
 };
 const overlayHost=()=>document.fullscreenElement??document.webkitFullscreenElement??document.documentElement;
 const syncHost=()=>{const host=overlayHost();if(!host||typeof host.append!=='function')return;for(const el of [canvas,panel,showGui])if(el.parentNode!==host)host.append(el);};
 syncHost();
 const aim={enabled:true,hidden:preferences.hidden,guiHidden:preferences.guiHidden,version:40,canvas,panel,targetNumber:preferences.targetNumber,last:null,frame:0,lastCompute:0,lastSignature:'',lastModelSignature:'',models:new Map(),errors:[],applyHistory:previous?.applyHistory??[],calibration:[],collector,autoResult:null,autoSignature:'',lastAutoApply:'',lastFire:previous?.lastFire??0,shotHistory:previous?.shotHistory??[],shotSequence:previous?.shotSequence??0,mouse5Down:false,lastSearch:0,motion:null,lastMotionAt:-Infinity,manualUpdate:false,modelComputes:0,modelCacheHits:0,settings:preferences.settings,windClock:null,lastWindSignature:''};
 canvas.style.display=aim.hidden?'none':'block';toggle.textContent=aim.hidden?'Mostrar líneas':'Ocultar líneas';
 aim.setGuiHidden=value=>{aim.guiHidden=!!value;panel.style.display=aim.guiHidden?'none':'block';panel.setAttribute('aria-hidden',String(aim.guiHidden));showGui.style.display=aim.guiHidden?'block':'none';showGui.setAttribute('aria-expanded',String(!aim.guiHidden));return aim.guiHidden;};aim.setGuiHidden(aim.guiHidden);
 hideGui.addEventListener('click',()=>aim.setGuiHidden(true));showGui.addEventListener('click',()=>aim.setGuiHidden(false));
 for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','keydown','keyup'])showGui.addEventListener(type,event=>event.stopPropagation());
 minus.id='rea-angle-down';plus.id='rea-angle-up';
 const rad=degrees=>degrees*Math.PI/180;
 const normalize=angle=>((angle%360)+360)%360;
 function launch(p,shot=p.selected_shot){const a=p.aim?.[shot];if(!a)return null;const phi=rad((p.look===0?180-a.ang:a.ang)-p.body);return{x:p.x+Math.cos(phi)*a.size,y:p.y-Math.sin(phi)*a.size,angle:(p.look===0?180-p.ang:p.ang)-p.body};}
 function adukaWindEstimate(records,d){
  if(!Number.isFinite(d.wind_power)||d.wind_power<0||d.wind_power>50||!Number.isFinite(d.wind_angle))return null;
  const rows=records.slice(-30).map(r=>({bx:r.start.ax-4*Math.floor(r.wind.power*Math.cos(rad(r.wind.angle))),g:r.start.ay-4*Math.floor(-r.wind.power*Math.sin(rad(r.wind.angle)))})).filter(r=>Number.isFinite(r.bx)&&Number.isFinite(r.g));
  if(!rows.length)return null;const median=values=>{values.sort((a,b)=>a-b);const n=values.length;return(values[(n-1)>>1]+values[n>>1])/2},biasX=median(rows.map(r=>r.bx)),gravity=median(rows.map(r=>r.g)),errorX=Math.max(...rows.map(r=>Math.abs(r.bx-biasX))),errorY=Math.max(...rows.map(r=>Math.abs(r.g-gravity)));
  return{ax:d.wind_power===0?0:biasX+4*Math.floor(d.wind_power*Math.cos(rad(d.wind_angle))),ay:gravity+4*Math.floor(-d.wind_power*Math.sin(rad(d.wind_angle))),factor:4,gravity,biasX,residual:Math.hypot(errorX,errorY),errorX,errorY,quantized:true,provisional:true,fallback:true};
 }
 const _genStoreKey='__reaGenericMobilePriors_v2';
 const _genDefaults={
  Armor:{ratio:2.40,gravity:390,windFactor:4,windQuant:'floor'},
  Lightning:{ratio:2.35,gravity:345,windFactor:3.8,windQuant:'floor'},
  Bigfoot:{ratio:2.42,gravity:395,windFactor:4,windQuant:'floor'},
  'J.D':{ratio:2.32,gravity:360,windFactor:3.7,windQuant:'floor'},
  JD:{ratio:2.32,gravity:360,windFactor:3.7,windQuant:'floor'},
  'A.Sate':{ratio:2.36,gravity:380,windFactor:3.8,windQuant:'floor'},
  Asate:{ratio:2.36,gravity:380,windFactor:3.8,windQuant:'floor'},
  Trico:{ratio:2.40,gravity:390,windFactor:4,windQuant:'floor'},
  Kalsiddon:{ratio:2.38,gravity:390,windFactor:3.9,windQuant:'floor'},
  Phoenix:{ratio:2.35,gravity:355,windFactor:3.6,windQuant:'floor'},
  Maya:{ratio:2.38,gravity:385,windFactor:3.8,windQuant:'floor'},
  Wolf:{ratio:2.38,gravity:385,windFactor:3.9,windQuant:'floor'},
  Frank:{ratio:2.38,gravity:385,windFactor:3.9,windQuant:'floor'},
  Tiburon:{ratio:2.38,gravity:385,windFactor:3.9,windQuant:'floor'},
  Ballena:{ratio:2.38,gravity:385,windFactor:3.9,windQuant:'floor'},
  Knight:{ratio:2.40,gravity:390,windFactor:4,windQuant:'floor'},
  Dragon:{ratio:2.40,gravity:390,windFactor:4,windQuant:'floor'},
  Fox:{ratio:2.35,gravity:375,windFactor:3.8,windQuant:'floor'}
 };
 function _wVec(w,q='floor'){
  const vx=w.power*Math.cos(rad(w.angle)),vy=-w.power*Math.sin(rad(w.angle));
  if(q==='trunc')return{x:Math.trunc(vx),y:Math.trunc(vy)};
  if(q==='round')return{x:Math.round(vx),y:Math.round(vy)};
  if(q==='floorCeil')return{x:Math.floor(vx),y:Math.ceil(vy)};
  if(q==='none')return{x:vx,y:vy};
  return{x:Math.floor(vx),y:Math.floor(vy)};
 }
 function _loadGenPrior(p){
  try{
   const raw=globalThis.localStorage?.getItem(_genStoreKey);
   if(raw){
    const map=JSON.parse(raw),shot=p.selected_shot;
    const saved=map[`${p.mobile}:${shot}`]??map[String(p.mobile)]??map[String(p.mobile_data?.name||'')];
    if(saved&&saved.ratio>0&&saved.gravity>0)return saved;
   }
  }catch{}
  return _genDefaults[p.mobile_data?.name]??{ratio:2.35,gravity:385,windFactor:4,windQuant:'floor'};
 }
 function _saveGenPrior(p,data){
  try{
   if(!globalThis.localStorage||!data||!(data.ratio>0)||!(data.gravity>0))return;
   const map=JSON.parse(globalThis.localStorage.getItem(_genStoreKey)||'{}');
   const prev=map[`${p.mobile}:${p.selected_shot}`]??map[String(p.mobile)]??{};
   const merged={...prev,...data,windFactor:data.windFactorLearned?data.windFactor:(prev.windFactorLearned?prev.windFactor:data.windFactor),windFactorLearned:!!(data.windFactorLearned||prev.windFactorLearned),windQuant:data.windFactorLearned?data.windQuant:(prev.windQuant??data.windQuant)};
   map[`${p.mobile}:${p.selected_shot}`]=merged;
   map[String(p.mobile)]=merged;
   if(p.mobile_data?.name)map[String(p.mobile_data.name)]=merged;
   globalThis.localStorage.setItem(_genStoreKey,JSON.stringify(map));
  }catch{}
 }
 function _dedupBurst(rows){
  const groups=[];
  for(const r of rows){
   let g=groups.find(gr=>Math.abs((gr[0].time??0)-(r.time??0))<260&&gr[0].shotType===r.shotType&&Math.abs((gr[0].uiPower??0)-(r.uiPower??0))<1);
   if(g)g.push(r);else groups.push([r]);
  }
  return groups.map(g=>{
   if(g.length===1)return g[0];
   return g.toSorted((a,b)=>{
    const angA=a.player?((a.player.look===0?180-a.player.ang:a.player.ang)-a.player.body):a.start.ang;
    const angB=b.player?((b.player.look===0?180-b.player.ang:b.player.ang)-b.player.body):b.start.ang;
    const errA=Math.abs(((a.start.ang-angA+540)%360)-180),errB=Math.abs(((b.start.ang-angB+540)%360)-180);
    return errA-errB;
   })[0];
  });
 }
 function _fitGenWind(records,d,p,allSamples,session){
  const curW={power:d.wind_power,angle:d.wind_angle};
  const sameMobileAny=(allSamples??[]).filter(s=>s.session===session&&s.mobile===p.mobile&&(s.start?.t??0)===0&&Number.isFinite(s.start?.ax)&&Number.isFinite(s.start?.ay)&&Number.isFinite(s.wind?.power)&&Number.isFinite(s.wind?.angle));
  const pool=[...records,...sameMobileAny];
  const exactAny=pool.filter(s=>Math.abs(s.wind.power-d.wind_power)<.001&&(d.wind_power===0||Math.abs(normalize(s.wind.angle-d.wind_angle+180)-180)<.01));
  if(exactAny.length){
   const med=a=>{const v=a.toSorted((x,y)=>x-y);return(v[(v.length-1)>>1]+v[v.length>>1])/2;};
   return{ax:med(exactAny.map(s=>s.start.ax)),ay:med(exactAny.map(s=>s.start.ay)),residual:0,exact:true,provisional:false,fallback:false};
  }
  const uniq=new Map();
  for(const r of pool){const k=`${r.wind.power}:${Math.round(r.wind.angle)}:${r.start.ax}:${r.start.ay}`;if(!uniq.has(k))uniq.set(k,r);}
  const pts=[...uniq.values()].slice(-40);
  const distinctWinds=new Set(pts.map(r=>r.wind.power===0?'0':`${r.wind.power}:${Math.round(r.wind.angle)}`)).size;
  if(distinctWinds>=2&&pts.length>=2){
   let best=null;
   for(const q of ['floor','trunc','round','floorCeil','none']){
    const vs=pts.map(r=>({..._wVec(r.wind,q),ax:r.start.ax,ay:r.start.ay}));
    const mx=vs.reduce((n,v)=>n+v.x,0)/vs.length,my=vs.reduce((n,v)=>n+v.y,0)/vs.length,ma=vs.reduce((n,v)=>n+v.ax,0)/vs.length,mg=vs.reduce((n,v)=>n+v.ay,0)/vs.length;
    const den=vs.reduce((n,v)=>n+(v.x-mx)**2+(v.y-my)**2,0);
    if(den<1)continue;
    const factor=vs.reduce((n,v)=>n+(v.x-mx)*(v.ax-ma)+(v.y-my)*(v.ay-mg),0)/den;
    if(!(factor>0.5&&factor<15))continue;
    const biasX=ma-factor*mx,gravity=mg-factor*my;
    const residual=Math.max(...vs.map(v=>Math.hypot(v.ax-(biasX+factor*v.x),v.ay-(gravity+factor*v.y))));
    if(residual<=2.5&&(!best||residual<best.residual)){
     const cw=_wVec(curW,q);
     best={ax:biasX+factor*cw.x,ay:gravity+factor*cw.y,factor,gravity,biasX,residual,windQuant:q,learned:true,provisional:pts.length<3,fallback:false};
    }
   }
   if(best)return best;
  }
  const gp=_loadGenPrior(p),wf=gp.windFactor??4,q=gp.windQuant??'floor',cw=_wVec(curW,q);
  if(pts.length){
   const anchor=pts.at(-1),aw=_wVec(anchor.wind,q);
   return{ax:anchor.start.ax+wf*(cw.x-aw.x),ay:anchor.start.ay+wf*(cw.y-aw.y),factor:wf,gravity:anchor.start.ay-wf*aw.y,biasX:anchor.start.ax-wf*aw.x,residual:2,windQuant:q,errorX:6,errorY:8,provisional:true,fallback:true};
  }
  return null;
 }
 function fitModel(samples,d,p,session=collector.session){
  const expectedBullet=ballistics.bulletOf(p);
  const sharedAduka=p.mobile===2&&p.selected_shot<=1;
  const ice=p.mobile_data?.name==='Ice';
  if(p.mobile===13||p.mobile_data?.name==='Mage')return globalThis.__reaMageModel?.fit([...samples,...(collector.samples??[])],d,p,session)??{valid:false,reason:'Mage: waiting for model',sampleCount:0};
  if(p.mobile===21||p.mobile_data?.name==='Frog')return globalThis.__reaFrogModel?.fit([...samples,...(collector.samples??[])],d,p,session)??{valid:false,reason:'Frog: waiting for model',sampleCount:0};
  if(p.mobile===17||p.mobile_data?.name==='Grub')return globalThis.__reaGrubModel?.fit([...samples,...(collector.samples??[])],d,p,session)??{valid:false,reason:'Grub: đang chờ mô hình',sampleCount:0};
  if(p.mobile===19||['Raon','Raon Launcher'].includes(p.mobile_data?.name))return globalThis.__reaRaonModel?.fit(samples,d,p,session)??{valid:false,reason:'Raon: đang chờ mô hình',sampleCount:0};
  if(p.mobile===11||p.mobile_data?.name==='Nak')return globalThis.__reaNakModel?.fit(samples,d,p,session)??{valid:false,reason:'Nak: đang chờ mô hình',sampleCount:0};
  if(p.mobile===14||p.mobile_data?.name==='Turtle')return globalThis.__reaTurtleModel?.fit(samples,d,p,session)??{valid:false,reason:'Turtle: đang chờ mô hình',sampleCount:0};
  if(ice)return globalThis.__reaIceWind?.fit(samples,d,p,session)??globalThis.__reaIcePrior?.seed(d,p)??{valid:false,reason:'ICE: thông số gió chưa đọc được',sampleCount:0};
  let records=samples.filter(s=>s.session===session&&s.isLocal&&s.mobile===p.mobile&&(sharedAduka?s.shotType>=0&&s.shotType<=1&&s.bullet===[7,8][s.shotType]:s.shotType===p.selected_shot&&s.bullet===expectedBullet)&&(s.start.t||0)===0&&s.flightMs>0&&s.uiPower>0&&s.uiPower<=401&&!s.special.wave&&!s.special.orbit&&Number.isFinite(s.start.power));
  if(p.mobile!==2&&p.mobile!==15){
   if(!records.length){
    records=samples.filter(s=>s.session===session&&s.isLocal&&s.mobile===p.mobile&&[0,1,2].includes(s.shotType)&&(s.start.t||0)===0&&s.flightMs>0&&s.uiPower>0&&s.uiPower<=401&&!s.special.path&&!s.special.wave&&!s.special.orbit&&Number.isFinite(s.start.power)&&s.start.power>0);
   }
   if(records.length>1)records=_dedupBurst(records);
  }
  if(p.mobile===15){
   if(p.selected_shot===2)return globalThis.__reaBoomerSS?.fit(samples,d,p,session)??{valid:false,boomerSS:true,reason:'Módulo Boomer SS no cargado',sampleCount:0};
   const learned=globalThis.__reaBoomerLive?.fit(samples,d,p,session);if(learned?.valid)return learned;
   if(d.wind_power!==0){
    const angle=normalize(launch(p)?.angle??NaN),windAngle=normalize(d.wind_angle),w=d.wind_power,wx=w*Math.cos(rad(windAngle)),wy=-w*Math.sin(rad(windAngle));
    if(p.selected_shot!==1||angle<13||angle>49||windAngle<306||windAngle>324||w<2||w>25||Math.cos(rad(angle))*wx<0)return{valid:false,reason:'Boomer gió: đang hỗ trợ S2 thuận gió\nGóc 13–49°, gió 306–324°, lực gió 2–25\nGió ngược / qua lốc chưa đủ chính xác',sampleCount:records.length};
    return{valid:true,ratio:1.746164214103709,velocityBiasX:-.27820431925140043,velocityBiasY:-14.611159527657518,ax:-.624312123779788+3.893204146893828*wx,ay:190.62419419573843+3.8580462477587623*wy,dx:0,dy:0,sampleCount:19,minPower:7,maxPower:400,provisional:true,pathBased:true,empiricalTailwind:true,wind25:w>24,maxTime:2.1,errorRadius:15,reason:null};
   }
   if(p.selected_shot<=1){const shared=globalThis.__reaBoomerZeroPrior?.fit(samples,session);if(shared?.valid)return shared;}
   records=records.filter(s=>s.wind.power===0).map(s=>{if(!s.path)return null;const fit=ballistics.fitPathBallistics(s);return fit&&fit.maxError<=1.5?{...s,inputAngle:launch(s.player,s.shotType)?.angle??s.start.ang,start:{...s.start,...fit},pathFit:fit}:null}).filter(Boolean);
  }else records=records.filter(s=>!s.special.path);
  if(!records.length){
   if(sharedAduka)return globalThis.__reaAdukaBootstrap?.seed(d,p)??null;
   if(p.mobile===15&&d.wind_power===0)return globalThis.__reaBoomerZeroPrior?.seed(d,p)??null;
   const wp=Number(d?.wind_power),wa=Number(d?.wind_angle);
   if(Number.isFinite(wp)&&wp>=0&&wp<=50&&Number.isFinite(wa)){
    const gp=_loadGenPrior(p),wf=gp.windFactor??4,q=gp.windQuant??'floor',cw=_wVec({power:wp,angle:wa},q),bx=gp.biasX??0;
    const obsWind=_fitGenWind([],d,p,collector.samples,session);
    const ax=obsWind?obsWind.ax:(wp===0?0:bx+wf*cw.x),ay=obsWind?obsWind.ay:(gp.gravity+wf*cw.y);
    return{valid:true,provisional:true,bootstrap:true,genericPrior:true,ratio:gp.ratio,speedQuantization:gp.speedQuantization??'round',velocityBiasX:0,velocityBiasY:0,dx:0,dy:0,ax,ay,sampleCount:0,exactWindSamples:obsWind?.exact?1:0,minPower:1,maxPower:400,maxTime:7.5,positionAllowance:(pw,t)=>4+((gp.saved?0.04:0.14)*pw+2)*t+(obsWind?.exact?2:gp.saved?6:14)*t*t/2,reason:gp.saved?'Usando calibración guardada del móvil; se afina al disparar':'Estimación inicial; se calibra tras tu primer disparo'};
   }
   return null;
  }
  const exact=records.filter(s=>Math.abs(s.wind.power-d.wind_power)<.001&&(d.wind_power===0||Math.abs(normalize(s.wind.angle-d.wind_angle+180)-180)<.001));
  let windModel=null;
  if(!exact.length){
   if(p.mobile===2){const nearby=records.filter(r=>r.wind.power>0&&Math.abs(r.wind.power-d.wind_power)<=2&&Math.abs(normalize(r.wind.angle-d.wind_angle+180)-180)<=2);if(nearby.length){const bx=nearby.reduce((sum,r)=>sum+r.start.ax-4*Math.floor(r.wind.power*Math.cos(rad(r.wind.angle))),0)/nearby.length,gravity=nearby.reduce((sum,r)=>sum+r.start.ay-4*Math.floor(-r.wind.power*Math.sin(rad(r.wind.angle))),0)/nearby.length;const residual=Math.max(...nearby.map(r=>Math.hypot(r.start.ax-(bx+4*Math.floor(r.wind.power*Math.cos(rad(r.wind.angle)))),r.start.ay-(gravity+4*Math.floor(-r.wind.power*Math.sin(rad(r.wind.angle)))))));if(residual<=1)windModel={ax:bx+4*Math.floor(d.wind_power*Math.cos(rad(d.wind_angle))),ay:gravity+4*Math.floor(-d.wind_power*Math.sin(rad(d.wind_angle))),factor:4,gravity,biasX:bx,residual,quantized:true,provisional:true};}}
   if(!windModel){
   const rows=records.map(r=>({wx:r.wind.power*Math.cos(rad(r.wind.angle)),wy:r.wind.power*Math.sin(rad(r.wind.angle)),ax:r.start.ax,ay:r.start.ay}));
   const meanWy=rows.reduce((n,r)=>n+r.wy,0)/rows.length,meanAy=rows.reduce((n,r)=>n+r.ay,0)/rows.length;
   const denominator=rows.reduce((n,r)=>n+r.wx*r.wx+(r.wy-meanWy)**2,0);
   const winds=new Set(records.map(r=>r.wind.power===0?'0':`${r.wind.power}:${r.wind.angle}`));
   if(denominator>1&&winds.size>=2&&rows.length>=3){const factor=rows.reduce((n,r)=>n+r.wx*r.ax-(r.wy-meanWy)*(r.ay-meanAy),0)/denominator;const gravity=meanAy+factor*meanWy;const residual=Math.max(...rows.map(r=>Math.hypot(r.ax-factor*r.wx,r.ay-(gravity-factor*r.wy))));if(residual<2)windModel={ax:factor*d.wind_power*Math.cos(rad(d.wind_angle)),ay:gravity-factor*d.wind_power*Math.sin(rad(d.wind_angle)),factor,gravity,residual};}
   }
   if(!windModel&&p.mobile!==2&&p.mobile!==15)windModel=_fitGenWind(records,d,p,collector.samples,session);
   if(!windModel&&p.mobile!==15)windModel=adukaWindEstimate(records,d);
   if(!windModel)return {valid:false,reason:'Sin modelo para el viento actual',sampleCount:records.length};
  }
  let ratio=records.reduce((sum,s)=>sum+s.uiPower*s.start.power,0)/records.reduce((sum,s)=>sum+s.uiPower*s.uiPower,0),velocityBiasX=0,velocityBiasY=0;
  if(p.mobile===15){const vectors=records.map(r=>({ux:r.uiPower*Math.cos(rad(r.inputAngle)),uy:-r.uiPower*Math.sin(rad(r.inputAngle)),vx:r.pathFit.power*Math.cos(rad(r.pathFit.ang)),vy:-r.pathFit.power*Math.sin(rad(r.pathFit.ang))}));const average=key=>vectors.reduce((sum,v)=>sum+v[key],0)/vectors.length;const ux=average('ux'),uy=average('uy'),vx=average('vx'),vy=average('vy');const denominator=vectors.reduce((sum,v)=>sum+(v.ux-ux)**2+(v.uy-uy)**2,0);if(denominator>1){ratio=vectors.reduce((sum,v)=>sum+(v.ux-ux)*(v.vx-vx)+(v.uy-uy)*(v.vy-vy),0)/denominator;velocityBiasX=vx-ratio*ux;velocityBiasY=vy-ratio*uy;}else if(Math.abs(ux)>10){ratio=vx/ux;velocityBiasY=vy-ratio*uy;}else return{valid:false,reason:'Cần thêm một phát Boomer khác lực để kiểm chứng',sampleCount:records.length};}
  let speedQuantization=null;
  if(p.mobile===2||ice){const low=Math.max(...records.map(r=>r.start.power/r.uiPower)),high=Math.min(...records.map(r=>(r.start.power+1)/r.uiPower));if(low<high){ratio=(low+high)/2;speedQuantization='floor';}}
  else if(p.mobile!==15){for(const[mode,off]of[['round',.5],['floor',0]]){const low=Math.max(...records.map(r=>(r.start.power-off)/r.uiPower)),high=Math.min(...records.map(r=>(r.start.power+1-off)/r.uiPower));if(low<high){ratio=(low+high)/2;speedQuantization=mode;break;}}}
  const velocityError=p.mobile===15?Math.max(...records.map(r=>{const theta=rad(r.inputAngle);return Math.hypot(r.pathFit.power*Math.cos(rad(r.pathFit.ang))-(r.uiPower*ratio*Math.cos(theta)+velocityBiasX),-r.pathFit.power*Math.sin(rad(r.pathFit.ang))-(-r.uiPower*ratio*Math.sin(theta)+velocityBiasY));})):Math.max(...records.map(s=>Math.abs(s.start.power-(speedQuantization==='floor'?Math.floor(ratio*s.uiPower):ratio*s.uiPower))));
  const ratioError=velocityError/Math.max(1,...records.map(s=>s.start.power));
  const ax=windModel?windModel.ax:exact.reduce((n,s)=>n+s.start.ax,0)/exact.length,ay=windModel?windModel.ay:exact.reduce((n,s)=>n+s.start.ay,0)/exact.length;
  const accelerationError=windModel?windModel.residual:Math.max(...exact.map(s=>Math.hypot(s.start.ax-ax,s.start.ay-ay)));
  const powers=records.map(s=>s.uiPower),span=Math.max(...powers)-Math.min(...powers);
  const origins=records.map(s=>{const m=launch(s.player,s.shotType);return m?{x:s.start.x-m.x,y:s.start.y-m.y}:null}).filter(Boolean);
  const dx=origins.reduce((n,o)=>n+o.x,0)/(origins.length||1),dy=origins.reduce((n,o)=>n+o.y,0)/(origins.length||1);
  const originError=Math.max(0,...origins.map(o=>Math.hypot(o.x-dx,o.y-dy)));
  const windFallback=!!windModel?.fallback,positionAllowance=windFallback?(power,t)=>2+originError+Math.max(2,velocityError)*t+.5*Math.hypot(16+windModel.errorX,24+windModel.errorY)*t*t:undefined;
  const isValid=ratio>0&&velocityError<=Math.max(1.2,.015*Math.max(...records.map(s=>s.start.power)))&&(windFallback||accelerationError<=2)&&originError<=4;
  if(isValid&&p.mobile!==2&&p.mobile!==15){
   const gp=_loadGenPrior(p),wf=windModel?.factor??gp.windFactor??4,q=windModel?.windQuant??gp.windQuant??'floor',cw=_wVec({power:d.wind_power,angle:d.wind_angle},q);
   const grav=windModel?.gravity??(ay-wf*cw.y),bx=windModel?.biasX??(d.wind_power===0?0:ax-wf*cw.x);
   if(Number.isFinite(grav)&&grav>100&&grav<700)_saveGenPrior(p,{ratio,speedQuantization:speedQuantization??'round',gravity:grav,windFactor:wf,windQuant:q,windFactorLearned:!!windModel?.learned,biasX:Number.isFinite(bx)?bx:0,saved:true});
  }
  return {valid:isValid,ratio,speedQuantization,velocityBiasX,velocityBiasY,ax,ay,sampleCount:records.length,exactWindSamples:exact.length,windModel,windFallback,positionAllowance,maxTime:windFallback?5.5:undefined,windExtrapolated:windFallback&&d.wind_power>25,pathBased:p.mobile===15,maxPathResidual:p.mobile===15?Math.max(...records.map(s=>s.pathFit.maxError)):undefined,ratioError,velocityError,originError,span,minPower:Math.min(...powers),maxPower:Math.max(...powers),provisional:records.length<(p.mobile===15?3:2)||span<15||!!windModel,dx,dy,reason:ratioError>.025?'Relación de fuerza inestable':accelerationError>2&&!windFallback?'Aceleración inestable':originError>4?'Origen del disparo inestable':null};
 }
 function cachedModel(samples,d,p){
  const last=samples.at(-1);if(aim.cacheSamples!==samples||aim.cacheLast!==last||aim.cacheSession!==collector.session){aim.models.clear();aim.cacheSamples=samples;aim.cacheLast=last;aim.cacheSession=collector.session;}
  const key=JSON.stringify([p.mobile,p.selected_shot,d.wind_power,d.wind_power===0?0:d.wind_angle,p.mobile===15&&d.wind_power!==0?launch(p)?.angle:null,p.mobile===14&&p.selected_shot===2?aim.settings.turtleSSMode:null]);
  if(aim.models.has(key)){aim.modelCacheHits++;return aim.models.get(key);}
  const result=fitModel(samples,d,p);aim.modelComputes++;aim.models.set(key,result);if(aim.models.size>24)aim.models.delete(aim.models.keys().next().value);return result;
 }
 function at(m,origin,power,t){const theta=rad(origin.angle),v=m.speedQuantization==='round'?Math.round(power*m.ratio):m.speedQuantization==='floor'?Math.floor(power*m.ratio):power*m.ratio;return{x:origin.x+(Math.cos(theta)*v+(m.velocityBiasX||0))*t+m.ax*t*t/2,y:origin.y+(-Math.sin(theta)*v+(m.velocityBiasY||0))*t+m.ay*t*t/2};}
 function solve(m,origin,x,y){const theta=rad(origin.angle),c=Math.cos(theta),s=Math.sin(theta),dx=x-origin.x,dy=y-origin.y,bx=m.velocityBiasX||0,by=m.velocityBiasY||0;const times=ballistics.roots((m.ax*s+m.ay*c)/2,bx*s+by*c,-dx*s-dy*c).filter(t=>t>0&&t<15&&t<=(m.maxTime??15));for(const t of times){const v=Math.abs(c)>1e-6?(dx-bx*t-m.ax*t*t/2)/(c*t):-(dy-by*t-m.ay*t*t/2)/(s*t),power=v/m.ratio;if(Number.isFinite(power)&&power>0&&power<=400)return{power,t,x,y};}return null;}
 function terrain(d,x,y){const ground=d.ground;const ix=Math.floor(x-(ground.position?.x||0)),iy=Math.floor(y-(ground.position?.y||0));if(ix<0||iy<0||ix>=ground.w||iy>=ground.h)return false;return ground.imageData?.data?.[(iy*ground.w+ix)*4+3]>128;}
 function trajectory(d,m,origin,power,target,maxTime=12,options={}){if(m.mage&&globalThis.__reaMageShot)return globalThis.__reaMageShot.trace(aim.api,d,m,origin,power,target,maxTime,options);if(m.frog&&globalThis.__reaFrogShot)return globalThis.__reaFrogShot.trace(aim.api,d,m,origin,power,target,maxTime,options);if(m.grub&&globalThis.__reaGrubShot)return globalThis.__reaGrubShot.trace(aim.api,d,m,origin,power,target,maxTime,options);if(m.raon&&globalThis.__reaRaonShot)return globalThis.__reaRaonShot.trace(aim.api,d,m,origin,power,target,maxTime,options);if(m.nakAirOnly&&globalThis.__reaNakShot)return globalThis.__reaNakShot.trace(aim.api,d,m,origin,power,target,maxTime,options);if(m.turtlePair&&globalThis.__reaTurtleModel)return globalThis.__reaTurtleModel.tracePair(aim.api,d,m,origin,power,target,maxTime,options);if(d.weathers?.some(w=>w.weather_type===7||!m.pathBased&&w.weather_type===8)&&globalThis.__reaTornadoMethod)return globalThis.__reaTornadoMethod.trace(aim.api,d,m,origin,power,target,maxTime,options);const clearance=Math.max(0,Math.min(20,options.clearance??0));maxTime=Math.min(maxTime,m.maxTime??12);const points=[];let previous=null,hit=null,weatherEntry=null;const theta=rad(origin.angle),v=m.speedQuantization==='round'?Math.round(power*m.ratio):m.speedQuantization==='floor'?Math.floor(power*m.ratio):power*m.ratio,vx=v*Math.cos(theta)+(m.velocityBiasX||0),vy=-v*Math.sin(theta)+(m.velocityBiasY||0),speed=Math.hypot(vx,vy),dt=Math.max(.001,Math.min(.009,2.5/(speed+Math.hypot(m.ax,m.ay)*maxTime)));for(let t=0;t<=maxTime;t+=dt){const point=at(m,origin,power,t);if(m.boomerOrdinary&&t>.025){const band=d.weathers?.find(w=>[7,8].includes(w.weather_type)&&Math.abs(point.x-w.x)<=w.size/2+10);if(band){weatherEntry={...point,t,type:band.weather_type};points.push(weatherEntry);break;}}if(!previous||Math.hypot(point.x-previous.x,point.y-previous.y)>3){points.push({...point,t});previous=point;}const inTarget=!options.ignorePlayerContact&&target&&Math.abs(point.x-target.x)<=22&&point.y>=target.y-36&&point.y<=target.y+3;if(t>.025&&inTarget){hit={...point,t,type:'target'};points.push(hit);break;}const marginCollision=clearance>0&&t>.08&&Math.hypot(point.x-origin.x,point.y-origin.y)>35&&(!target||Math.hypot(point.x-target.x,point.y-target.y+14)>45)&&[[clearance,0],[-clearance,0],[0,clearance],[0,-clearance]].some(([dx,dy])=>terrain(d,point.x+dx,point.y+dy));if(t>.035&&(terrain(d,point.x,point.y)||marginCollision)){hit={...point,t,type:'ground',clearanceOnly:!terrain(d,point.x,point.y)&&!!marginCollision};points.push(hit);break;}if(point.y>Math.max(2000,d.ground.h+400)||point.x< -2000||point.x>d.ground.w+2000)break;}const start={x:origin.x,y:origin.y,ang:Math.atan2(-vy,vx)*180/Math.PI,power:speed,ax:m.ax,ay:m.ay};const limit=hit?.t??points.at(-1)?.t??maxTime;const bands=m.empiricalTailwind?(d.weathers??[]).filter(w=>w.weather_type===8).map(w=>({left:w.x-w.size/2-10,right:w.x+w.size/2+10})):ballistics.tornadoBands(d.weathers);const tornadoEntry=ballistics.firstTornadoEntry(start,limit,bands);if(m.empiricalTailwind&&tornadoEntry){const index=points.findIndex(p=>p.t>=tornadoEntry.t);if(index>=0)points.splice(index);points.push({...tornadoEntry,t:tornadoEntry.t});hit=null;}const turn=ballistics.turningPoint(start);return {points,hit,weatherEntry,tornadoEntry,errorRadius:m.errorRadius,horizon:maxTime,turn:turn&&turn.t<=limit?turn:null};}
 function updateWindClock(){
  const d=globalThis.__reaDragonRenderer,link=globalThis.__reaDragonRuntimeLink,n=globalThis.__reaDragonNetwork,waiting=!d?.myPlayer||link&&n?.game&&n.game!==link.facade;
  const signature=waiting?'waiting':`${d.wind_power}:${d.wind_angle}`;if(signature===aim.lastWindSignature)return false;aim.lastWindSignature=signature;
  const wind=waiting?null:globalThis.__reaWindClock?.read(d.wind_power,d.wind_angle);aim.windClock=wind;windText.textContent=wind?wind.label+'\nDirección del viento':'Esperando viento';
  const c=windCanvas.getContext('2d');c.clearRect(0,0,64,64);c.strokeStyle='#80a5b8';c.lineWidth=1;c.beginPath();c.arc(32,32,25,0,Math.PI*2);c.stroke();c.font='10px Arial';c.fillStyle='#cfe7f0';c.textAlign='center';for(const [text,x,y]of [['12',32,9],['3',59,36],['6',32,63],['9',5,36]])c.fillText(text,x,y);
  if(wind&&!wind.calm){const theta=rad(wind.degrees),vx=Math.cos(theta),vy=-Math.sin(theta),x=32+vx*21,y=32+vy*21;c.strokeStyle='#3be7ff';c.lineWidth=3;c.beginPath();c.moveTo(32-vx*10,32-vy*10);c.lineTo(x,y);c.stroke();c.fillStyle='#3be7ff';c.beginPath();c.moveTo(x,y);c.lineTo(x-vx*9-vy*4,y-vy*9+vx*4);c.lineTo(x-vx*9+vy*4,y-vy*9-vx*4);c.closePath();c.fill();}else{c.font='bold 14px Arial';c.fillText(wind?'0':'…',32,37);}return true;
 }
 function applyAuto(refresh=false){if(globalThis.__reaBoomerLearnSession?.status().running)return{applied:false,reason:'Auto Learn controlando ángulo/fuerza'};
  if(refresh){aim.manualUpdate=true;aim.lastSearch=-Infinity;try{collector.scan();update(performance.now())}finally{aim.manualUpdate=false}}
  const d=globalThis.__reaDragonRenderer,p=d?.myPlayer,result=aim.autoResult;if(!p?.isAiming||!p.is_alive)return{applied:false,reason:'Espera tu turno'};if(!result?.ready||result.targetNumber!==aim.targetNumber)return{applied:false,reason:'Sin ángulo/fuerza válidos'};
  const target=d.smoke_players.find(t=>t.n===result.targetNumber),scene=aim.autoScene;if(aim.autoPlayer!==p||!target?.is_alive||target.x!==result.target.x||target.y!==result.target.y||!scene||scene.session!==collector.session||scene.x!==p.x||scene.y!==p.y||scene.body!==p.body||scene.shot!==p.selected_shot||scene.windPower!==d.wind_power||scene.windAngle!==d.wind_angle)return{applied:false,reason:'Actualizando ángulo/fuerza'};
  const applied=globalThis.__reaDragonAutoAim.apply(p,result);if(applied.applied){const bar=document.getElementById('powerBar');if(bar)bar.style.width=result.power+'px';const g=globalThis.__reaDragonGame;if(g&&!g.destructed&&g.players?.includes(p))g.curUIPower=result.power;aim.applied={...applied,mobile:p.mobile,session:collector.session,shot:p.selected_shot,x:p.x,y:p.y,body:p.body,origin:result.origin?{x:result.origin.x,y:result.origin.y,angle:result.origin.angle}:null,target:result.target?{...result.target}:null,wind:{power:d.wind_power,angle:d.wind_angle},model:{ratio:result.model?.ratio,speedQuantization:result.model?.speedQuantization,ax:result.model?.ax,ay:result.model?.ay},directSS:!!result.turtleSSDirect,boomerPathTemplate:!!result.boomerPathTemplate,boomerTemplate:result.template??null,boomerSS:!!result.model?.boomerSS,ssTimingUnknown:!!result.model?.ssTimingUnknown,turtleSkybomb:!!result.turtleSkybomb,turtleTimebomb:!!result.turtleTimebomb,openingDistance:result.openingDistance,openingInsideTornado:result.openingInsideTornado,openingMs:result.openingMs,releaseMs:result.releaseMs,predictedNearCount:result.predictedNearCount,predictedCoreCount:result.predictedCoreCount,ssMode:result.ssMode,ssSelectionAuto:!!result.ssSelectionAuto,ssQuality:result.ssQuality,ssLowConfidence:!!result.ssLowConfidence,ssSparseCluster:!!result.ssSparseCluster,ssRefining:!!result.ssRefining,landingSpan:result.landingSpan,impactTiltDegrees:result.impactTiltDegrees,mirrorPriority:!!result.mirrorPriority,mirrorBenefit:result.mirrorBenefit,mage:!!result.model?.mage,mageHits:result.path?.mageHits,nakS2:!!result.nakS2,frog:!!result.frog,frogEndpoint:result.path?.frogEndpoint,frogSurfaceBlocked:result.path?.frogSurfaceBlocked,frogEndpointError:result.frogEndpointError,frogTargetDistance:result.frogTargetDistance,frogTargetDwell:result.frogTargetDwell,grub:!!result.grub,grubHits:result.path?.grubHits,grubBounces:result.path?.bounces??null,raon:!!result.raon,raonPlacement:!!result.raonPlacement,raonPlacements:result.path?.placements??null,raonS1Hits:result.path?.raonHits,nakEntry:result.path?.nakEntry??null,nakExit:result.path?.hit?.nakExit?{...result.path.hit}:null,impact:result.path?.hit?{...result.path.hit}:null,windFallback:!!result.model?.windFallback,time:Date.now()};aim.applyHistory.push(aim.applied);if(aim.applyHistory.length>100)aim.applyHistory.shift();aim.lastCompute=0;}return applied;
 }
 function trackMotion(p,now){const previous=aim.motion;if(previous?.player!==p)aim.lastMotionAt=-Infinity;else if(Math.abs(previous.x-p.x)>.1||Math.abs(previous.y-p.y)>.1||Math.abs(previous.body-p.body)>.1)aim.lastMotionAt=now;aim.motion={player:p,x:p.x,y:p.y,body:p.body};return now-aim.lastMotionAt<160;}
 function update(now){const d=globalThis.__reaDragonRenderer,p=d?.myPlayer;
  const link=globalThis.__reaDragonRuntimeLink,network=globalThis.__reaDragonNetwork;
  if(link&&network?.game&&network.game!==link.facade){autoStatus.textContent='CONECTANDO A PARTIDA…';detail.textContent='Esperando posición de móviles y viento';autoStatus.style.background='#5c401b';applyButton.disabled=fireButton.disabled=true;aim.autoResult=null;aim.last={state:'binding-new-game'};return;}
  if(!p||!p.is_alive){title.textContent='AUTO AIM · SALA';detail.textContent=p?'Tu móvil ha sido derrotado':'Esperando nueva partida…';autoStatus.textContent=p?'SIN MÓVIL ACTIVO':'ESPERANDO PARTIDA · OVERLAY ACTIVO';autoStatus.style.background='#3b3440';applyButton.disabled=fireButton.disabled=true;aim.autoResult=null;aim.last={state:'waiting-for-game'};return;}
  mirrorRow.style.display=p.mobile===14&&d.weathers?.some(w=>w.weather_type===7)?'block':'none';turtleRow.style.display=p.mobile===14&&p.selected_shot===2?'block':'none';boomerRow.style.display=p.mobile===15?'block':'none';modeSelect.disabled=p.mobile===15&&!['auto','physics'].includes(aim.settings.boomerMethod);
  title.textContent=p.mobile===13||p.mobile_data?.name==='Mage'?'AUTO AIM MAGE':p.mobile===21||p.mobile_data?.name==='Frog'?'AUTO AIM FROG':p.mobile===17||p.mobile_data?.name==='Grub'?'AUTO AIM GRUB':p.mobile===19||['Raon','Raon Launcher'].includes(p.mobile_data?.name)?'AUTO AIM RAON':p.mobile===11||p.mobile_data?.name==='Nak'?'AUTO AIM NAK':p.mobile===14||p.mobile_data?.name==='Turtle'?'AUTO AIM TURTLE':p.mobile_data?.name==='Ice'?'AUTO AIM ICE':p.mobile===15?'AUTO AIM BOOMER':('AUTO AIM '+(p.mobile_data?.name?String(p.mobile_data.name).toUpperCase():'MÓVIL '+p.mobile));
  const training=globalThis.__reaBoomerLearnSession?.status();if(training?.running){title.textContent='AUTO LEARN · BOOMER';autoStatus.textContent=learnStatus.textContent;autoStatus.style.background='#65451c';detail.textContent='Đang thu đường đạn theo nhiều góc/lực để phân tích gió.';applyButton.disabled=fireButton.disabled=true;aim.autoResult=null;aim.last={state:'auto-learn',origin:launch(p),model:null,target:null,path:null,preview:null,solution:null,wind:{power:d.wind_power,angle:d.wind_angle}};return;}
  const moving=trackMotion(p,now);
  const targets=(d.smoke_players??[]).filter(t=>t&&t!==p&&typeof t.n==='number'&&t.n!==p.n&&(t.is_alive||(t.is_alive===undefined&&(t.hp??1)>0))&&!t.is_teammate);
  const signature=targets.map(t=>`${t.n}:${t.name}`).join('|');if(signature!==aim.lastSignature){select.replaceChildren();for(const target of targets){const option=document.createElement('option');option.value=String(target.n);option.textContent=target.name||`Jugador ${target.n+1}`;select.append(option);}aim.lastSignature=signature;if(!targets.some(t=>t.n===aim.targetNumber))aim.targetNumber=targets.toSorted((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]?.n??null;if(aim.targetNumber!==null)select.value=String(aim.targetNumber);}else if(targets.length&&!targets.some(t=>t.n===aim.targetNumber)){aim.targetNumber=targets.toSorted((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]?.n??null;if(aim.targetNumber!==null)select.value=String(aim.targetNumber);}
  if(targets.length){
   const tm=aim.settings.targetMode??'manual';
   if(tm==='lowhp'){const best=targets.toSorted((a,b)=>((a.hp??9999)+(a.shield??0))-((b.hp??9999)+(b.shield??0)))[0];if(best&&best.n!==aim.targetNumber){aim.targetNumber=best.n;select.value=String(best.n);}}
   else if(tm==='nearest'){const best=targets.toSorted((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(best&&best.n!==aim.targetNumber){aim.targetNumber=best.n;select.value=String(best.n);}}
  }
  const target=targets.find(t=>t.n===aim.targetNumber);const rawOrigin=launch(p);if(!rawOrigin)return;
  const calibration=collector.calibration??collector.samples;
  let m=cachedModel(calibration,d,p);const forceEl=document.getElementById('powerBar');let currentPower=Number.parseFloat(forceEl?.style.width);if(!Number.isFinite(currentPower))currentPower=Number.parseFloat(getComputedStyle(forceEl).width)||0;
  const origin={...rawOrigin,x:rawOrigin.x+(m?.dx||0),y:rawOrigin.y+(m?.dy||0)};
  const distance=target?Math.hypot(target.x-p.x,target.y-p.y):null;
  const base=`${p.mobile_data?.name||'Móvil '+p.mobile} · ${['S1','S2','SS'][p.selected_shot]||p.selected_shot}\nÁngulo ${origin.angle.toFixed(1)}° · Viento ${d.wind_power} / ${d.wind_angle}°${distance!==null?'\nDistancia '+distance.toFixed(0)+' px':''}`;
  let solution=null,path=null,preview=null,state='uncalibrated',tornadoCandidate=null;
  const autoSignature=JSON.stringify([collector.session,p.n,p.isAiming,p.mobile,p.selected_shot,p.x,p.y,p.ang,p.look,p.body,p.minang,p.maxang,target?.n,target?.x,target?.y,d.wind_power,d.wind_angle,m?.sampleCount,m?.ax,m?.ay,m?.ratio,m?.valid,m?.windFallback,m?.bootstrap,aim.settings,d.weathers?.map(w=>[w.x,w.size,w.weather_type])]);
  if(autoSignature!==aim.autoSignature||aim.autoResult?.pending||now-aim.lastSearch>500){aim.lastSearch=now;aim.autoSignature=autoSignature;const method=aim.settings.boomerMethod??'auto',explicitGuide=p.mobile===15&&!['auto','physics'].includes(method);const measured=explicitGuide?null:globalThis.__reaDragonAutoAim?.find(aim.api,d,m,p,target,variant=>m?.boomerSS?globalThis.__reaBoomerSS?.fit(calibration,d,variant,collector.session):m?.boomerZeroPrior?globalThis.__reaBoomerZeroPrior.seed(d,variant):d.wind_power===0?m:fitModel(calibration,d,variant),aim.settings);aim.autoResult=measured??{ready:false,reason:'Autoaim no cargado'};if(p.mobile===15&&(explicitGuide||method==='auto'&&aim.settings.mode!=='fixed'&&globalThis.__reaBoomerGuide?.shouldFallback(d,p,target,m,measured))){const guide=globalThis.__reaBoomerGuide?.suggest(d,p,target,{method:explicitGuide?method:'auto',screenWorld:800});if(guide){aim.autoResult={...guide,targetNumber:target?.n,target:target?{n:target.n,x:target.x,y:target.y}:null};}}aim.autoPlayer=p;aim.autoScene={session:collector.session,x:p.x,y:p.y,body:p.body,shot:p.selected_shot,windPower:d.wind_power,windAngle:d.wind_angle};}
  if(m?.valid&&target){
   if(![11,13,14,15,17,19,21].includes(p.mobile)){const centers=[{x:target.x,y:target.y-14},{x:target.x-9,y:target.y-12},{x:target.x+9,y:target.y-12},{x:target.x,y:target.y-27}];
   const candidates=centers.map(t=>solve(m,origin,t.x,t.y)).filter(Boolean);
   for(const candidate of candidates){const tested=trajectory(d,m,origin,candidate.power,target,Math.min(candidate.t+.4,12));if(tested.hit?.type==='target'){if(tested.tornadoEntry){tornadoCandidate??={candidate,path:tested};continue;}solution=candidate;path=tested;break;}}
   if(solution)state=m.provisional?'estimate':'predicted-hit';else if(tornadoCandidate){state='tornado-unresolved';path=tornadoCandidate.path;}else state='no-solution';
   }
   if(currentPower>0&&!((p.mobile===15||p.mobile===21||p.mobile===11&&p.selected_shot===1||p.mobile===13&&p.selected_shot===1||p.mobile===14&&p.selected_shot===2)&&(autoAdjust.checked||aim.autoResult?.pending))&&!([11,13,14,17,19,21].includes(p.mobile)&&autoAdjust.checked&&aim.autoResult?.ready&&Math.abs(currentPower-aim.autoResult.power)<1.1&&p.ang===aim.autoResult.angle&&p.look===aim.autoResult.look))preview=trajectory(d,m,origin,currentPower,target,12);
  }
  if(aim.autoResult?.ready){const a=aim.autoResult;m=a.model;solution={power:a.power,t:a.t,x:target.x,y:target.y-14,angle:a.angle,look:a.look};path=a.path??null;if(a.guideEstimate)preview=null;state=a.guideEstimate?'guide-estimate':a.provisional?'estimate':'predicted-hit';}
  else{solution=null;path=null;if(aim.autoResult?.pending)state='searching';else if(m?.valid)state=/lốc|gương/.test(aim.autoResult?.reason??'')?'tornado-unresolved':'no-solution';}
  const a=aim.autoResult;if(a?.guideEstimate){m=a.model;preview=null;state=a.ready?'guide-estimate':'guide-unavailable';title.textContent='BOOMER · CÔNG THỨC THAM KHẢO';}if(p.mobile===15&&m?.boomerPathTemplate)title.textContent='AUTO AIM BOOMER · ĐƯỜNG GIÓ NGƯỢC ĐÃ GHI';else if(p.mobile===15&&m?.boomerTailwindPrior)title.textContent='AUTO AIM BOOMER · ƯỚC TÍNH GIÓ THUẬN';else if(p.mobile===15&&m?.liveBoomer)title.textContent='AUTO AIM BOOMER · HIỆU CHUẨN TRONG TRẬN';applyButton.disabled=fireButton.disabled=!(a?.ready&&p.isAiming);for(const button of [applyButton,fireButton])button.style.opacity=button.disabled?'.45':'1';
  autoStatus.style.background=a?.ready?(a.provisional?'#5c401b':'#163a2b'):a?.pending?'#26435b':'#622b2b';
  applyButton.textContent=a?.ready?(a.guideEstimate?'APLICAR FÓRMULA (F8)':'APLICAR ÁNGULO + FUERZA (F8)'):'SIN ÁNGULO / FUERZA';
  const fkLabel=aim.settings.fireKey&&aim.settings.fireKey!=='none'?aim.settings.fireKey.replace(/^Key/,'').replace('ControlRight','CtrlD'):'';fireButton.textContent=a?.ready?(a.guideEstimate?'DISPARAR CON FÓRMULA':'DISPARAR (M5'+(fkLabel?' / '+fkLabel:'')+')'):'SIN AIM PARA DISPARAR';
  autoStatus.textContent=a?.ready?`${a.guideEstimate?'FÓRMULA':a.provisional?'ESTIMADO':'CALCULADO'} · Ángulo ${a.displayAngle.toFixed(1)}° · Fuerza ${a.power}/400\n${autoAdjust.checked?(p.isAiming?'AUTO-AJUSTE ON · aplicando ángulo/fuerza':'AUTO-AJUSTE ON · esperando tu turno'):(p.isAiming?'Auto-ajuste OFF · pulsa F8 para aplicar':'Auto-ajuste OFF · esperando tu turno')}`:a?.reason||'Calculando Autoaim…';
  if(aim.settings.mode!=='fixed'&&document.activeElement!==angleInput)angleInput.value=(a?.ready?a.displayAngle:origin.angle>90?180-origin.angle:origin.angle).toFixed(1);
  if(p.mobile===15&&!a?.ready)autoStatus.textContent=`SIN AIM PARA ESTA CONDICIÓN\n${['S1','S2','SS'][p.selected_shot]} · Viento ${d.wind_power} / ${d.wind_angle}°\n${a?.reason||m?.reason||'Đang tính Autoaim Boomer'}\n${autoAdjust.checked?'Tự ngắm đã bật; chưa có mô hình/nghiệm cho điều kiện này':'Tự ngắm đang tắt'}`;
  hint.textContent='Cian: dirección · Morado: tiro anterior\nVerde/amarillo: trayectoria prevista'+(p.mobile===15?(m?.liveBoomer?'\nBoomer: đã học thêm gió từ phát bắn thực\nGóc/gió ngoài vùng học vẫn bị giới hạn':'\nBoomer S2: không gió hoặc thuận gió trong mẫu\nGió ngược / qua lốc chưa có autoaim'):'');
  if(p.mobile===17&&p.selected_shot>0)hint.textContent+='\nCam đứt: đoạn sau khi nảy · chỉ ngắm điểm chạm đầu';
  if(p.mobile===14&&p.selected_shot===1)hint.textContent+='\nCam đứt: sau vùng thân xe · điểm dừng còn ước tính';
  if(p.mobile===19&&p.selected_shot>0)hint.textContent+='\nChỉ dự đoán điểm thả; mìn/robot tự di chuyển theo game';
  if(p.mobile===11&&p.selected_shot===1)hint.textContent+='\nCam đứt: đoạn đạn Nak chui đất';
  if(a?.guideEstimate&&!a.ready)autoStatus.textContent='CÔNG THỨC KHÔNG ÁP DỤNG\n'+(a.reason??'Chưa có hệ số trong bảng')+'\nKhông cần bắn lại để hiệu chuẩn; chọn cách bắn khác.';
  if(a?.guideEstimate){autoStatus.textContent+='\n'+(a.methodLabel??a.method??'Boomer')+' · chưa xác nhận bắn trúng';hint.textContent='Xanh lam: hướng ngắm · Tím: phát trước\nVàng: góc/lực theo bảng; chưa có quỹ đạo dự đoán';}
  if(a?.ready&&p.mobile===15&&p.selected_shot===2)autoStatus.textContent+=a.guideEstimate?'\nSS · góc/lực tham khảo, chưa mô phỏng quỹ đạo':'\nSS · dự đoán vị trí; thời điểm biến đổi chưa dự đoán';
  if(a?.ready&&p.mobile===15&&m?.windInferred&&!a.boomerPathTemplate)autoStatus.textContent+='\nGia tốc gió Boomer đang ước tính';
  if(a?.ready&&m?.bootstrap&&!m.boomerTailwindPrior)autoStatus.textContent+='\nPRIMER TIRO · ESTIMADO, sin calibrar';
  if(a?.ready&&a.boomerPathTemplate)autoStatus.textContent+='\nGIÓ NGƯỢC · THEO ĐƯỜNG ĐÃ GHI\nGiữ góc/lực mẫu · Δ gió '+(a.template.windDelta>=0?'+':'')+a.template.windDelta+' · ước tính';
  if(a?.ready&&m?.boomerTailwindPrior)autoStatus.textContent+='\nGIÓ THUẬN · ƯỚC TÍNH TỪ MẪU LƯU · tối đa '+m.maxTime+' s';
  if(a?.ready&&m?.grub)autoStatus.textContent+='\nGRUB '+['S1','S2','SS'][m.grubShot]+' · dự kiến '+(a.path?.grubHits??0)+'/'+(a.path?.grubProjectiles??1)+' viên chạm mục tiêu';
  if(a?.ready&&m?.grub&&a.path?.bounces?.length)autoStatus.textContent+='\nQUỸ ĐẠO NẢY · PHÁP TUYẾN ĐỊA HÌNH ƯỚC TÍNH';
  if(a?.ready&&m?.frog){autoStatus.textContent+='\nFROG · '+(m.frogDirection<0?'trượt trái':'trượt phải')+' ~'+m.frogSurfaceSeconds+' s · ước tính\nĐường trượt cách mục tiêu ~'+Math.round(a.frogTargetDistance??0)+' px · gần mục tiêu ~'+(a.frogTargetDwell??0).toFixed(2)+' s\nĐiểm cuối lệch ~'+Math.round(a.frogEndpointError??0)+' px · biên ước tính đoạn trượt ~'+Math.round(a.path?.frogSurfaceAllowance??0)+' px';if(m.bootstrap)autoStatus.textContent+='\nChưa hiệu chuẩn trận này · hệ số ban đầu còn sai số';if(a.frogRefining)autoStatus.textContent+='\nĐã có aim · đang tinh chỉnh';if(a.path?.frogSurfaceBlocked)autoStatus.textContent+='\nGặp mép/vách · đường trượt chưa xác định';if(m.windInferred)autoStatus.textContent+='\nHệ số gió Frog đang ngoại suy';}
  if(m?.frog&&a?.search)autoStatus.textContent+='\nĐã thử '+(a.search.checkedAngles??0)+'/'+(a.search.feasibleAngles??0)+' góc có lực sơ bộ · '+(a.search.fullTraces??0)+' đường';
  if(a?.ready&&m?.mage){autoStatus.textContent+='\nMage '+['S1','S2','SS'][p.selected_shot]+(m.magePair?' · '+(a.path?.mageHits??0)+'/2 nhánh gần mục tiêu':' · quỹ đạo đạn đơn');if(m.bootstrap)autoStatus.textContent+='\nChưa hiệu chuẩn trận này · đang dùng ước tính ban đầu';if(m.windFallback)autoStatus.textContent+='\nGia tốc gió đang nội suy/ngoại suy';if(m.magePair)autoStatus.textContent+='\nHai nhánh sóng gốc game · vùng va chạm còn ước tính';if(a.mageRefining)autoStatus.textContent+='\nĐã có aim · đang tinh chỉnh';}
  if(m?.mage&&a?.pending)autoStatus.textContent+='\n'+(a.search?.stage?.startsWith('weather')?'Đang tìm lực theo đoạn qua lốc/gương':'Đang xét các góc hợp lệ');
  if(a?.ready&&m?.grub&&m?.windInferred)autoStatus.textContent+='\nHệ số gió Grub đang ước tính';
  if(a?.ready&&m?.raonShot===0)autoStatus.textContent+='\nRAON S1 · dự kiến '+(a.path?.raonHits??0)+'/3 luồng chạm mục tiêu';
  if(a?.ready&&m?.raonShot===1)autoStatus.textContent+='\nRAON S2 · '+(a.raonNearPlacements??0)+'/2 mìn dự kiến rơi gần mục tiêu';
  if(a?.ready&&m?.raonShot===2)autoStatus.textContent+='\nRAON SS · điểm thả robot gần mục tiêu';
  if(a?.ready&&m?.raon&&m?.windInferred)autoStatus.textContent+='\nHệ số gió Raon đang ước tính';
  if(a?.ready&&m?.nakAirOnly)autoStatus.textContent+='\nNAK S2 · điểm thoát đất gần mục tiêu · ước tính';
  if(m?.nakAirOnly&&a?.pending)autoStatus.textContent+='\n'+(a.ready?'Đã có aim · đang tinh chỉnh điểm bật lên':'Đang tìm điểm vào đất theo địa hình');
  if(a?.ready&&m?.nakSSUnverified)autoStatus.textContent+='\nNAK SS · ước tính từ đạn bay, chưa có mẫu SS trong trận';
  if(a?.ready&&m?.nak&&m?.windInferred)autoStatus.textContent+='\nHệ số gió Nak đang ước tính';
  if(a?.ready&&m?.turtlePair)autoStatus.textContent+='\nS2 · dự kiến '+(a.path?.pairHits??0)+'/2 điểm rơi gần chân mục tiêu · ước tính';
  if(a?.ready&&m?.turtleSS)autoStatus.textContent+=a.turtleTimebomb?'\nSS TIMEBOMB · dự kiến '+a.predictedNearCount+'/6 mảnh gần mục tiêu\nBung cách mục tiêu ~'+Math.round(a.openingDistance)+' px · cụm rộng '+Math.round(a.landingSpan)+' px · thử nghiệm':a.turtleSkybomb?'\nSS BUNG TRÊN CAO · dự kiến '+a.predictedNearCount+'/6 mảnh gần mục tiêu\nLệch đỉnh '+Math.round(a.apexErrorMs)+' ms · cụm rộng '+Math.round(a.landingSpan)+' px · thử nghiệm'+(Number.isFinite(a.impactTiltDegrees)?'\nLệch phương dọc khi rơi ~'+Math.round(a.impactTiltDegrees)+'°':''):'\nSS NỔ TRỰC TIẾP · điểm chạm đất gần chân mục tiêu';
  if(a?.ready&&a.openingInsideTornado)autoStatus.textContent+='\nSS BUNG TRONG LỐC · hướng thoát chưa được kiểm chứng';
  if(a?.ready&&a.ssRefining)autoStatus.textContent+='\nĐÃ CÓ AIM · đang tìm chùm tốt hơn';
  if(a?.ready&&a.ssSparseCluster)autoStatus.textContent+='\nSS GỢI Ý YẾU · ít mảnh sát mục tiêu';
  if(a?.ready&&m?.turtleSS&&!a.turtleSSDirect){const q=a.ssQuality;autoStatus.textContent+='\n'+(a.ssSelectionAuto?'TỰ CHỌN · ':'')+(a.turtleTimebomb?'TIMEBOMB':'SKYBOMB')+' · '+(a.predictedCoreCount??0)+'/6 mảnh trong vùng sát 14 px';if(q){autoStatus.textContent+='\nTâm cụm lệch ~'+Math.round(q.centerError)+' px';if(q.uncertaintyKnown)autoStatus.textContent+=' · sai số mô hình tại điểm bung ~'+Math.round(q.carrierAllowance)+' px';if(Number.isFinite(q.powerSensitivity))autoStatus.textContent+='\nĐổi 1 lực: điểm rơi dịch ~'+Math.round(q.powerSensitivity)+' px';}if(a.ssSelectionAuto){const other=a.ssAlternatives?.find(r=>r.mode!==a.ssMode);if(other)autoStatus.textContent+='\n'+(other.mode==='timebomb'?'Timebomb':'Skybomb')+': '+(other.ready?other.coreCount+'/6 mảnh trong vùng sát':'chưa có chùm đủ sát');}if(a.ssLowConfidence)autoStatus.textContent+='\nĐỘ TIN CẬY THẤP · gió/hiệu chuẩn còn sai số';}
  if(a?.ready&&a.mirrorPriority){autoStatus.textContent+='\nƯU TIÊN GƯƠNG · '+(a.mirrorBenefit?.hasMirror?'đã chọn đường phản xạ':'giữ đường thường');if(a.turtleSkybomb&&a.mirrorBenefit?.hasMirror)autoStatus.textContent+='\nĐạn mẹ: '+a.mirrorBenefit.carrierReflections+' gương · mảnh qua gương: '+a.mirrorBenefit.reflectedContacts+'/'+a.predictedNearCount;}
  if(a?.ready&&m?.turtle&&m?.windInferred)autoStatus.textContent+='\nHệ số gió Turtle đang ước tính';
  if(a?.ready&&m?.mirrorEstimate)autoStatus.textContent+='\nREFLEJO ESPEJO · ESTIMADO';
  if(a?.ready&&m?.tornadoEstimate)autoStatus.textContent+='\nPOR TORNADO · EXPERIMENTAL';
  if(a?.ready&&m?.windFallback)autoStatus.textContent+='\nCAMBIO DE VIENTO · ESTIMADO';
  if(a?.ready&&moving)autoStatus.textContent+='\nEn movimiento · actualizando mira';
  if(a?.ready&&m?.wind25)autoStatus.textContent+='\nViento 25: extrapolado';
  if(a?.ready&&m?.windExtrapolated)autoStatus.textContent+='\nViento fuera de rango: extrapolado';
  if(a?.ready&&m?.angleExtrapolated)autoStatus.textContent+='\nÁngulo fuera de rango: extrapolado';
  if(a?.ready&&m?.longArcExtrapolated)autoStatus.textContent+='\nARCO ALTO LARGO · '+a.t.toFixed(2)+' s';
  const applySignature=autoSignature+'|'+[a?.angle,a?.look,a?.power].join(':');
  if(a?.bungeHit)autoStatus.textContent+='\nMODO BUNGE · cavando '+Math.round(aim.settings.bungeDepth??12)+' px bajo pies';
  if(a?.gp70Hit)autoStatus.textContent+='\nBONUS GP · Ángulo alto ('+a.displayAngle.toFixed(1)+'°)';
  if(!aim.manualUpdate&&!moving&&autoAdjust.checked&&a?.ready&&p.isAiming&&aim.lastAutoApply!==applySignature){const applied=applyAuto();if(applied.applied)aim.lastAutoApply=applySignature;}
  const gNow=globalThis.__reaDragonGame,myTurnNow=!!(p.isAiming&&p.is_alive&&gNow&&!gNow.isGameOver&&gNow.turn===gNow.my_player_number);
  const turnKey=myTurnNow?`${collector.session}:${gNow.turn_number??0}:${gNow.turn}`:null;
  if(myTurnNow){
   if(aim.activeTurnKey!==turnKey){aim.activeTurnKey=turnKey;aim.turnStartAt=now;}
   if(aim.settings.autoFire&&a?.ready&&!moving&&!aim.manualUpdate&&aim.lastAutoFiredTurn!==turnKey){
    const waitMs=Math.max(500,Math.min(8000,Number(aim.settings.autoFireDelay??1.8)*1000)),rem=waitMs-(now-aim.turnStartAt);
    if(rem>0)autoStatus.textContent+='\nAuto-disparo en '+(rem/1000).toFixed(1)+' s…';
    else{aim.lastAutoFiredTurn=turnKey;fireAim({isTrusted:true},'auto-turn');}
   }
  }else{aim.activeTurnKey=null;}
  let message;if(a?.guideEstimate)message=(a.formula??'Công thức tham khảo')+'\n'+(a.warnings??[]).join('\n');else if(!m)message=p.mobile===15?'Boomer: đang học đường đạn thực\nĐường tím xuất hiện sau khi nhận phát bắn':'Haz un disparo para calibrar';else if(!m.valid)message=m.reason||'Cần thêm dữ liệu hiệu chuẩn';else if(!target)message='Sin objetivo';else if(state==='tornado-unresolved')message='Đường dự đoán gặp lốc\nChưa xác định lực trúng sau khi qua lốc';else if(!solution)message='Sin trayectoria en el ángulo actual';else message=`${m.provisional?'ESTIMADO':'PRECISO'}: ${solution.power.toFixed(1)} / 400 (${(solution.power/100).toFixed(2)} barras)\n${m.provisional?(m.turtle?'Se calibra con tu disparo real':'Haz otro disparo con distinta fuerza para calibrar'):'Calibrado con '+m.sampleCount+' tiros'} · tiempo ${solution.t.toFixed(2)} s`;
  const bands=ballistics.tornadoBands(d.weathers);const weather=bands.length?`\nTornado: ${bands.length} zona(s) · naranja: estimado`:d.weathers?.length>0?'\nEl clima puede alterar la trayectoria':'';
  const _tFlight=solution?.t?`Vuelo: ${solution.t.toFixed(2)} s`:(a?.t?`Vuelo: ${a.t.toFixed(2)} s`:'');
  const _distTxt=distance!=null?`${Math.round(distance)} px`:'';
  const _shotLbl=['S1','S2','SS'][p.selected_shot]||p.selected_shot;
  const _mobLbl=p.mobile_data?.name||('Móvil '+p.mobile);
  const _errTxt=solution&&typeof m?.positionAllowance==='function'?` · Margen ±${Math.ceil(m.positionAllowance(solution.power,solution.t))} px`:'';
  const _wTag=bands.length?` · Tornado (${bands.length})`:(d.weathers?.some(w=>w.weather_type===7)?' · Espejo':'');
  detail.textContent=`${_mobLbl} · ${_shotLbl}${_distTxt?' · '+_distTxt:''}${_wTag}${_tFlight?'\n'+_tFlight+_errTxt:''}`;
  if(m?.turtleSS)detail.textContent+=a?.turtleTimebomb?'\nTurtle Timebomb: bung sát mục tiêu; tính cả sáu mảnh, gió và độ cao':a?.turtleSkybomb?'\nTurtle SS: dự đoán sáu mảnh, điểm rơi và độ gom · thử nghiệm':'\nTurtle SS: ưu tiên đạn mẹ chạm đất trước khi bung';
  const liveReplay=collector.samples.findLast(s=>s.session===collector.session&&s.isLocal&&s.mobile===p.mobile&&s.replayPoints?.length&&Date.now()-s.time<(s.flightMs||5000)+(s.start.t||0)+20000);
  if(liveReplay)detail.textContent+='\nLínea morada: tiro anterior ('+Math.floor((Date.now()-liveReplay.time)/1000)+' s)';
  if((preview?.turn||path?.turn)&&p.mobile===15)detail.textContent+=`\nBoomer quay đầu sau ${(preview?.turn||path?.turn).t.toFixed(2)} s`;
  aim.last={state,origin,model:m,target:target?{n:target.n,x:target.x,y:target.y}:null,distance,currentPower,solution,path,preview,updated:now,wind:{power:d.wind_power,angle:d.wind_angle},session:collector.session,tornadoBands:bands,mirrorBands:(d.weathers??[]).filter(w=>w.weather_type===7).map(w=>({x:w.x,left:w.x-25,right:w.x+25})),liveReplay,autoaim:a,moving};
 }
 function _makeProjector(d){
  const view=d?.renderer?.view??d?.renderer?.canvas??document.querySelector('#gameui canvas, canvas');
  const r=view?.getBoundingClientRect?.();
  const c=d?.camera_container;
  if(!r||!r.width||!r.height||!c)return null;
  const res=Number.isFinite(d?.renderer?.resolution)&&d.renderer.resolution>0?d.renderer.resolution:1;
  const rw=Number.isFinite(d?.renderer?.screen?.width)&&d.renderer.screen.width>0?d.renderer.screen.width:(Number.isFinite(d?.renderer?.width)&&d.renderer.width>0?d.renderer.width/res:(view?.width>0?view.width/res:r.width));
  const rh=Number.isFinite(d?.renderer?.screen?.height)&&d.renderer.screen.height>0?d.renderer.screen.height:(Number.isFinite(d?.renderer?.height)&&d.renderer.height>0?d.renderer.height/res:(view?.height>0?view.height/res:r.height));
  const m=c.worldTransform;
  let project,scaleX=1;
  if(m&&Number.isFinite(m.a)&&Number.isFinite(m.d)&&Number.isFinite(m.tx)&&Number.isFinite(m.ty)){
   const mb=Number.isFinite(m.b)?m.b:0,mc=Number.isFinite(m.c)?m.c:0;
   project=(x,y)=>({x:m.a*x+mb*y+m.tx,y:mc*x+m.d*y+m.ty});
   scaleX=Math.abs(m.a)||1;
  }else if(m&&(Array.isArray(m)||ArrayBuffer.isView(m))&&m.length>=6&&Number.isFinite(m[0])&&Number.isFinite(m[4])){
   project=(x,y)=>({x:m[0]*x+m[1]*y+m[2],y:m[3]*x+m[4]*y+m[5]});
   scaleX=Math.abs(m[0])||1;
  }else if(typeof c.toGlobal==='function'){
   const p0=c.toGlobal({x:0,y:0}),p1=c.toGlobal({x:100,y:0});
   scaleX=Math.hypot(p1.x-p0.x,p1.y-p0.y)/100||1;
   project=(x,y)=>c.toGlobal({x,y});
  }else{
   const sx=c.scale?.x??1,sy=c.scale?.y??1,px=c.pivot?.x??0,py=c.pivot?.y??0,ox=c.position?.x??c.x??0,oy=c.position?.y??c.y??0;
   scaleX=Math.abs(sx)||1;
   project=(x,y)=>({x:(x-px)*sx+ox,y:(y-py)*sy+oy});
  }
  const toScreen=(x,y)=>{const pt=project(x,y);return{x:r.left+pt.x*r.width/rw,y:r.top+pt.y*r.height/rh};};
  return{r,rw,rh,scaleX,toScreen};
 }
 function paint(){const d=globalThis.__reaDragonRenderer,last=aim.last;if(!d||!last?.origin)return;const proj=_makeProjector(d);if(!proj)return;const{r,rw,scaleX,toScreen}=proj;
  function dot(x,y,color,size=5){const p=toScreen(x,y);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,size,0,Math.PI*2);ctx.stroke();}
  for(const band of last.tornadoBands??[]){const a=toScreen(band.left,0),b=toScreen(band.right,0);ctx.fillStyle='#ffb34715';ctx.fillRect(a.x,r.top,b.x-a.x,r.height);ctx.strokeStyle='#ffbd6b99';ctx.lineWidth=1;ctx.setLineDash([5,5]);for(const x of [a.x,b.x]){ctx.beginPath();ctx.moveTo(x,r.top);ctx.lineTo(x,r.bottom);ctx.stroke();}ctx.setLineDash([]);ctx.fillStyle='#ffd393';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('TORNADO',(a.x+b.x)/2,Math.max(48,r.top+58));}
  for(const band of last.mirrorBands??[]){const a=toScreen(band.left,0),b=toScreen(band.right,0);ctx.fillStyle='#d49aff18';ctx.fillRect(a.x,r.top,b.x-a.x,r.height);ctx.fillStyle='#e7bcff';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('ESPEJO',(a.x+b.x)/2,Math.max(48,r.top+78));}
  const reflected=new Set();function drawReflections(path){if(!path)return;for(const row of path.mirrorReflections??[]){const key=row.timeMs+':'+row.x+':'+row.y;if(reflected.has(key))continue;if(reflected.size>=12)return;reflected.add(key);dot(row.x,row.y,'#e7a4ff',7);const q=toScreen(row.x,row.y);ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillStyle='#e7bcff';if(Number.isFinite(row.incomingAngle)&&Number.isFinite(row.outgoingAngle))ctx.fillText(Math.round(row.incomingAngle)+'° → '+Math.round(row.outgoingAngle)+'°',q.x,q.y-12);}for(const child of path.branches??[])drawReflections(child);}drawReflections(last.path);drawReflections(last.preview);
  for(const [i,point]of(last.path?.placements??[]).entries()){dot(point.x,point.y,'#9eeaff',7);const q=toScreen(point.x,point.y);ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillStyle='#b9f2ff';ctx.fillText(last.model?.raonShot===2?'THẢ ROBOT':'MÌN '+(i+1),q.x,q.y-13);}
  if(last.path?.nakEntry){const entry=last.path.nakEntry;dot(entry.x,entry.y,'#ffad62',6);const q=toScreen(entry.x,entry.y);ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillStyle='#ffcd94';ctx.fillText('ENTRADA',q.x,q.y-13);}
  dot(last.origin.x,last.origin.y,'#00efff',6);
  if(last.target){
   if(aim.settings.mode==='bunge'){const by=last.target.y+(Number(aim.settings.bungeDepth??12)||12);dot(last.target.x,by,'#ff5e57',12);dot(last.target.x,by,'#ffd166',4);}
   else dot(last.target.x,last.target.y-15,'#ffbc75',16);
  }
  if(aim.settings.showEsp!==false&&d.myPlayer){
   const me=d.myPlayer,enemies=(d.smoke_players??[]).filter(t=>t&&t!==me&&typeof t.n==='number'&&t.n!==me.n&&t.is_alive&&!t.is_teammate);
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   for(const en of enemies){
    const sc=toScreen(en.x,en.y-46);
    if(sc.x<-80||sc.x>innerWidth+80||sc.y<-40||sc.y>innerHeight+40)continue;
    const isSel=last.target&&en.n===last.target.n;
    const hp=Math.round(en.hp??0),sh=Math.round(en.shield??0),sd=(Math.abs(en.x-me.x)/800).toFixed(2);
    const l1=`HP ${hp}${sh>0?'+'+sh:''} · ${sd} SD`;
    const l2=isSel&&aim.autoResult?.ready?`${aim.settings.mode==='bunge'?'BUNGE ':'★ '}${aim.autoResult.displayAngle.toFixed(1)}° · F:${aim.autoResult.power}`:null;
    ctx.font='bold 10px Arial';
    const w=Math.max(ctx.measureText(l1).width,l2?ctx.measureText(l2).width:0)+12,h=l2?28:16,bx=sc.x-w/2,by=sc.y-h;
    ctx.fillStyle=isSel?'rgba(15,34,46,0.9)':'rgba(12,24,32,0.78)';
    ctx.strokeStyle=isSel?'#ffd166':'#4f778c';ctx.lineWidth=isSel?1.5:1;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,w,h,4):ctx.rect(bx,by,w,h);ctx.fill();ctx.stroke();
    ctx.fillStyle=hp<250?'#ff8a80':'#e6f7ff';ctx.fillText(l1,sc.x,by+8);
    if(l2){ctx.fillStyle=aim.settings.mode==='bunge'?'#ffad62':'#7ef7a5';ctx.fillText(l2,sc.x,by+20);}
   }
   ctx.restore();
  }
  function curve(path,color,dash){if(path?.branches?.length){for(const branch of path.branches)curve(branch,branch.nakUnderground||branch.frogSurface?'#ffad62':color,branch.nakUnderground||branch.frogSurface?[4,3]:dash);return;}if(!path?.points.length)return;const cut=path.tornadoEntry?.t??path.bounces?.[0]?.contactTime??path.targetPass?.t,cutPoint=path.tornadoEntry??path.bounces?.[0]??path.targetPass;function part(points,stroke,lineDash){if(!points.length)return;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(lineDash);ctx.beginPath();let pen=false;for(const point of points){if(point.z===1){pen=false;continue;}const p=toScreen(point.x,point.y);pen?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);pen=true;}ctx.strokeStyle='#00121bd9';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=stroke;ctx.lineWidth=3.5;ctx.stroke();ctx.setLineDash([]);}if(cut!==undefined){part(path.points.filter(p=>p.t<=cut),color,dash);part(path.points.filter(p=>p.t>=cut),'#ffb347',[3,8]);dot(cutPoint.x,cutPoint.y,'#ffb347',7);}else part(path.points,color,dash);if(path.hit&&cut===undefined)dot(path.hit.x,path.hit.y,color,6);if(path.turn)dot(path.turn.x,path.turn.y,'#ffdb78',5);}
  if(last.model?.errorRadius){const forecast=last.path||last.preview;if(forecast?.points?.length){ctx.setLineDash([]);ctx.beginPath();for(let i=0;i<forecast.points.length;i++){const p=toScreen(forecast.points[i].x,forecast.points[i].y);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.strokeStyle='#ffd66b30';ctx.lineWidth=2*last.model.errorRadius*r.width/rw*scaleX;ctx.stroke();}curve(last.preview,'#ffd66b',[7,5]);}else curve(last.preview,'#64dfff',[7,5]);curve(last.path,last.state==='predicted-hit'?'#6affac':'#ffd66b',[]);
  if(last.solution&&last.path?.points?.length&&typeof last.model?.positionAllowance==='function'){const end=last.path.points.at(-1),center=toScreen(end.x,end.y),radius=last.model.positionAllowance(last.solution.power,end.t)*r.width/rw*scaleX;ctx.beginPath();ctx.arc(center.x,center.y,radius,0,Math.PI*2);ctx.fillStyle='#ffd66b14';ctx.fill();ctx.setLineDash([4,5]);ctx.strokeStyle='#ffd66b99';ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);}
  if(last.liveReplay)curve({points:last.liveReplay.replayPoints},'#ec9cff',[]);
  const origin=toScreen(last.origin.x,last.origin.y),theta=last.origin.angle*Math.PI/180,far=toScreen(last.origin.x+Math.cos(theta)*250,last.origin.y-Math.sin(theta)*250);let vx=far.x-origin.x,vy=far.y-origin.y;const length=Math.hypot(vx,vy)||1;vx/=length;vy/=length;const rayLength=Math.min(230,r.width*.24),end={x:origin.x+vx*rayLength,y:origin.y+vy*rayLength};
  ctx.beginPath();ctx.moveTo(origin.x,origin.y);ctx.lineTo(end.x,end.y);ctx.strokeStyle='#00121be6';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#00efff';ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.moveTo(end.x,end.y);ctx.lineTo(end.x-vx*16-vy*7,end.y-vy*16+vx*7);ctx.lineTo(end.x-vx*16+vy*7,end.y-vy*16-vx*7);ctx.closePath();ctx.fillStyle='#00efff';ctx.fill();
  const labelX=Math.max(65,Math.min(innerWidth-65,end.x-vy*16)),labelY=Math.max(22,Math.min(innerHeight-12,end.y+vx*16));ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#00121b';ctx.strokeText('APUNTADO',labelX,labelY);ctx.fillStyle='#00efff';ctx.fillText('APUNTADO',labelX,labelY);last.direction={origin,end,label:{x:labelX,y:labelY},length:rayLength};
  const barEl=document.getElementById('powerMarkArea')||document.getElementById('powerMarks')||document.getElementById('powerBar')?.parentElement;
  const bar=barEl?.getBoundingClientRect();
  const targetPower=Number.isFinite(last.solution?.power)?last.solution.power:(aim.autoResult?.ready&&Number.isFinite(aim.autoResult.power)?aim.autoResult.power:null);
  if(targetPower!==null&&bar&&bar.width>10){
   const clamped=Math.max(0,Math.min(400,targetPower));
   const x=bar.left+clamped/400*bar.width;
   const isExact=last.state==='predicted-hit';
   const color=isExact?'#6affac':'#ffd66b';
   const fillZone=isExact?'rgba(106,255,172,0.24)':'rgba(255,214,107,0.22)';
   ctx.save();
   // Shaded target power zone from 0 up to the required power mark
   ctx.fillStyle=fillZone;
   ctx.fillRect(bar.left,bar.top,Math.max(0,x-bar.left),bar.height);
   // Dark halo + bright neon vertical stop line
   ctx.lineCap='round';
   ctx.strokeStyle='rgba(0,18,27,0.92)';ctx.lineWidth=6;
   ctx.beginPath();ctx.moveTo(x,bar.top-7);ctx.lineTo(x,bar.bottom+4);ctx.stroke();
   ctx.strokeStyle=color;ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(x,bar.top-7);ctx.lineTo(x,bar.bottom+4);ctx.stroke();
   // Downward pointer triangle right above the bar
   ctx.fillStyle=color;ctx.strokeStyle='#00121b';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(x,bar.top+3);ctx.lineTo(x-6,bar.top-7);ctx.lineTo(x+6,bar.top-7);ctx.closePath();ctx.stroke();ctx.fill();
   // Rounded pill callout showing power (0-400) and bars (0.00-4.00b)
   const barsTxt=(clamped/100).toFixed(2);
   const approx=['estimate','guide-estimate'].includes(last.state)?'~':'';
   const label=`${approx}${Math.round(clamped)} (${barsTxt}b)`;
   ctx.font='bold 12px Arial';
   const tw=ctx.measureText(label).width,pw=tw+14,ph=20;
   const px=Math.max(6,Math.min(innerWidth-pw-6,x-pw/2));
   const py=Math.max(6,bar.top-ph-10);
   ctx.fillStyle='rgba(9,18,26,0.94)';ctx.strokeStyle=color;ctx.lineWidth=1.5;
   ctx.beginPath();ctx.roundRect?ctx.roundRect(px,py,pw,ph,10):ctx.rect(px,py,pw,ph);ctx.fill();ctx.stroke();
   ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(label,px+pw/2,py+ph/2+0.5);
   ctx.restore();
  }
 }
 let ssRecordLast=null,ssCalibrationLast=null,ssRecordSession=null,ssRecords=[];
 function updateSS(){const api=globalThis.__reaTurtleSS,c=globalThis.__reaDragonCollector,p=globalThis.__reaDragonRenderer?.myPlayer;if(!api||!c){ssBox.style.display='none';aim.ssTiming=null;return;}if(c.samples?.at(-1)!==ssRecordLast||c.calibration?.at(-1)!==ssCalibrationLast||c.session!==ssRecordSession){ssRecordLast=c.samples?.at(-1);ssCalibrationLast=c.calibration?.at(-1);ssRecordSession=c.session;ssRecords=[...(c.calibration??[]),...(c.samples??[])].filter(r=>[48,49].includes(r.bullet));}const live=api.live(globalThis.__reaDragonGame,ssRecords,c.session),a=aim.autoResult,last=aim.last,model=a?.ready?a.model:last?.model,power=a?.ready?a.power:Number.parseFloat(document.getElementById('powerBar')?.style.width),forecast=p?.mobile===14&&p.selected_shot===2?api.forecast(model,a?.ready?a.origin:last?.origin,power,a?.ready?a.path:last?.preview,ssRecords,c.session):null;aim.ssTiming=live??forecast;ssBox.style.display=aim.ssTiming?'block':'none';ssBox.textContent=api.format(aim.ssTiming);}
 function paintSS(){const timing=aim.ssTiming;if(!timing)return;const d=globalThis.__reaDragonRenderer,point=timing.point;if(point&&d?.renderer?.view&&d.camera_container?.worldTransform){const r=d.renderer.view.getBoundingClientRect(),m=d.camera_container.worldTransform,x=r.left+(m.a*point.x+m.b*point.y+m.tx)*r.width/d.renderer.width,y=r.top+(m.c*point.x+m.d*point.y+m.ty)*r.height/d.renderer.height;if(x>=0&&x<=innerWidth&&y>=0&&y<=innerHeight){ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.setLineDash([4,3]);ctx.lineWidth=2;ctx.strokeStyle='#ffb34d';ctx.stroke();ctx.setLineDash([]);ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#00121b';const label=timing.source==='forecast'?(timing.kind==='direct-impact'?'SS nổ ~'+(timing.impactMs/1000).toFixed(2)+'s':'SS bung ~'+(timing.releaseMs/1000).toFixed(2)+'s'):'SS đang bay';ctx.strokeText(label,x,Math.max(18,y-17));ctx.fillStyle='#ffd18c';ctx.fillText(label,x,Math.max(18,y-17));}}ctx.font='bold 12px Arial';ctx.textAlign='left';ctx.lineWidth=4;ctx.strokeStyle='#00121b';ctx.fillStyle='#ffd18c';const lines=globalThis.__reaTurtleSS.format(timing).split('\n');for(let i=0;i<lines.length;i++){ctx.strokeText(lines[i],12,180+i*17);ctx.fillText(lines[i],12,180+i*17);}}
 const learnReasons={'native-state-stalled':'Game không đổi trạng thái trong 90 s; đã dừng. Khi lượt trở lại, bấm Start để chạy tiếp.','shot-evidence-timeout':'Chưa nhận đường đạn sau 45 s; đã dừng để tránh bắn lặp.','shot-limit':'Đã đủ số lần thử.','duration-limit':'Đã hết tiempo chạy.','user-stop':'Đã dừng theo yêu cầu.','human-or-unverified-player':'Chưa xác nhận được phòng chỉ có bot; đã dừng.','room-changed':'Đã đổi phòng; bộ học dừng.'};
 function _elVisible(el){return!!el&&el.getClientRects().length>0&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden';}
function _tickRoomAutomation(now){
 if(!aim.settings.autoReady&&!aim.settings.autoStart)return;
 if(now-(aim.lastRoomTick??0)<1200)return;
 aim.lastRoomTick=now;
 const roomEl=document.getElementById('roomScreen');
 if(!_elVisible(roomEl))return;
 const n=globalThis.__reaDragonNetwork;
 if(aim.settings.autoStart){
  const startBtn=document.getElementById('roomButtonStart');
  if(_elVisible(startBtn)&&!startBtn.classList.contains('grayscale')&&!startBtn.disabled){
   if(now-(aim.lastStartSent??0)>3000){
    aim.lastStartSent=now;
    if(typeof n?.SendRoomGameStart==='function')n.SendRoomGameStart();
    else startBtn.click();
   }
   return;
  }
 }
 if(aim.settings.autoReady){
  const readyBtn=document.getElementById('roomButtonReady');
  const cancelBtn=document.getElementById('roomButtonCancel');
  if(_elVisible(readyBtn)&&!_elVisible(cancelBtn)&&!readyBtn.classList.contains('grayscale')&&!readyBtn.disabled){
   if(now-(aim.lastReadySent??0)>2500){
    aim.lastReadySent=now;
    if(typeof n?.SendRoomChangeReady==='function')n.SendRoomChangeReady(1);
    else readyBtn.click();
   }
  }
 }
}
function frame(now){if(!aim.enabled)return;try{const _inBattle=!!(globalThis.__reaDragonRenderer?.myPlayer&&(globalThis.__reaDragonNetwork?.game||(globalThis.__reaDragonGame&&!globalThis.__reaDragonGame.isGameOver&&!globalThis.__reaDragonGame.destructed)||_elVisible(document.getElementById('gameui'))));
 battleBox.style.display=_inBattle?'block':'none';
 toggle.style.display=_inBattle?'inline-block':'none';
 espLabel.style.display=_inBattle?'block':'none';
 autoFireRow.style.display=_inBattle?'flex':'none';
 fireKeyRow.style.display=_inBattle?'block':'none';
 hotkeyHint.style.display=_inBattle?'block':'none';
 roomRow.style.display=_inBattle?'none':'flex';
 hiddenBox.style.display=_inBattle?'none':'block';
 extraTitle.textContent=_inBattle?'ESTRATEGIA Y AUTOMATIZACIÓN':'OPCIONES DE SALA';
 if(!_inBattle){title.textContent='AUTO AIM · SALA';_refreshHiddenMobiles();}_tickRoomAutomation(now);if(canvas.parentNode!==overlayHost())syncHost();const learner=globalThis.__reaBoomerLearnSession,ls=learner?.status(),p=globalThis.__reaDragonRenderer?.myPlayer;learnBox.style.display=p?.mobile===15||ls?.running||!p?'block':'none';learnStart.disabled=!!ls?.running;learnStop.disabled=!ls?.running;if(ls){const phases={'off':'Apagado','idle':'Apagado','active':'Activo','validating':'Kiểm tra phòng bot','starting-game':'Đang tự Start','waiting-game-start':'Chờ game bắt đầu','waiting-own-turn':'Chờ lượt Boomer','waiting-next-turn':'Chờ lượt tiếp theo','waiting-shot-evidence':'Chờ nhận đường đạn','shooting':'Đang bắn thử','cooldown':'Chờ giữa hai lần thử','skipped-plan':'Bỏ qua góc chưa hợp lệ','stopped':'Đã dừng','waiting-boomer':'Chờ xe Boomer','waiting-room-ready':'Chờ phòng sẵn sàng','waiting-room-master':'Cần là chủ phòng'};learnStatus.textContent=(phases[ls.phase??ls.state]??ls.phase??'Apagado')+'\nĐã bắn '+(ls.fired??0)+' · thu '+(ls.captured??0)+' phát / '+(ls.winds??0)+' cặp gió · đã lưu '+(ls.saved??0)+' · chờ lưu '+(ls.queued??0)+(ls.running&&ls.waitDetail?'\n'+ls.waitDetail:'')+(ls.running?'':'\n'+(learnMessage||ls.lastError||learnReasons[ls.reason]||ls.reason||''));autoAdjust.disabled=!!ls.running;} const ratio=devicePixelRatio||1,width=innerWidth,height=innerHeight;if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);}ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);const windChanged=updateWindClock();if(now-aim.lastCompute>80||windChanged){collector.scan();update(now);aim.lastCompute=now;}updateSS();if(!aim.hidden){paint();paintSS();}}catch(error){aim.errors.push(String(error));if(aim.errors.length>10)aim.errors.shift();detail.textContent='Esperando estado de la partida…';}aim.frame=requestAnimationFrame(frame);}
 aim.fsHandler=()=>syncHost();for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,aim.fsHandler,true);
 aim.destroy=()=>{aim.enabled=false;cancelAnimationFrame(aim.frame);canvas.remove();panel.remove();showGui.remove();for(const type of ['fullscreenchange','webkitfullscreenchange'])document.removeEventListener(type,aim.fsHandler,true);if(aim.keyHandler)document.removeEventListener('keydown',aim.keyHandler,true);if(aim.mapClickHandler){document.removeEventListener('pointerdown',aim.mapClickHandler,true);document.removeEventListener('mousedown',aim.mapClickHandler,true);}for(const type of ['pointerdown','mousedown','pointerup','mouseup','auxclick'])aim.mouseEventTarget?.removeEventListener(type,aim.mouse5Handler,true);aim.mouseEventTarget?.removeEventListener('pointercancel',aim.mouse5Cancel,true);globalThis.removeEventListener?.('blur',aim.mouse5Cancel,true);window.removeEventListener('mousemove',_onDragMove,true);window.removeEventListener('mouseup',_onDragEnd,true);window.removeEventListener('resize',_onDragResize);};
 toggle.addEventListener('click',()=>{aim.hidden=!aim.hidden;canvas.style.display=aim.hidden?'none':'block';toggle.textContent=aim.hidden?'Mostrar líneas':'Ocultar líneas'});select.addEventListener('change',()=>{aim.targetNumber=Number(select.value);aim.lastCompute=0});
 for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','keydown','keyup'])panel.addEventListener(type,event=>event.stopPropagation());
 applyButton.addEventListener('click',()=>applyAuto(true));
 function fireAim(event,source='button'){
  const stop=reason=>{aim.lastShotError=reason;if(event?.isTrusted)autoStatus.textContent+='\n'+reason;return{fired:false,reason}};
  if(!event?.isTrusted&&source!=='auto-turn')return stop('Se requiere interacción del jugador');
  if(Date.now()-aim.lastFire<800)return stop('Espera al disparo anterior');
  const applied=applyAuto(true);if(!applied.applied)return stop(applied.reason);
  // Refresh can replace the game/player. Resolve both after applying, never before it.
  const d=globalThis.__reaDragonRenderer,p=d?.myPlayer,g=globalThis.__reaDragonGame,network=globalThis.__reaDragonNetwork,link=globalThis.__reaDragonRuntimeLink;
  if(!p?.isAiming||!p.is_alive||g?.destructed||g?.isGameOver||!g||!network||!link||g.players?.[g.my_player_index]!==p||g.turn!==g.my_player_number||network.game!==link.facade)return stop('Đang chờ đúng lượt và liên kết trận hiện tại');
  if(p.selected_shot===2&&g.ssEnabled===false)return stop('SS no disponible aún');
  if(p.selected_shot===0&&g.s1Enabled===false)return stop('S1 bloqueado en esta sala');
  if(g.selectedShot!==p.selected_shot||aim.applied?.shot!==p.selected_shot||p.look!==applied.look||Math.abs(p.ang-applied.angle)>.001)return stop('Ángulo o tiro cambiado; vuelve a aplicar');
  const power=applied.power;if(!Number.isInteger(power)||power<1||power>400||typeof p.dn.Shoot!=='function')return stop('Sin fuerza válida');
  const shot={...aim.applied,source,power,playerNumber:p.n,id:(aim.shotSequence=(aim.shotSequence??0)+1),time:Date.now(),player:{n:p.n,x:p.x,y:p.y,ang:p.ang,body:p.body,look:p.look,selected_shot:p.selected_shot,aim:p.aim?.map(v=>({...v}))}};
  if(p.mobile===11&&p.selected_shot===1&&shot.target){shot.nakTerrain=[shot.nakEntry,shot.target].filter(Boolean).map(q=>{const x=Math.floor(q.x)-64,y=Math.floor(q.y)-64,rows=[];for(let dy=0;dy<128;dy++){let row='';for(let dx=0;dx<128;dx++)row+=aim.api.terrain(d,x+dx,y+dy)?'1':'0';rows.push(row);}return{x,y,width:128,height:128,rows};});}
  if(p.mobile===14&&p.selected_shot===1&&shot.target){const t=d.smoke_players.find(q=>q.n===shot.target.n);shot.targetState=t?{n:t.n,mobile:t.mobile,x:t.x,y:t.y,body:t.body,look:t.look,is_alive:t.is_alive}:null;const x=Math.floor(shot.target.x)-48,y=Math.floor(shot.target.y)-60,rows=[];for(let dy=0;dy<96;dy++){let row='';for(let dx=0;dx<96;dx++)row+=aim.api.terrain(d,x+dx,y+dy)?'1':'0';rows.push(row);}shot.targetTerrain={x,y,width:96,height:96,rows};}
  if(p.mobile===21&&shot.target){shot.frogPlayers=d.smoke_players.filter(q=>q.is_alive).map(q=>({n:q.n,x:q.x,y:q.y,is_alive:q.is_alive,is_teammate:!!q.is_teammate}));const landing=aim.autoResult?.path?.frogLanding,endpoint=aim.autoResult?.path?.frogEndpoint;shot.frogLanding=landing?{...landing}:null;const points=[shot.target,landing,endpoint].filter(Boolean),x=Math.floor(Math.min(...points.map(q=>q.x)))-64,y=Math.floor(Math.min(...points.map(q=>q.y)))-80,width=Math.min(512,Math.ceil(Math.max(...points.map(q=>q.x))-x)+65),height=Math.min(320,Math.ceil(Math.max(...points.map(q=>q.y))-y)+129),rows=[];for(let dy=0;dy<height;dy++){let row='';for(let dx=0;dx<width;dx++)row+=aim.api.terrain(d,x+dx,y+dy)?'1':'0';rows.push(row);}shot.frogTerrain={x,y,width,height,rows};}
  aim.shotHistory.push(shot);if(aim.shotHistory.length>50)aim.shotHistory.shift();aim.lastFire=shot.time;
  g.curUIPower=power;const bar=document.getElementById('powerBar');if(bar)bar.style.width=power+'px';
  try{p.dn.Shoot(power);aim.lastShot=shot;aim.lastShotError=null;return{fired:true,power,source};}
  catch(error){aim.shotHistory.splice(aim.shotHistory.indexOf(shot),1);return stop('Error al disparar: '+String(error.message??error));}
 }
 fireButton.textContent='DISPARAR CON AIM (Mouse 5)';fireButton.title='Mouse 5: botón lateral de avance del mouse';
 fireButton.addEventListener('click',event=>fireAim(event));
 aim.mouse5Handler=event=>{if(event.button!==(aim.settings.mouse5Button??4))return;event.preventDefault();event.stopImmediatePropagation();aim.lastMouse5={time:Date.now(),type:event.type,button:event.button,cancelable:event.cancelable,prevented:event.defaultPrevented};if(['pointerup','mouseup'].includes(event.type)){aim.mouse5Down=false;return;}if(event.type==='auxclick'||aim.mouse5Down)return;aim.mouse5Down=true;aim.lastMouse5.result=fireAim(event,'mouse5');};
 aim.mouse5Cancel=()=>{aim.mouse5Down=false;};
 aim.mouseEventTarget=typeof globalThis.addEventListener==='function'?globalThis:document;
 for(const type of ['pointerdown','mousedown','pointerup','mouseup','auxclick'])aim.mouseEventTarget.addEventListener(type,aim.mouse5Handler,{capture:true,passive:false});
 aim.mouseEventTarget.addEventListener('pointercancel',aim.mouse5Cancel,true);globalThis.addEventListener?.('blur',aim.mouse5Cancel,true);
 aim.mapClickHandler=event=>{
  if(event.button!==undefined&&event.button!==0)return;
  const mobileBar=document.getElementById('rea-mobile-bar'),mobileHud=document.getElementById('rea-mobile-hud');
  if(panel.contains(event.target)||showGui.contains(event.target)||mobileBar?.contains(event.target)||mobileHud?.contains(event.target))return;
  const d=globalThis.__reaDragonRenderer,p=d?.myPlayer;
  const proj=_makeProjector(d);
  if(!proj||!p)return;
  const{r,toScreen}=proj;
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)return;
  const enemies=(d.smoke_players??[]).filter(t=>t&&t!==p&&(t.n===undefined||p.n===undefined||t.n!==p.n)&&t.is_alive&&!t.is_teammate);
  let picked=null,bestDist=event.pointerType==='touch'?54:40;
  for(const en of enemies){
   const sc=toScreen(en.x,en.y-16);
   const dist=Math.hypot(event.clientX-sc.x,event.clientY-sc.y);
   if(dist<bestDist){bestDist=dist;picked=en;}
  }
  if(picked){
   aim.targetNumber=picked.n;select.value=String(picked.n);
   if(aim.settings.targetMode!=='manual'){aim.settings.targetMode='manual';targetModeSelect.value='manual';_savePrefs();}
   aim.autoSignature='';invalidate();
  }
 };
 document.addEventListener('pointerdown',aim.mapClickHandler,true);
 function _applyModeChange(newMode){
  aim.settings.mode=newMode;modeSelect.value=newMode;
  bungeRow.style.display=newMode==='bunge'?'block':'none';
  if(newMode==='fixed')setAngle(Number(angleInput.value));
  else{aim.settings.fixedLook=null;aim.autoSignature='';invalidate();}
 }
 aim.keyHandler=event=>{
  const tag=document.activeElement?.tagName;
  const typing=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT';
  if(event.code==='F9'&&!event.repeat){event.preventDefault();event.stopImmediatePropagation();aim.setGuiHidden(!aim.guiHidden);return;}
  if(event.code==='F8'&&!event.repeat){event.preventDefault();event.stopImmediatePropagation();applyAuto(true);return;}
  if(typing||event.repeat)return;
  if(event.code==='F2'){
   event.preventDefault();event.stopImmediatePropagation();
   const order=['auto','high','gp70','fixed','bunge'];
   const next=order[(order.indexOf(aim.settings.mode)+1)%order.length];
   _applyModeChange(next);return;
  }
  if(event.code==='F3'){
   event.preventDefault();event.stopImmediatePropagation();
   if(aim.settings.mode==='bunge')_applyModeChange(aim._prevMode||'auto');
   else{aim._prevMode=aim.settings.mode;_applyModeChange('bunge');}
   return;
  }
  if(event.code==='F4'){
   event.preventDefault();event.stopImmediatePropagation();
   const d=globalThis.__reaDragonRenderer,p=d?.myPlayer;
   const enemies=(d?.smoke_players??[]).filter(t=>t&&t!==p&&typeof t.n==='number'&&t.n!==p.n&&t.is_alive&&!t.is_teammate);
   if(enemies.length){
    const idx=enemies.findIndex(t=>t.n===aim.targetNumber);
    const next=enemies[(idx+1)%enemies.length];
    aim.targetNumber=next.n;select.value=String(next.n);
    if(aim.settings.targetMode!=='manual'){aim.settings.targetMode='manual';targetModeSelect.value='manual';_savePrefs();}
    aim.autoSignature='';invalidate();
   }
   return;
  }
  if(aim.settings.fireKey&&aim.settings.fireKey!=='none'&&event.code===aim.settings.fireKey){
   event.preventDefault();event.stopImmediatePropagation();fireAim(event,'hotkey');return;
  }
 };document.addEventListener('keydown',aim.keyHandler,true);
 aim.applyAuto=applyAuto;aim.fireAim=fireAim;learnStart.addEventListener('click',async()=>{const api=globalThis.__reaBoomerLearnSession;if(!api){learnStatus.textContent='Chưa nạp bộ Auto Learn';return;}learnMessage='';const result=await api.start({maxShots:Math.max(1,Math.min(40,Number(learnLimit.value)||40))});if(result.started===false){learnMessage=result.reason;learnStatus.textContent=result.reason;}});learnStop.addEventListener('click',()=>globalThis.__reaBoomerLearnSession?.stop('user-stop')); boomerSelect.addEventListener('change',()=>{aim.settings.boomerMethod=boomerSelect.value;aim.lastSearch=-Infinity;aim.lastCompute=-Infinity;});
 mirrorInput.addEventListener('change',()=>{aim.settings.preferMirror=mirrorInput.checked;globalThis.__reaTurtleSky?.clearCache();aim.autoSignature='';invalidate();});
 turtleSelect.addEventListener('change',()=>{aim.settings.turtleSSMode=turtleSelect.value;aim.models.clear();globalThis.__reaTurtleSky?.clearCache();aim.autoResult=null;aim.autoSignature='';invalidate();});
 function invalidate(){aim.lastCompute=-Infinity;aim.lastSearch=-Infinity;}
 function setAngle(value){if(!Number.isFinite(value))return;if(!['auto','physics'].includes(aim.settings.boomerMethod)){aim.settings.boomerMethod='physics';boomerSelect.value='physics';}aim.settings.fixedDisplay=Math.max(-90,Math.min(90,Math.round(value)));aim.settings.fixedLook=null;aim.settings.mode='fixed';modeSelect.value='fixed';angleInput.value=String(aim.settings.fixedDisplay);invalidate();}
 modeSelect.addEventListener('change',()=>_applyModeChange(modeSelect.value));
 bungeInput.addEventListener('change',()=>{const v=Number(bungeInput.value);aim.settings.bungeDepth=Number.isFinite(v)?Math.max(0,Math.min(40,v)):12;bungeInput.value=String(aim.settings.bungeDepth);_savePrefs();aim.autoSignature='';invalidate();});
 targetModeSelect.addEventListener('change',()=>{aim.settings.targetMode=targetModeSelect.value;_savePrefs();aim.autoSignature='';invalidate();});
 select.addEventListener('change',()=>{if(aim.settings.targetMode!=='manual'){aim.settings.targetMode='manual';targetModeSelect.value='manual';_savePrefs();}});
 espInput.addEventListener('change',()=>{aim.settings.showEsp=espInput.checked;_savePrefs();});
 autoFireInput.addEventListener('change',()=>{aim.settings.autoFire=autoFireInput.checked;_savePrefs();});
 autoFireDelayInput.addEventListener('change',()=>{const v=Number(autoFireDelayInput.value);aim.settings.autoFireDelay=Number.isFinite(v)?Math.max(0.5,Math.min(8,v)):1.8;autoFireDelayInput.value=String(aim.settings.autoFireDelay);_savePrefs();});
 fireKeySelect.addEventListener('change',()=>{aim.settings.fireKey=fireKeySelect.value;_savePrefs();});
 readyInput.addEventListener('change',()=>{aim.settings.autoReady=readyInput.checked;_savePrefs();});
 startInput.addEventListener('change',()=>{aim.settings.autoStart=startInput.checked;_savePrefs();});
 angleInput.addEventListener('change',()=>setAngle(Number(angleInput.value)));minus.addEventListener('click',()=>setAngle(Number(angleInput.value)-1));plus.addEventListener('click',()=>setAngle(Number(angleInput.value)+1));
 clearanceInput.addEventListener('change',()=>{const value=Number(clearanceInput.value);aim.settings.clearance=Number.isFinite(value)?Math.max(0,Math.min(20,value)):4;clearanceInput.value=String(aim.settings.clearance);invalidate();});
 longInput.addEventListener('change',()=>{aim.settings.allowLongArc=longInput.checked;invalidate();});
 aim.status=()=>({enabled:aim.enabled,version:aim.version,hidden:aim.hidden,guiHidden:aim.guiHidden,samples:collector.samples.length,errors:aim.errors,state:aim.last?.state,moving:aim.last?.moving,windClock:aim.windClock,settings:{...aim.settings},ssTiming:aim.ssTiming,model:aim.last?.model,solution:aim.last?.solution,origin:aim.last?.origin,wind:aim.last?.wind,target:aim.last?.target,tornadoBands:aim.last?.tornadoBands,hasServerReplay:!!aim.last?.liveReplay,direction:aim.last?.direction,autoaim:aim.autoResult?{ready:aim.autoResult.ready,pending:!!aim.autoResult.pending,automaticHighArc:!!aim.autoResult.automaticHighArc,search:aim.autoResult.search,reason:aim.autoResult.reason,angle:aim.autoResult.angle,look:aim.autoResult.look,power:aim.autoResult.power,provisional:aim.autoResult.provisional,guideEstimate:!!aim.autoResult.guideEstimate,turtlePairHits:aim.autoResult.path?.pairHits,turtleSS:!!aim.autoResult.model?.turtleSS,turtleSSDirect:!!aim.autoResult.turtleSSDirect,mage:!!aim.autoResult.model?.mage,mageHits:aim.autoResult.path?.mageHits,nakS2:!!aim.autoResult.nakS2,frog:!!aim.autoResult.frog,frogEndpoint:aim.autoResult.path?.frogEndpoint,frogEndpointError:aim.autoResult.frogEndpointError,frogTargetDistance:aim.autoResult.frogTargetDistance,frogTargetDwell:aim.autoResult.frogTargetDwell,grub:!!aim.autoResult.grub,grubHits:aim.autoResult.path?.grubHits,grubBounces:aim.autoResult.path?.bounces,raon:!!aim.autoResult.raon,raonS1Hits:aim.autoResult.path?.raonHits,raonNearPlacements:aim.autoResult.raonNearPlacements,raonPlacements:aim.autoResult.path?.placements,nakEntry:aim.autoResult.path?.nakEntry,nakExit:aim.autoResult.path?.hit?.nakExit?aim.autoResult.path.hit:null,boomerPathTemplate:!!aim.autoResult.boomerPathTemplate,boomerTemplate:aim.autoResult.template??null,boomerSS:!!aim.autoResult.model?.boomerSS,ssTimingUnknown:!!aim.autoResult.model?.ssTimingUnknown,turtleSkybomb:!!aim.autoResult.turtleSkybomb,turtleTimebomb:!!aim.autoResult.turtleTimebomb,openingDistance:aim.autoResult.openingDistance,openingInsideTornado:aim.autoResult.openingInsideTornado,predictedNearCount:aim.autoResult.predictedNearCount,predictedCoreCount:aim.autoResult.predictedCoreCount,ssMode:aim.autoResult.ssMode,ssSelectionAuto:!!aim.autoResult.ssSelectionAuto,ssQuality:aim.autoResult.ssQuality,ssLowConfidence:!!aim.autoResult.ssLowConfidence,ssSparseCluster:!!aim.autoResult.ssSparseCluster,ssRefining:!!aim.autoResult.ssRefining,apexErrorMs:aim.autoResult.apexErrorMs,landingSpan:aim.autoResult.landingSpan,impactTiltDegrees:aim.autoResult.impactTiltDegrees,mirrorPriority:aim.autoResult.mirrorPriority,mirrorBenefit:aim.autoResult.mirrorBenefit,openingMs:aim.autoResult.openingMs,releaseMs:aim.autoResult.releaseMs,ssImpactError:aim.autoResult.impactError,method:aim.autoResult.method,predictedHit:aim.autoResult.predictedHit}:null,autoAdjust:autoAdjust.checked,applied:aim.applied,lastShot:aim.lastShot,lastShotError:aim.lastShotError,mouse5Enabled:true});
 aim.api={launch,fitModel,cachedModel,at,solve,trajectory,terrain};
 Object.defineProperty(globalThis,'__reaDragonAim',{value:aim,configurable:true});aim.frame=requestAnimationFrame(frame);return {installed:true,version:40,features:['mage-S1-S2-SS','mage-native-two-wave-prediction','frog-match-wind-intervals','frog-proximity-surface-speed','frog-target-dwell','frog-wide-legal-angle-search','frog-both-flight-roots','frog-high-mode-ranking','frog-S1-S2-SS-air-and-surface','frog-cooperative-endpoint-search','frog-parent-linked-observation','turtle-SS-early-ready-refinement','turtle-SS-partial-cluster-suggestions','turtle-SS-automatic-style','turtle-SS-tight-cluster-rank','turtle-launch-interval-uncertainty','boomer-cooperative-search','boomer-high-arc-horizon','boomer-random-normal-flight','boomer-SS-flight','boomer-target-directed-guide-fallback','boomer-wind27-extrapolation','boomer-headwind-observed-paths','boomer-fixed-launch-slope','boomer-ordinary-truncated-wind','turtle-SS-timebomb','turtle-low-power-tornado-seeds','turtle-S2-ground-contact','turtle-mirror-priority','mouse5-shoot-by-aim','committed-shot-power','turtle-SS-refined-power-search','grub-S1-S2-four-pellets-SS','grub-estimated-terrain-bounces','raon-S1-triple-wave','raon-S2-two-mine-placement','raon-SS-landing','nak-S1-S2-underground-SS','nak-shared-launch-wind-calibration','turtle-tornado-fast-paired-search','turtle-SS-skybomb-estimate','turtle-SS-opening-release-impact-timing','turtle-S1-S2-carrier-SS','turtle-paired-wave-trace','turtle-wind-calibration','toggle-GUI-F9','experimental-tornado-piecewise-method','mirror-native-jump-estimate','random-weather-normal-calculation','ice-shared-shot-wind-calibration','ice-shot-specific-calibration','live-wind-clock','wind-change-immediate-recompute','high-arc-mode','angle-lock-refinement','terrain-clearance','optional-long-arc-estimate','boomer-S1-S2-initial-4.1s','physics-model-cache','runtime-link-state','explicit-boomer-coverage-status','aduka-wind-change-estimate','continuous-moving-aim','full-legal-angle-search','refresh-before-apply','aduka-auto-angle-power','boomer-auto-angle-power','first-shot-estimate','apply-F8','user-triggered-shot','optional-auto-adjust','always-visible-aim-direction','suggested-power-marker','boomer-S1-S2-SS-path-replay','tornado-entry-detection','server-jump-replay'],calibrationSamples:collector.samples.length};
})()
