"use strict";
const app=document.getElementById('app');
const KEY='matstat2';
let db={v:null,done:{},xp:0,read:{}};
try{db=Object.assign(db,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
const ARTS=KB.flatMap(s=>s[1]);
const LESSONS=UNITS.flatMap(u=>u.l.map(l=>Object.assign(l,{u})));
let session=null;

/* талисман */
const mascot=(mood='ok',size=90)=>`<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="93" rx="34" ry="4" fill="#000" opacity=".1"/><path d="M8 82C24 82 27 14 50 14S76 82 92 82Q95 90 86 90H14Q5 90 8 82Z" fill="#ce82ff"/><circle cx="41" cy="48" r="8" fill="#fff"/><circle cx="59" cy="48" r="8" fill="#fff"/><circle cx="42" cy="${mood==='sad'?51:49}" r="4" fill="#3c3c3c"/><circle cx="58" cy="${mood==='sad'?51:49}" r="4" fill="#3c3c3c"/><path d="${mood==='sad'?'M42 70Q50 62 58 70':mood==='happy'?'M40 61Q50 76 60 61Z':'M43 63Q50 70 57 63'}" fill="${mood==='happy'?'#3c3c3c':'none'}" stroke="#3c3c3c" stroke-width="3" stroke-linecap="round"/></svg>`;
const bubble=(t,mood)=>`<div class="talk">${mascot(mood,84)}<div class="bubble">${t}</div></div>`;

const ICONS={path:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',base:'<path d="M4 4h6a2 2 0 0 1 2 2 2 2 0 0 1 2-2h6v15h-6a2 2 0 0 0-2 2 2 2 0 0 0-2-2H4z"/>',labs:'<path d="M9 3h6v2h-1v4l5 9a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3l5-9V5H9z"/>',work:'<path d="M6 3h9l4 4v14H6zM9 11h7v2H9zm0 4h7v2H9z" fill-rule="evenodd"/>'};
const tabs=cur=>`<nav class="tabs">${[['path','Путь'],['base','База'],['labs','Опыты'],['work','Работа']].map(([id,t])=>`<a href="#${id}" class="${cur===id?'on':''}"${cur===id?' aria-current="page"':''}><svg viewBox="0 0 24 24">${ICONS[id]}</svg>${t}</a>`).join('')}</nav>`;
const head=(title,back)=>`<header>${back?`<a class="back" href="#${back}" aria-label="Назад">‹</a>`:''}<h1>${title}</h1></header>`;
function view(html,tab){app.className=tab?'with-tabs':'';app.innerHTML=html+(tab?tabs(tab):'');window.scrollTo(0,0)}
const $=s=>app.querySelector(s),$$=s=>[...app.querySelectorAll(s)];

/* ---- вариант ---- */
function chooseVariant(){
  view(`<div class="center">${bubble('Привет! Я Сигма. Чей вариант тренируем? Методы в них немного разные.','happy')}
  <button class="btn big" data-v="17">Вариант 17</button><p class="mute">Шапиро – Уилка, Левене, r через отклонения</p>
  <button class="btn big blue" data-v="21">Вариант 21</button><p class="mute">Жарка – Бера, r через суммы</p></div>`);
  $$('[data-v]').forEach(b=>b.onclick=()=>{db.v=+b.dataset.v;persist();go('path')});
}

/* ---- путь ---- */
function pathScreen(){
  const next=LESSONS.find(l=>db.done[l.id]==null),done=LESSONS.filter(l=>db.done[l.id]!=null).length;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  let i=0;
  view(`<div class="statbar"><a href="#variant" class="chip">Вариант ${db.v}</a><span class="chip gold">★ ${done}/${LESSONS.length}</span><span class="chip blue">⚡ ${db.xp}</span></div>
  ${standalone?'':`<details class="install"><summary>Поставить как приложение</summary><p><b>iPhone:</b> открой в Safari, нажми «Поделиться», потом «На экран Домой».</p><p><b>Android:</b> открой в Chrome, меню ⋮, «Добавить на главный экран».</p></details>`}
  ${UNITS.map((u,n)=>`<section style="--c:${u.c};--d:${u.d}"><div class="unit"><small>Раздел ${n+1}</small><b>${u.t}</b></div><div class="path">${u.l.map(l=>{const s=db.done[l.id],x=Math.round(Math.sin(i++*1.1)*64);
    return`<a class="node ${s!=null?(s===100?'gold':'done'):''} ${next===l?'next':''}" href="#start/${l.id}" style="--x:${x}px">${next===l?'<em>СТАРТ</em>':''}<i>${s===100?'♛':s!=null?'✓':l.ic}</i><span>${l.t}${s!=null?` · ${s}%`:''}</span></a>`}).join('')}</div></section>`).join('')}
  ${done===LESSONS.length?bubble('Вся дорожка пройдена. Открой «Финал» ещё раз: вопросы будут другие.','happy'):''}`,'path');
}

function startScreen(id){
  const l=LESSONS.find(x=>x.id===id);if(!l)return go('path');
  const text=l.boss?'Это репетиция защиты: 12 заданий и 3 жизни. Отвечай так, будто перед тобой преподаватель.'
    :l.id==='def'?'Здесь нет вариантов ответа. Говори вслух своими словами, потом честно отметь, что прозвучало.'
    :l.id==='calc'?'Считаем руками с новыми числами. Возьми бумагу и калькулятор.'
    :'Не угадывай: перед ответом скажи себе, почему именно так.';
  view(`${head(l.t,'path')}<main class="center">${bubble(text)}
  ${l.kb?`<a class="btn big" href="#base/${l.kb}">Сначала прочитать</a>`:''}
  <button class="btn big green" id="go">Начать урок</button></main>`);
  $('#go').onclick=()=>{session=newSession(l);go('run')};
}

/* ---- урок ---- */
function newSession(l){const q=build(l,db.v);return{l,queue:q,total:q.length,done:0,first:0,lives:3,xp:0}}
function frame(body,btn){
  const s=session;
  view(`<div class="lhead"><a href="#path" class="x" aria-label="Выйти">✕</a><div class="prog"><i style="width:${s.done/s.total*100}%"></i></div>${s.l.boss?`<span class="hearts">♥ ${s.lives}</span>`:''}</div>
  <main class="lesson">${body}</main><div class="foot" id="foot">${btn}</div>`);
}
function verdict(ok,html,item){
  const s=session,boss=s.l.boss;
  s.queue.shift();
  if(ok){s.done++;if(!item.tries){s.first++;s.xp+=10}else s.xp+=5}
  else if(boss){s.done++;s.lives--}
  else if((item.tries||0)<2){const n=item.g?make(item.g):item;n.tries=(item.tries||0)+1;s.queue.push(n)}
  else s.done++;
  const f=$('#foot');f.className='foot '+(ok?'ok':'no');
  f.innerHTML=`<div class="fb" role="status"><b>${ok?pick(['Отлично!','Верно!','Именно так!']):'Пока нет'}</b>${html}</div><button class="btn big ${ok?'green':'red'}" id="nx">Дальше</button>`;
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
  frame(`${bubble('Ответь вслух, как преподавателю.')}<h2>${it.q}</h2><div id="pts"></div>`,'<button class="btn big green" id="ok">Я ответил, показать пункты</button>');
  $('#ok').onclick=()=>{
    $('#pts').innerHTML=`<p class="mute">Отметь то, что ты сказал сам:</p>${it.points.map((p,i)=>`<label class="opt check"><input type="checkbox" data-c="${i}"><span>${p}</span></label>`).join('')}`;
    $('#ok').textContent='Готово';
    $('#ok').onclick=()=>{const n=$$('[data-c]:checked').length,ok=n>=Math.ceil(it.points.length*.7);
      verdict(ok,`<p>Прозвучало ${n} из ${it.points.length}. ${ok?'':'Перечитай пропущенное и скажи ещё раз целиком.'}</p>`,Object.assign(it,{g:null}))};
  };
}
function askNum(it){
  frame(`<small class="tag">${it.title}</small><h2 class="small">${it.text}</h2>
  ${it.steps.map((s,i)=>`<label class="num">${s[0]}<span><button class="btn sign" data-s="${i}" aria-label="Сменить знак">±</button><input id="i${i}" inputmode="decimal" autocomplete="off"></span></label>`).join('')}
  ${it.reject!=null?'<p><b>Что с H₀?</b></p><div class="row"><button class="opt" data-d="1">Отвергаем</button><button class="opt" data-d="0">Не отвергаем</button></div>':''}
  <button class="link" id="hint">Подсказать формулу</button><p id="ht" class="ex" hidden>${it.hint}</p>`,'<button class="btn big green" id="ok">Проверить</button>');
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
  const s=session,pct=Math.round(s.first/s.total*100),won=s.l.boss?s.lives>0:pct>=50;
  if(won){db.done[s.l.id]=Math.max(db.done[s.l.id]||0,pct)}
  db.xp+=s.xp;persist();session=null;
  view(`<main class="center">${mascot(won?'happy':'sad',150)}<h2>${won?(s.l.boss?'Защита пройдена!':'Урок пройден!'):(s.l.boss?'Жизни кончились':'Пока не засчитано')}</h2>
  <div class="stats">${stat('С первого раза',pct+' %')}${stat('Очки',s.xp)}</div>
  <p class="mute">${pct>=85?'Тема держится уверенно.':pct>=60?'Неплохо. Пройди ещё раз: числа будут новые.':'Прочитай тему в «Базе» и вернись.'}</p>
  ${s.l.kb&&pct<85?`<a class="btn big" href="#base/${s.l.kb}">Открыть тему</a>`:''}
  <button class="btn big" id="again">Ещё раз</button><a class="btn big green" href="#path">Продолжить</a></main>`);
  $('#again').onclick=()=>{session=newSession(s.l);step()};
}

/* ---- база ---- */
function baseScreen(){
  view(`${head('База')}<main>${bubble('Читай по порядку: каждая тема объясняет, зачем метод нужен и как думать.')}
  <a class="card row2" href="#work"><b>Моя работа: что и зачем делалось</b><small>ИДЗ-1 и ИДЗ-2 по шагам</small></a>
  ${KB.map(([sec,a])=>`<h3>${sec}</h3>${a.map(x=>`<a class="card row2" href="#base/${x.id}"><b>${x.t}${db.read[x.id]?' <span class="ok-t">✓</span>':''}</b><small>${x.s}</small></a>`).join('')}`).join('')}</main>`,'base');
}
function article(id){
  const i=ARTS.findIndex(a=>a.id===id);if(i<0)return go('base');
  const a=ARTS[i],nx=ARTS[i+1];db.read[id]=true;persist();
  view(`${head(a.t,'base')}<main class="read">${typeof a.h==='function'?a.h(db.v):a.h}
  ${nx?`<a class="btn big green" href="#base/${nx.id}">Дальше: ${nx.t}</a>`:'<a class="btn big green" href="#path">К урокам</a>'}</main>`,'base');
}

/* ---- опыты ---- */
function labsScreen(){
  view(`${head('Опыты')}<main>${bubble('Покрути руками, и формулы станут понятными.','happy')}${LABS.map(l=>`<a class="card row2" href="#lab/${l.id}"><b>${l.t}</b><small>${l.s}</small></a>`).join('')}</main>`,'labs');
}
function labScreen(id){
  const l=LABS.find(x=>x.id===id);if(!l)return go('labs');
  view(`${head(l.t,'labs')}<main id="lab"></main>`,'labs');l.run($('#lab'));
}

/* ---- моя работа ---- */
function workScreen(){
  const v=db.v;
  const s=(t,why,got,mean)=>`<details class="ask"><summary>${t}</summary><p><b>Зачем:</b> ${why}</p><p><b>Что вышло:</b> ${got}</p><p><b>Что это значит:</b> ${mean}</p></details>`;
  view(`${head('Моя работа')}<main><p class="mute">Вариант ${v}. На каждом шаге сначала сам скажи «зачем», потом открывай.</p><h3>ИДЗ-1: состояние (X) и сложность (Y), 24 человека, α = 0,05</h3>
  ${s('1. Числовые характеристики','понять, где середина и насколько люди различаются.','средние 5,96 и 6,81; медиана и мода 7; s = 2,93 и 1,41; V = 49,1 % и 20,6 %; 95 % интервалы 4,72 – 7,19 и 6,22 – 7,41.','типичная оценка одна и та же, но состояние у людей разное, а сложность оценивают похоже.')}
  ${s('2. Нормальность','следующие критерии рассчитаны на нормальные данные.',(v===21?'JB = 1,74 и 0,25, оба меньше 5,99':'W = 0,929 и 0,957, p = 0,094 и 0,377')+'; доли по трём сигмам близки к 68, 95, 99,7.','H₀ о нормальности не отвергается. Это приближение: выборка мала, оценки целые.')}
  ${s('3. Равенство дисперсий','проверить, одинаков ли разброс двух оценок.','F = 8,563 / 1,974 = 4,34 при критическом 2,31'+(v===21?'.':'; Левене: F = 7,54, p = 0,009.'),'равенство не подтверждается. Оговорка: выборки парные, а критерий рассчитан на независимые.')}
  ${s('4. Корреляция','узнать, связаны ли оценки.','r = 0,558; '+(v===21?'критический r = 0,404':'t = 3,16 при критическом 2,07')+'; Спирмен 0,595.','прямая заметная значимая связь. Причину она не доказывает.')}
  ${s('5. Регрессия','описать связь уравнением.','ŷ = 5,215 + 0,268x; R² = 0,312; F = 9,97 > 4,30; ошибка 1,19 балла.','+1 балл состояния в среднем даёт +0,27 балла сложности. Прогноз по человеку неточный.')}
  ${s('6. Выводы и решение','перевести числа на язык руководителя.','7 из 24 (№ 4, 6, 9, 19, 20, 23, 24) оценили состояние в 4 и ниже.','сложность не менять, поговорить с этими людьми и помочь, через 1–2 месяца повторить опрос.')}
  <h3>ИДЗ-2: сравнение средних</h3>
  ${s('Задача 1','выяснить, различаются ли средние 34 и 31 (n = 8 и 12).','F = 1,36 < 4,71; общая дисперсия 26,89; t = 1,27; t кр.(18) = 2,10.','различие незначимо: может быть случайным.')}
  ${s('Задача 2','выяснить, различаются ли средние 36,67 и 27,67 (n = 6 и 6).','общая дисперсия 38,27; t = 2,52; t кр.(10) = 2,23.','средние различаются значимо.')}
  <a class="btn big green" href="#start/def">Потренироваться говорить</a></main>`,'work');
}

/* ---- маршруты ---- */
function go(h){if(location.hash==='#'+h)render();else location.hash=h}
function render(){
  const [r,id]=location.hash.slice(1).split('/');
  if(r!=='run')session=null;
  if(!db.v||r==='variant')return chooseVariant();
  if(r==='run')return session?step():go('path');
  ({base:()=>id?article(id):baseScreen(),labs:labsScreen,lab:()=>labScreen(id),work:workScreen,start:()=>startScreen(id)}[r]||pathScreen)();
}
addEventListener('hashchange',render);
render();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
