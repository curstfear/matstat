"use strict";
/* Интерактивные опыты. Каждый: {id,t,s,run(el)} */
const tcrit=k=>{const z=1.959964;return z+(z**3+z)/(4*k)+(5*z**5+16*z**3+3*z)/(96*k*k)+(3*z**7+19*z**5+17*z**3-15*z)/(384*k**3)};
const mean=a=>a.reduce((s,b)=>s+b,0)/a.length;
const median=a=>{const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const tasks=a=>`<div class="ex"><b>Попробуй и объясни, почему так:</b><ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
const stat=(n,v)=>`<div class="stat"><small>${n}</small><b>${v}</b></div>`;

const LABS=[
{id:'mean',t:'Среднее и медиана',s:'добавляй значения и смотри',run(el){
  let a=[5,6,7,7,8];
  el.innerHTML=`<p>Нажимай на число, чтобы добавить значение в выборку.</p><div class="keys">${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<button data-v="${i}">${i}</button>`).join('')}</div>
  <div class="plot" id="pl"></div><div class="stats" id="st"></div><div class="row"><button class="btn" id="undo">Убрать последнее</button><button class="btn" id="clr">Заново</button></div>`
  +tasks(['Сделай среднее меньше медианы на целый балл.','Добавь один 0. Что изменилось сильнее: среднее или медиана?','Получи среднее 5 с маленьким s, потом среднее 5 с большим s.','Добейся V больше 33 %.']);
  const q=s=>el.querySelector(s);
  function draw(){
    const cnt={};let dots='';const X=v=>20+v*30;
    a.forEach(v=>{cnt[v]=(cnt[v]||0)+1;dots+=`<circle cx="${X(v)}" cy="${128-(cnt[v]-1)*13}" r="6" fill="#1cb0f6"/>`});
    const m=a.length?mean(a):0,md=a.length?median(a):0,s=a.length>1?Math.sqrt(a.reduce((t,v)=>t+(v-m)**2,0)/(a.length-1)):0;
    q('#pl').innerHTML=`<svg viewBox="0 0 340 165"><line x1="14" x2="326" y1="137" y2="137" stroke="currentColor" opacity=".3"/>${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<text x="${X(i)}" y="150" text-anchor="middle" font-size="10" fill="currentColor">${i}</text>`).join('')}${dots}${a.length?`<line x1="${X(m)}" x2="${X(m)}" y1="12" y2="137" stroke="#ff4b4b" stroke-width="2"/><line x1="${X(md)}" x2="${X(md)}" y1="12" y2="137" stroke="#58cc02" stroke-width="2" stroke-dasharray="5 4"/>`:''}<text x="14" y="163" font-size="10" fill="#ff4b4b">— среднее</text><text x="90" y="163" font-size="10" fill="#58cc02">- - медиана</text></svg>`;
    q('#st').innerHTML=stat('n',a.length)+stat('среднее',nf(m))+stat('медиана',nf(md))+stat('s',nf(s))+stat('V, %',m?nf(s/m*100,0):'0');
  }
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(a.length<40){a.push(+b.dataset.v);draw()}});
  q('#undo').onclick=()=>{a.pop();draw()};q('#clr').onclick=()=>{a=[];draw()};draw();
}},
{id:'corr',t:'Корреляция и прямая',s:'ставь точки пальцем',run(el){
  let p=[[2,3],[3,5],[5,4],[6,7],[8,8]],res=true;
  el.innerHTML=`<p>Касайся поля, чтобы поставить точку. Красные отрезки это остатки.</p><div class="plot" id="pl"></div><div class="stats" id="st"></div>
  <div class="row"><button class="btn" id="undo">Убрать точку</button><button class="btn" id="clr">Очистить</button><button class="btn" id="res">Остатки</button></div>`
  +tasks(['Получи r больше 0,9, затем r меньше −0,9.','Нарисуй точки дугой: связь видна, а r около нуля.','Поставь ровное облако, потом один далёкий выброс. Что стало с r и прямой?','Сделай пологую прямую при r около 1: сила связи и наклон это разное.']);
  const q=s=>el.querySelector(s),X=v=>30+v*29,Y=v=>310-v*29;
  function draw(){
    let line='',r=NaN,a=NaN,b=NaN;
    if(p.length>1){const mx=mean(p.map(d=>d[0])),my=mean(p.map(d=>d[1]));let xy=0,xx=0,yy=0;p.forEach(([x,y])=>{xy+=(x-mx)*(y-my);xx+=(x-mx)**2;yy+=(y-my)**2});
      if(xx>0){b=xy/xx;a=my-b*mx;r=yy>0?xy/Math.sqrt(xx*yy):0;
        line=`<line x1="${X(0)}" y1="${Y(a)}" x2="${X(10)}" y2="${Y(a+10*b)}" stroke="#a560e8" stroke-width="3" clip-path="url(#c)"/>`+(res?p.map(([x,y])=>`<line x1="${X(x)}" x2="${X(x)}" y1="${Y(y)}" y2="${Y(a+b*x)}" stroke="#ff4b4b" stroke-width="1.5"/>`).join(''):'')}}
    let g='';for(let i=0;i<=10;i+=2)g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${Y(0)}" y2="${Y(10)}" stroke="currentColor" opacity=".1"/><line y1="${Y(i)}" y2="${Y(i)}" x1="${X(0)}" x2="${X(10)}" stroke="currentColor" opacity=".1"/><text x="${X(i)}" y="325" font-size="11" text-anchor="middle" fill="currentColor">${i}</text><text x="20" y="${Y(i)+4}" font-size="11" text-anchor="end" fill="currentColor">${i}</text>`;
    q('#pl').innerHTML=`<svg viewBox="0 0 330 330" id="sv" style="touch-action:manipulation"><clipPath id="c"><rect x="${X(0)}" y="${Y(10)}" width="290" height="290"/></clipPath>${g}${line}${p.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="#1cb0f6"/>`).join('')}</svg>`;
    q('#st').innerHTML=stat('r',isNaN(r)?'нет':nf(r))+stat('r²',isNaN(r)?'нет':nf(r*r))+stat('прямая',isNaN(b)?'нет':`ŷ = ${nf(a,1)} ${b<0?'−':'+'} ${nf(Math.abs(b))}x`);
    q('#sv').onclick=e=>{const sv=q('#sv'),pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const c=pt.matrixTransform(sv.getScreenCTM().inverse()),x=Math.round((c.x-30)/29*2)/2,y=Math.round((310-c.y)/29*2)/2;if(x>=0&&x<=10&&y>=0&&y<=10){p.push([x,y]);draw()}};
  }
  q('#undo').onclick=()=>{p.pop();draw()};q('#clr').onclick=()=>{p=[];draw()};q('#res').onclick=()=>{res=!res;draw()};draw();
}},
{id:'t',t:'От чего зависит t',s:'крути разницу, разброс и n',run(el){
  el.innerHTML=`<p>Две группы одинакового размера. Меняй ползунки и смотри, когда различие становится значимым.</p><div class="plot" id="pl"></div><div class="stats" id="st"></div><div id="ver" class="verdict"></div>
  <label>Разница средних: <b id="vd"></b><input type="range" id="d" min="0" max="10" step="0.5" value="3"></label>
  <label>Разброс s: <b id="vs"></b><input type="range" id="s" min="1" max="10" step="0.5" value="5"></label>
  <label>Людей в каждой группе: <b id="vn"></b><input type="range" id="n" min="4" max="60" step="1" value="10"></label>`
  +tasks(['Сделай различие 3 значимым, не меняя саму разницу. Два способа.','Может ли очень маленькая разница стать значимой? Что для этого нужно?','Разница 8, а вывода сделать нельзя. Как так получилось?']);
  const q=s=>el.querySelector(s);
  function draw(){
    const d=+q('#d').value,s=+q('#s').value,n=+q('#n').value,k=2*n-2,t=d/(s*Math.sqrt(2/n)),c=tcrit(k);
    const curve=(m,col)=>{let pts='';for(let x=-22;x<=32;x+=.5)pts+=`${(x+22)*6.3},${120-100*Math.exp(-((x-m)**2)/(2*s*s))} `;return`<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="3"/><line x1="${(m+22)*6.3}" x2="${(m+22)*6.3}" y1="20" y2="120" stroke="${col}" stroke-dasharray="4 4"/>`};
    q('#pl').innerHTML=`<svg viewBox="0 0 340 130">${curve(0,'#1cb0f6')}${curve(d,'#ff9600')}<line x1="0" x2="340" y1="121" y2="121" stroke="currentColor" opacity=".3"/></svg>`;
    q('#vd').textContent=nf(d);q('#vs').textContent=nf(s);q('#vn').textContent=n;
    q('#st').innerHTML=stat('t',nf(t))+stat('t кр.',nf(c))+stat('k',k);
    const v=q('#ver');v.textContent=t>c?'Различие значимо: H₀ отвергаем':'Незначимо: разница может быть случайной';v.className='verdict '+(t>c?'ok':'no');
  }
  el.querySelectorAll('input').forEach(i=>i.oninput=draw);draw();
}}
];
