{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
// h = monthly rent in USD on a 12-month term. Shorter terms are multiplied by the factors below.
const FAKTOR={3:1.3,6:1.15,12:1};
const BARANG=[
 {id:'sofa2',n:'Two-Seat Sofa',k:'',h:120,f:'p-biru'},
 {id:'kulit',n:'Tufted Leather Chair',k:'Chairs',h:145,f:'p-kulit',pos:'50% 42%'},
 {id:'ottoman',n:'Lounge Chair and Ottoman',k:'Chairs',h:185,f:'p-ottoman'},
 {id:'kuning',n:'Curved Sofa, Yellow',k:'Sofas',h:160,f:'p-kuning',pos:'100% 50%'},
 {id:'lapis',n:'Low Plywood Chair',k:'Chairs',h:75,f:'p-lapis',pos:'50% 35%'},
 {id:'bundar',n:'Round Side Table',k:'Tables',h:35,f:'p-bundar',pos:'0 50%'},
 {id:'batang',n:'Live-Edge Side Table',k:'Tables',h:30,f:'p-samping',pos:'50% 92%'}
];
const KREDIT=[['repair','Wilfredo Rodríguez','CC0'],['flex','Breather','CC0'],['visit','Justin Schüler','CC0'],['santai','Henry McIntosh','CC0'],['lounge','Simon Rae','CC0'],['kulit','Sabri Tuzcu','CC0'],['perpus','Ben Garratt','CC0'],['pintu','David Hellmann','CC0'],['p-samping','Atilla Taskiran','CC0'],['p-bundar','Kari Shea','CC0'],['p-kuning','Christelle Bourgeois','CC0'],['p-biru','Naomi Hébert','CC0'],['p-lapis','Hiart','CC0'],
 ['makan','John Lord','CC BY 2.0','File:Finn_Juhl_House_interior.jpg'],['p-kulit','Luistxo','CC BY-SA 4.0','File:Barcelona_chair,_Guggenheim_Bilbao.jpg'],['p-ottoman','sailko','CC BY 2.5','File:Ngv_design,_charles_eames_and_herman_miller,_lounge_chair_670,_1956.JPG']];
const rp=n=>'$'+n.toLocaleString('en-US');
const harga=b=>Math.round(b.h*FAKTOR[dur]);
let dur=6, pilih=new Set(), kat='All';
const FIELDS=['name','phone'];
try{const s=JSON.parse(localStorage.getItem('room-on-loan')||'{}');if(FAKTOR[s.dur])dur=s.dur;pilih=new Set((s.pilih||[]).filter(i=>BARANG.some(b=>b.id===i)));FIELDS.forEach(i=>{if(s[i])$('#'+i).value=s[i]})}catch{}
const simpan=()=>{try{localStorage.setItem('room-on-loan',JSON.stringify({dur,pilih:[...pilih],...Object.fromEntries(FIELDS.map(i=>[i,$('#'+i).value]))}))}catch{}};

const KAT=['All',...new Set(BARANG.map(b=>b.k).filter(Boolean))];
$('#filter').innerHTML=KAT.map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('');
$('#mkat').innerHTML=KAT.map(k=>`<li><a href="#catalog" data-cat="${k}">${k==='All'?'All pieces':k}</a></li>`).join('');
$('#grid').innerHTML=BARANG.filter(b=>b.k).map(b=>`<article data-kat="${b.k}"><div class="pic"><img src="img/${b.f}.jpg" alt="${b.n}" loading="lazy" style="object-position:${b.pos||'50% 50%'}"><button class="add" type="button" data-add="${b.id}"></button></div><h3>${b.n}</h3><p>From ${rp(b.h)} / month</p></article>`).join('');
$('#credits').innerHTML='Stand-in photos from Wikimedia Commons, some cropped: '+KREDIT.map(([,o,l,p])=>p?`<a href="https://commons.wikimedia.org/wiki/${p}">${o}</a> (${l})`:`${o} (${l})`).join(', ')+'.';

const EX=['sofa2','kulit','bundar'].map(i=>BARANG.find(b=>b.id===i));
$('#ex').innerHTML=EX.map(b=>`<dt>${b.n}</dt><dd>${rp(b.h)}</dd>`).join(''); $('#extot').textContent=rp(EX.reduce((a,b)=>a+b.h,0));

function gambar(){
  const sofa=BARANG[0], isi=BARANG.filter(b=>pilih.has(b.id)), tot=isi.reduce((a,b)=>a+harga(b),0);
  $('#d'+dur).checked=true;
  $('#fprice').textContent=rp(harga(sofa)); $('#fdep').textContent=rp(harga(sofa));
  $$('[data-add]').forEach(b=>{const on=pilih.has(b.dataset.add);b.innerHTML=(on?'On your list':'Add to list')+`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${on?'M1.5 8.5l4.5 4.5L14.5 3.5':'M8 1v14M1 8h14'}"/></svg>`;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',b.textContent+': '+BARANG.find(x=>x.id===b.dataset.add).n)});
  $$('[data-count]').forEach(e=>e.textContent=isi.length);
  $$('#filter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kat));
  $$('#grid article').forEach(a=>a.hidden=kat!=='All'&&a.dataset.kat!==kat);
  $('#empty').hidden=isi.length>0; $('#sum').hidden=!isi.length;
  $('#list').innerHTML=isi.map(b=>`<li><img src="img/${b.f}.jpg" alt="" style="object-position:${b.pos||'45% 50%'}"><div>${b.n}</div><span>${rp(harga(b))}</span><button type="button" data-del="${b.id}" aria-label="Remove ${b.n}">Remove</button></li>`).join('');
  $('#sdur').textContent=`Per month, ${dur}-month term`; $('#stot').textContent=rp(tot); $('#sdep').textContent=rp(tot);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  if(b.dataset.add){pilih.has(b.dataset.add)?pilih.delete(b.dataset.add):pilih.add(b.dataset.add)}
  else if(b.dataset.del)pilih.delete(b.dataset.del);
  else if(b.dataset.k)kat=b.dataset.k;
  else if(b.dataset.go){const s=$('#strip');s.scrollBy({left:b.dataset.go*(s.firstElementChild.offsetWidth+12),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  else return;
  gambar();simpan();
});
$('#dur').addEventListener('change',e=>{dur=+e.target.value;gambar();simpan()});
$('#form').addEventListener('input',simpan);
$('#form').addEventListener('submit',e=>{e.preventDefault();$('#msg').textContent='This is a concept page, so your request hasn’t been sent to anyone.'});
$('#strip').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();$(`[data-go="${d}"]`).click()}});
// Rental terms. Wide screens show one topic with one answer; phones list every question and open answers in place
const HP=matchMedia('(max-width:760px)'), QA=$$('.qa');
const buka=(b,on)=>{b.setAttribute('aria-expanded',on);$('#'+b.getAttribute('aria-controls')).hidden=!on};
const topik=i=>{QA.forEach((g,n)=>g.hidden=n!==i);$$('#topics button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))};
const tata=()=>QA.forEach((g,n)=>g.querySelectorAll('button').forEach((b,m)=>buka(b,m===0&&(!HP.matches||n===0))));
$('#topics').addEventListener('click',e=>{const b=e.target.closest('button');if(b)topik(+b.dataset.t)});
QA.forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(HP.matches)buka(b,b.getAttribute('aria-expanded')!=='true');else g.querySelectorAll('button').forEach(x=>buka(x,x===b))}));
HP.addEventListener('change',tata);tata();topik(0);
// Phone menu: a native dialog, so focus stays inside it and Esc closes it
const menu=$('#menu');
let sentuh=false; // opened by tap or mouse: don't leave a focus mark on the Menu button afterwards
$('#open').onclick=e=>{sentuh=e.detail>0;if(!menu.open)menu.showModal()}; $('#close').onclick=()=>menu.close();
menu.addEventListener('close',()=>{if(sentuh)$('#open').blur()});
menu.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.cat){kat=a.dataset.cat;gambar()}menu.close()});
matchMedia('(min-width:761px)').addEventListener('change',e=>{if(e.matches)menu.close()});
const kepala=()=>$('header').classList.toggle('solid',scrollY>innerHeight-90);
addEventListener('scroll',kepala,{passive:true});kepala();
gambar();
}
