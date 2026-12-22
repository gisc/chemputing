/* Chemputing app shell: navigation, progress (stored only in this browser), Do-you-know trivia, page renderers. */
(function(){
const h=window.h;const S=window.STAGES;
const KEY='chemputing.v1';
const Store={
  get(){try{return Object.assign({done:{},reflect:{},transfer:{},name:'',visits:0,started:null},JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){return{done:{},reflect:{},transfer:{},name:'',visits:0};}},
  set(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}document.dispatchEvent(new Event('progress'));},
  mark(id){const d=this.get();if(!d.done[id]){d.done[id]=new Date().toISOString();this.set(d);return true;}return false;},
  stageCount(s){const d=this.get();return s.modules.filter(m=>d.done[m.id]).length;}
};
window.Store=Store;
(()=>{const d=Store.get();if(!d.started)d.started=new Date().toISOString();
  // A visit is one browser session, not one page view.
  try{if(!sessionStorage.getItem('chemputing.visit')){sessionStorage.setItem('chemputing.visit','1');d.visits=(d.visits||0)+1;}localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}})();

/* nav + footer */
const page=document.body.dataset.page;const qs=new URLSearchParams(location.search);const cur=page==='stage'?(S.find(x=>x.id===+qs.get('s'))||S[0]).id:0;
const nav=h('nav',{class:'nav','aria-label':'Main'},h('div',{class:'wrap'},
  h('a',{class:'brand',href:'index.html'},h('img',{src:'assets/img/mascot-sm.webp',alt:''}),h('span',{},'Chem',h('b',{},'puting'))),
  h('ul',{},...S.map(s=>h('li',{},h('a',{class:`pill s${s.id}`+(page==='stage'&&cur===s.id?' on':''),'aria-current':page==='stage'&&cur===s.id?'page':null,href:`stage.html?s=${s.id}`,title:s.name+' · '+s.grades},'Stage '+s.id))),
    h('li',{},h('a',{class:'pill'+(page==='journey'?' on':''),href:'journey.html'},'🎒 My Journey')),
    h('li',{},h('a',{class:'pill'+(page==='educators'?' on':''),href:'educators.html'},'📚 Educators')))));
document.body.prepend(h('a',{class:'skip',href:'#main'},'Skip to content'),nav);
document.body.append(h('footer',{},h('div',{class:'wrap'},
  h('p',{},h('b',{},'Chemputing'),' · a K-12 Chemistry × Computing learning ladder. Learn by doing, explore with wonder, and use science and technology to do good.'),
  h('p',{class:'note'},'Your progress and reflections are saved only in this browser (no account, nothing sent to a server). Anonymous page-view counts are collected with GoatCounter, which uses no cookies. Illustrations made with Canva.'))));

/* Do you know? (each fact has its own illustration: assets/img/facts/fNN.webp) */
const FACTS=window.FACTS;let deck=[];
const factImg=i=>`assets/img/facts/f${String(i).padStart(2,'0')}.webp`;
// Deal from a shuffled deck, so no fact repeats until every suitable fact has been seen.
const pickFact=()=>{const top=page==='stage'?cur+1:5;if(!deck.length){deck=FACTS.map((f,i)=>[f,i]).filter(([f])=>f.s<=top);for(let i=deck.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]];}}return deck.pop();};
const panel=h('div',{class:'dyk',role:'dialog','aria-label':'Do you know?'});
const fillPanel=()=>{const [f,i]=pickFact();panel.innerHTML='';panel.append(h('button',{class:'x','aria-label':'Close',onclick:()=>panel.classList.remove('show')},'×'),
  h('img',{class:'pic fade-in',src:factImg(i),alt:'Illustration for this fact'}),
  h('div',{class:'body'},h('h4',{},'💡 Do you know?'),h('div',{class:'fact fade-in'},f.t),h('div',{class:'src'},'Source/topic: '+f.src),
  h('div',{class:'row',style:'margin-top:12px'},h('button',{class:'btn sm primary',type:'button',onclick:fillPanel},'Tell me another! ✨'),h('button',{class:'btn sm white',type:'button',onclick:()=>panel.classList.remove('show')},'Maybe later'))));};
const fab=h('button',{class:'dyk-fab',type:'button','aria-label':'Do you know? Show a fun fact',onclick:()=>{if(panel.classList.toggle('show'))fillPanel();}},h('img',{src:'assets/img/mascot-sm.webp',alt:''}));
document.body.append(fab,panel);
window.inlineFact=(el,small)=>{const box=h('div',{});const draw=()=>{const [f,i]=pickFact();box.innerHTML='';box.append(h('div',{class:'factcard'+(small?' sm':'')},h('img',{class:'fade-in',src:factImg(i),alt:'Illustration for this fact',loading:'lazy'}),
  h('div',{},h('div',{class:'fact fade-in',style:'font-size:'+(small?'1rem':'1.15rem')},f.t),h('div',{class:'note'},'Source/topic: '+f.src),
  h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn sm primary',type:'button',onclick:draw},'Tell me another! ✨')))));};draw();el.append(box);};

/* Read to me: uses the voice built into the device. Tapping again stops it. */
let speaking=null;
const listen=(label,text)=>{if(!('speechSynthesis' in window))return null;const say='🔊 '+label;
  const b=h('button',{class:'listen',type:'button','aria-label':label==='Read to me'?'Read this module to me':'Read aloud: '+text.slice(0,40)},say);
  const stop=()=>{b.textContent=say;if(speaking===b)speaking=null;};
  b.onclick=()=>{const was=speaking===b;const old=speaking;speechSynthesis.cancel();if(old&&old.reset)old.reset();speaking=null;if(was)return;
    const u=new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,'').replace(/\s+/g,' '));const vs=speechSynthesis.getVoices();u.voice=['en-SG','en-GB','en'].map(l=>vs.find(v=>v.lang.replace('_','-').startsWith(l))).find(Boolean)||null;u.lang=u.voice?u.voice.lang:'en-GB';u.rate=cur&&cur<=2?.85:.95;
    b.reset=stop;u.onend=u.onerror=stop;speaking=b;b.textContent='⏹ Stop';speechSynthesis.speak(u);};return b;};
if('speechSynthesis' in window)addEventListener('pagehide',()=>speechSynthesis.cancel());

/* ---------- HOME ---------- */
if(page==='home'){
  const lad=document.getElementById('ladder');
  const drawLad=()=>{lad.innerHTML='';S.forEach(s=>{const n=Store.stageCount(s);lad.append(h('a',{class:'rung',href:`stage.html?s=${s.id}`},
    h('div',{class:`num bg${s.id}`},s.id),
    h('div',{},h('h3',{},s.name),h('div',{class:'muted',style:'font-weight:700'},s.grades),h('div',{},s.tagline),
      h('div',{class:'chips'},...s.modules.map(m=>h('span',{class:'chip'},m.emoji+' '+m.title))),
      h('div',{class:'progressbar','aria-label':`${n} of 4 explored`},h('i',{style:`width:${n/4*100}%`})),h('div',{class:'note'},`${n} of 4 modules explored`)),
    h('img',{src:s.img,alt:`${s.name} illustration`,loading:'lazy'})));});};
  drawLad();document.addEventListener('progress',drawLad);
  const mx=document.getElementById('matrix');const tr=h('tr',{},h('th',{},'Strand'),...S.map(s=>h('th',{class:'bg'+s.id},'Stage '+s.id)));const tb=h('table',{class:'matrix'},tr);
  Object.entries(window.STRANDS).forEach(([k,st])=>{tb.append(h('tr',{},h('th',{},st.icon+' '+st.name,h('div',{class:'note',style:'font-family:var(--fb);font-weight:400'},'🧪 '+st.chem),h('div',{class:'note',style:'font-family:var(--fb);font-weight:400'},'💻 '+st.comp)),
    ...S.map(s=>{const m=s.modules.find(x=>x.strand===k);return h('td',{},h('a',{href:`stage.html?s=${s.id}#m${m.id}`,style:'font-weight:800;text-decoration:none'},m.emoji+' '+m.title),h('div',{class:'note'},'🧪 '+m.chem),h('div',{class:'note'},'💻 '+m.comp));})));});
  mx.append(tb);
  const vg=document.getElementById('values');window.VALUES.forEach(v=>vg.append(h('div',{class:'value'},h('div',{class:'ic'},v.icon),h('h3',{},h('span',{style:'color:var(--coral)'},v.k),' · '+v.name),h('div',{},v.text))));
  inlineFact(document.getElementById('dykhome'));
}

/* ---------- STAGE ---------- */
if(page==='stage'){
  const s=S.find(x=>x.id===cur)||S[0];document.title=`Stage ${s.id}: ${s.name} · Chemputing`;
  const main=document.getElementById('main');
  const tabs=h('div',{class:'modtabs'});
  const drawTabs=()=>{const d=Store.get();tabs.innerHTML='';s.modules.forEach(m=>tabs.append(h('a',{href:'#m'+m.id},m.emoji+' '+m.title,d.done[m.id]?h('span',{class:'done',title:'Explored'},'✔'):null)));};
  drawTabs();document.addEventListener('progress',drawTabs);
  main.append(h('header',{class:'stagehead'},h('div',{class:'wrap'},h('div',{class:'hero-grid'},
    h('div',{},h('span',{class:'tag bg'+s.id},'Stage '+s.id),h('span',{class:'tag'},s.grades),h('h1',{},s.name),h('p',{class:'lead',style:'font-size:1.15rem'},s.focus),
      h('p',{},h('b',{},'Computational thinking focus: '),s.ct),tabs),
    h('div',{class:'frame r'},h('img',{src:s.img,width:1100,height:733,alt:`Cheo and students exploring in ${s.name}`}))))));
  const wrap=h('div',{class:'wrap'});main.append(wrap);
  // The same strand at every stage: look back at where an idea began, or climb ahead.
  const spiral=(s,m,st)=>h('nav',{class:'spiral','aria-label':`${st.name} at every stage`},h('div',{class:'note'},h('b',{},`🌀 ${st.name} grows with you`)),
    h('ol',{},...S.map(x=>{const y=x.modules.find(z=>z.strand===m.strand);const here=x.id===s.id;return h('li',{},h('a',{class:'bg'+x.id+(here?' here':''),href:`stage.html?s=${x.id}#m${y.id}`,'aria-current':here?'step':null,'aria-label':`Stage ${x.id}: ${y.title}`+(here?' (you are here)':'')},h('span',{class:'n'},here?'You are here':'Stage '+x.id),h('span',{class:'t'},y.emoji+' ',h('span',{},y.title))));})));
  s.modules.forEach(m=>{
    const d=Store.get();const st=window.STRANDS[m.strand];
    const act=h('div',{class:'activity'});const doneMsg=h('div',{});
    const markDone=()=>{if(Store.mark(m.id)){doneMsg.innerHTML='';doneMsg.append(h('div',{class:'feedback show good'},'🏅 Badge earned: ',h('b',{},m.title),'! It is saved in ',h('a',{href:'journey.html'},'My Journey'),'.'));}};
    const mount=(cfg)=>{const box=h('div',{class:'activity'},h('h4',{},'🎮 '+cfg.title),h('div',{class:'how'},cfg.how+' ',listen('Listen',cfg.title+'. '+cfg.how)));const inner=h('div',{});box.append(inner);
      try{window.ENGINES[cfg.type](inner,cfg,markDone);}catch(e){inner.append(h('p',{},'Activity failed to load: '+e.message));}return box;};
    const acts=[mount(m.activity)];if(m.activity2)acts.push(mount(m.activity2));
    const ref=h('textarea',{class:'reflect','aria-label':'My reflection',placeholder:'Type your thoughts… (saved in this browser)'});ref.value=d.reflect[m.id]||'';
    const saved=h('span',{class:'note'});ref.oninput=()=>{const x=Store.get();x.reflect[m.id]=ref.value;Store.set(x);saved.textContent=' ✓ saved';};
    const transfer=(window.TRANSFER[m.id]||[]).map((t,i)=>{const k=m.id+'_'+i;const ta=h('textarea',{class:'reflect','aria-label':'My answer: '+t.task,placeholder:'Your answer… (saved in this browser)'});ta.value=d.transfer[k]||'';
      ta.oninput=()=>{const x=Store.get();x.transfer[k]=ta.value;Store.set(x);};
      const hints=h('ul',{style:'display:none'},...t.think.map(x=>h('li',{},x)));const model=h('div',{class:'feedback info'},h('b',{},'One good answer: '),t.model);
      return h('div',{class:'box',style:'background:#fff'},h('p',{style:'margin:0 0 6px'},h('b',{},t.set)),h('p',{style:'margin:0 0 8px'},'👉 '+t.task+' ',listen('Listen',t.set+' '+t.task)),ta,
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn sm white',type:'button',onclick:()=>hints.style.display=hints.style.display?'':'none'},'💭 Thinking hints'),
          h('button',{class:'btn sm lav',type:'button',onclick:()=>{if(!ta.value.trim()){alertBox(model,'Have a go first! Write your idea, then compare.');return;}model.classList.add('show');}},'🔍 Compare with a sample answer')),hints,model);});
    const alertBox=(el,msg)=>{el.classList.add('show');el.dataset.orig=el.dataset.orig||el.innerHTML;el.innerHTML=msg;setTimeout(()=>{el.innerHTML=el.dataset.orig;el.classList.remove('show');},2200);};
    wrap.append(h('section',{class:'module',id:'m'+m.id},
      h('div',{class:'modhead'},h('div',{class:'big'},m.emoji),h('div',{style:'flex:1'},h('div',{class:'note',style:'font-weight:800'},`Module ${m.id} · ${st.icon} ${st.name} strand`),h('h2',{style:'margin:0'},m.title),
        h('p',{style:'font-size:1.15rem;margin:.2em 0'},'❓ ',h('i',{},m.q)),
        h('div',{class:'chips'},h('span',{class:'chip chem'},'🧪 '+m.chem),h('span',{class:'chip comp'},'💻 '+m.comp),h('span',{class:'chip ct'},'🧠 '+m.ct)),listen('Read to me',`${m.title}. ${m.q} In your daily life. ${m.life.join(' ')} Try it for real. ${m.handson.join(' ')} Stay safe. ${m.values.safe}`))),
      spiral(s,m,st),
      h('div',{class:'modgrid'},
        h('div',{},h('div',{class:'box life'},h('h4',{},'🏠 In your daily life'),h('ul',{},...m.life.map(x=>h('li',{},x)))),...acts,doneMsg,
          h('div',{class:'box do'},h('h4',{},'🛠️ Learn by doing (try it for real)'),h('ul',{},...m.handson.map(x=>h('li',{},x)))),
          transfer.length?h('div',{},h('h3',{},'🧩 Think it through: real-life challenges'),h('p',{class:'note'},'Exam-style ideas set in real situations. Use what you learned to explain, predict, judge and solve. There is more than one good answer.'),...transfer):null,
          h('div',{class:'box'},h('h4',{},'📝 My reflection'),h('p',{style:'margin:0 0 6px'},m.reflect),ref,saved)),
        h('aside',{},h('div',{class:'valuecard'},h('div',{class:'bg2'},h('b',{},'💗 Do good, stay safe')),h('div',{},'🌟 ',h('b',{},'Good: '),m.values.good),h('div',{},'⚠️ ',h('b',{},'Watch out: '),m.values.risk),h('div',{},'🛡️ ',h('b',{},'Safeguard: '),m.values.safe)),
          h('div',{class:'box world'},h('h4',{},'🌏 Real world & industry'),h('ul',{},...m.world.map(x=>h('li',{},x)))),
          h('div',{class:'box'},h('h4',{},'🚀 Careers to explore'),h('div',{},m.careers)),
          h('div',{class:'box',style:'background:#fffdf0'},h('h4',{},'💡 Do you know?'),(()=>{const b=h('div',{});inlineFact(b,true);return b;})())))));});
  const nx=S.find(x=>x.id===s.id+1),pv=S.find(x=>x.id===s.id-1);
  wrap.append(h('div',{class:'row',style:'justify-content:space-between;margin:20px 0'},pv?h('a',{class:'btn white',href:`stage.html?s=${pv.id}`},'⬅ Stage '+pv.id+': '+pv.name):h('span'),nx?h('a',{class:'btn',href:`stage.html?s=${nx.id}`},'Climb to Stage '+nx.id+': '+nx.name+' ➜'):h('a',{class:'btn green',href:'journey.html'},'🎒 See my journey')));
  if(location.hash)setTimeout(()=>document.querySelector(location.hash)?.scrollIntoView(),300);
}

/* ---------- JOURNEY ---------- */
if(page==='journey'){
  const main=document.getElementById('jr');
  const draw=()=>{const d=Store.get();main.innerHTML='';const total=S.reduce((a,s)=>a+s.modules.length,0);const n=Object.keys(d.done).length;
    const nm=h('input',{type:'text',value:d.name||'',placeholder:'Your nickname (optional)','aria-label':'Nickname'});nm.onchange=()=>{const x=Store.get();x.name=nm.value;Store.set(x);};
    main.append(h('div',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},`🎒 ${d.name?d.name+'’s':'My'} learning journey`),nm),
      h('p',{},`You have explored `,h('b',{},`${n} of ${total}`),` modules and written `,h('b',{},Object.values(d.reflect).filter(x=>x&&x.trim()).length),` reflections and `,h('b',{},Object.values(d.transfer).filter(x=>x&&x.trim()).length),` challenge answers. Started ${d.started?new Date(d.started).toLocaleDateString():'today'} · ${d.visits||1} visit${d.visits>1?'s':''}.`),
      h('div',{class:'progressbar'},h('i',{style:`width:${n/total*100}%`}))));
    // Suggest the next unexplored module, starting from the stage explored most recently.
    const recent=Object.entries(d.done).sort((a,b)=>a[1]<b[1]?1:-1)[0];const order=recent?[...S.filter(x=>x.id>=+recent[0][0]),...S.filter(x=>x.id<+recent[0][0])]:[];
    const nextUp=order.flatMap(x=>x.modules.map(m=>[x,m])).find(([,m])=>!d.done[m.id]);
    main.append(h('div',{class:'human nextup'},h('img',{src:'assets/img/mascot.webp',alt:'Cheo the lion cub',width:110,height:110}),h('div',{},nextUp?[h('b',{},'Where to next?'),h('p',{},nextUp[1].q),h('a',{class:'btn sm',href:`stage.html?s=${nextUp[0].id}#m${nextUp[1].id}`},`${nextUp[1].emoji} ${nextUp[1].title} ➜`)]
      :recent?[h('b',{},'You explored every module! 🎉'),h('p',{},'Which idea would you like to teach someone else?')]:[h('b',{},'Your journey starts here!'),h('p',{},'Pick the stage that fits you. You can always climb up or look back.'),h('div',{class:'row'},...S.map(x=>h('a',{class:'btn sm white',href:`stage.html?s=${x.id}`},'Stage '+x.id)))])));
    const g=h('div',{class:'grid g3',style:'margin-top:20px'});
    S.forEach(s=>{g.append(h('div',{class:'card bg'+s.id},h('h3',{},`Stage ${s.id}: ${s.name}`),h('div',{class:'note'},s.grades),
      ...s.modules.map(m=>h('div',{style:'margin:8px 0'},h('a',{href:`stage.html?s=${s.id}#m${m.id}`,style:'font-weight:800'},`${d.done[m.id]?'🏅':'⬜'} ${m.emoji} ${m.title}`),d.done[m.id]?h('span',{class:'note'},' · '+new Date(d.done[m.id]).toLocaleDateString()):null,
        d.reflect[m.id]?h('div',{class:'note mine'},'📝 '+d.reflect[m.id]):null,
        ...(window.TRANSFER[m.id]||[]).map((t,i)=>{const v=d.transfer[m.id+'_'+i];return v&&v.trim()?h('div',{class:'note mine'},h('b',{},'🧩 '+t.set),h('div',{},v)):null;})))));});
    main.append(g);
    const file=h('input',{type:'file',accept:'application/json',style:'display:none'});file.onchange=async()=>{try{const x=JSON.parse(await file.files[0].text());const isMap=o=>o&&typeof o==='object'&&!Array.isArray(o);if(!isMap(x)||!isMap(x.done))throw 0;['reflect','transfer'].forEach(k=>{if(!isMap(x[k]))x[k]={};});Store.set(x);draw();}catch(e){window.alert('That file does not look like a Chemputing backup.');}};
    main.append(h('div',{class:'card',style:'margin-top:20px'},h('h3',{},'💾 Keep or move your progress'),
      h('p',{},'Your progress lives only in this browser on this device. Download a backup file to move it to another device or keep it safe.'),
      h('div',{class:'row'},h('button',{class:'btn green',type:'button',onclick:()=>{const b=new Blob([JSON.stringify(Store.get(),null,2)],{type:'application/json'});const a=h('a',{href:URL.createObjectURL(b),download:'chemputing-progress.json'});document.body.append(a);a.click();a.remove();}},'⬇ Download backup'),
        h('button',{class:'btn sky',type:'button',onclick:()=>file.click()},'⬆ Restore from file'),file,
        h('button',{class:'btn white',type:'button',onclick:()=>window.print()},'🖨 Print my portfolio'),
        h('button',{class:'btn pink',type:'button',onclick:()=>{if(window.confirm('Erase all progress and reflections saved in this browser? This cannot be undone.')){localStorage.removeItem(KEY);Object.keys(localStorage).filter(k=>k.startsWith('chemputing.')).forEach(k=>localStorage.removeItem(k));draw();}}},'🗑 Start over'))));};
  draw();
}
})();

/* Tables become stacked cards on narrow screens: each cell is labelled with its column heading. */
(function(){
  const label=t=>{const head=t.querySelector('tr');if(!head||!head.querySelector('th'))return;const names=[...head.children].map(c=>c.textContent.trim());
    t.classList.add('stack');t.querySelectorAll('tr').forEach((tr,i)=>{if(i===0){tr.classList.add('headrow');return;}[...tr.children].forEach((c,j)=>{if(!c.dataset.label&&names[j])c.dataset.label=names[j];});});};
  const all=()=>document.querySelectorAll('table').forEach(label);
  all();new MutationObserver(all).observe(document.body,{childList:true,subtree:true});
})();
