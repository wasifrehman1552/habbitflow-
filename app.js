const KEY='habitflow',$=s=>document.querySelector(s);
const CATS=['Health','Fitness','Education','Productivity','Spiritual Growth','Personal Development','Lifestyle'],TIMES=['Morning','Afternoon','Evening','Night'];
const ICONS=['⏰','🏃','💧','📚','🧠','🕌','🙏','✍️','📵','😴','🥗','💪','🎯','🧘'],COLS=['#6366f1','#8b5cf6','#14b8a6','#10b981','#0ea5e9','#f59e0b','#ec4899'];
const QUOTES=['Discipline creates freedom.','Small improvements every day create extraordinary results.','Consistency is more powerful than motivation.','Do not break the promise you made to yourself.'];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parse=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const today=()=>ymd(new Date()),uid=()=>Math.random().toString(36).slice(2,9);
let S=load(),R=30,calM=new Date(),selD=today();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.habits))return s}catch(e){}
const t=today(),L=[['Wake up at 5 AM','⏰','Health','Morning'],['Morning exercise','🏃','Fitness','Morning',30,'min'],['Drink water','💧','Health','Afternoon',8,'glasses'],['Read books','📚','Education','Evening',20,'pages'],['Study for two hours','🧠','Education','Afternoon',120,'min'],['Read Quran','🕌','Spiritual Growth','Morning'],['Pray regularly','🙏','Spiritual Growth','Afternoon'],['Write daily','✍️','Personal Development','Night'],['Avoid unnecessary phone usage','📵','Productivity','Evening'],['Sleep on time','😴','Health','Night']];
return{name:'Friend',theme:'dark',view:'home',log:{},habits:L.map((h,i)=>({id:uid(),name:h[0],icon:h[1],color:COLS[i%7],cat:h[2],time:h[3],target:h[4]||1,unit:h[5]||'',desc:'',days:[0,1,2,3,4,5,6],start:t,paused:false}))}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Could not save: storage is full or blocked.')}};
const sched=(h,ds)=>!h.paused&&h.start<=ds&&h.days.includes(parse(ds).getDay());
const val=(h,ds)=>(S.log[ds]||{})[h.id]||0,frac=(h,ds)=>Math.min(val(h,ds)/h.target,1);
function day(ds){const l=S.habits.filter(h=>sched(h,ds));return{l,n:l.length,done:l.filter(h=>frac(h,ds)>=1).length,p:l.reduce((a,h)=>a+frac(h,ds),0)}}
function back(n,off=0){const a=[];for(let i=n-1+off;i>=off;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(ymd(d))}return a}
function allDays(){const m=S.habits.reduce((a,h)=>h.start<a?h.start:a,today()),a=[];for(let d=parse(m);ymd(d)<=today();d.setDate(d.getDate()+1))a.push(ymd(d));return a}
function rate(ds){let n=0,p=0,d=0;ds.forEach(x=>{const r=day(x);n+=r.n;p+=r.p;d+=r.done});return{n,p,d,pct:n?Math.round(p/n*100):null}}
const fmt=v=>v==null?'–':v+'%';
function streak(f){let run=0,best=0;allDays().forEach(ds=>{const r=f(ds);if(r===null)return;if(r){run++;best=Math.max(best,run)}else if(ds!==today())run=0});return{cur:run,best}}
const sOver=()=>streak(ds=>{const r=day(ds);return r.n?r.done==r.n:null}),sHab=h=>streak(ds=>sched(h,ds)?frac(h,ds)>=1:null);
const growth=()=>({now:rate(back(30)).pct,prev:rate(back(30,30)).pct});
function ring(p,sz=130,c='#10b981'){const r=sz/2-10,C=2*Math.PI*r;return`<div class=ring><svg width=${sz} height=${sz} style="transform:rotate(-90deg)"><circle cx=${sz/2} cy=${sz/2} r=${r} fill=none stroke="#8884" stroke-width=10 /><circle cx=${sz/2} cy=${sz/2} r=${r} fill=none stroke="${c}" stroke-width=10 stroke-linecap=round stroke-dasharray=${C} stroke-dashoffset=${C*(1-(p||0)/100)} /></svg><b>${fmt(p)}</b></div>`}
function item(h,ds){const v=val(h,ds),m=h.target>1,st=Math.max(1,Math.round(h.target/10));
return`<div class=row><div class=ico style="background:${h.color}33">${h.icon}</div><div><b>${h.name}</b><br><small>${m?`${v}/${h.target} ${h.unit}`:h.cat}</small>${m?`<div class=bar><i style="width:${frac(h,ds)*100}%"></i></div>`:''}</div>${m?`<div class=st><button data-a=inc data-id=${h.id} data-d=${ds} data-s=-${st}>−</button><button data-a=inc data-id=${h.id} data-d=${ds} data-s=${st}>+</button></div>`:''}<button class="chk ${frac(h,ds)>=1?'on':''}" data-a=tog data-id=${h.id} data-d=${ds}>${frac(h,ds)>=1?'✓':''}</button></div>`}
const V={
home(){const t=today(),r=day(t),h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening',st=sOver(),gr=growth(),pct=r.n?Math.round(r.p/r.n*100):null,w=rate(back(7)).pct,m=rate(back(30)).pct;
const msg=pct==null?'No habits scheduled today. Rest well.':pct>=100?'Everything done today. Excellent work!':pct>=50?'More than halfway there. Keep going!':'Start with one small habit now.';
return`<h1>${g}, ${S.name}</h1><small>${new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small>
<div class="card hero">${ring(pct)}<div><b>${r.done} of ${r.n} done</b><br><small>${r.n-r.done} remaining</small><br><small>${msg}</small></div></div>
<div class=grid><div class=card><b>${S.habits.filter(x=>!x.paused).length}</b><small>Active</small></div><div class=card><b>${st.cur}🔥</b><small>Streak</small></div><div class=card><b>${st.best}</b><small>Best streak</small></div><div class=card><b>${fmt(gr.now)}</b><small>Growth score</small></div><div class=card><b>${fmt(w)}</b><small>This week</small></div><div class=card><b>${fmt(m)}</b><small>This month</small></div></div>
<div class=card><i>“${QUOTES[parse(t).getDate()%4]}”</i></div>`+TIMES.map(tm=>{const l=r.l.filter(x=>x.time==tm);return l.length?`<h2>${tm}</h2><div class=card>${l.map(x=>item(x,t)).join('')}</div>`:''}).join('')},
cal(){const y=calM.getFullYear(),mo=calM.getMonth(),first=new Date(y,mo,1).getDay(),n=new Date(y,mo+1,0).getDate(),t=today();
let c=['S','M','T','W','T','F','S'].map(x=>`<div class=h>${x}</div>`).join('')+'<div style=background:none></div>'.repeat(first);
for(let i=1;i<=n;i++){const ds=ymd(new Date(y,mo,i)),r=day(ds);let k='';if(ds>t)k='c-n';else if(r.n){k=r.done==r.n?'c-g':r.p>0?'c-y':ds==t?'':'c-r'}c+=`<div class="${k} ${ds==selD?'sel':''}" data-a=sel data-d=${ds}>${i}</div>`}
const sr=day(selD);
return`<h1>Calendar</h1><div class=card><div class=row><button class="btn g" data-a=cm data-s=-1>‹</button><div style=text-align:center><b>${calM.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b></div><button class="btn g" data-a=cm data-s=1>›</button></div><div class=cal>${c}</div><small>Green done · Yellow partial · Red missed · Grey no data</small></div>
<h2>${selD}</h2><div class=card>${sr.n?sr.l.map(x=>item(x,selD)).join(''):'<small>No habits scheduled on this date.</small>'}</div>`},
stats(){const ds=R?back(R):allDays(),r=rate(ds),g=growth(),sb=sOver().best,miss=r.n-r.d,dl=g.now!=null&&g.prev!=null?g.now-g.prev:null;
const per=S.habits.map(h=>{let n=0,p=0;ds.forEach(d=>{if(sched(h,d)){n++;p+=frac(h,d)}});return{h,n,pct:n?Math.round(p/n*100):null}}).sort((a,b)=>(b.pct??-1)-(a.pct??-1));
return`<h1>Analytics</h1><div class=pills>${[[7,'7 days'],[30,'30 days'],[90,'90 days'],[180,'6 months'],[0,'All time']].map(x=>`<button class="${R==x[0]?'on':''}" data-a=rg data-r=${x[0]}>${x[1]}</button>`).join('')}</div>
<div class="card hero">${ring(r.pct)}<div><b>Completion</b><br><small>${r.d} of ${r.n} completed</small><br><small>${miss} missed</small></div></div>
<div class=card><b>Personal Growth Score: ${fmt(g.now)}</b><br><small>Previous 30 days: ${fmt(g.prev)} ${dl==null?'':dl>=0?'▲ +'+dl:'▼ '+dl}</small><br><small>${g.now==null?'Not enough data yet':g.now>=80?'Consistency: excellent':g.now>=60?'Consistency: good':g.now>=40?'Consistency: fair':'Consistency: needs work'}</small></div>
<div class=card><b>Daily completion</b><canvas id=cv width=600 height=300></canvas></div>
<div class=card><b>Completed vs missed</b><div class=hero>${ring(r.pct,100,'#6366f1')}<small>${r.d} completed<br>${miss} missed</small></div></div>
<h2>By habit</h2><div class=card>${per.map(x=>{const s=sHab(x.h);return`<div class=row><div class=ico style="background:${x.h.color}33">${x.h.icon}</div><div>${x.h.name}<small> · 🔥${s.cur} · best ${s.best}</small><div class=bar><i style="width:${x.pct||0}%"></i></div></div><b>${fmt(x.pct)}</b></div>`}).join('')}</div>
<h2>Achievements</h2><div class=badges>${[3,7,14,30,60,100,365].map(n=>`<div class="bd ${sb>=n?'u':''}">${sb>=n?'🏆':'🔒'} ${n}-day</div>`).join('')}</div>`},
habits(){return`<h1>Habits</h1><button class=btn data-a=edit>+ New habit</button><div class=card>${S.habits.map(h=>`<div class=row style="opacity:${h.paused?.5:1}"><div class=ico style="background:${h.color}33">${h.icon}</div><div><b>${h.name}</b><br><small>${h.cat} · ${h.time} · ${h.target} ${h.unit}${h.paused?' · paused':''}</small></div><button class="btn g" data-a=pause data-id=${h.id}>${h.paused?'▶':'⏸'}</button><button class="btn g" data-a=edit data-id=${h.id}>✎</button></div>`).join('')||'<small>No habits yet. Add your first one.</small>'}</div>`},
set(){return`<h1>Settings</h1><div class=card><label>Display name</label><input id=nm value="${S.name.replace(/"/g,'&quot;')}"><button class=btn data-a=name>Save name</button><button class="btn g" data-a=theme>Switch to ${S.theme=='dark'?'light':'dark'} mode</button></div>
<div class=card><b>Backup</b><br><button class=btn data-a=exp>Export JSON backup</button><button class=btn data-a=csv>Export CSV history</button><button class="btn g" data-a=imp>Import backup</button><br><button class="btn d" data-a=reset>Reset app</button></div>
<div class=card><b>Privacy</b><br><small>All data stays on this device. Nothing is sent to any server. Clearing browser data or uninstalling the app erases it, so export a backup regularly.</small></div>
<div class=card><small>Reminders are not included in this version. Browsers cannot reliably fire notifications when an installed web app is closed.</small></div>`}};
function render(){document.body.dataset.t=S.theme;$('#main').innerHTML=V[S.view]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==S.view));if(S.view=='stats')bars()}
function bars(){const cv=$('#cv'),x=cv.getContext('2d'),ds=R?back(R):allDays(),W=cv.width,H=cv.height,bw=W/ds.length;x.clearRect(0,0,W,H);x.strokeStyle='#8885';x.fillStyle='#8aa';x.font='20px sans-serif';[0,50,100].forEach(v=>{const y=H-20-(H-30)*v/100;x.beginPath();x.moveTo(40,y);x.lineTo(W,y);x.stroke();x.fillText(v,0,y+6)});
const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#10b981');g.addColorStop(1,'#6366f1');x.fillStyle=g;
ds.forEach((d,i)=>{const r=day(d);if(!r.n)return;const h=(H-30)*r.p/r.n;x.fillRect(40+i*(W-40)/ds.length+1,H-20-h,Math.max(1,(W-40)/ds.length-2),h)})}
function dl(name,txt,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;a.click()}
function form(id){const h=S.habits.find(x=>x.id==id)||{name:'',icon:'🎯',color:COLS[0],cat:CATS[0],time:'Morning',target:1,unit:'',desc:'',days:[0,1,2,3,4,5,6],start:today()};
const o=(a,v)=>a.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
$('#dlg').innerHTML=`<h2>${id?'Edit':'New'} habit</h2><label>Name</label><input id=fn value="${h.name.replace(/"/g,'&quot;')}"><label>Description</label><input id=fd value="${(h.desc||'').replace(/"/g,'&quot;')}"><label>Icon</label><select id=fi>${o(ICONS,h.icon)}</select><label>Color</label><select id=fc>${COLS.map(c=>`<option value=${c} ${c==h.color?'selected':''} style="color:${c}">● ${c}</option>`).join('')}</select><label>Category</label><select id=fk>${o(CATS,h.cat)}</select><label>Time of day</label><select id=ft>${o(TIMES,h.time)}</select><label>Daily target (1 = simple check)</label><input id=fg type=number min=1 value=${h.target}><label>Unit (e.g. pages, min)</label><input id=fu value="${h.unit}"><label>Start date</label><input id=fs type=date value=${h.start}><label>Days</label><div class=days>${['Su','Mo','Tu','We','Th','Fr','Sa'].map((d,i)=>`<label><input type=checkbox class=fy value=${i} ${h.days.includes(i)?'checked':''}>${d}</label>`).join('')}</div><br><button class=btn data-a=sv data-id="${id||''}">Save</button><button class="btn g" data-a=close>Cancel</button>${id?`<button class="btn d" data-a=del data-id=${id}>Delete</button>`:''}`;$('#dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,d=b.dataset.d,h=S.habits.find(x=>x.id==id);
if(a=='nav'){S.view=b.dataset.v}
else if(a=='tog'){const l=S.log[d]=S.log[d]||{};l[id]=frac(h,d)>=1?0:h.target}
else if(a=='inc'){const l=S.log[d]=S.log[d]||{};l[id]=Math.max(0,(l[id]||0)+ +b.dataset.s)}
else if(a=='sel'){selD=d}
else if(a=='cm'){calM=new Date(calM.getFullYear(),calM.getMonth()+ +b.dataset.s,1)}
else if(a=='rg'){R=+b.dataset.r}
else if(a=='edit'){form(id);return}
else if(a=='close'){$('#dlg').close();return}
else if(a=='pause'){h.paused=!h.paused}
else if(a=='sv'){const n=$('#fn').value.trim(),days=[...document.querySelectorAll('.fy:checked')].map(x=>+x.value),tg=Math.max(1,+$('#fg').value||1);if(!n||!days.length){alert('Enter a name and choose at least one day.');return}
const o={name:n,desc:$('#fd').value,icon:$('#fi').value,color:$('#fc').value,cat:$('#fk').value,time:$('#ft').value,target:tg,unit:$('#fu').value,start:$('#fs').value||today(),days};
if(id)Object.assign(h,o);else S.habits.push({id:uid(),paused:false,...o});$('#dlg').close()}
else if(a=='del'){if(!confirm('Delete this habit and its history?'))return;S.habits=S.habits.filter(x=>x.id!=id);Object.values(S.log).forEach(l=>delete l[id]);$('#dlg').close()}
else if(a=='name'){S.name=$('#nm').value.trim()||'Friend'}
else if(a=='theme'){S.theme=S.theme=='dark'?'light':'dark'}
else if(a=='exp'){dl('habitflow-backup-'+today()+'.json',JSON.stringify(S),'application/json');return}
else if(a=='csv'){const q=s=>'"'+String(s).replace(/"/g,'""')+'"';let c='date,habit,category,target,value,completed\n';allDays().forEach(ds=>day(ds).l.forEach(x=>c+=[ds,q(x.name),q(x.cat),x.target,val(x,ds),frac(x,ds)>=1?1:0].join(',')+'\n'));dl('habitflow-history.csv',c,'text/csv');return}
else if(a=='imp'){$('#imp').click();return}
else if(a=='reset'){if(!confirm('Erase ALL data? This cannot be undone.'))return;localStorage.removeItem(KEY);S=load()}
save();render()});
$('#imp').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(!Array.isArray(o.habits)||typeof o.log!='object'||o.habits.some(h=>!h.id||!h.name||!(h.target>0)||!Array.isArray(h.days)))throw 0;if(!confirm('Replace current data with this backup?'))return;S=Object.assign(load(),o);save();render()}catch(x){alert('This file is not a valid HabitFlow backup.')}});e.target.value=''});
render();setTimeout(()=>$('#splash').classList.add('off'),700);
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js');
