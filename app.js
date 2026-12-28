"use strict";
const app=document.getElementById('app');
const KEY='matstat2';
let db={v:null,done:{},xp:0,step:{},mem:{},pos:{}};
try{db=Object.assign(db,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
if(db.ver!==9){db.pos={};Object.keys(db.mem).forEach(k=>/^(r|line)\d/.test(k)&&delete db.mem[k]);db.ver=9}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
const LESSONS=UNITS.flatMap(u=>u.l.map(l=>Object.assign(l,{u})));
let session=null;

/* талисман */
const mascot=(mood='ok',size=90)=>`<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="93" rx="34" ry="4" fill="#000" opacity=".1"/><path d="M8 82C24 82 27 14 50 14S76 82 92 82Q95 90 86 90H14Q5 90 8 82Z" fill="#ce82ff"/><circle cx="41" cy="48" r="8" fill="#fff"/><circle cx="59" cy="48" r="8" fill="#fff"/><circle cx="42" cy="${mood==='sad'?51:49}" r="4" fill="#3c3c3c"/><circle cx="58" cy="${mood==='sad'?51:49}" r="4" fill="#3c3c3c"/><path d="${mood==='sad'?'M42 70Q50 62 58 70':mood==='happy'?'M40 61Q50 76 60 61Z':'M43 63Q50 70 57 63'}" fill="${mood==='happy'?'#3c3c3c':'none'}" stroke="#3c3c3c" stroke-width="3" stroke-linecap="round"/></svg>`;
const bubble=(t,mood)=>`<div class="talk">${mascot(mood,84)}<div class="bubble">${t}</div></div>`;

const ICONS={path:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',work:'<path d="M6 3h9l4 4v14H6zM9 11h7v2H9zm0 4h7v2H9z" fill-rule="evenodd"/>',mem:'<path d="M12 3a7 7 0 0 0-4 12.7V18h8v-2.3A7 7 0 0 0 12 3zM9 19h6v2H9z"/>',forms:'<path d="M5 4h14v4h-2.5V6.5H10L14 12l-4 5.5h6.5V16H19v4H5v-2l5-6-5-6z"/>',words:'<path d="M4 4h6a2 2 0 0 1 2 2 2 2 0 0 1 2-2h6v15h-6a2 2 0 0 0-2 2 2 2 0 0 0-2-2H4z"/>',more:'<path d="M9 3h6v2h-1v4l5 9a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3l5-9V5H9z"/>'};
const tabs=cur=>`<nav class="tabs">${[['path','Учёба'],['work','Работа'],['forms','Формулы'],['mem','Запомнить'],['more','Ещё']].map(([id,t])=>`<a href="#${id}" class="${cur===id?'on':''}"${cur===id?' aria-current="page"':''}><svg viewBox="0 0 24 24">${ICONS[id]}</svg>${t}</a>`).join('')}</nav>`;
const head=(title,back)=>`<header>${back?`<a class="back" href="#${back}" aria-label="Назад">‹</a>`:''}<h1>${title}</h1></header>`;
function view(html,tab){app.className=tab?'with-tabs':'';app.innerHTML=html+(tab?tabs(tab):'');if(tab==='work'||tab==='forms')app.querySelectorAll('main>details').forEach(linkTerms);window.scrollTo(0,0)}
const $=s=>app.querySelector(s),$$=s=>[...app.querySelectorAll(s)];

/* ---- вариант ---- */
function chooseVariant(){
  view(`<div class="center">${bubble('Привет! Какой у тебя вариант?','happy')}
  <button class="btn big green" data-v="17">Вариант 17</button>
  <button class="btn big blue" data-v="21">Вариант 21</button></div>`);
  $$('[data-v]').forEach(b=>b.onclick=()=>{db.v=+b.dataset.v;persist();go('path')});
}

/* ---- учёба ---- */
const COLORS=[['#58cc02','#46a302'],['#1cb0f6','#1590cc'],['#a560e8','#8546c4'],['#ff9600','#d97f00']];
const stepColor=i=>COLORS[i<4?0:i<8?1:i<12?2:3];
function pathScreen(){
  const n=STEPS.filter(s=>db.step[s.id]).length,k=STEPS.findIndex(s=>!db.step[s.id]),cur=STEPS[k];
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  view(`<header class="home"><h1>Матстат</h1><a href="#variant" class="chip">Вариант ${db.v}</a></header>
  <main><div class="hero">${mascot(n?'happy':'ok',72)}<div><b>${cur?(n?`Пройдено ${n} из ${STEPS.length}`:'Начнём с самого начала'):'Все темы пройдены!'}</b><div class="prog"><i style="width:${n/STEPS.length*100}%"></i></div></div></div>
  ${cur?`<a class="btn big green" href="#step/${cur.id}">${n?'Продолжить':'Начать'}: ${cur.t}</a>`:'<a class="btn big green" href="#start/final">Репетиция защиты</a>'}
  ${memDue(db.v).length?`<a class="btn big" href="#mem">Запомнить: ${memDue(db.v).length}</a>`:''}
  <div class="steps">${STEPS.map((s,i)=>`<a class="stepr ${db.step[s.id]?'done':''} ${i===k?'cur':''}" href="#step/${s.id}" style="--c:${stepColor(i)[0]};--d:${stepColor(i)[1]}"><i>${db.step[s.id]?'✓':i+1}</i><span><b>${s.t}</b><small>${s.s}</small></span></a>`).join('')}</div>
  ${standalone?'':`<details><summary>Поставить на главный экран</summary><p><b>iPhone:</b> открой в Safari, нажми «Поделиться», потом «На экран Домой».</p><p><b>Android:</b> открой в Chrome, меню ⋮, «Добавить на главный экран».</p></details>`}</main>`,'path');
}

/* тема: одна карточка на экран, потом вопросы */
function stepScreen(id){
  const i=STEPS.findIndex(s=>s.id===id);if(i<0)return go('path');
  const st=STEPS[i],cards=cardsOf(st,db.v);let n=Math.min(db.pos[id]||0,cards.length-1);
  const show=()=>{
    const [tag,title,html]=cards[n],last=n===cards.length-1;db.pos[id]=n;persist();
    view(`<div class="lhead"><a href="#path" class="x" aria-label="Закрыть">✕</a><div class="prog"><i style="width:${(n+1)/cards.length*100}%"></i></div><small class="mute">${n+1}/${cards.length}</small></div>
    <main class="read"><small class="tag">${tag}</small><h2>${title}</h2>${html}</main>
    <div class="foot two">${n?'<button class="btn big" id="bk">Назад</button>':''}<button class="btn big green" id="fw">${last?'К вопросам':'Дальше'}</button></div>`);
    wireDemos($('.read'));linkTerms($('.read'));if(!db.seenTip&&$('.term')){$('.read').insertAdjacentHTML('beforeend','<p class="mute">Подчёркнутые слова можно нажимать, там объяснение.</p>');if(n)db.seenTip=1}
    $('.read').style.paddingBottom=$('.foot').offsetHeight+20+'px';
    if(n)$('#bk').onclick=()=>{n--;show()};
    $('#fw').onclick=()=>{if(last){session=stepSession(st);go('run')}else{n++;show()}};
  };
  show();
}
function stepSession(st){const q=quizOf(st,db.v).map(make);return{l:{id:st.id,t:st.t,step:st},queue:q,total:q.length,done:0,first:0,lives:3,xp:0}}

/* ---- практика ---- */
function moreScreen(){
  view(`${head('Ещё')}<main><a class="card row2" href="#words"><b>Все слова</b><small>каждый термин простыми словами</small></a><h3>Задания труднее</h3><p>Сначала пройди темы в «Учёбе».</p>
  <h3>Покрутить руками</h3>${LABS.map(l=>`<a class="card row2" href="#lab/${l.id}"><b>${l.t}</b><small>${l.s}</small></a>`).join('')}
  ${UNITS.map(u=>`<h3>${u.t}</h3>${u.l.map(l=>`<a class="card row2" href="#start/${l.id}"><b>${l.t}</b><small>${db.done[l.id]!=null?`лучший результат ${db.done[l.id]} %`:'ещё не пройдено'}</small></a>`).join('')}`).join('')}</main>`,'more');
}
function wordsScreen(){view(`${head('Все слова','more')}<main>${GLOSS.map(([a,b])=>`<div class="word"><b>${a}</b><span>${b}</span></div>`).join('')}</main>`,'more')}

function startScreen(id){
  const l=LESSONS.find(x=>x.id===id);if(!l)return go('path');
  const text=l.boss?'Репетиция защиты: 12 заданий и 3 жизни.':l.id==='def'?'Отвечай вслух, потом отметь, что прозвучало.':l.id==='calc'?'Возьми бумагу и калькулятор.':'Задания труднее, чем в «Учёбе». Забыл слово? Нажми «Слова».';
  view(`${head(l.t,'more')}<main class="center">${bubble(text)}
  <button class="btn big green" id="go">Начать</button>${l.kb?`<a class="btn big" href="#step/${l.kb}">Повторить тему</a>`:''}</main>`);
  $('#go').onclick=()=>{session=newSession(l);go('run')};
}

/* ---- словарик поверх экрана ---- */
function gloss(){
  const d=document.createElement('dialog');d.className='gloss';
  d.innerHTML=`<div class="gh"><b>Словарик</b><button class="btn" data-x>Закрыть</button></div>${GLOSS.map(([a,b])=>`<p><b>${a}</b>: ${b}</p>`).join('')}`;
  document.body.append(d);d.querySelector('[data-x]').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();d.showModal();
}
addEventListener('hashchange',()=>document.querySelectorAll('dialog').forEach(d=>d.close()));

/* ---- урок ---- */
function newSession(l){const q=build(l,db.v);return{l,queue:q,total:q.length,done:0,first:0,lives:3,xp:0}}
function frame(body,btn){
  const s=session;
  view(`<div class="lhead"><a href="#${s.l.step?'path':s.l.form?'forms':'more'}" class="x" aria-label="Выйти">✕</a><div class="prog"><i style="width:${s.done/s.total*100}%"></i></div>${s.l.boss?`<span class="hearts">♥ ${s.lives}</span>`:''}<button class="chip" id="gl">Слова</button></div>
  <main class="lesson">${body}</main><div class="foot" id="foot">${btn}</div>`);
  $('#gl').onclick=gloss;
}
function verdict(ok,html,item){
  const s=session,boss=s.l.boss;
  s.queue.shift();
  if(ok){s.done++;if(!item.tries){s.first++;s.xp+=10}else s.xp+=5}
  else if(boss){s.done++;s.lives--}
  else if((item.tries||0)<2){const n=item.g?make(item.g):item;n.tries=(item.tries||0)+1;s.queue.push(n)}
  else s.done++;
  const f=$('#foot');f.className='foot '+(ok?'ok':'no');
  f.innerHTML=`<div class="fb" role="status"><b>${ok?pick(['Отлично!','Верно!','Именно так!']):'Пока нет'}</b>${html}</div><button class="btn big ${ok?'green':'red'}" id="nx">Дальше</button>`;linkTerms(f.querySelector('.fb'));
  $$('.lesson button,.lesson input').forEach(e=>e.disabled=true);
  $('.lesson').style.paddingBottom=f.offsetHeight+16+'px';
  $('#nx').onclick=step;
}
function step(){
  const s=session;
  if(!s.queue.length||(s.l.boss&&s.lives<=0))return finish();
  const it=s.queue[0];
  ({c:askChoice,e:askOpen,n:askNum})[it.t](it);
}
function askChoice(it){
  const opts=shuffle([it.a,...it.w]);let sel=null;
  frame(`<h2>${it.q}</h2>${opts.map((o,i)=>`<button class="opt" data-i="${i}">${o[0]}</button>`).join('')}`,'<button class="btn big green" id="ok" disabled>Проверить</button>');
  $$('.opt').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;$$('.opt').forEach(x=>x.classList.toggle('sel',x===b));$('#ok').disabled=false});
  $('#ok').onclick=()=>{
    const ok=opts[sel]===it.a;
    $$('.opt').forEach((b,i)=>{b.classList.remove('sel');if(opts[i]===it.a)b.classList.add('right');else if(i===sel)b.classList.add('wrong')});
    verdict(ok,ok?`<p>${it.a[1]}</p>`:`<p><u>Почему не твой:</u> ${opts[sel][1]}</p><p><u>Верно:</u> ${it.a[0]}. ${it.a[1]}</p>`,it);
  };
}
function askOpen(it){
  frame(`<small class="tag">Ответь вслух</small><h2>${it.q}</h2><div id="pts"></div>`,'<button class="btn big green" id="ok">Показать, что нужно было сказать</button>');
  $('#ok').onclick=()=>{
    $('#pts').innerHTML=`<p class="mute">Отметь, что прозвучало в ответе:</p>${it.points.map((p,i)=>`<label class="opt check"><input type="checkbox" data-c="${i}"><span>${p}</span></label>`).join('')}`;
    $('#ok').textContent='Готово';
    $('#ok').onclick=()=>{const n=$$('[data-c]:checked').length,ok=n>=Math.ceil(it.points.length*.7);
      verdict(ok,`<p>Прозвучало ${n} из ${it.points.length}. ${ok?'':'Перечитай пропущенное и скажи ещё раз целиком.'}</p>`,Object.assign(it,{g:null}))};
  };
}
function askNum(it){
  frame(`<small class="tag">${it.title}</small><h2 class="small">${it.text}</h2>
  ${it.steps.map((s,i)=>`<label class="num">${s[0]}<span>${it.plain?'':`<button class="btn sign" data-s="${i}" aria-label="Сменить знак">±</button>`}<input id="i${i}" inputmode="decimal" autocomplete="off"></span></label>`).join('')}
  ${it.reject!=null?'<p><b>Что с H₀?</b></p><div class="row"><button class="opt" data-d="1">Отвергаем</button><button class="opt" data-d="0">Не отвергаем</button></div>':''}
  <button class="link" id="hint">Подсказка</button><p id="ht" class="ex" hidden>${it.hint}</p>`,'<button class="btn big green" id="ok">Проверить</button>');
  let dec=null;
  $$('[data-s]').forEach(b=>b.onclick=()=>{const e=$('#i'+b.dataset.s);e.value=/^[-−]/.test(e.value)?e.value.slice(1):'-'+e.value});
  $$('[data-d]').forEach(b=>b.onclick=()=>{dec=b.dataset.d==='1';$$('[data-d]').forEach(x=>x.classList.toggle('sel',x===b))});
  $('#hint').onclick=()=>$('#ht').hidden=false;
  $('#ok').onclick=()=>{
    const vals=it.steps.map((s,i)=>parseFloat($('#i'+i).value.replace(',','.').replace('−','-')));
    if(vals.some(isNaN)||(it.reject!=null&&dec===null)){$('#ok').textContent='Заполни всё и проверь';return}
    let ok=true;
    it.steps.forEach((s,i)=>{const g=Math.abs(vals[i]-s[1])<=Math.max(.02,Math.abs(s[1])*.01);$('#i'+i).className=g?'right':'wrong';ok=ok&&g});
    if(it.reject!=null)ok=ok&&dec===it.reject;
    verdict(ok,`<p>${it.sol}</p>`,it);
  };
}
function finish(){
  if(session.l.step)return stepDone();if(session.l.form)return formDone();
  const s=session,pct=Math.round(s.first/s.total*100),won=s.l.boss?s.lives>0:pct>=50;
  if(won){db.done[s.l.id]=Math.max(db.done[s.l.id]||0,pct)}
  db.xp+=s.xp;persist();session=null;
  view(`<main class="center">${mascot(won?'happy':'sad',150)}<h2>${won?(s.l.boss?'Защита пройдена!':'Урок пройден!'):(s.l.boss?'Жизни кончились':'Пока не засчитано')}</h2>
  <div class="stats">${stat('С первого раза',pct+' %')}${stat('Очки',s.xp)}</div>
  <p class="mute">${pct>=85?'Тема держится уверенно.':pct>=60?'Неплохо. Пройди ещё раз: числа будут новые.':'Повтори тему и вернись.'}</p>
  ${s.l.kb&&pct<85?`<a class="btn big" href="#step/${s.l.kb}">Повторить тему</a>`:''}
  <button class="btn big" id="again">Ещё раз</button><a class="btn big green" href="#more">Продолжить</a></main>`);
  $('#again').onclick=()=>{session=newSession(s.l);step()};
}

function stepDone(){
  const s=session,st=s.l.step,nx=STEPS[STEPS.indexOf(st)+1];
  db.step[st.id]=1;db.pos[st.id]=0;db.xp+=s.xp;persist();session=null;
  view(`<main class="center">${mascot('happy',150)}<h2>Тема пройдена!</h2><p>С первого раза верно: ${s.first} из ${s.total}.</p>
  ${nx?`<a class="btn big green" href="#step/${nx.id}">Дальше: ${nx.t}</a>`:'<a class="btn big green" href="#start/final">Репетиция защиты</a>'}
  <button class="btn big" id="mm">Запомнить: ${QA[st.id](db.v).length} по этой теме</button><button class="btn big" id="again">Ещё раз вопросы</button><a class="btn big" href="#path">Ко всем темам</a></main>`);
  $('#again').onclick=()=>{session=stepSession(st);step()};$('#mm').onclick=()=>memRun(memAll(db.v).filter(c=>c.step===st.id));
}

/* ---- опыты ---- */
function labScreen(id){
  const l=LABS.find(x=>x.id===id);if(!l)return go('more');
  view(`${head(l.t,'more')}<main id="lab"></main>`,'more');l.run($('#lab'));
}

/* ---- моя работа ---- */
function workScreen(){
  const v=db.v,secs=REPORT[v],ttl=s=>/^\d/.test(s.sec)?s.sec:s.sec;
  const list=f=>{const g=[];secs.filter(s=>s.file===f).forEach(s=>{const l=g[g.length-1];l&&l.sec===s.sec?(l.c=l.c.concat(s.c)):g.push({...s,c:s.c})});
    return g.map(s=>`<details class="ask"><summary>${ttl(s)}</summary>${s.c.map(c=>`<h4>${c.t}</h4>${block(c,v)}`).join('')}<p><a class="lnk" href="#step/${s.step}">Открыть тему с объяснением</a></p></details>`).join('')};
  view(`${head('Моя работа')}<main><p>Здесь фразы прямо из файла, вариант ${v}. Под каждой написано, что она значит. Можно открыть файл рядом и идти по порядку.</p>
  <h3>ИДЗ-1</h3>${list('ИДЗ-1')}<h3>ИДЗ-2</h3>${list('ИДЗ-2')}
  <a class="btn big green" href="#step/say">Как рассказать работу</a></main>`,'work');
}

/* ---- маршруты ---- */
function go(h){if(location.hash==='#'+h)render();else location.hash=h}
function render(){
  const [r,id]=location.hash.slice(1).split('/');
  if(r!=='run')session=null;
  if(!db.v||r==='variant')return chooseVariant();
  if(r==='run')return session?step():go('path');
  ({step:()=>stepScreen(id),more:moreScreen,words:wordsScreen,mem:memScreen,forms:formScreen,lab:()=>labScreen(id),work:workScreen,start:()=>startScreen(id)}[r]||pathScreen)();
}
addEventListener('hashchange',render);
render();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
