{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
// h = monthly rent in USD on a 12-month term. Shorter terms are multiplied by the factors below.
const FAKTOR={3:1.3,6:1.15,12:1};
const BARANG=[
 {id:'armchair',n:'Teak and Cane Armchairs, Pair',k:'',h:90,f:'armchair',pos:'65% 50%'},
 {id:'captain',n:'Captain’s Chairs, Pair',k:'Chairs',h:75,f:'p-captain',alt:'Two teak and cane chairs on curved metal frames'},
 {id:'credenza',n:'French Country Credenza',k:'Storage',h:160,f:'p-credenza',alt:'One end of a long solid wood credenza, close up'},
 {id:'drum',n:'Mango Wood End Table',k:'Tables',h:25,f:'p-drum'},
 {id:'pedestal',n:'Marble-Top Pedestal',k:'Tables',h:20,f:'p-pedestal',alt:'Turned wood side table with a round marble top'},
 {id:'leatherette',n:'Leatherette Armchairs, Pair',k:'Chairs',h:50,f:'p-leather'},
 {id:'empire',n:'French Empire Sofa',k:'Sofas',h:135,f:'p-empire'},
 {id:'liveedge',n:'Live-Edge Table, 2 Benches',k:'Tables',h:115,f:'p-liveedge'},
 {id:'biedermeier',n:'Biedermeier Chairs, Pair',k:'Chairs',h:175,f:'p-biedermeier',alt:'Two wood armchairs with black and gold striped seats'},
 {id:'oval',n:'Oval Coffee Table',k:'Tables',h:20,f:'p-oval'},
 {id:'hepplewhite',n:'Hepplewhite Sofa',k:'Sofas',h:270,f:'p-hepplewhite'},
 {id:'desk',n:'Regency Writing Desk',k:'Tables',h:90,f:'p-desk'},
 {id:'mcm',n:'Midcentury Credenza',k:'Storage',h:75,f:'p-mcm'}
];
const rp=n=>'$'+n.toLocaleString('en-US');
const harga=b=>Math.round(b.h*FAKTOR[dur]);
let dur=6, pilih=new Set(), kat='All';
const FIELDS=['name','phone'];
try{const s=JSON.parse(localStorage.getItem('room-on-loan')||'{}');if(FAKTOR[s.dur])dur=s.dur;pilih=new Set((s.pilih||[]).filter(i=>BARANG.some(b=>b.id===i)));FIELDS.forEach(i=>{if(s[i])$('#'+i).value=s[i]})}catch{}
const simpan=()=>{try{localStorage.setItem('room-on-loan',JSON.stringify({dur,pilih:[...pilih],...Object.fromEntries(FIELDS.map(i=>[i,$('#'+i).value]))}))}catch{}};

const KAT=['All',...new Set(BARANG.map(b=>b.k).filter(Boolean))];
$('#filter').innerHTML=KAT.map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('');
$('#mkat').innerHTML=KAT.map(k=>`<li><a href="#catalog" data-cat="${k}">${k==='All'?'All pieces':k}</a></li>`).join('');
$('#grid').innerHTML=BARANG.filter(b=>b.k).map((b,i)=>`<article data-kat="${b.k}"><h3><span class="no">N°${String(i+1).padStart(3,'0')}</span> ${b.n}</h3><div><div class="pic"><img src="img/${b.f}.jpg" alt="${b.alt||b.n}" loading="lazy"><button class="add" type="button" data-add="${b.id}"></button></div><p>From ${rp(b.h)} / month</p></div></article>`).join('');

const EX=['empire','leatherette','drum'].map(i=>BARANG.find(b=>b.id===i));
$('#ex').innerHTML=EX.map(b=>`<dt>${b.n}</dt><dd>${rp(b.h)}</dd>`).join(''); $('#extot').textContent=rp(EX.reduce((a,b)=>a+b.h,0));

function gambar(){
  const sofa=BARANG[0], isi=BARANG.filter(b=>pilih.has(b.id)), tot=isi.reduce((a,b)=>a+harga(b),0);
  $('#d'+dur).checked=true;
  $('#fprice').textContent=rp(harga(sofa)); $('#fdep').textContent=rp(harga(sofa));
  $$('[data-add]').forEach(b=>{const on=pilih.has(b.dataset.add);b.innerHTML=(on?'On your list':'Add to list')+`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${on?'M1.5 8.5l4.5 4.5L14.5 3.5':'M8 1v14M1 8h14'}"/></svg>`;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',b.textContent+': '+BARANG.find(x=>x.id===b.dataset.add).n)});
  $$('[data-count]').forEach(e=>e.textContent=isi.length);
  $$('#filter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kat));
  // Column widths rotate row by row, so the pattern is counted over the pieces on show, not over the whole catalog
  let urut=0;$$('#grid article').forEach(a=>{a.hidden=kat!=='All'&&a.dataset.kat!==kat;if(!a.hidden)a.dataset.pos=urut++%12});
  $('#empty').hidden=isi.length>0; $('#sum').hidden=!isi.length;
  $('#list').innerHTML=isi.map(b=>`<li><img src="img/${b.f}.jpg" alt="" style="object-position:${b.pos||'50% 50%'}"><div>${b.n}</div><span>${rp(harga(b))}</span><button type="button" data-del="${b.id}" aria-label="Remove ${b.n}">Remove</button></li>`).join('');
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
