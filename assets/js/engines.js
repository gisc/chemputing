/* Interactive activity engines. Each takes (el, cfg, done) and calls done() when the learner succeeds. */
(function(){
const h=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs||{})){if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v);}for(const c of kids.flat()){if(c==null)continue;e.append(c.nodeType?c:document.createTextNode(c));}return e;};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const fb=(el,msg,kind)=>{el.className='feedback show '+kind;el.innerHTML=msg;};
const btn=(label,cls,on)=>h('button',{class:'btn sm '+(cls||''),type:'button',onclick:on},label);
/* localStorage can be blocked (private mode, school settings): activities must still work without it. */
const keep={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
/* Canvas that matches its on-screen size, so labels stay readable on phones and sharp on every screen.
   paint(ctx,W,H) is called again whenever the width changes. */
const sketch=(H,label,paint)=>{const cv=h('canvas',{class:'sim',role:'img','aria-label':label});cv.style.height=(H+5)+'px';
  const draw=()=>{const W=cv.clientWidth;if(!W)return;const r=window.devicePixelRatio||1;const w=Math.round(W*r),hh=Math.round(H*r);
    if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh;}const ctx=cv.getContext('2d');ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,W,H);ctx.lineWidth=1.5;ctx.strokeStyle='#24223f';ctx.fillStyle='#24223f';paint(ctx,W,H);};
  let last=0;new ResizeObserver(()=>{if(cv.clientWidth!==last){last=cv.clientWidth;draw();}}).observe(cv);
  return{cv,draw};};
const E={};

/* ---------- SORT (tap item, tap bin) ---------- */
E.sort=(el,c,done)=>{
  let sel=null;const pool=h('div',{class:'items','aria-label':'Things to sort'});const f=h('div',{class:'feedback'});
  const bins=h('div',{class:'bins'});
  const binEls={};
  c.bins.forEach(b=>{const be=h('div',{class:'bin',role:'button',tabindex:0,'aria-label':'Put in '+b.label},h('div',{class:'lbl'},b.emoji+' '+b.label),h('div',{class:'items'}));
    const drop=()=>{if(!sel)return;const ok=sel.dataset.bin===b.id;sel.classList.remove('sel');
      if(ok){sel.classList.add('right');be.querySelector('.items').append(sel);sel.onclick=null;sel=null;fb(f,'✅ Yes! '+b.label+'.','good');check();}
      else{sel.classList.add('wrong');const s=sel;setTimeout(()=>s.classList.remove('wrong'),700);fb(f,'🤔 Not quite. Is it hard and keeps its shape? Does it pour? Does it spread out to fill the space?','bad');sel=null;}
      Object.values(binEls).forEach(x=>x.classList.remove('hint'));};
    be.onclick=drop;be.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();drop();}};binEls[b.id]=be;bins.append(be);});
  shuffle(c.items).forEach(([e,t,b])=>{const it=h('button',{class:'item',type:'button','data-bin':b},h('span',{class:'e'},e),t);
    it.onclick=()=>{pool.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));sel=it;it.classList.add('sel');Object.values(binEls).forEach(x=>x.classList.add('hint'));};pool.append(it);});
  const check=()=>{if(!pool.querySelector('.item')){fb(f,'🎉 All sorted! You are a matter detective.','good');done();}};
  el.append(pool,bins,f);
};

/* ---------- SEQUENCE ---------- */
E.sequence=(el,c,done)=>{
  let order=shuffle(c.steps);if(order.join()==c.steps.join())order.reverse();
  const ol=h('ol',{class:'seq'});const f=h('div',{class:'feedback'});
  const move=(i,d)=>{const j=i+d;if(j<0||j>=order.length)return;[order[i],order[j]]=[order[j],order[i]];draw();ol.children[j].querySelectorAll('button')[d<0?0:1].focus();};
  const draw=()=>{ol.innerHTML='';order.forEach((s,i)=>{ol.append(h('li',{},h('span',{},s),
    h('button',{type:'button','aria-label':'Move up: '+s,onclick:()=>move(i,-1)},'⬆'),
    h('button',{type:'button','aria-label':'Move down: '+s,onclick:()=>move(i,1)},'⬇')));});};
  draw();
  el.append(ol,h('div',{class:'row'},btn('Check my order','green',()=>{const n=order.filter((s,i)=>s===c.steps[i]).length;
    if(n===order.length){fb(f,'🎉 Perfect order! That is an algorithm: clear steps in the right sequence.','good');done();}
    else fb(f,`${n} of ${order.length} steps are in the right place. What has to happen first?`,'bad');})),f);
};

/* ---------- ROBOT GRID ---------- */
E.robot=(el,c,done)=>{
  const N=c.size;let prog=[];let busy=false;
  const key=(r,col)=>r+','+col;const walls=new Set(c.walls.map(([r,q])=>key(r,q)));const haz=new Set(c.hazards.map(([r,q])=>key(r,q)));
  const board=h('div',{class:'gridboard',style:`grid-template-columns:repeat(${N},1fr)`});
  const cells=[];for(let r=0;r<N;r++)for(let q=0;q<N;q++){const d=h('div',{});if(walls.has(key(r,q))){d.className='wall';d.textContent='🪴';}if(haz.has(key(r,q)))d.textContent='🔥';if(r===c.goal[0]&&q===c.goal[1])d.textContent=c.goalEmoji;cells.push(d);board.append(d);}
  const base=cells.map(d=>d.textContent);
  const put=(r,q)=>{cells.forEach((d,i)=>d.textContent=base[i]);cells[r*N+q].textContent=c.robot;};
  put(...c.start);
  const cmds=h('div',{class:'cmds','aria-label':'Program'});const f=h('div',{class:'feedback'});
  const drawCmds=()=>{cmds.innerHTML='';if(!prog.length)cmds.append(h('span',{class:'note',style:'border:none;background:none;font-size:.9rem'},'Your program is empty. Tap arrows below.'));prog.forEach((p,i)=>cmds.append(h('button',{type:'button',title:'Tap to remove','aria-label':`Step ${i+1} ${p}, tap to remove`,onclick:()=>{if(!busy){prog.splice(i,1);drawCmds();}}},p)));};
  drawCmds();
  const D={'⬆️':[-1,0],'⬇️':[1,0],'⬅️':[0,-1],'➡️':[0,1]};
  const pad=h('div',{class:'row'},...Object.keys(D).map(k=>btn(k,'white',()=>{if(!busy&&prog.length<20){prog.push(k);drawCmds();}})),
    btn('▶ Run','green',async()=>{if(busy)return;busy=true;let [r,q]=c.start;put(r,q);
      for(let i=0;i<prog.length;i++){cmds.children[i]?.classList.add('run');await new Promise(z=>setTimeout(z,420));
        const [dr,dq]=D[prog[i]];const nr=r+dr,nq=q+dq;
        if(nr<0||nq<0||nr>=N||nq>=N||walls.has(key(nr,nq))){fb(f,`🙈 Bump! Step ${i+1} hits a wall or edge. Debug that step.`,'bad');busy=false;return;}
        r=nr;q=nq;put(r,q);
        if(haz.has(key(r,q))){fb(f,`🔥 Ouch! Step ${i+1} goes onto the hot stove. Robots need safe instructions!`,'bad');busy=false;return;}}
      if(r===c.goal[0]&&q===c.goal[1]){fb(f,`🎉 Robo reached the fridge in ${prog.length} steps! `+(prog.length<=8?'That is the shortest path!':'Can you find a shorter program?'),'good');done();}
      else fb(f,'Robo stopped before the fridge. Add more steps.','info');busy=false;}),
    btn('↺ Clear','pink',()=>{if(!busy){prog=[];drawCmds();put(...c.start);f.className='feedback';}}));
  el.append(board,cmds,pad,f);
};

/* ---------- TEACH (nearest neighbour on categorical features) ---------- */
E.teach=(el,c,done)=>{
  const chosen=new Set();const f=h('div',{class:'feedback'});
  const pool=h('div',{class:'items'});
  c.train.forEach((t,i)=>{const it=h('button',{class:'item',type:'button','aria-pressed':'false'},h('span',{class:'e'},t[0]),t[1]);
    it.onclick=()=>{chosen.has(i)?chosen.delete(i):chosen.add(i);it.classList.toggle('sel');it.setAttribute('aria-pressed',chosen.has(i));};pool.append(it);});
  const res=h('div',{class:'items'});
  const test=()=>{res.innerHTML='';if(!chosen.size){fb(f,'Pick at least one example to teach Robo first!','info');return;}
    let right=0;c.test.forEach(([e,lab,ft])=>{let best=null,bs=-1;
      [...chosen].forEach(i=>{const tr=c.train[i];const s=c.features.reduce((a,k)=>a+(tr[2][k]===ft[k]?1:0),0);if(s>bs){bs=s;best=tr[1];}});
      const ok=best===lab;if(ok)right++;res.append(h('span',{class:'item '+(ok?'right':'wrong')},h('span',{class:'e'},e),'Robo says: '+best+(ok?' ✅':' ❌')));});
    if(right===c.test.length){fb(f,`🎉 Robo got all ${right} right! More varied examples made Robo smarter.`,'good');done();}
    else fb(f,`Robo got ${right} of ${c.test.length} right. Robo only knows what you taught it. Which fruits has it never seen?`,'bad');};
  el.append(h('p',{class:'note'},'Robo looks at colour, shape and size. Tap examples to teach:'),pool,h('div',{class:'row',style:'margin-top:8px'},btn('🧪 Test Robo','green',test)),res,f);
};

/* ---------- CHAIN (blockchain: kid emoji or real SHA-256 with mining) ---------- */
E.chain=(el,c,done)=>{
  const kid=c.mode==='kid';const EM=['🐱','🐶','🦊','🐼','🐸','🐵','🐧','🦁','🐨','🐯','🐰','🐙','🦄','🐝','🐢','🦋'];
  const sha=async s=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');};
  const kidHash=s=>{let x=7;for(const ch of s)x=(x*31+ch.codePointAt(0))%65521;return EM[x%16]+EM[(x>>4)%16]+EM[(x>>8)%16];};
  const DIFF='00',ROOT=kid?'⭐':'0'.repeat(64);
  const blocks=[],cards=[];let tampered=false,run=0;
  const wrap=h('div',{class:'blocks'});const f=h('div',{class:'feedback','aria-live':'polite'});
  const calc=async b=>kid?kidHash(b.data+b.prev):await sha(b.i+b.prev+b.data+b.nonce);
  const mine=async b=>{if(kid){b.hash=await calc(b);return;}b.nonce=0;while(true){const hs=await calc(b);if(hs.startsWith(DIFF)){b.hash=hs;return;}b.nonce++;}};
  const short=x=>kid?x:x.slice(0,18)+'…';
  const addCard=b=>{const title=h('b',{}),prev=h('div',{class:'h'}),nonce=kid?null:h('div',{class:'h'}),hash=h('div',{class:'h'});
    const inp=h('textarea',{rows:1,'aria-label':(kid?'Link ':'Block ')+(b.i+1)+' record'});inp.value=b.data;
    inp.oninput=()=>{b.data=inp.value;tampered=true;refresh();};
    const fix=kid?null:btn('⛏ Re-mine','sky',async()=>{fix.disabled=true;for(let k=b.i;k<blocks.length;k++){blocks[k].prev=k?blocks[k-1].hash:ROOT;await mine(blocks[k]);}fix.disabled=false;refresh();});
    const card=h('div',{class:'block'},title,inp,prev,nonce,hash,fix);
    if(b.i>0)wrap.append(h('div',{class:'chainlink','aria-hidden':'true'},'⬇🔗'));wrap.append(card);cards.push({card,title,prev,nonce,hash,fix});};
  // Cards are updated in place, so typing never loses the cursor. A newer refresh cancels an older one.
  const refresh=async()=>{const me=++run;const now=[];for(const b of blocks)now.push(await calc(b));if(me!==run)return;
    let ok=true,prevHash=ROOT;
    blocks.forEach((b,i)=>{const valid=ok&&now[i]===b.hash&&b.prev===prevHash;if(!valid)ok=false;const k=cards[i];
      k.card.classList.toggle('broken',!valid);k.title.textContent=(kid?'Link ':'Block #')+(i+1)+(valid?' ✅':' ⚠️ broken');
      k.prev.textContent=(kid?'Link before: ':'prev: ')+short(b.prev);if(k.nonce)k.nonce.textContent='nonce: '+b.nonce;
      k.hash.textContent=(kid?'Fingerprint: ':'hash: ')+short(now[i]);if(k.fix)k.fix.style.display=valid?'none':'';prevHash=b.hash;});
    if(!ok&&tampered)fb(f,kid?'😮 The fingerprints no longer match! Everyone can see that an old link was changed. That is how a chain keeps records honest. Can you type the old words back to mend it?':'⚠️ Tampering detected: the hash changed, so this block and every block after it no longer link. Press Re-mine to see how a cheater would try to cover it up.','bad');
    else if(ok&&tampered)fb(f,kid?'✅ The chain is mended. The fingerprints match again.':'✅ This copy looks valid again. But in a real network thousands of other computers hold the original chain, so your re-mined copy would not match theirs and would be rejected.','good');
    if(blocks.length>c.start.length&&tampered)done();};
  const newData=h('input',{type:'text','aria-label':'New record',placeholder:kid?'e.g. Thu: 6 bottles':'New record…',style:'flex:1;min-width:180px'});
  const label=kid?'➕ Add link':'⛏ Mine new block';
  const add=btn(label,'green',async()=>{const d=newData.value.trim()||(kid?'Thu: 6 bottles':c.next||'Recycled bottles sold to school canteen');add.disabled=true;add.textContent=kid?'Adding…':'Mining…';
    const t0=performance.now();const b={i:blocks.length,data:d,prev:blocks[blocks.length-1].hash,nonce:0};await mine(b);blocks.push(b);addCard(b);add.disabled=false;add.textContent=label;newData.value='';
    await refresh();if(!tampered)fb(f,kid?'🔗 Link added! Now try changing an OLD link’s words.':`⛏ Mined! Found nonce ${b.nonce} after ${b.nonce+1} tries in ${Math.round(performance.now()-t0)} ms. Now try tampering with an old block.`,'info');});
  add.disabled=true;
  el.append(h('div',{class:'row'},newData,add),wrap,f);
  (async()=>{let prev=ROOT;for(let i=0;i<c.start.length;i++){const b={i,data:c.start[i],prev,nonce:0};await mine(b);blocks.push(b);addCard(b);prev=b.hash;}add.disabled=false;refresh();})();
};

/* ---------- INDICATOR (red cabbage pH) ---------- */
const phColor=p=>{const stops=[[1,[220,40,70]],[3,[236,80,140]],[5,[170,80,170]],[7,[120,80,170]],[8,[70,90,190]],[9,[40,140,170]],[10,[60,170,100]],[12,[180,200,60]],[14,[230,210,60]]];
  for(let i=0;i<stops.length-1;i++){const[a,ca]=stops[i],[b,cb]=stops[i+1];if(p<=b){const t=Math.max(0,(p-a)/(b-a));return ca.map((v,j)=>Math.round(v+(cb[j]-v)*t));}}return stops[stops.length-1][1];};
E.indicator=(el,c,done)=>{
  const tested=new Set();const tbl=h('table',{class:'plain'},h('tr',{},h('th',{},'Liquid'),h('th',{},'My guess'),h('th',{},'Colour'),h('th',{},'RGB'),h('th',{},'Result')));
  const f=h('div',{class:'feedback'});let correct=0;
  const cups=h('div',{class:'cups'});
  c.liquids.forEach(([e,n,p])=>{const glass=h('div',{class:'glass'},h('i',{}));const cup=h('div',{class:'cup'},glass,h('div',{},e+' '+n));
    const sel=h('select',{'aria-label':'Guess for '+n},h('option',{value:''},'Guess…'),h('option',{value:'acid'},'Acid'),h('option',{value:'neutral'},'Neutral'),h('option',{value:'alkali'},'Alkali'));
    const pour=btn('Pour','sky',()=>{if(!sel.value){fb(f,'Make a prediction first. Scientists predict before they test!','info');return;}if(tested.has(n))return;tested.add(n);
      const rgb=phColor(p);glass.firstChild.style.background=`rgb(${rgb})`;const kind=p<6.5?'acid':p>7.5?'alkali':'neutral';if(kind===sel.value)correct++;
      tbl.append(h('tr',{},h('td',{},e+' '+n),h('td',{},sel.value),h('td',{},h('span',{style:`display:inline-block;width:28px;height:18px;border:2px solid #3d3229;border-radius:6px;background:rgb(${rgb})`})),h('td',{},`(${rgb.join(', ')})`),h('td',{},kind+(kind===sel.value?' ✅':' ❌'))));
      pour.disabled=true;sel.disabled=true;
      if(tested.size>=6){fb(f,`🎉 You tested ${tested.size} liquids and predicted ${correct} correctly. Notice the pattern: red or pink = acid, purple = close to neutral, blue, green or yellow = alkali. The numbers (R,G,B) let a computer spot that pattern too!`,'good');done();}
      else fb(f,`Tested ${tested.size}. Test at least 6 to find the pattern.`,'info');});
    cup.append(sel,pour);cups.append(cup);});
  el.append(cups,h('div',{class:'tablewrap'},tbl),f);
};

/* ---------- RULES (smart waterer simulation) ---------- */
E.rules=(el,c,done)=>{
  const th=h('input',{type:'range',min:5,max:80,value:60,'aria-label':'Water when moisture is below (percent)'});const sec=h('input',{type:'range',min:1,max:10,value:8,'aria-label':'Watering time in seconds'});
  const thl=h('b',{}),secl=h('b',{});const f=h('div',{class:'feedback','aria-live':'polite'});const code=h('div',{class:'console'});
  const upd=()=>{thl.textContent=th.value+'%';secl.textContent=sec.value+' s';code.textContent=`every morning:\n  moisture = read_sensor()\n  if moisture < ${th.value}:\n      pump_on(${sec.value} seconds)`;};
  th.oninput=sec.oninput=upd;upd();
  const weather=[0,0,1,0,0,0,1,1,0,0,0,0,1,0],TARGET=0.9;let hist=[];
  const {cv,draw}=sketch(236,'Bar chart of soil moisture over 14 days',(ctx,W)=>{
    const y=v=>206-v*1.7,step=(W-20)/14,bw=step*.68;
    ctx.fillStyle='rgba(18,181,160,.16)';ctx.fillRect(10,y(85),W-20,y(25)-y(85));ctx.font='700 12px Nunito';ctx.fillStyle='#24223f';ctx.fillText('happy zone 25–85%',14,y(85)-4);
    for(let i=0;i<14;i++){const x=10+i*step+(step-bw)/2;ctx.textAlign='center';ctx.font=Math.min(18,step*.7)+'px sans-serif';ctx.fillStyle='#24223f';ctx.fillText(weather[i]?'🌧':'☀️',x+bw/2,20);
      ctx.font='700 11px Nunito';ctx.fillText(i+1,x+bw/2,222);
      if(hist.length){const v=hist[i];ctx.fillStyle=v<25?'#ffb199':v>85?'#8fd8ff':'#12b5a0';ctx.fillRect(x,y(v),bw,v*1.7);ctx.strokeRect(x,y(v),bw,v*1.7);}}
    ctx.textAlign='left';ctx.beginPath();ctx.moveTo(10,206);ctx.lineTo(W-10,206);ctx.stroke();});
  const run=()=>{let m=50,water=0,dry=0,soggy=0;hist=[];const T=+th.value,S=+sec.value;
    for(let d=0;d<14;d++){if(weather[d])m+=30;m-=12;if(m<T){m+=S*5;water+=S*0.1;}m=Math.max(0,Math.min(100,m));if(m<25)dry++;else if(m>85)soggy++;hist.push(m);}
    draw();const happy=!dry&&!soggy,L=water.toFixed(1);const good=happy&&water<=TARGET+1e-9;
    const state=happy?'🌻 Happy plant every day':dry?`🥀 Too dry on ${dry} day${dry>1?'s':''}`+(soggy?` and too soggy on ${soggy}`:''):`💦 Too soggy on ${soggy} day${soggy>1?'s':''}`;
    fb(f,`${state} · water used ${L} L. `+(good?'🎉 You cared for the plant and saved water too!':happy?`Can you keep it this happy with ${TARGET} L or less? Does the plant need water when the soil is still damp?`:dry&&!soggy?'Water a little sooner, or for a little longer.':'The rain helps too! Try watering for a shorter time, or only when the soil is drier.'),good?'good':happy?'info':'bad');if(good)done();};
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'IF moisture below ',thl),th),h('div',{class:'ctrl'},h('label',{},'THEN water for ',secl),sec)),code,h('div',{class:'row',style:'margin:8px 0'},btn('▶ Run 14 days','green',run)),cv,f);
};

/* ---------- TREE (decision tree) ---------- */
E.tree=(el,c,done)=>{
  const Q=Object.fromEntries(c.questions);const opts=()=>[h('option',{value:''},'— choose —'),...c.questions.map(([k,t])=>h('option',{value:k},t))];
  const root=h('select',{'aria-label':'First question'},...opts());const yes=h('select',{'aria-label':'Question if yes'},...opts());const no=h('select',{'aria-label':'Question if no'},...opts());
  const out=h('div',{class:'bins'});const f=h('div',{class:'feedback'});
  const leafAssign=(items)=>{const cnt={};items.forEach(i=>cnt[i[2]]=(cnt[i[2]]||0)+1);return Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]?.[0];};
  const run=()=>{if(!root.value){fb(f,'Choose a first question.','info');return;}out.innerHTML='';let right=0;
    const leaves=[];const split=(items,q)=>[items.filter(i=>i[3][q]),items.filter(i=>!i[3][q])];
    const [Y,N]=split(c.items,root.value);
    [[Y,yes.value,'Yes'],[N,no.value,'No']].forEach(([set,q,lab])=>{if(q){const[a,b]=split(set,q);leaves.push([a,`${lab} → ${Q[q]} Yes`],[b,`${lab} → ${Q[q]} No`]);}else leaves.push([set,lab]);});
    leaves.forEach(([set,path])=>{const bin=leafAssign(set);const box=h('div',{class:'bin'},h('div',{class:'lbl'},path),h('div',{class:'note'},bin?'→ '+c.bins[bin]:'(empty)'),h('div',{class:'items'},...set.map(i=>{const ok=i[2]===bin;if(ok)right++;return h('span',{class:'item '+(ok?'right':'wrong')},h('span',{class:'e'},i[0]),i[1]);})));out.append(box);});
    if(right===c.items.length){fb(f,'🎉 Every item sorted correctly with just a few yes/no questions. Many AI systems decide this way: a decision tree!','good');done();}
    else fb(f,`${right} of ${c.items.length} sorted correctly. Which two materials are still mixed up? Which question separates them?`,'bad');};
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'1st question'),root)),h('div',{class:'row',style:'margin-top:8px'},h('div',{class:'ctrl'},h('label',{},'If YES, then ask…'),yes),h('div',{class:'ctrl'},h('label',{},'If NO, then ask…'),no)),h('div',{class:'row',style:'margin-top:10px'},btn('▶ Sort the items','green',run)),out,f);
};

/* ---------- COIN (classical vs quantum coin) ---------- */
E.coin=(el,c,done)=>{
  const coin=h('div',{class:'coin'},'H');const f=h('div',{class:'feedback','aria-live':'polite'});let mode='flip',counts=[0,0];const twice=new Set();
  const bars=[0,1].map(()=>h('div',{style:'height:2px'},h('span',{},'0')));const hist=h('div',{class:'hist'},...bars);
  const drawH=()=>{const tot=counts[0]+counts[1]||1;counts.forEach((v,i)=>{bars[i].style.height=(v/tot*110+2)+'px';bars[i].firstChild.textContent=v;});};
  const info=h('p',{class:'note'});
  const tabs=[btn('🪙 Ordinary coin','white',()=>setMode('flip')),btn('✨ Quantum coin','white',()=>setMode('quantum'))];
  const setMode=m=>{mode=m;counts=[0,0];drawH();coin.classList.remove('spin');coin.textContent='H';tabs.forEach((t,i)=>{const on=(i===1)===(m==='quantum');t.classList.toggle('pink',on);t.classList.toggle('white',!on);t.setAttribute('aria-pressed',on);});f.className='feedback';
    info.innerHTML=m==='flip'?'<b>Ordinary coin (a bit):</b> while it spins it is always really one side or the other. We just cannot see which.':'<b>Quantum coin (a qubit):</b> while it spins it is in a <i>superposition</i>, a special mix of H and T. When you look (measure), it becomes just one of them.';};
  const once=()=>Math.random()<.5?0:1;
  const spin=btn('🌀 Spin','lav',()=>{coin.classList.add('spin');coin.textContent=mode==='flip'?'?':'H+T';});
  const look=btn('👀 Look','sky',()=>{if(!coin.classList.contains('spin')){fb(f,'Spin the coin first, then look.','info');return;}const r=once();coin.classList.remove('spin');coin.textContent='HT'[r];counts[r]++;drawH();});
  const many=btn('Spin once ×100','green',()=>{coin.classList.remove('spin');counts=[0,0];for(let i=0;i<100;i++)counts[once()]++;drawH();
    fb(f,`${counts[0]} heads and ${counts[1]} tails: about half and half. Both coins do this, so one spin cannot tell them apart. Now try “Spin twice ×100” on each coin.`,'info');});
  // A quantum spin is a Hadamard gate: applied twice without looking in between, it always returns to the starting side.
  const two=btn('Spin twice ×100','pink',()=>{coin.classList.remove('spin');counts=[0,0];for(let i=0;i<100;i++)counts[mode==='quantum'?0:once()]++;drawH();twice.add(mode);
    const both=twice.size===2;
    fb(f,(mode==='quantum'?'🤯 Heads every single time! The second quantum spin undoes the first, because the mix is real and its parts can cancel out. ':`${counts[0]} heads and ${counts[1]} tails. Spinning an ordinary coin again just mixes it up again. `)+(both?'🎉 You found the test that tells a quantum coin from an ordinary one!':'Now do the same with the other coin.'),both?'good':'info');if(both)done();});
  el.append(h('div',{class:'row'},...tabs),info,coin,h('div',{class:'row',style:'justify-content:center'},spin,look),h('div',{class:'row',style:'justify-content:center;margin-top:10px'},many,two),hist,h('div',{class:'histlbl'},h('span',{},'Heads (0)'),h('span',{},'Tails (1)')),f,
    h('p',{class:'note'},'Both coins start heads up. “Spin twice” means two spins without peeking in between.'));
  setMode('flip');
};

/* ---------- MOLECULE BUILDER ---------- */
E.molecule=(el,c,done)=>{
  const A={H:{v:1,col:'#ffffff',n:'hydrogen'},C:{v:4,col:'#b5b3c4',n:'carbon'},N:{v:3,col:'#9fc2f0',n:'nitrogen'},O:{v:2,col:'#f39a8f',n:'oxygen'}};
  // Flat drawings: atoms [symbol,x,y] and bonds [from,to,order]
  const SHAPE={H2O:{a:[['O',90,40],['H',50,75],['H',130,75]],b:[[0,1,1],[0,2,1]]},CO2:{a:[['C',90,55],['O',30,55],['O',150,55]],b:[[0,1,2],[0,2,2]]},
    CH4:{a:[['C',90,60],['H',90,16],['H',90,104],['H',42,60],['H',138,60]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]]},NH3:{a:[['N',90,42],['H',45,72],['H',135,72],['H',90,94]],b:[[0,1,1],[0,2,1],[0,3,1]]},
    C2H6O:{a:[['C',70,60],['C',120,60],['O',170,60],['H',70,16],['H',70,104],['H',24,60],['H',120,16],['H',120,104],['H',212,60]],b:[[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[1,6,1],[1,7,1],[2,8,1]]},O2:{a:[['O',60,55],['O',125,55]],b:[[0,1,2]]}};
  const picture=t=>{const m=SHAPE[t.formula];if(!m)return'';const w=Math.max(...m.a.map(a=>a[1]))+28;let s=`<svg viewBox="0 0 ${w} 120" width="${w}" height="120" style="display:block;max-width:100%;margin-top:6px" role="img" aria-label="${t.name} drawn with its bonds">`;
    m.b.forEach(([i,j,o])=>{const[,x1,y1]=m.a[i],[,x2,y2]=m.a[j];const L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L*4,ny=(x2-x1)/L*4;(o===2?[-1,1]:[0]).forEach(k=>s+=`<line x1="${x1+nx*k}" y1="${y1+ny*k}" x2="${x2+nx*k}" y2="${y2+ny*k}" stroke="#24223f" stroke-width="3"/>`);});
    m.a.forEach(([k,x,y])=>s+=`<circle cx="${x}" cy="${y}" r="${k==='H'?13:18}" fill="${A[k].col}" stroke="#24223f" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-weight="800" font-size="14" fill="#24223f">${k}</text>`);return s+'</svg>';};
  const sub=x=>x.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  let ti=0,tray={};const solved=new Set();
  const title=h('h5',{class:'target'});const trayEl=h('div',{class:'tray'});const f=h('div',{class:'feedback','aria-live':'polite'});const info=h('div',{class:'note'});const count=h('span',{},'0');
  const formula=t=>['C','N','H','O'].filter(k=>t[k]).map(k=>k+(t[k]>1?t[k]:'')).join('')||'(empty)';
  const draw=()=>{const t=c.targets[ti];title.textContent=`Target ${ti+1} of ${c.targets.length}: ${t.name} (${sub(t.formula)})${solved.has(ti)?' ✅':''}`;
    trayEl.innerHTML='';Object.entries(tray).forEach(([k,n])=>{for(let i=0;i<n;i++)trayEl.append(h('button',{type:'button',class:'atom',style:`background:${A[k].col}`,title:'Tap to remove','aria-label':'Remove one '+A[k].n,onclick:()=>{tray[k]--;if(!tray[k])delete tray[k];draw();}},k));});
    const hands=Object.entries(tray).reduce((s,[k,n])=>s+A[k].v*n,0);
    info.textContent=`Your formula: ${sub(formula(tray))} · bonding “hands”: ${hands}`+(hands%2?'. One hand has no partner yet!':hands?'. Every hand can hold another.':'');};
  const palette=h('div',{class:'atoms'},...Object.entries(A).map(([k,a])=>h('button',{class:'atom',type:'button',style:`background:${a.col}`,'aria-label':`Add ${a.n}, ${a.v} bond${a.v>1?'s':''}`,onclick:()=>{if(Object.values(tray).reduce((x,y)=>x+y,0)<16){tray[k]=(tray[k]||0)+1;draw();}}},k,h('small',{},a.v))));
  const check=()=>{const t=c.targets[ti];const keys=Object.keys({...t.atoms,...tray});const off=keys.filter(k=>(t.atoms[k]||0)!==(tray[k]||0));
    if(!off.length){solved.add(ti);count.textContent=solved.size;draw();fb(f,`🎉 ${t.name}! Computers write ${sub(t.formula)} in SMILES as <code>${t.smiles}</code>. ${t.note}${picture(t)}`,'good');if(solved.size>=3)done();}
    else fb(f,`Not yet. Read the formula ${sub(t.formula)} again: the small number tells you how many of the atom before it. `+off.map(k=>`${(tray[k]||0)>(t.atoms[k]||0)?'Too many':'Not enough'} ${A[k].n}.`).join(' '),'bad');};
  el.append(title,palette,trayEl,info,h('div',{class:'row',style:'margin-top:8px'},btn('✔ Check','green',check),btn('↺ Clear','pink',()=>{tray={};draw();}),btn('Next target ➜','sky',()=>{ti=(ti+1)%c.targets.length;tray={};f.className='feedback';draw();})),h('p',{class:'note'},'Build at least 3 molecules to complete this activity. Solved: ',count),f);draw();
};

/* ---------- CODE LAB (JS) ---------- */
const CHECKS={
  air:(api,out)=>{const r1=api.checkAir([10,20,30]);const r2=api.checkAir([60,70,80]);
    if(/unhealthy/i.test(String(r1)))return 'Clean air with an average of 20 came out as “Unhealthy”. Check your IF condition.';
    if(!/healthy/i.test(String(r1))||!/unhealthy/i.test(String(r2)))return 'checkAir should return "Healthy…" for low averages and "Unhealthy…" for averages above 55.';
    if(!out.some(l=>/Average:\s*32(\.\d+)?\b/.test(l)))return 'Your function works! Now make the first console.log show the real average (it should be 32.25).';return null;},
  titre:(api,out)=>{const v=api.concordantAverage([24.10,24.05,25.40,24.15,24.00,24.10]);if(Math.abs(v-24.08)>0.006)return `concordantAverage returned ${v}. Expected 24.08 (25.40 should be left out).`;
    const v2=api.concordantAverage([10.00,10.10,9.95,11.00]);if(Math.abs(v2-10.02)>0.006)return 'Works on the class data, but check it handles another data set: [10.00, 10.10, 9.95, 11.00] → 10.02.';return null;}
};
E.code=(el,c,done)=>{
  const ta=h('textarea',{class:'codebox',spellcheck:'false','aria-label':'Code editor'});ta.value=keep.get('chemputing.code.'+c.check)||c.starter;
  ta.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end');}});
  const con=h('div',{class:'console'},'Output will appear here.');const f=h('div',{class:'feedback'});
  const run=()=>{keep.set('chemputing.code.'+c.check,ta.value);const out=[];const log=(...a)=>out.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));
    try{const fn=new Function('console',ta.value+`\n;return {${c.tests}: typeof ${c.tests}!=='undefined'?${c.tests}:null};`);const api=fn({log});con.textContent=out.join('\n')||'(no output)';
      const err=CHECKS[c.check](api,out);if(err)fb(f,'🧐 '+err,'bad');else{fb(f,'🎉 All tests pass! You turned a messy problem into clear steps.','good');done();}}
    catch(e){con.textContent='Error: '+e.message;fb(f,'🐞 There is a bug. Read the error message: it tells you the line and problem.','bad');}};
  el.append(ta,h('div',{class:'row',style:'margin-top:8px'},btn('▶ Run & test','green',run),btn('↺ Reset code','pink',()=>{ta.value=c.starter;keep.del('chemputing.code.'+c.check);})),con,f,
    h('p',{class:'note'},'This lab uses JavaScript so it runs in any browser. The same logic in Python uses for-loops, if/else and len() in the same way.'));
};

/* ---------- BOUNDARY (density threshold classifier) ---------- */
E.boundary=(el,c,done)=>{
  const P={PP:[0.90,0.91],PE:[0.92,0.96],PS:[1.04,1.06],PET:[1.37,1.40],PVC:[1.38,1.41]},COL={PP:'#ffd95e',PE:'#8ee8c5',PS:'#c3b4ff',PET:'#8fd8ff',PVC:'#ffb3cf'};
  const pts=[];Object.entries(P).forEach(([k,[a,b]])=>{for(let i=0;i<6;i++)pts.push({k,d:a+Math.random()*(b-a),y:34+i*24+Math.random()*8});});
  pts.push({k:'PET',d:0.98,y:100,odd:true});
  let salty=false;const passed=new Set();const sl=h('input',{type:'range',min:0.85,max:1.45,step:0.005,value:1.32,'aria-label':'Density threshold'});const lab=h('b',{});
  const f=h('div',{class:'feedback','aria-live':'polite'});const sc=h('div',{class:'score'});
  const liquid=()=>salty?1.2:1.0;
  const {cv,draw}=sketch(236,'Plastic flakes placed by density, with your threshold line',(ctx,W)=>{const t=+sl.value,L=liquid();const X=d=>16+(d-0.85)/0.6*(W-32);
    ctx.fillStyle='rgba(143,216,255,.28)';ctx.fillRect(0,0,X(L),200);ctx.fillStyle='#1d5f86';ctx.font='700 12px Nunito';ctx.fillText('really floats',6,196);
    pts.forEach(p=>{const ok=(p.d<L)===(p.d<t);ctx.beginPath();ctx.arc(X(p.d),p.y,8,0,7);ctx.fillStyle=COL[p.k];ctx.fill();ctx.lineWidth=ok?1.5:4;ctx.strokeStyle=ok?'#24223f':'#e5484d';ctx.stroke();
      if(p.odd){ctx.fillStyle='#24223f';ctx.font='700 12px Nunito';ctx.fillText('PET?',X(p.d)-12,p.y+22);}});
    ctx.strokeStyle='#e0483c';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(X(t),0);ctx.lineTo(X(t),200);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#24223f';ctx.font='700 13px Nunito';ctx.textAlign='right';ctx.fillText('◀ floats',X(t)-6,15);ctx.textAlign='left';ctx.fillText('sinks ▶',X(t)+6,15);
    ctx.font='12px Nunito';ctx.textAlign='center';[0.9,1.0,1.1,1.2,1.3,1.4].forEach(d=>ctx.fillText(d.toFixed(1),X(d),216));ctx.fillText('density (g/cm³)',W/2,232);ctx.textAlign='left';});
  const score=()=>{const t=+sl.value,L=liquid();const right=pts.filter(p=>(p.d<L)===(p.d<t)).length;lab.textContent=t.toFixed(2)+' g/cm³';sc.textContent=`Accuracy in ${salty?'very salty water (1.2 g/cm³)':'fresh water (1.0 g/cm³)'}: ${Math.round(right/pts.length*100)}% (${right}/${pts.length})`;return right===pts.length;};
  const upd=()=>{score();draw();};sl.oninput=upd;
  const legend=h('div',{class:'chips'},...Object.entries(COL).map(([k,v])=>h('span',{class:'chip',style:'background:'+v},k)));
  const chk=()=>{if(score()){passed.add(salty);
      if(passed.size===2){fb(f,'🎉 Both sorted! In salty water the best line moves right, because the liquid is denser and PS now floats. Same machine, new situation: the model must be re-tuned. Look at the flake marked “PET?” too. Real PET sinks in fresh water, but this one floats, so its label is probably wrong. Real data is messy!','good');done();}
      else fb(f,`✅ Every flake is on the correct side. Now switch to ${salty?'fresh':'salty'} water. Does your line still work?`,'info');}
    else fb(f,'Flakes with a thick red ring are on the wrong side. Put the line at the density of the liquid: lighter things float, denser things sink.','bad');};
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'Threshold: ',lab),sl),btn('🧂 Switch fresh / salty water','sky',()=>{salty=!salty;f.className='feedback';upd();}),btn('✔ Check','green',chk)),legend,cv,sc,f);upd();
};

/* ---------- PARTICLES (collision theory sim) ---------- */
E.particles=(el,c,done)=>{
  const H=280,TEST=5,DT=1/60;let W=600;
  const T=h('input',{type:'range',min:1,max:10,value:3,'aria-label':'Temperature'});const C=h('input',{type:'range',min:8,max:40,step:4,value:20,'aria-label':'Concentration'});const cat=h('input',{type:'checkbox'});
  const rate=h('div',{class:'score'});const f=h('div',{class:'feedback','aria-live':'polite'});let P=[],made=0,hits=0,time=0,logged=false,specks=[];const log=[];
  const table=h('table',{class:'plain'});
  const reset=()=>{P=[];const n=+C.value;for(let i=0;i<n*2;i++)P.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*7,k:i%2,cd:0});made=hits=time=0;logged=false;};
  // Chance that a collision reacts = exp(-activation energy / temperature), the idea behind the Arrhenius equation.
  const step=()=>{time+=DT;const v=1.3*Math.sqrt(+T.value),chance=Math.exp(-(cat.checked?5:9)/+T.value);
    for(const p of P){p.x+=Math.cos(p.a)*v;p.y+=Math.sin(p.a)*v;if(p.x<6||p.x>W-6)p.a=Math.PI-p.a;if(p.y<6||p.y>H-6)p.a=-p.a;p.x=Math.max(6,Math.min(W-6,p.x));p.y=Math.max(6,Math.min(H-6,p.y));if(p.cd)p.cd--;}
    const add=[];for(let i=0;i<P.length;i++){const a=P[i];if(a.k===2||a.gone||a.cd)continue;for(let j=i+1;j<P.length;j++){const b=P[j];if(b.gone||b.cd||a.k+b.k!==1)continue;const dx=a.x-b.x,dy=a.y-b.y;if(dx*dx+dy*dy<144){if(!logged)hits++;
        if(Math.random()<chance){a.gone=b.gone=true;if(!logged)made++;add.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,a:Math.random()*7,k:2,cd:0});}else{const t=Math.atan2(dy,dx);a.a=t;b.a=t+Math.PI;a.cd=b.cd=12;}break;}}}
    if(add.length)P=P.filter(p=>!p.gone).concat(add);
    if(time>=TEST&&!logged){logged=true;record();}};
  const record=()=>{const r={T:+T.value,C:+C.value,cat:cat.checked,made};const same=log.findIndex(x=>x.T===r.T&&x.C===r.C&&x.cat===r.cat);if(same>=0)log.splice(same,1);log.push(r);if(log.length>6)log.shift();
    table.innerHTML='';table.append(h('tr',{},...['Temperature','Concentration','Catalyst',`Products in ${TEST} s`].map(x=>h('th',{},x))),...log.map(x=>h('tr',{},h('td',{},x.T),h('td',{},x.C),h('td',{},x.cat?'yes':'no'),h('td',{},h('b',{},x.made)))));
    const diff=(a,b)=>(a.T!==b.T)+(a.C!==b.C)+(a.cat!==b.cat);const fair=log.some((a,i)=>log.some((b,j)=>j>i&&diff(a,b)===1));
    if(log.length>=3&&fair){fb(f,'🎉 You ran a fair comparison! Hotter particles move faster and more of their collisions have enough energy. Higher concentration means more collisions. A catalyst lowers the energy needed. Results wobble a little each time because collisions are random, so scientists repeat their tests.','good');done();}
    else fb(f,log.length<3?`Result ${log.length} saved. Change ONE thing, then watch another ${TEST} seconds.`:'For a fair test, compare two runs where only ONE thing is different.','info');};
  const {cv,draw}=sketch(H,'Moving particles that react when they collide',(ctx,w)=>{if(w!==W){P.forEach(p=>p.x*=w/W);W=w;specks=Array.from({length:Math.round(w/9)},()=>[Math.random(),Math.random()]);}
    if(cat.checked){ctx.fillStyle='#e8b400';specks.forEach(([x,y])=>ctx.fillRect(x*W,y*H,4,4));}
    P.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,p.k===2?8:6,0,7);ctx.fillStyle=['#ff6f61','#4ea9ec','#1fbf83'][p.k];ctx.fill();ctx.stroke();});
    rate.textContent=`Products: ${made} · collisions: ${hits} · `+(logged?'result saved ✔':`timing ${Math.min(time,TEST).toFixed(1)} / ${TEST} s`);});
  [T,C,cat].forEach(x=>x.addEventListener('input',reset));reset();
  // Fixed time steps: the reaction runs at the same speed on 60 Hz and 120 Hz screens, and pauses when out of view.
  let on=false,last=0,acc=0;const loop=now=>{if(!on)return;acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=DT){step();acc-=DT;}draw();requestAnimationFrame(loop);};
  new IntersectionObserver(([e])=>{const v=e.isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(loop);}else if(!v)on=false;}).observe(cv);
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'🌡 Temperature (cool → hot)'),T),h('div',{class:'ctrl'},h('label',{},'🧪 Concentration (few → many)'),C),h('label',{style:'font-weight:800'},cat,' ⚙️ Catalyst'),btn('↺ Run again','pink',reset)),cv,rate,
    h('p',{class:'note'},`🔴 + 🔵 → 🟢 only if they collide with enough energy (the activation energy). Each run is timed for ${TEST} seconds and saved in the table.`),table,f);
};

/* ---------- KNN (water safety classifier) ---------- */
E.knn=(el,c,done)=>{
  const H=300;let label=1,pts=[],K=3;const f=h('div',{class:'feedback','aria-live':'polite'});const sc=h('div',{class:'score'});
  const truth=(ph,tu)=>ph>=6.5&&ph<=8.5&&tu<=4?1:0;
  const sample=l=>{for(;;){const ph=1+Math.random()*13,tu=Math.random()*10;if(truth(ph,tu)===l)return{ph,tu,l};}};
  const fair=()=>{pts=[];for(let i=0;i<14;i++)pts.push(sample(1));for(let i=0;i<26;i++)pts.push(sample(0));};
  const biased=()=>{pts=[];for(let i=0;i<24;i++){const ph=6.5+Math.random()*2,tu=Math.random()*3;pts.push({ph,tu,l:1});}for(let i=0;i<3;i++)pts.push({ph:3+Math.random(),tu:8+Math.random(),l:0});};
  const predict=(ph,tu)=>{if(pts.length<K)return null;const d=pts.map(p=>[((p.ph-ph)/13)**2+((p.tu-tu)/10)**2,p.l]).sort((a,b)=>a[0]-b[0]).slice(0,K);return d.filter(x=>x[1]).length>K/2?1:0;};
  const L=34,R=12,B=36,Tp=12;let W=600;const X=ph=>L+(ph-1)/13*(W-L-R),Y=tu=>H-B-tu/10*(H-B-Tp),iX=x=>(x-L)/(W-L-R)*13+1,iY=y=>(H-B-y)/(H-B-Tp)*10;
  const {cv,draw}=sketch(H,'Water samples plotted by pH and cloudiness, coloured by the model’s prediction',(ctx,w)=>{W=w;const s=12;
    if(pts.length>=K)for(let x=L;x<W-R;x+=s)for(let y=Tp;y<H-B;y+=s){ctx.fillStyle=predict(iX(x+s/2),iY(y+s/2))?'rgba(18,181,160,.26)':'rgba(255,111,97,.17)';ctx.fillRect(x,y,Math.min(s,W-R-x),Math.min(s,H-B-y));}
    ctx.beginPath();ctx.moveTo(L,Tp);ctx.lineTo(L,H-B);ctx.lineTo(W-R,H-B);ctx.stroke();
    ctx.font='12px Nunito';ctx.textAlign='center';for(let p=1;p<=14;p++)ctx.fillText(p,X(p),H-B+15);ctx.fillText('pH (acidic → alkaline)',W/2,H-5);ctx.save();ctx.translate(16,(H-B)/2);ctx.rotate(-Math.PI/2);ctx.fillText('clear → cloudy',0,0);ctx.restore();
    ctx.font='14px sans-serif';pts.forEach(p=>ctx.fillText(p.l?'✅':'❌',X(p.ph),Y(p.tu)+5));});
  cv.style.cursor='crosshair';
  cv.onclick=e=>{const ph=iX(e.offsetX),tu=iY(e.offsetY);if(ph<1||ph>14||tu<0||tu>10)return;pts.push({ph,tu,l:label});sc.textContent='';draw();};
  // Half safe, half unsafe: on purely random water a lazy model that always says "unsafe" would score over 90%.
  const test=()=>{if(pts.length<K){fb(f,'Add some labelled samples first.','info');return;}const n=200;let a=0,b=0;for(let i=0;i<n;i++){let s=sample(1);a+=predict(s.ph,s.tu)===1;s=sample(0);b+=predict(s.ph,s.tu)===0;}
    const A=Math.round(a/n*100),U=Math.round(b/n*100);sc.textContent=`Safe water passed: ${A}% · unsafe water caught: ${U}%`;
    const miss=`${n-b} of ${n} unsafe samples were called safe.`;
    if(A>=80&&U>=80){fb(f,`🎉 Your model does well on both jobs. But look closer: ${miss} Would you drink it? This is why lab tests and a responsible person still check. Now try “Biased data” to see how missing examples fool a model.`,'good');done();}
    else if(A<20)fb(f,'🤔 This model calls nearly everything unsafe. It never misses danger, but nobody gets any water! It needs more examples of safe water: pH 6.5 to 8.5 and low cloudiness.','bad');
    else if(U<80)fb(f,`⚠️ Dangerous mistakes: ${miss} Where is the background green when it should be red? Add ❌ samples there.`,'bad');
    else fb(f,'It turns away too much safe water. Add ✅ samples where pH is 6.5 to 8.5 and the water is clear.','bad');};
  const pick=[btn('Add ✅ safe','green',()=>setL(1)),btn('Add ❌ unsafe','white',()=>setL(0))];
  const setL=l=>{label=l;pick.forEach((b,i)=>{const on=(i===0)===(l===1);b.classList.toggle('green',on);b.classList.toggle('white',!on);b.setAttribute('aria-pressed',on);});};setL(1);
  const ks=h('select',{'aria-label':'Number of neighbours that vote'},...[1,3,5,7].map(k=>h('option',{value:k,selected:k===3},k+' neighbour'+(k>1?'s vote':' decides'))));ks.onchange=()=>{K=+ks.value;draw();};
  el.append(h('div',{class:'row'},...pick,ks),h('div',{class:'row',style:'margin:8px 0'},btn('🎲 Fair data','sky',()=>{fair();sc.textContent='';f.className='feedback';draw();}),btn('⚠️ Biased data','lav',()=>{biased();sc.textContent='';draw();fb(f,'Nearly all of this data comes from one clean reservoir. The model has hardly seen acidic, alkaline or cloudy water. Test it: where does it go wrong?','info');}),btn('🧹 Clear','white',()=>{pts=[];sc.textContent='';draw();}),btn('🧪 Test model','green',test)),cv,sc,f);
};

/* ---------- QUBIT + BB84 ---------- */
E.qubit=(el,c,done)=>{
  let gates=[];const f=h('div',{class:'feedback'});const st=h('div',{class:'console'});const circ=h('div',{class:'cmds'});
  const hist=h('div',{class:'hist'},h('div',{style:'height:2px'},h('span',{},'0')),h('div',{style:'height:2px'},h('span',{},'0')));
  const state=()=>{let a=[1,0];const s=Math.SQRT1_2;gates.forEach(g=>{if(g==='X')a=[a[1],a[0]];if(g==='Z')a=[a[0],-a[1]];if(g==='H')a=[s*(a[0]+a[1]),s*(a[0]-a[1])];});return a;};
  const show=()=>{circ.innerHTML='';circ.append(h('span',{style:'background:none;border:none'},'|0⟩ ─'));gates.forEach((g,i)=>circ.append(h('button',{type:'button','aria-label':`Gate ${i+1}: ${g}, tap to remove`,onclick:()=>{gates.splice(i,1);show();}},g)));circ.append(h('span',{style:'background:none;border:none'},'─ 📏'));
    const a=state();const r=x=>Math.abs(x)<1e-9?0:+x.toFixed(3);st.textContent=`state = ${r(a[0])}|0⟩ ${r(a[1])<0?'−':'+'} ${Math.abs(r(a[1]))}|1⟩\nP(0) = ${(a[0]**2*100).toFixed(0)}%   P(1) = ${(a[1]**2*100).toFixed(0)}%`;};
  const shots=()=>{const a=state();let z=0;for(let i=0;i<100;i++)if(Math.random()<a[0]**2)z++;[z,100-z].forEach((v,i)=>{hist.children[i].style.height=(v*1.2+2)+'px';hist.children[i].firstChild.textContent=v;});
    if(gates.join('')==='HH')fb(f,'🤯 H then H gives 0 every time! The two paths to |1⟩ cancel out (interference). Quantum algorithms use interference to boost right answers.','good');else if(gates.includes('H'))fb(f,a[0]**2>.01&&a[0]**2<.99?'An equal superposition: about 50/50. Now try H then H. What about H, Z, H?':a[0]**2<.01?'🤯 Always 1! Z flipped the hidden sign (the phase) in the middle, and the last H turned it into something you can see.':'Always 0: the paths to |1⟩ cancelled out.','info');};
  const g=['H','X','Z'].map(x=>btn(x+' gate','lav',()=>{if(gates.length<8){gates.push(x);show();}}));
  // BB84
  const eve=h('input',{type:'checkbox'});const bout=h('div',{class:'console'});
  const bb84=()=>{const n=200;let kept=0,err=0;for(let i=0;i<n;i++){const bit=Math.random()<.5|0,ab=Math.random()<.5|0;let pb=ab,pbit=bit;
      if(eve.checked){const eb=Math.random()<.5|0;let ebit=eb===pb?pbit:(Math.random()<.5|0);pb=eb;pbit=ebit;}
      const bb=Math.random()<.5|0;const got=bb===pb?pbit:(Math.random()<.5|0);if(bb===ab){kept++;if(got!==bit)err++;}}
    const rate=(err/kept*100).toFixed(1);bout.textContent=`Alice sent ${n} photons with random bases. Bases matched for ${kept}.\nErrors in the compared sample: ${rate}%\n`+(err/kept>0.1?'🚨 Error rate too high, someone measured the photons! Throw this key away.':'✅ Error rate near 0%. The key is safe to use.');
    if(eve.checked&&err/kept>0.1){fb(f,'🎉 Caught Eve! Measuring a quantum state disturbs it, so eavesdroppers leave fingerprints. This is quantum key distribution.','good');done();}};
  el.append(h('p',{class:'note'},'Part 1: build a circuit. Tap a gate in the circuit to remove it.'),h('div',{class:'row'},...g,btn('↺ Clear','pink',()=>{gates=[];show();}),btn('📏 Measure ×100','green',shots)),circ,st,hist,h('div',{class:'histlbl'},h('span',{},'0'),h('span',{},'1')),
    h('p',{class:'note',style:'margin-top:16px'},'Part 2: Alice sends a secret key to Bob using single photons (BB84).'),h('div',{class:'row'},h('label',{style:'font-weight:800'},eve,' 🕵️ Eve is listening'),btn('📡 Send key','sky',bb84)),bout,f);show();
};

/* ---------- OPTIMISER (green chemistry) ---------- */
E.optimiser=(el,c,done)=>{
  const N=12;let pk,bump,tried,best,mine=null,busy=false;const f=h('div',{class:'feedback','aria-live':'polite'});const sc=h('div',{class:'score'});
  const grid=h('div',{class:'heat',style:`grid-template-columns:repeat(${N},1fr)`});
  // One tall hill (the best conditions) and one smaller hill that can trap a simple search.
  const hill=(i,j,p,hgt,w)=>hgt*Math.exp(-((i-p[0])**2+(j-p[1])**2)/w);
  const yieldAt=(i,j)=>Math.round(3+Math.max(hill(i,j,pk,92,16),hill(i,j,bump,58,9)));
  const col=y=>`hsl(${150*y/100},60%,${88-y*0.32}%)`;
  const cells=[];for(let j=N-1;j>=0;j--)for(let i=0;i<N;i++){const d=h('button',{type:'button','aria-label':`${40+i*10} °C, ${(j*0.5).toFixed(1)} g catalyst`});d.onclick=()=>{if(!busy)test(i,j,true);};cells.push([i,j,d]);grid.append(d);}
  const cellAt=(i,j)=>cells.find(c=>c[0]===i&&c[1]===j)[2];
  const wipe=()=>{cells.forEach(([,,d])=>{delete d.dataset.y;d.style.background='';d.textContent='';});tried=best=0;sc.textContent='Experiments: 0';};
  const fresh=()=>{const q=[[2,2],[9,9],[2,9],[9,2]];const k=Math.random()*4|0;const jit=p=>p.map(v=>v+(Math.random()*3|0)-1);pk=jit(q[k]);bump=jit(q[k^1]);mine=null;wipe();f.className='feedback';};
  const test=(i,j,me)=>{const d=cellAt(i,j);if(d.dataset.y)return;const y=yieldAt(i,j);d.dataset.y=y;d.style.background=col(y);d.textContent=y;tried++;best=Math.max(best,y);
    sc.textContent=`Experiments: ${tried} · best yield: ${best}% · solvent used: ${(tried*0.4).toFixed(1)} L`;
    if(me&&best>=90&&!mine){mine=tried;fb(f,`🎉 You found ${best}% yield in ${tried} experiments, using ${(tried*0.4).toFixed(1)} L of solvent. Now let the algorithm try the same reaction. Can it beat you?`,'good');done();}};
  const climb=async()=>{if(busy)return;busy=true;wipe();let i=Math.random()*N|0,j=Math.random()*N|0;test(i,j);
    for(let s=0;s<30;s++){await new Promise(r=>setTimeout(r,220));let bi=i,bj=j,by=yieldAt(i,j);
      for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=N||nj>=N)continue;test(ni,nj);const y=yieldAt(ni,nj);if(y>by){by=y;bi=ni;bj=nj;}}
      if(bi===i&&bj===j)break;i=bi;j=bj;}
    busy=false;fb(f,`🤖 The “hill-climbing” algorithm stopped at ${best}% after ${tried} experiments. `+(best<90?'It got stuck! Every neighbour looked worse, so it stopped and never saw the taller hill. Run it again: a new starting point can change the ending. ':'This time it started on the right slope. Run it again and it may get stuck somewhere else. ')+(mine?`You needed ${mine}. `:'')+'Self-driving labs use smarter searches that also explore, and they score safety, energy and waste too.','info');};
  el.append(h('p',{class:'note'},'Left to right: temperature 40 → 150 °C. Bottom to top: catalyst 0 → 5.5 g. Numbers show % yield. Aim for 90% or more.'),grid,sc,h('div',{class:'row'},btn('🤖 Let the algorithm search','sky',climb),btn('↺ New reaction','pink',()=>{if(!busy)fresh();})),f);fresh();
};

/* ---------- DESIGNER (generative molecule design + dual-use ethics) ---------- */
E.designer=(el,c,done)=>{
  const F=[[{n:'Benzene ring',s:-1,p:2,t:1},{n:'Pyridine ring',s:0,p:2,t:1},{n:'Cyclohexane',s:-2,p:1,t:0}],
           [{n:'Amide link',s:1,p:2,t:0},{n:'Ester link',s:0,p:1,t:1},{n:'Ether link',s:0,p:0,t:0}],
           [{n:'Hydroxyl (–OH)',s:2,p:1,t:0},{n:'Carboxylic acid',s:2,p:1,t:0},{n:'Fluorine',s:-1,p:2,t:1},{n:'Nitro group',s:-1,p:3,t:4},{n:'Organophosphate',s:0,p:4,t:9}]];
  const sel=F.map((opts,i)=>h('select',{'aria-label':['Core ring','Linker','Side group'][i]},...opts.map((o,j)=>h('option',{value:j},o.n))));[2,2,2].forEach((v,i)=>sel[i].value=v);
  let good=false,ethic=false;const meters=h('div',{});const f=h('div',{class:'feedback','aria-live':'polite'});const eth=h('div',{'aria-live':'polite'});
  const finish=()=>{if(good&&ethic)done();};
  const score=idx=>{const fr=idx.map((j,i)=>F[i][j]);return{s:fr.reduce((a,x)=>a+x.s,0),p:fr.reduce((a,x)=>a+x.p,0),t:fr.reduce((a,x)=>a+x.t,0)};};
  // name, value, min, max and the target window [lo,hi]
  const meter=(lab,v,min,max,lo,hi)=>{const pc=x=>Math.max(0,Math.min(100,(x-min)/(max-min)*100));const ok=v>=lo&&v<=hi;
    return h('div',{style:'margin:8px 0'},h('b',{},`${lab}: ${v} ${ok?'✅':v<lo?'⬆ too low':'⬇ too high'}`),h('div',{class:'meter'},h('i',{style:`width:${Math.max(3,pc(v))}%;background:${ok?'var(--sage)':'var(--coral)'}`}),h('b',{style:`left:${pc(lo)}%;width:${pc(hi)-pc(lo)}%`})));};
  const show=()=>{const idx=sel.map(s=>+s.value);const r=score(idx);meters.innerHTML='';meters.append(meter('Solubility',r.s,-4,6,1,4),meter('Potency',r.p,0,10,4,6),meter('Toxicity risk',r.t,0,12,0,1));
    if(r.s>=1&&r.s<=4&&r.p>=4&&r.p<=6&&r.t<=1){good=true;fb(f,'🎉 A promising candidate: soluble, potent and low risk. '+(idx.join()==='0,0,0'?'Fun fact: a benzene ring, an amide and an –OH are the main parts of paracetamol! It is safe at the right dose but harms the liver in overdose, so dose always matters. ':'Next come years of lab tests and clinical trials. ')+(ethic?'':'Now press “Ask the AI for ideas” and decide what to do.'),'good');finish();}else f.className='feedback';};
  sel.forEach(s=>s.onchange=show);
  const ai=btn('✨ Ask the AI for ideas','lav',()=>{const all=[];F[0].forEach((_,a)=>F[1].forEach((_,b)=>F[2].forEach((_,d)=>all.push([a,b,d]))));all.sort((x,y)=>score(y).p-score(x).p);const top=all[0];top.forEach((j,i)=>sel[i].value=j);show();
    eth.innerHTML='';eth.append(h('div',{class:'feedback show bad'},`⚠️ The AI was told to maximise potency and nothing else. Its top idea uses an ${F[2][top[2]].n.toLowerCase()}: very potent, but this family includes nerve agents and toxic pesticides. What should you do?`),
      ...[['Publish the full list online so everyone can benefit','Open science is valuable, but a public list of toxic compounds could help someone cause harm. Experts call this a dual-use risk. What else could you do?'],
        ['Change the AI goal to penalise toxicity, log the incident, and tell your supervisor or ethics board','✅ A responsible choice: fix the goal, report it, and restrict access to dangerous outputs.'+' Now find a safe candidate if you have not yet.',true],
        ['Delete it and say nothing','If you hide the problem, others may repeat it. Safety teams need to know so they can add safeguards. What else could you do?']].map(([t,r,ok])=>{const b=h('button',{class:'choice',type:'button',onclick:()=>{b.after(h('div',{class:'note',style:'margin:0 0 8px 12px'},r));b.disabled=true;if(ok){ethic=true;finish();}}},t);return b;}));});
  el.append(h('div',{class:'slots'},...sel.map((s,i)=>h('div',{class:'slot ctrl'},h('label',{},['Core ring','Linker','Side group'][i]),s))),meters,h('p',{class:'note'},'Aim for the dashed target windows. These are simplified teaching scores, not real drug data. To earn the badge, find a safe candidate and make a responsible choice about the AI’s idea.'),h('div',{class:'row'},ai),f,eth);show();
};

/* ---------- QUANTUM CHEMISTRY ---------- */
E.quantumchem=(el,c,done)=>{
  const n=h('input',{type:'range',min:2,max:80,value:10,'aria-label':'Number of spin-orbitals'});const out=h('div',{class:'console'});
  const fmt=b=>{const u=['bytes','KB','MB','GB','TB','PB','EB','ZB','YB'];let i=0;while(b>=1024&&i<u.length-1){b/=1024;i++;}return b.toFixed(b<10&&i?1:0)+' '+u[i];};
  const upd=()=>{const k=+n.value;out.textContent=`${k} spin-orbitals → 2^${k} ≈ ${Math.pow(2,k).toLocaleString('en',{maximumSignificantDigits:3})} numbers to store\nClassical memory ≈ ${fmt(Math.pow(2,k)*16)}\nQuantum computer: about ${k} error-free qubits (each may need many physical qubits)\n`+(k<=31?'📱 Fits in a phone or laptop.':k<=36?'🖥️ Needs a very large workstation or server.':k<=48?'🏢 Needs a supercomputer.':'😱 Too big for any supercomputer’s memory. This is why Feynman suggested quantum computers!');};
  n.oninput=upd;upd();
  const R=h('input',{type:'range',min:0.4,max:3,step:0.01,value:2,'aria-label':'H–H bond length'});const f=h('div',{class:'feedback','aria-live':'polite'});const it=h('div',{class:'score'});let tries=0,busy=false;const seen=[];
  // Morse curve for H₂: minimum −1.174 hartree at 0.74 Å, rising to −1.000 (two separate H atoms).
  const Eh=r=>-1.1745+0.1745*(1-Math.exp(-1.94*(r-0.741)))**2;
  const {cv,draw}=sketch(250,'Energy of a hydrogen molecule against bond length',(ctx,W)=>{const X=r=>30+(r-0.4)/2.6*(W-46),Y=e=>24+(-0.94-e)/0.25*180;
    ctx.setLineDash([4,5]);ctx.strokeStyle='#8f8ba8';ctx.beginPath();ctx.moveTo(30,Y(-1));ctx.lineTo(W-16,Y(-1));ctx.stroke();ctx.setLineDash([]);ctx.font='12px Nunito';ctx.fillText('two separate H atoms',W-136,Y(-1)-6);
    ctx.save();ctx.beginPath();ctx.rect(30,8,W-46,210);ctx.clip();ctx.fillStyle='#7c5cff';seen.forEach(r=>{ctx.beginPath();ctx.arc(X(r),Y(Eh(r)),3.5,0,7);ctx.fill();});
    const r=+R.value,g=8+r*12;ctx.lineWidth=2;ctx.strokeStyle='#24223f';[-1,1].forEach(k=>{ctx.beginPath();ctx.arc(X(r)+k*g/2,Y(Eh(r))-18,8,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.stroke();});
    ctx.beginPath();ctx.arc(X(r),Y(Eh(r)),6,0,7);ctx.fillStyle='#e0483c';ctx.fill();ctx.restore();
    ctx.lineWidth=1.5;ctx.strokeStyle='#24223f';ctx.beginPath();ctx.moveTo(30,8);ctx.lineTo(30,218);ctx.lineTo(W-16,218);ctx.stroke();ctx.fillStyle='#24223f';ctx.textAlign='center';[0.5,1,1.5,2,2.5,3].forEach(v=>ctx.fillText(v,X(v),232));ctx.fillText('bond length (Å)',W/2,246);ctx.save();ctx.translate(16,113);ctx.rotate(-Math.PI/2);ctx.fillText('energy (low is stable)',0,0);ctx.restore();ctx.textAlign='left';});
  const upd2=()=>{tries++;seen.push(+R.value);it.textContent=`Bond length ${(+R.value).toFixed(2)} Å · energy ${Eh(+R.value).toFixed(4)} hartree · tries: ${tries}`;draw();};
  const check=()=>{const r=+R.value;if(Math.abs(r-0.74)<=0.03){fb(f,`🎉 You found the lowest energy near 0.74 Å, the real H₂ bond length! A variational quantum algorithm works like this: the quantum chip estimates the energy, an ordinary computer adjusts the settings, and they repeat until the energy stops falling.`,'good');done();}
    else fb(f,r<0.74?'Too close: the two nuclei push each other away, so the energy shoots up. Try a longer bond.':'The atoms could get closer and lower their energy. Try a shorter bond.','info');};
  R.oninput=()=>{upd2();f.className='feedback';};R.onchange=()=>{if(!busy)check();};
  const auto=btn('🤖 Let the optimiser do it','sky',async()=>{if(busy)return;busy=true;auto.disabled=true;let r=+R.value;for(let k=0;k<60;k++){const g=(Eh(r+0.01)-Eh(r-0.01))/0.02;const move=Math.max(-.12,Math.min(.12,-g*1.1));r=Math.max(0.4,Math.min(3,r+(Math.abs(g)>.002&&Math.abs(move)<.02?Math.sign(move)*.02:move)));R.value=r;upd2();if(Math.abs(g)<=.002)break;await new Promise(z=>setTimeout(z,70));}busy=false;auto.disabled=false;check();});
  el.append(h('p',{class:'note'},'Part 1: How big is the molecule problem? This is the memory needed to store the full quantum state.'),h('div',{class:'ctrl'},h('label',{},'Number of spin-orbitals (places electrons can be)'),n),out,h('p',{class:'note'},'Chemists use clever shortcuts to avoid storing everything, and those work well for many molecules. The hard cases are where quantum computers may help.'),
    h('p',{class:'note',style:'margin-top:14px'},'Part 2: Be the algorithm. Each try leaves a dot. Find the bond length with the lowest energy.'),h('div',{class:'ctrl'},h('label',{},'H–H bond length'),R),cv,it,h('div',{class:'row'},auto),f);
  it.textContent=`Bond length 2.00 Å · energy ${Eh(2).toFixed(4)} hartree`;
};

/* ---------- TITRATE (robot arm with sensor feedback: sense, think, act) ---------- */
E.titrate=(el,c,done)=>{
  const mk=(min,max,step,value,label)=>h('input',{type:'range',min,max,step,value,'aria-label':label});
  const big=mk(0.5,5,0.5,5,'Big squirt size'),slow=mk(1.5,6,0.1,5,'Slow-down pH'),small=mk(0.05,1,0.05,0.5,'Small drop size');const lb=[h('b',{}),h('b',{}),h('b',{})];
  const code=h('div',{class:'console'}),sc=h('table',{class:'plain'}),f=h('div',{class:'feedback','aria-live':'polite'});let trace=[],busy=false;
  const upd=()=>{lb[0].textContent=(+big.value).toFixed(1)+' cm³';lb[1].textContent='pH '+(+slow.value).toFixed(1);lb[2].textContent=(+small.value).toFixed(2)+' cm³';
    code.textContent=`while pH < 7:\n  pH = read_sensor()  # sense\n  if pH < ${(+slow.value).toFixed(1)}:  # think\n      squeeze(${(+big.value).toFixed(1)} cm3)  # act\n  else:\n      squeeze(${(+small.value).toFixed(2)} cm3)`;};
  [big,slow,small].forEach(x=>x.oninput=upd);upd();
  // 25.0 cm³ of about 0.1 mol/dm³ strong acid; 0.1 mol/dm³ strong alkali is added. ve = volume that exactly neutralises it.
  const pH=(v,ve)=>{const x=(ve-v)*0.1/(25+v);const hp=(x+Math.sqrt(x*x+4e-14))/2;return -Math.log10(hp);};
  const go=ve=>{let v=0,n=0;const t=[[0,pH(0,ve)]];while(pH(v,ve)<7&&n<400){v+=pH(v,ve)<+slow.value?+big.value:+small.value;n++;t.push([v,pH(v,ve)]);}return{v,n,t,err:v-ve};};
  const {cv,draw}=sketch(240,'Graph of pH against volume of alkali added',(ctx,W)=>{const X=v=>30+v/36*(W-42),Y=p=>208-p/14*196;
    ctx.fillStyle='rgba(18,181,160,.16)';ctx.fillRect(30,Y(8),W-42,Y(6)-Y(8));ctx.font='12px Nunito';ctx.fillStyle='#24223f';ctx.fillText('neutral',34,Y(7)+4);
    ctx.beginPath();ctx.moveTo(30,10);ctx.lineTo(30,208);ctx.lineTo(W-12,208);ctx.stroke();ctx.textAlign='center';[0,10,20,30].forEach(v=>ctx.fillText(v,X(v),222));ctx.fillText('alkali added (cm³)',W/2,236);ctx.textAlign='right';[0,7,14].forEach(p=>ctx.fillText(p,25,Y(p)+4));ctx.textAlign='left';
    if(trace.length){ctx.strokeStyle='#7c5cff';ctx.lineWidth=2;ctx.beginPath();trace.forEach(([v,p],i)=>i?ctx.lineTo(X(v),Y(p)):ctx.moveTo(X(v),Y(p)));ctx.stroke();ctx.fillStyle='#e0483c';trace.forEach(([v,p])=>{ctx.beginPath();ctx.arc(X(v),Y(p),3,0,7);ctx.fill();});}});
  const run=btn('🦾 Run the robot on 3 samples','green',async()=>{if(busy)return;busy=true;run.disabled=true;f.className='feedback';sc.innerHTML='';sc.append(h('tr',{},...['Sample','True answer','Robot’s answer','Overshoot','Squeezes'].map(x=>h('th',{},x))));
    const rs=[];for(let i=0;i<3;i++){const r=go(19+i*4+Math.random()*3);rs.push(r);const chunk=Math.max(1,Math.ceil(r.t.length/14));for(let k=1;k<=r.t.length+chunk-1;k+=chunk){trace=r.t.slice(0,k);draw();await new Promise(z=>setTimeout(z,35));}trace=r.t;draw();
      sc.append(h('tr',{},h('td',{},i+1),h('td',{},(r.v-r.err).toFixed(2)+' cm³'),h('td',{},r.v.toFixed(2)+' cm³'),h('td',{},r.err.toFixed(2)+(r.err<=.1005?' ✅':' ❌')),h('td',{},r.n+(r.n<=80?' ✅':' 🐢'))));}
    const worst=Math.max(...rs.map(r=>r.err)),most=Math.max(...rs.map(r=>r.n));
    if(worst<=.1005&&most<=80){fb(f,'🎉 Precise and quick on all three samples! Your robot senses, thinks and acts in a loop, going fast when far away and gently when close. People do the same when pouring a drink to the brim. Robots that handle the real world like this are said to have physical intelligence.','good');done();}
    else if(worst>.1005)fb(f,`The robot overshot by up to ${worst.toFixed(2)} cm³. Look at the graph: pH hardly moves, then leaps. `+(+small.value>.1?'Try smaller drops near the end.':'It is still squirting big amounts too close to the leap. Slow down at a lower pH, or use a smaller big squirt.'),'bad');
    else fb(f,`Very precise, but ${most} squeezes is slow. A busy lab wants 80 or fewer. Where can the robot safely go faster?`,'info');busy=false;run.disabled=false;});
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'Big squirt: ',lb[0]),big),h('div',{class:'ctrl'},h('label',{},'Slow down at: ',lb[1]),slow),h('div',{class:'ctrl'},h('label',{},'Small drop: ',lb[2]),small)),code,h('div',{class:'row',style:'margin:8px 0'},run),cv,sc,f,h('p',{class:'note'},'Goal: overshoot of 0.10 cm³ or less, in 80 squeezes or fewer, on every sample.'));
};

window.ENGINES=E;window.h=h;
})();
