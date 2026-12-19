/* Living sky: the page's light changes smoothly with the visitor's local time and day.
   A tint layer (multiply blend) and a star field fade between dawn, morning, noon, dusk and night.
   A sun/moon dial in the nav shows where we are in the day; learners can preview any hour. */
(function(){
const h=window.h;
// [hour, tint colour, tint strength, star strength]
const K=[[0,'#2b2878',.40,1],[4.5,'#2d2a80',.38,1],[5.5,'#6a4c93',.30,.5],[6.3,'#ff8f70',.22,.1],[7.5,'#ffc78a',.10,0],[9,'#fff1d0',.03,0],
         [12,'#ffffff',0,0],[15.5,'#ffe9b0',.04,0],[17.5,'#ffb36b',.12,0],[18.6,'#ff7a5c',.22,.05],[19.4,'#7a4f9e',.30,.35],[20.5,'#35307f',.36,.8],[22,'#2b2878',.40,1],[24,'#2b2878',.40,1]];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const sample=hr=>{for(let i=0;i<K.length-1;i++){const[a,ca,oa,sa]=K[i],[b,cb,ob,sb]=K[i+1];if(hr>=a&&hr<=b){const t=(hr-a)/(b-a||1);const e=t*t*(3-2*t);return{c:mix(hex(ca),hex(cb),e),o:oa+(ob-oa)*e,s:sa+(sb-sa)*e};}}return{c:[27,31,75],o:.42,s:1};};
const phase=hr=>hr<5?['Night','🌙']:hr<7?['Dawn','🌅']:hr<11?['Morning','🌤️']:hr<14?['Noon','☀️']:hr<17.5?['Afternoon','🌞']:hr<19.5?['Dusk','🌇']:hr<21.5?['Evening','🌆']:['Night','🌙'];
const greet=hr=>hr<5?'Still awake? Rest is good for learning too.':hr<12?'Good morning, explorer!':hr<17.5?'Good afternoon, explorer!':hr<21.5?'Good evening, explorer!':'Good night, explorer! Time to rest soon.';
// layers
const tint=h('div',{id:'skytint','aria-hidden':'true'});const stars=h('div',{id:'stars','aria-hidden':'true'});
for(let i=0;i<70;i++){const s=h('i',{});s.style.left=Math.random()*100+'%';s.style.top=Math.random()*100+'%';s.style.animationDelay=(Math.random()*4)+'s';s.style.transform=`scale(${.4+Math.random()})`;stars.append(s);}
document.body.append(tint,stars);
// dial
const W=74,H=38;const svg=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="M4 ${H-4} A ${W/2-4} ${H-8} 0 0 1 ${W-4} ${H-4}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4" opacity=".45"/><line x1="2" y1="${H-4}" x2="${W-2}" y2="${H-4}" stroke="currentColor" stroke-width="2" opacity=".35"/><g id="orb"><circle r="8"/></g></svg>`;
const dial=h('button',{class:'skydial',type:'button','aria-haspopup':'dialog','aria-label':'Sky and time of day'});dial.innerHTML=svg+'<span class="lbl"></span>';
const pop=h('div',{class:'skypop',role:'dialog','aria-label':'Living sky'});
const slider=h('input',{type:'range',min:0,max:23.99,step:.05,'aria-label':'Preview time of day'});
const ptitle=h('h4',{});const ptext=h('p',{class:'note'});const follow=h('button',{class:'btn sm green',type:'button'},'🕒 Follow my clock');
pop.append(ptitle,ptext,h('label',{class:'note',style:'font-weight:800'},'Preview another time of day:'),slider,h('div',{class:'row',style:'margin-top:8px'},follow,h('button',{class:'btn sm white',type:'button',onclick:()=>pop.classList.remove('show')},'Close')),
  h('p',{class:'note',style:'margin:8px 0 0'},'Uses only your device clock. Nothing is sent anywhere.'));
let preview=null;
const apply=()=>{const now=new Date();const hr=preview??(now.getHours()+now.getMinutes()/60);const sm=sample(hr);
  tint.style.background=`rgb(${sm.c})`;tint.style.opacity=sm.o;stars.style.opacity=sm.s;document.documentElement.style.setProperty('--night',sm.s.toFixed(2));
  const day=hr>=5.6&&hr<=19;const t=day?(hr-5.6)/(19-5.6):((hr>=19?hr-19:hr+5)/10.6);const ang=Math.PI*(1-t);
  const x=W/2+(W/2-8)*Math.cos(ang),y=(H-4)-(H-10)*Math.sin(ang);const orb=dial.querySelector('#orb');orb.setAttribute('transform',`translate(${x.toFixed(1)},${y.toFixed(1)})`);
  orb.innerHTML=day?'<circle r="7.5" fill="#ffc83d" stroke="#24223f" stroke-width="1.5"/><g stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return`<line x1="${(10*Math.cos(r)).toFixed(1)}" y1="${(10*Math.sin(r)).toFixed(1)}" x2="${(13*Math.cos(r)).toFixed(1)}" y2="${(13*Math.sin(r)).toFixed(1)}"/>`;}).join('')+'</g>'
    :'<circle r="7.5" fill="#f4f1ff" stroke="#24223f" stroke-width="1.5"/><circle r="6.5" cx="3.5" cy="-2.5" fill="#7c5cff" opacity=".85"/>';
  const [pn,pe]=phase(hr);const dn=now.toLocaleDateString(undefined,{weekday:'short'});
  dial.querySelector('.lbl').textContent=`${pe} ${preview==null?dn+' · ':''}${pn}`;dial.title=`${pn}${preview!=null?' (preview)':''}: the page light follows the time of day`;
  const hh=Math.floor(hr),mm=Math.round((hr-hh)*60)%60;const tstr=new Date(2000,0,1,hh,mm).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
  ptitle.textContent=`${pe} ${pn} · ${tstr}`;ptext.textContent=preview==null?`${greet(hr)} It's ${now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}. The light on this page changes gently through the day, just like the sky outside.`:'Previewing. Press "Follow my clock" to go back to your real time.';
  if(document.activeElement!==slider)slider.value=hr;document.body.dataset.phase=pn.toLowerCase();};
slider.oninput=()=>{preview=+slider.value;apply();};follow.onclick=()=>{preview=null;apply();};
dial.onclick=()=>pop.classList.toggle('show');
const navWrap=document.querySelector('.nav .wrap');if(navWrap){navWrap.insertBefore(dial,navWrap.querySelector('ul'));navWrap.append(pop);}
apply();setInterval(()=>{if(preview==null)apply();},60000);
})();
