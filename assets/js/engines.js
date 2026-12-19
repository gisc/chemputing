/* Interactive activity engines. Each takes (el, cfg, done) and calls done() when the learner succeeds. */
(function(){
const h=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs||{})){if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v);}for(const c of kids.flat()){if(c==null)continue;e.append(c.nodeType?c:document.createTextNode(c));}return e;};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const fb=(el,msg,kind)=>{el.className='feedback show '+kind;el.innerHTML=msg;};
const btn=(label,cls,on)=>h('button',{class:'btn sm '+(cls||''),type:'button',onclick:on},label);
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
  const draw=()=>{ol.innerHTML='';order.forEach((s,i)=>{ol.append(h('li',{},h('span',{},s),
    h('button',{type:'button','aria-label':'Move up',onclick:()=>{if(i>0){[order[i-1],order[i]]=[order[i],order[i-1]];draw();}}},'⬆'),
    h('button',{type:'button','aria-label':'Move down',onclick:()=>{if(i<order.length-1){[order[i+1],order[i]]=[order[i],order[i+1]];draw();}}},'⬇')));});};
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
  const drawCmds=()=>{cmds.innerHTML='';if(!prog.length)cmds.append(h('span',{class:'note',style:'border:none;background:none;font-size:.9rem'},'Your program is empty. Tap arrows below.'));prog.forEach((p,i)=>cmds.append(h('span',{title:'Tap to remove',onclick:()=>{if(!busy){prog.splice(i,1);drawCmds();}}},p)));};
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
  const DIFF='00';
  let blocks=[];let mined=0,tampered=false;
  const wrap=h('div',{class:'blocks'});const f=h('div',{class:'feedback'});
  const calc=async b=>kid?kidHash(b.data+b.prev):await sha(b.i+b.prev+b.data+b.nonce);
  const mine=async b=>{if(kid){b.hash=await calc(b);return;}b.nonce=0;while(true){const hs=await calc(b);if(hs.startsWith(DIFF)){b.hash=hs;return;}b.nonce++;}};
  const init=async()=>{let prev=kid?'⭐':'0'.repeat(64);for(let i=0;i<c.start.length;i++){const b={i,data:c.start[i],prev,nonce:0};await mine(b);blocks.push(b);prev=b.hash;}draw();};
  const draw=async()=>{wrap.innerHTML='';let ok=true;let prevHash=kid?'⭐':'0'.repeat(64);
    for(const b of blocks){const now=await calc(b);const valid=ok&&now===b.hash&&b.prev===prevHash&&(kid||now.startsWith(DIFF));if(!valid)ok=false;
      const inp=h('input',{type:'text',value:b.data,'aria-label':'Block '+(b.i+1)+' data'});
      inp.oninput=async()=>{b.data=inp.value;tampered=true;await draw();wrap.querySelectorAll('input')[b.i]?.focus();};
      const card=h('div',{class:'block'+(valid?'':' broken')},h('b',{},(kid?'Link ':'Block #')+(b.i+1)+(valid?' ✅':' ⚠️ broken')),inp,
        h('div',{class:'h'},(kid?'Link before: ':'prev: ')+(kid?b.prev:b.prev.slice(0,18)+'…')),
        kid?null:h('div',{class:'h'},'nonce: '+b.nonce),
        h('div',{class:'h'},(kid?'Fingerprint: ':'hash: ')+(kid?now:now.slice(0,18)+'…')),
        (!valid&&!kid)?btn('⛏ Re-mine','sky',async()=>{b.prev=blocks[b.i-1]?.hash||'0'.repeat(64);await mine(b);fixAfter(b.i);}):null);
      if(b.i>0)wrap.append(h('div',{class:'chainlink'},'⬇🔗'));wrap.append(card);prevHash=b.hash;}
    if(!ok&&tampered)fb(f,kid?'😮 The fingerprints no longer match! Everyone can see that an old link was changed. That is how a chain keeps records honest.':'⚠️ Tampering detected: the hash changed, so this block and every block after it no longer link. A cheater would have to re-mine every later block faster than the honest network.','bad');
    else if(ok&&tampered&&blocks.length>c.start.length){fb(f,'✅ Chain is valid again. In a real network, other computers keep copies, so one person re-mining wouldn\'t fool everyone.','good');}
    if(blocks.length>c.start.length&&tampered)done();};
  const fixAfter=async i=>{for(let k=i+1;k<blocks.length;k++){blocks[k].prev=blocks[k-1].hash;await mine(blocks[k]);}draw();};
  const newData=h('input',{type:'text',placeholder:kid?'e.g. Thu: 6 bottles':'New record…',style:'flex:1;min-width:180px'});
  const add=btn(kid?'➕ Add link':'⛏ Mine new block','green',async()=>{const d=newData.value.trim()||(kid?'Thu: 6 bottles':'Recycled bottles sold to school canteen');add.disabled=true;add.textContent=kid?'Adding…':'Mining…';
    const t0=performance.now();const b={i:blocks.length,data:d,prev:blocks[blocks.length-1].hash,nonce:0};await mine(b);blocks.push(b);mined++;add.disabled=false;add.textContent=kid?'➕ Add link':'⛏ Mine new block';newData.value='';
    await draw();if(!tampered)fb(f,kid?'🔗 Link added! Now try changing an OLD link’s words.':`⛏ Mined! Found nonce ${b.nonce} after ${b.nonce+1} tries in ${Math.round(performance.now()-t0)} ms. Now try tampering with an old block.`,'info');});
  el.append(h('div',{class:'row'},newData,add),wrap,f);init();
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
      if(tested.size>=6){fb(f,`🎉 You tested ${tested.size} liquids and predicted ${correct} correctly. Notice the pattern: red/pink = acid, purple = neutral, blue/green/yellow = alkali. The numbers (R,G,B) let a computer spot that pattern too!`,'good');done();}
      else fb(f,`Tested ${tested.size}. Test at least 6 to find the pattern.`,'info');});
    cup.append(sel,pour);cups.append(cup);});
  el.append(cups,h('div',{class:'tablewrap'},tbl),f);
};

/* ---------- RULES (smart waterer simulation) ---------- */
E.rules=(el,c,done)=>{
  const th=h('input',{type:'range',min:5,max:80,value:60});const sec=h('input',{type:'range',min:1,max:10,value:8});
  const thl=h('b',{},'60%');const secl=h('b',{},'8 s');th.oninput=()=>thl.textContent=th.value+'%';sec.oninput=()=>secl.textContent=sec.value+' s';
  const cv=h('canvas',{class:'sim',width:700,height:230});const f=h('div',{class:'feedback'});
  const code=h('div',{class:'console'});const upd=()=>code.textContent=`every morning:\n  moisture = read_sensor()\n  if moisture < ${th.value}:\n      pump_on(${sec.value} seconds)`;
  th.addEventListener('input',upd);sec.addEventListener('input',upd);upd();
  const weather=[0,0,1,0,0,0,1,1,0,0,0,0,1,0];
  const run=()=>{let m=50,water=0,health=100;const hist=[];const T=+th.value,S=+sec.value;
    for(let d=0;d<14;d++){if(weather[d])m+=30;m-=12;if(m<T){m+=S*5;water+=S*0.1;}m=Math.max(0,Math.min(100,m));if(m<25)health-=12;else if(m>85)health-=10;hist.push(m);}
    health=Math.max(0,health);const ctx=cv.getContext('2d');ctx.clearRect(0,0,700,230);
    ctx.fillStyle='rgba(95,158,131,.15)';ctx.fillRect(40,200-85*1.8,640,(85-25)*1.8);ctx.font='13px Nunito';ctx.fillStyle='#3d3229';ctx.fillText('happy zone (25–85%)',48,200-85*1.8+16);
    hist.forEach((v,i)=>{const x=50+i*45;ctx.fillStyle=weather[i]?'#7fb6dc':'#f3c84b';ctx.font='18px sans-serif';ctx.fillText(weather[i]?'🌧':'☀️',x,22);
      ctx.fillStyle='#5f9e83';ctx.fillRect(x,200-v*1.8,28,v*1.8);ctx.strokeStyle='#3d3229';ctx.strokeRect(x,200-v*1.8,28,v*1.8);});
    ctx.beginPath();ctx.moveTo(40,200);ctx.lineTo(680,200);ctx.stroke();
    const plant=health>80?'🌻 Happy plant':health>50?'🌱 A bit stressed':'🥀 Wilted';
    const good=health>80&&water<=6;fb(f,`${plant} · Health ${health}% · Water used ${water.toFixed(1)} L. `+(good?'🎉 Great balance of plant care and saving water!':water>6?'💧 Too much water. Can you save more?':'Adjust your rule and try again.'),good?'good':'bad');if(good)done();};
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
  const coin=h('div',{class:'coin'},'?');const f=h('div',{class:'feedback'});let mode='flip';const counts={H:0,T:0};
  const hist=h('div',{class:'hist'},h('div',{style:'height:2px'},h('span',{},'0')),h('div',{style:'height:2px'},h('span',{},'0')));
  const drawH=()=>{const tot=counts.H+counts.T||1;[counts.H,counts.T].forEach((v,i)=>{hist.children[i].style.height=(v/tot*120+2)+'px';hist.children[i].firstChild.textContent=v;});};
  const info=h('p',{class:'note'});
  const setMode=m=>{mode=m;counts.H=counts.T=0;drawH();coin.classList.remove('spin');coin.textContent='?';info.innerHTML=m==='flip'?'<b>Classical bit:</b> the coin is already H or T while in the air; you just don’t know which yet.':'<b>Qubit:</b> the spinning coin is in a <i>superposition</i>, a mix of H and T. Only when you look (measure) does it become one of them.';};
  const once=()=>Math.random()<.5?'H':'T';
  const spin=btn('🌀 Spin','lav',()=>{coin.classList.add('spin');coin.textContent=mode==='flip'?'?':'H+T';});
  const look=btn('👀 Look (measure)','sky',()=>{const r=once();coin.classList.remove('spin');coin.textContent=r;counts[r]++;drawH();});
  const many=btn('×100 measurements','green',()=>{for(let i=0;i<100;i++)counts[once()]++;coin.textContent='…';drawH();
    fb(f,`About half H and half T (${counts.H} vs ${counts.T}). One measurement gives one answer, but the <i>pattern</i> over many tells us about the quantum state. Quantum computers run circuits many times for this reason.`,'good');done();});
  const tg=h('div',{class:'row'},btn('🪙 Ordinary coin','white',()=>setMode('flip')),btn('✨ Quantum coin','pink',()=>setMode('quantum')));
  setMode('quantum');
  el.append(tg,info,coin,h('div',{class:'row',style:'justify-content:center'},spin,look,many),hist,h('div',{class:'histlbl'},h('span',{},'Heads (0)'),h('span',{},'Tails (1)')),f);
};

/* ---------- MOLECULE BUILDER ---------- */
E.molecule=(el,c,done)=>{
  const A={H:{v:1,col:'#ffffff'},C:{v:4,col:'#9a9a9a'},N:{v:3,col:'#9fc2f0'},O:{v:2,col:'#f39a8f'}};
  let ti=0,tray={};const solved=new Set();
  const title=h('h4',{});const trayEl=h('div',{class:'tray'});const f=h('div',{class:'feedback'});const info=h('div',{class:'note'});
  const formula=t=>['C','H','N','O'].filter(k=>t[k]).map(k=>k+(t[k]>1?t[k]:'')).join('')||'(empty)';
  const draw=()=>{const t=c.targets[ti];title.textContent=`Target ${ti+1}/${c.targets.length}: ${t.name} (${t.formula.replace(/(\d)/g,'₍$1₎').replace(/₍(\d)₎/g,(m,d)=>'₀₁₂₃₄₅₆₇₈₉'[d])})`;
    trayEl.innerHTML='';Object.entries(tray).forEach(([k,n])=>{for(let i=0;i<n;i++)trayEl.append(h('div',{class:'atom',style:`background:${A[k].col}`,title:'Tap to remove',onclick:()=>{tray[k]--;if(!tray[k])delete tray[k];draw();}},k));});
    const bonds=Object.entries(tray).reduce((s,[k,n])=>s+A[k].v*n,0);
    info.textContent=`Your formula: ${formula(tray)} · bond 'hands' available: ${bonds} (a molecule needs an even number so every hand is held)`;};
  const palette=h('div',{class:'atoms'},...Object.entries(A).map(([k,a])=>h('button',{class:'atom',type:'button',style:`background:${a.col}`,'aria-label':'Add '+k,onclick:()=>{tray[k]=(tray[k]||0)+1;draw();}},k,h('small',{},a.v))));
  const check=()=>{const t=c.targets[ti];const ok=Object.keys({...t.atoms,...tray}).every(k=>(t.atoms[k]||0)===(tray[k]||0));
    if(ok){solved.add(ti);fb(f,`🎉 ${t.name}! Formula ${t.formula}. Computers write it in SMILES as <code>${t.smiles}</code>. ${t.note}`,'good');if(solved.size>=3)done();}
    else fb(f,`Not yet. ${t.name} needs: ${Object.entries(t.atoms).map(([k,n])=>n+' '+k).join(', ')}. Count each atom and its bonds.`,'bad');};
  el.append(title,palette,trayEl,info,h('div',{class:'row',style:'margin-top:8px'},btn('✔ Check','green',check),btn('↺ Clear','pink',()=>{tray={};draw();}),btn('Next target ➜','sky',()=>{ti=(ti+1)%c.targets.length;tray={};f.className='feedback';draw();})),h('p',{class:'note'},'Build at least 3 molecules to complete this activity. Solved: ',h('span',{class:'solvedc'},'0')),f);
  const obs=()=>{el.querySelector('.solvedc').textContent=solved.size;};setInterval(obs,500);draw();
};

/* ---------- CODE LAB (JS) ---------- */
const CHECKS={
  air:(api,out)=>{const r1=api.checkAir([10,20,30]);const r2=api.checkAir([40,50,60]);
    if(!/healthy/i.test(String(r1))||!/unhealthy/i.test(String(r2)))return 'checkAir should return "Healthy…" for low averages and "Unhealthy…" for averages above 37.5.';
    if(!out.some(l=>/Average:\s*32(\.\d+)?\b/.test(l)))return 'Your function works! Now make the first console.log show the real average (it should be 32.25).';return null;},
  titre:(api,out)=>{const v=api.concordantAverage([24.10,24.05,25.40,24.15,24.00,24.10]);if(Math.abs(v-24.08)>0.006)return `concordantAverage returned ${v}. Expected 24.08 (25.40 should be left out).`;
    const v2=api.concordantAverage([10.00,10.10,9.95,11.00]);if(Math.abs(v2-10.02)>0.006)return 'Works on the class data, but check it handles another data set: [10.00, 10.10, 9.95, 11.00] → 10.02.';return null;}
};
E.code=(el,c,done)=>{
  const ta=h('textarea',{class:'codebox',spellcheck:'false','aria-label':'Code editor'});ta.value=localStorage.getItem('chemputing.code.'+c.check)||c.starter;
  ta.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end');}});
  const con=h('div',{class:'console'},'Output will appear here.');const f=h('div',{class:'feedback'});
  const run=()=>{localStorage.setItem('chemputing.code.'+c.check,ta.value);const out=[];const log=(...a)=>out.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));
    try{const fn=new Function('console',ta.value+`\n;return {${c.tests}: typeof ${c.tests}!=='undefined'?${c.tests}:null};`);const api=fn({log});con.textContent=out.join('\n')||'(no output)';
      const err=CHECKS[c.check](api,out);if(err)fb(f,'🧐 '+err,'bad');else{fb(f,'🎉 All tests pass! You turned a messy problem into clear steps.','good');done();}}
    catch(e){con.textContent='Error: '+e.message;fb(f,'🐞 There is a bug. Read the error message: it tells you the line and problem.','bad');}};
  el.append(ta,h('div',{class:'row',style:'margin-top:8px'},btn('▶ Run & test','green',run),btn('↺ Reset code','pink',()=>{ta.value=c.starter;localStorage.removeItem('chemputing.code.'+c.check);})),con,f,
    h('p',{class:'note'},'This lab uses JavaScript so it runs in any browser. The same logic in Python uses for-loops, if/else and len() in the same way.'));
};

/* ---------- BOUNDARY (density threshold classifier) ---------- */
E.boundary=(el,c,done)=>{
  const P={PP:[0.90,0.91],PE:[0.92,0.96],PS:[1.04,1.06],PET:[1.37,1.40],PVC:[1.38,1.41]};
  const pts=[];Object.entries(P).forEach(([k,[a,b]])=>{for(let i=0;i<6;i++)pts.push({k,d:a+Math.random()*(b-a),y:20+Math.random()*150});});
  pts.push({k:'PET',d:0.94,y:90,odd:true});
  let salty=false;const sl=h('input',{type:'range',min:0.85,max:1.45,step:0.005,value:1.2});const lab=h('b',{},'1.20');
  const cv=h('canvas',{class:'sim',width:700,height:220});const f=h('div',{class:'feedback'});const sc=h('div',{class:'score'});
  const X=d=>40+(d-0.85)/(1.45-0.85)*620;
  const draw=()=>{const t=+sl.value;lab.textContent=t.toFixed(2)+' g/cm³';const liquid=salty?1.2:1.0;const ctx=cv.getContext('2d');ctx.clearRect(0,0,700,220);
    ctx.fillStyle='rgba(191,224,243,.5)';ctx.fillRect(X(liquid),0,2,190);
    let right=0;pts.forEach(p=>{const truth=p.d<liquid?'float':'sink';const pred=p.d<t?'float':'sink';const ok=truth===pred;if(ok)right++;
      ctx.beginPath();ctx.arc(X(p.d),p.y,9,0,7);ctx.fillStyle={PP:'#ffe6a3',PE:'#c8eed6',PS:'#d9ccf1',PET:'#bfe0f3',PVC:'#f8cfd8'}[p.k];ctx.fill();ctx.lineWidth=ok?2:4;ctx.strokeStyle=ok?'#3d3229':'#d4604c';ctx.stroke();
      ctx.fillStyle='#3d3229';ctx.font='10px Nunito';ctx.fillText(p.k+(p.odd?'?':''),X(p.d)-8,p.y+22);});
    ctx.strokeStyle='#e9806b';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(X(t),0);ctx.lineTo(X(t),195);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#3d3229';ctx.font='bold 13px Nunito';ctx.fillText('◀ floats',X(t)-62,14);ctx.fillText('sinks ▶',X(t)+8,14);
    ctx.font='12px Nunito';[0.9,1.0,1.1,1.2,1.3,1.4].forEach(d=>ctx.fillText(d.toFixed(1),X(d)-8,214));ctx.fillText((salty?'salty water':'water')+' density',X(liquid)+4,180);
    const acc=Math.round(right/pts.length*100);sc.textContent=`Accuracy: ${acc}% (${right}/${pts.length})`;return acc;};
  sl.oninput=draw;
  const chk=()=>{const acc=draw();if(acc>=96){fb(f,`🎉 ${acc}%! ${salty?'In salty water the best line moved right because the liquid is denser, so PS now floats. Same machine, new situation: the model must be re-tuned.':'Great! Now switch to salty water.'} The red-outlined “PET?” flake floats against expectations: a mislabelled or contaminated sample. Real data is messy!`,'good');if(salty)done();}
    else fb(f,'Move the line between the floaters and sinkers. Where is the density of the liquid?','bad');};
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'Threshold: ',lab),sl),btn('🧂 Toggle salty water','sky',()=>{salty=!salty;draw();}),btn('✔ Check','green',chk)),cv,sc,f);draw();
};

/* ---------- PARTICLES (collision theory sim) ---------- */
E.particles=(el,c,done)=>{
  const cv=h('canvas',{class:'sim',width:700,height:300});const T=h('input',{type:'range',min:1,max:10,value:3});const C=h('input',{type:'range',min:6,max:60,value:20});const cat=h('input',{type:'checkbox'});
  const rate=h('div',{class:'score'});const f=h('div',{class:'feedback'});let P=[],made=0,hits=0,t0=performance.now(),seen=new Set();
  const reset=()=>{P=[];const n=+C.value;for(let i=0;i<n*2;i++)P.push({x:Math.random()*680+10,y:Math.random()*280+10,a:Math.random()*7,k:i%2,done:false});made=0;hits=0;t0=performance.now();};
  [T,C].forEach(x=>x.oninput=reset);cat.onchange=reset;reset();
  const ctx=cv.getContext('2d');let raf;
  const step=()=>{const sp=+T.value*0.9;const Ea=cat.checked?3.5:6.5;ctx.clearRect(0,0,700,300);
    if(cat.checked){ctx.fillStyle='rgba(255,230,163,.6)';ctx.fillRect(300,110,100,80);ctx.fillStyle='#3d3229';ctx.font='12px Nunito';ctx.fillText('catalyst surface',305,150);}
    P.forEach(p=>{if(p.done)return;const v=sp*(0.5+Math.random());p.x+=Math.cos(p.a)*v;p.y+=Math.sin(p.a)*v;if(p.x<6||p.x>694)p.a=Math.PI-p.a;if(p.y<6||p.y>294)p.a=-p.a;p.x=Math.max(6,Math.min(694,p.x));p.y=Math.max(6,Math.min(294,p.y));});
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(a.done||b.done||a.k===b.k)continue;const dx=a.x-b.x,dy=a.y-b.y;if(dx*dx+dy*dy<120){hits++;const energy=sp*(0.5+Math.random()*1.2);
      if(energy>Ea){a.done=b.done=true;made++;P.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,a:Math.random()*7,k:2,done:false,prod:true});}else{a.a+=Math.PI;b.a+=Math.PI;}}}
    P.forEach(p=>{if(p.done)return;ctx.beginPath();ctx.arc(p.x,p.y,p.k===2?8:6,0,7);ctx.fillStyle=p.k===0?'#f39a8f':p.k===1?'#9fc2f0':'#8fd1a8';ctx.fill();ctx.strokeStyle='#3d3229';ctx.lineWidth=1.5;ctx.stroke();});
    const s=(performance.now()-t0)/1000;const r=s>0.5?made/s:0;rate.textContent=`Products formed: ${made} · rate ≈ ${r.toFixed(1)} per second · collisions: ${hits}`;
    if(s>4){seen.add(`${T.value>6?'hot':'cool'}|${C.value>35?'conc':'dil'}|${cat.checked}`);if(seen.size>=3&&!f.classList.contains('show')){fb(f,'🎉 You compared different conditions! Higher temperature means faster, more energetic collisions; higher concentration means more collisions; a catalyst lowers the energy needed. The computer model makes the invisible visible.','good');done();}}
    if(el.isConnected)raf=requestAnimationFrame(step);};
  el.append(h('div',{class:'row'},h('div',{class:'ctrl'},h('label',{},'🌡 Temperature'),T),h('div',{class:'ctrl'},h('label',{},'🧪 Concentration'),C),h('label',{style:'font-weight:800'},cat,' ⚙️ Catalyst'),btn('↺ Restart','pink',reset)),cv,rate,
    h('p',{class:'note'},'🔴 + 🔵 → 🟢 only if they collide with enough energy (activation energy). Try at least 3 different set-ups for about 5 seconds each.'),f);
  requestAnimationFrame(step);
};

/* ---------- KNN (water safety classifier) ---------- */
E.knn=(el,c,done)=>{
  const W=700,H=300;const cv=h('canvas',{class:'sim',width:W,height:H,style:'cursor:crosshair'});let label=1;let pts=[];let K=3;const f=h('div',{class:'feedback'});const sc=h('div',{class:'score'});
  const truth=(ph,tu)=>ph>=6.5&&ph<=8.5&&tu<=4?1:0;
  const fair=()=>{pts=[];for(let i=0;i<24;i++){const ph=2+Math.random()*11,tu=Math.random()*10;pts.push({ph,tu,l:truth(ph,tu)});}};
  const biased=()=>{pts=[];for(let i=0;i<24;i++){const ph=6+Math.random()*3,tu=Math.random()*3;pts.push({ph,tu,l:truth(ph,tu)});}for(let i=0;i<3;i++)pts.push({ph:3+Math.random(),tu:8+Math.random(),l:0});};
  const X=ph=>40+(ph-1)/13*640,Y=tu=>H-30-tu/10*(H-50),iX=x=>(x-40)/640*13+1,iY=y=>(H-30-y)/(H-50)*10;
  const predict=(ph,tu)=>{if(pts.length<K)return null;const d=pts.map(p=>[((p.ph-ph)/13)**2+((p.tu-tu)/10)**2,p.l]).sort((a,b)=>a[0]-b[0]).slice(0,K);return d.filter(x=>x[1]).length>K/2?1:0;};
  const draw=()=>{const ctx=cv.getContext('2d');ctx.clearRect(0,0,W,H);
    if(pts.length>=K)for(let x=40;x<680;x+=14)for(let y=20;y<H-30;y+=14){const p=predict(iX(x+7),iY(y+7));ctx.fillStyle=p?'rgba(95,158,131,.18)':'rgba(212,96,76,.13)';ctx.fillRect(x,y,14,14);}
    ctx.strokeStyle='#3d3229';ctx.beginPath();ctx.moveTo(40,H-30);ctx.lineTo(680,H-30);ctx.moveTo(40,H-30);ctx.lineTo(40,20);ctx.stroke();
    ctx.fillStyle='#3d3229';ctx.font='12px Nunito';for(let p=1;p<=14;p++)ctx.fillText(p,X(p)-4,H-14);ctx.fillText('pH →',640,H-2);ctx.save();ctx.translate(14,170);ctx.rotate(-Math.PI/2);ctx.fillText('turbidity (cloudiness) →',0,0);ctx.restore();
    pts.forEach(p=>{ctx.font='16px sans-serif';ctx.fillText(p.l?'✅':'❌',X(p.ph)-8,Y(p.tu)+6);});};
  cv.onclick=e=>{const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;const ph=iX(x),tu=iY(y);if(ph<1||ph>14||tu<0||tu>10)return;pts.push({ph,tu,l:label});draw();};
  const test=()=>{if(pts.length<K){fb(f,'Add some labelled samples first.','info');return;}let right=0,n=0,miss=0;for(let i=0;i<300;i++){const ph=1+Math.random()*13,tu=Math.random()*10;const t=truth(ph,tu),p=predict(ph,tu);n++;if(t===p)right++;else if(p===1&&t===0)miss++;}
    const acc=Math.round(right/n*100);sc.textContent=`Test accuracy on 300 new samples: ${acc}% · dangerous mistakes (unsafe water called safe): ${miss}`;
    if(acc>=85){fb(f,`🎉 ${acc}% accurate! But look at the dangerous mistakes: even a good AI makes some. In real life a human expert and lab tests must confirm. Try “Biased data” to see how missing examples fool the model.`,'good');done();}
    else fb(f,'The model is guessing badly in some regions. Add samples where the background colour looks wrong. Hint: safe water has pH 6.5–8.5 and low cloudiness.','bad');};
  const lb=h('div',{class:'row'},btn('Label: ✅ safe','green',()=>{label=1;lbl.textContent='Adding: ✅ safe';}),btn('Label: ❌ unsafe','pink',()=>{label=0;lbl.textContent='Adding: ❌ unsafe';}));const lbl=h('b',{},'Adding: ✅ safe');
  const ks=h('select',{'aria-label':'k'},...[1,3,5,7].map(k=>h('option',{value:k,selected:k===3},'k = '+k)));ks.onchange=()=>{K=+ks.value;draw();};
  el.append(lb,h('div',{class:'row',style:'margin:8px 0'},lbl,ks,btn('🎲 Fair sample data','sky',()=>{fair();draw();}),btn('⚠️ Biased data','lav',()=>{biased();draw();fb(f,'This data mostly comes from one clean reservoir. The model has hardly seen acidic or cloudy water. Test it: where does it go wrong?','info');}),btn('🧹 Clear','white',()=>{pts=[];draw();}),btn('🧪 Test model','green',test)),cv,sc,f);draw();
};

/* ---------- QUBIT + BB84 ---------- */
E.qubit=(el,c,done)=>{
  let gates=[];const f=h('div',{class:'feedback'});const st=h('div',{class:'console'});const circ=h('div',{class:'cmds'});
  const hist=h('div',{class:'hist'},h('div',{style:'height:2px'},h('span',{},'0')),h('div',{style:'height:2px'},h('span',{},'0')));
  const state=()=>{let a=[1,0];const s=Math.SQRT1_2;gates.forEach(g=>{if(g==='X')a=[a[1],a[0]];if(g==='Z')a=[a[0],-a[1]];if(g==='H')a=[s*(a[0]+a[1]),s*(a[0]-a[1])];});return a;};
  const show=()=>{circ.innerHTML='';circ.append(h('span',{style:'background:none;border:none'},'|0⟩ ─'));gates.forEach((g,i)=>circ.append(h('span',{title:'tap to remove',onclick:()=>{gates.splice(i,1);show();}},g)));circ.append(h('span',{style:'background:none;border:none'},'─ 📏'));
    const a=state();const r=x=>Math.abs(x)<1e-9?0:+x.toFixed(3);st.textContent=`state = ${r(a[0])}|0⟩ + ${r(a[1])}|1⟩\nP(0) = ${(a[0]**2*100).toFixed(0)}%   P(1) = ${(a[1]**2*100).toFixed(0)}%`;};
  const shots=()=>{const a=state();let z=0;for(let i=0;i<100;i++)if(Math.random()<a[0]**2)z++;[z,100-z].forEach((v,i)=>{hist.children[i].style.height=(v*1.2+2)+'px';hist.children[i].firstChild.textContent=v;});
    if(gates.join('')==='HH')fb(f,'🤯 H then H gives 0 every time! The two paths to |1⟩ cancel out (interference). Quantum algorithms use interference to boost right answers.','good');else if(gates.includes('H'))fb(f,'H makes an equal superposition: about 50/50. Now try H, H.','info');};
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
  const N=12;const pk=[3+Math.random()*6|0,3+Math.random()*6|0];
  const yieldAt=(i,j)=>Math.round(92*Math.exp(-((i-pk[0])**2+(j-pk[1])**2)/14)+4+3*Math.sin(i*1.7+j));
  const grid=h('div',{class:'heat',style:`grid-template-columns:repeat(${N},1fr)`});const f=h('div',{class:'feedback'});const sc=h('div',{class:'score'});let tried=0,best=0,algo=false;
  const col=y=>`hsl(${140*y/100},55%,${85-y*0.3}%)`;
  const cells=[];for(let j=N-1;j>=0;j--)for(let i=0;i<N;i++){const d=h('div',{title:`T ${40+i*10}°C, catalyst ${j*0.5} g`});d.onclick=()=>test(i,j,d);cells.push([i,j,d]);grid.append(d);}
  const cellAt=(i,j)=>cells.find(c=>c[0]===i&&c[1]===j)[2];
  const test=(i,j,d)=>{if(d.dataset.y)return;const y=yieldAt(i,j);d.dataset.y=y;d.style.background=col(y);d.textContent=y;tried++;best=Math.max(best,y);
    const waste=(tried*0.4).toFixed(1);sc.textContent=`Experiments: ${tried} · best yield: ${best}% · solvent waste: ${waste} L · energy ∝ temperature`;
    if(best>=90&&!algo){fb(f,`🎉 Found ${best}% yield in ${tried} experiments. Now press “Let the algorithm search” to compare. Self-driving labs pick the next experiment using what they learned.`,'good');done();}};
  const hill=async()=>{algo=true;cells.forEach(([,,d])=>{delete d.dataset.y;d.style.background='';d.textContent='';});tried=0;best=0;
    let i=Math.random()*N|0,j=Math.random()*N|0;test(i,j,cellAt(i,j));
    for(let s=0;s<30;s++){await new Promise(r=>setTimeout(r,250));let bi=i,bj=j,by=yieldAt(i,j);
      for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=N||nj>=N)continue;const d=cellAt(ni,nj);if(!d.dataset.y)test(ni,nj,d);const y=yieldAt(ni,nj);if(y>by){by=y;bi=ni;bj=nj;}}
      if(bi===i&&bj===j)break;i=bi;j=bj;}
    done();fb(f,`🤖 Hill-climbing stopped at ${best}% after ${tried} experiments. It climbs uphill from where it starts. Did it get stuck on a small hill? Real labs use smarter methods (like Bayesian optimisation) and also score safety, energy and waste.`,'info');algo=false;};
  el.append(h('p',{class:'note'},'↔ temperature 40→150 °C · ↕ catalyst 0→5.5 g (bottom to top). Numbers show % yield.'),grid,sc,h('div',{class:'row'},btn('🤖 Let the algorithm search','sky',hill),btn('↺ New reaction','pink',()=>location.reload())),f);
};

/* ---------- DESIGNER (generative molecule design + dual-use ethics) ---------- */
E.designer=(el,c,done)=>{
  const F=[[{n:'Benzene ring',s:-1,p:2,t:1},{n:'Pyridine ring',s:0,p:2,t:1},{n:'Cyclohexane',s:-2,p:1,t:0}],
           [{n:'Amide link',s:1,p:2,t:0},{n:'Ester link',s:0,p:1,t:1},{n:'Ether link',s:0,p:0,t:0}],
           [{n:'Hydroxyl (–OH)',s:2,p:1,t:0},{n:'Carboxylic acid',s:2,p:1,t:0},{n:'Fluorine',s:-1,p:2,t:1},{n:'Nitro group',s:-1,p:3,t:4},{n:'Organophosphate',s:0,p:4,t:9}]];
  const sel=F.map((opts,i)=>h('select',{'aria-label':'Fragment '+(i+1)},...opts.map((o,j)=>h('option',{value:j},o.n))));
  const meters=h('div',{});const f=h('div',{class:'feedback'});const eth=h('div',{});
  const score=idx=>{const fr=idx.map((j,i)=>F[i][j]);return{s:fr.reduce((a,x)=>a+x.s,0),p:fr.reduce((a,x)=>a+x.p,0),t:fr.reduce((a,x)=>a+x.t,0)};};
  const meter=(lab,v,max,lo,hi)=>h('div',{style:'margin:6px 0'},h('b',{},lab+': '+v),h('div',{class:'meter'},h('i',{style:`width:${Math.max(0,Math.min(100,(v+3)/(max+3)*100))}%`}),lo!=null?h('b',{style:`left:${(lo+3)/(max+3)*100}%;width:${(hi-lo)/(max+3)*100}%`}):null));
  const show=()=>{const idx=sel.map(s=>+s.value);const r=score(idx);meters.innerHTML='';meters.append(meter('Solubility',r.s,6,1,4),meter('Potency',r.p,10,4,6),meter('Toxicity risk',r.t,14,null,null));
    const ok=r.s>=1&&r.s<=4&&r.p>=4&&r.p<=6&&r.t<=1;if(ok){fb(f,'🎉 A promising candidate: soluble, potent and low toxicity. Next it would need lab tests, animal-free screens where possible, and clinical trials.','good');done();}else f.className='feedback';return r;};
  sel.forEach(s=>s.onchange=show);
  const ai=btn('✨ Ask the AI for ideas','lav',()=>{let all=[];F[0].forEach((_,a)=>F[1].forEach((_,b)=>F[2].forEach((_,c)=>all.push([a,b,c]))));all.sort((x,y)=>score(y).p-score(x).p);const top=all[0];top.forEach((j,i)=>sel[i].value=j);show();
    eth.innerHTML='';eth.append(h('div',{class:'feedback show bad'},`⚠️ The AI was told to maximise potency only. Its top idea uses an ${F[2][top[2]].n}: extremely potent, but this family includes nerve agents and toxic pesticides. What should you do?`),
      ...[['Publish the full list online so everyone can benefit','Open science is valuable, but publishing recipes for toxic compounds could enable harm. Experts call this a dual-use risk.'],
        ['Change the AI goal to penalise toxicity, log the incident, and tell your supervisor or ethics board','✅ Responsible choice: fix the objective, report through proper channels, and restrict access to dangerous outputs.'],
        ['Delete it and say nothing','Hiding problems means others may repeat the mistake. Safety teams need to know so they can add safeguards.']].map(([t,r])=>h('button',{class:'choice',type:'button',onclick:e=>{e.target.after(h('div',{class:'note',style:'margin:0 0 8px 12px'},r));e.target.disabled=true;}},t)));});
  el.append(h('div',{class:'slots'},...sel.map((s,i)=>h('div',{class:'slot ctrl'},h('label',{},['Core ring','Linker','Side group'][i]),s))),meters,h('p',{class:'note'},'Target window shown by dashed box. Toxicity should stay at 1 or below.'),h('div',{class:'row'},ai),f,eth);show();
};

/* ---------- QUANTUM CHEMISTRY ---------- */
E.quantumchem=(el,c,done)=>{
  const n=h('input',{type:'range',min:2,max:80,value:10});const out=h('div',{class:'console'});
  const fmt=b=>{const u=['bytes','KB','MB','GB','TB','PB','EB','ZB','YB'];let i=0;while(b>=1024&&i<u.length-1){b/=1024;i++;}return i===u.length-1&&b>1e3?b.toExponential(1)+' '+u[i]:b.toFixed(1)+' '+u[i];};
  const upd=()=>{const k=+n.value;const bytes=Math.pow(2,k)*16;out.textContent=`${k} spin-orbitals → 2^${k} = ${Math.pow(2,k).toExponential(2)} amplitudes\nClassical memory ≈ ${fmt(bytes)}\nQuantum computer: about ${k} qubits (plus extra for error correction)\n`+(k>=50?'😱 Beyond the biggest supercomputers. This is why Feynman suggested quantum computers!':k>=30?'💻 Needs a supercomputer already.':'📱 Fine on a laptop.');};
  n.oninput=upd;upd();
  const R=h('input',{type:'range',min:0.3,max:3,step:0.01,value:2});const cv=h('canvas',{class:'sim',width:700,height:240});const f=h('div',{class:'feedback'});const it=h('div',{class:'score'});let iters=0;
  const Eh=r=>-1.17+0.47*(1-Math.exp(-1.9*(r-0.74)))**2;
  const draw=()=>{const ctx=cv.getContext('2d');ctx.clearRect(0,0,700,240);const X=r=>40+(r-0.3)/2.7*640,Y=e=>20+(e+1.2)/0.75*190;
    ctx.strokeStyle='#bfa98a';ctx.beginPath();for(let r=0.3;r<=3;r+=0.01){const y=Math.min(230,Y(Eh(r)));r===0.3?ctx.moveTo(X(r),y):ctx.lineTo(X(r),y);}ctx.stroke();
    const r=+R.value;ctx.font='24px sans-serif';ctx.fillText('⚪',X(r)-30,Y(Eh(r))-6);ctx.fillText('⚪',X(r)+6,Y(Eh(r))-6);ctx.beginPath();ctx.arc(X(r),Y(Eh(r)),6,0,7);ctx.fillStyle='#e9806b';ctx.fill();
    ctx.fillStyle='#3d3229';ctx.font='12px Nunito';ctx.fillText('bond length (Å) →',590,236);ctx.fillText('energy',4,14);
    it.textContent=`Bond length ${r.toFixed(2)} Å · energy ${Eh(r).toFixed(4)} Hartree · tries: ${iters}`;};
  R.oninput=()=>{iters++;draw();if(Math.abs(+R.value-0.74)<0.03){fb(f,`🎉 Minimum found near 0.74 Å, the real H₂ bond length! A variational quantum algorithm does this: the quantum chip estimates the energy, a classical computer adjusts the settings, repeat until the energy is lowest.`,'good');done();}};
  const auto=btn('🤖 Run classical optimiser loop','sky',async()=>{let r=+R.value,step=0.2;for(let k=0;k<40;k++){const g=(Eh(r+0.01)-Eh(r-0.01))/0.02;r=Math.max(0.3,Math.min(3,r-step*g*2));R.value=r;iters++;draw();await new Promise(z=>setTimeout(z,90));}R.oninput();});
  el.append(h('p',{class:'note'},'Part 1: How big is the molecule problem?'),h('div',{class:'ctrl'},h('label',{},'Number of spin-orbitals'),n),out,
    h('p',{class:'note',style:'margin-top:14px'},'Part 2: Be the variational algorithm. Slide to find the lowest energy of H₂.'),h('div',{class:'ctrl'},h('label',{},'H–H bond length'),R),cv,it,h('div',{class:'row'},auto),f);draw();
};

window.ENGINES=E;window.h=h;
})();
