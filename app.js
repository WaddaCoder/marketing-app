let D={},decisions={};
try{decisions=JSON.parse(localStorage.getItem('decisions')||'{}')}catch(e){}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// [[concept:id]] and [[book:id]] in any data text become links
const rich=s=>esc(s).replace(/\[\[(concept|book):([\w-]+)\]\]/g,(m,t,id)=>{const o=(t==='book'?D.books:D.concepts).find(x=>x.id===id);return o?`<a class="link" href="#${t}-${id}">${esc(o.title||o.name)}</a>`:''});
const status=e=>decisions[e.id]||e.status;
const shown=()=>D.examples.filter(e=>status(e)==='approved');
const source=e=>e.source.type==='book'?`<a class="link" href="#book-${e.source.book}">${esc(D.books.find(b=>b.id===e.source.book).title)}</a>, ${(D.books.find(b=>b.id===e.source.book).unit)||'p.'} ${e.source.page}`:e.source.type==='email'?'Your email to Al Ries':'Proposed by Claude, approved by you'+(e.source.url?` · <a class="link" href="${esc(e.source.url)}" target="_blank" rel="noopener">${esc(e.source.label)}</a>`:'');
const exRow=e=>`<div class="row"><b>${esc(e.title)}</b><div>${rich(e.text)}</div><small>${source(e)} · <a class="link" href="#concept-${e.concept}">${esc(D.concepts.find(c=>c.id===e.concept).name)}</a></small></div>`;
const list=(rows,empty)=>rows.length?`<div class="list">${rows.join('')}</div>`:`<p class="note">${empty}</p>`;
const cRow=c=>`<a class="row" href="#concept-${c.id}"><b>${esc(c.name)}</b><small>${esc(c.definition)}</small></a>`;
const chips=(ids,t,arr)=>`<div class="chips">${ids.map(i=>{const o=arr.find(x=>x.id===i);return o?`<a href="#${t}-${i}">${esc(o.title||o.name)}</a>`:''}).join('')}</div>`;

function page(title,sub,body,extra){
  $('head').innerHTML=`<div class="in">${extra?.back?'<button id="back">‹ Back</button>':''}<div class="${extra?.cover?'bookhead':''}">${extra?.cover?`<img src="${extra.cover}" alt="">`:''}<div><h1>${esc(title)}</h1><div class="sub">${esc(sub)}</div></div></div></div>`;
  $('view').innerHTML=body;
  if($('back'))$('back').onclick=()=>history.length>1?history.back():location.hash='books';
}
const screens={
  books(){page('Library',`${D.books.length} books, each with its own page`,`<div class="grid">${D.books.map(b=>`<a href="#book-${b.id}"><img src="${b.cover}" alt="${esc(b.title)}"></a>`).join('')}</div>`)},
  book(id){const b=D.books.find(x=>x.id===id);if(!b)return screens.books();
    const ex=shown().filter(e=>e.source.book===id);
    page(b.title,`${b.author}${b.year?' · '+b.year:''}`,`<p class="lead">${rich(b.core)}</p>
      <h2>${esc(b.modelName)}</h2><ol class="steps">${b.model.map(m=>`<li>${rich(m)}</li>`).join('')}</ol>
      <h2>Concepts in this book</h2>${list(D.concepts.filter(c=>c.books.some(x=>x.id===id)).map(cRow),'None linked yet.')}
      <h2>Examples cited</h2>${list(ex.map(exRow),'None added yet.')}
      ${b.chapters?`<h2>Chapters</h2><div class="list">${b.chapters.map(c=>`<details class="row"><summary><b>${esc(c.t)}</b><small>${b.unit?`${b.unit} ${c.from}${c.to>c.from?'–'+c.to:''}`:`pp. ${c.from}–${c.to}`}</small></summary><div>${rich(c.s)}</div></details>`).join('')}</div>`:''}
      <h2>Page-by-page notes</h2><p><a class="link" href="${b.ledger}" target="_blank" rel="noopener">Open the ledger in Notion</a></p>`,{back:1,cover:b.cover})},
  concepts(){page('Concepts',`${D.concepts.length} ideas, linked across books`,list(D.concepts.map(cRow),''))},
  concept(id){const c=D.concepts.find(x=>x.id===id);if(!c)return screens.concepts();
    page(c.name,'Concept',`<p class="lead">${rich(c.definition)}</p><p>${rich(c.note)}</p>
      <h2>Taught in</h2>${list(c.books.map(x=>{const b=D.books.find(y=>y.id===x.id);return `<a class="row" href="#book-${b.id}"><b>${esc(b.title)}</b>${x.page?`<small>${b.unit||'p.'} ${x.page}</small>`:''}</a>`}),'')}
      <h2>Examples</h2>${list(shown().filter(e=>e.concept===id).map(exRow),'None added yet.')}
      <h2>Linked ideas</h2>${chips(c.related,'concept',D.concepts)}`,{back:1})},
  search(){page('Search','Books, concepts and examples',`<input id="q" type="search" placeholder="Try Volvo, leader, slogan" aria-label="Search"><div id="res"></div>`);
    const run=()=>{const q=$('q').value.trim().toLowerCase();if(q.length<2){$('res').innerHTML='';return}
      const has=o=>JSON.stringify(o,(k,v)=>k==='cover'?undefined:v).toLowerCase().includes(q);
      const rows=[...D.concepts.filter(has).map(cRow),...D.books.filter(has).map(b=>`<a class="row" href="#book-${b.id}"><b>${esc(b.title)}</b><small>Book</small></a>`),...shown().filter(has).map(exRow)];
      $('res').innerHTML=list(rows,'Nothing found.')};
    $('q').oninput=run},
  approvals(){const p=D.examples.filter(e=>e.added==='claude');
    page('Approvals','Examples Claude proposes stay hidden until you approve',`<div class="list">${p.map(e=>`<div class="row"><b>${esc(e.title)}</b><div>${rich(e.text)}</div><small>${esc(D.concepts.find(c=>c.id===e.concept).name)}${e.source.url?` · <a class="link" href="${esc(e.source.url)}" target="_blank" rel="noopener">${esc(e.source.label)}</a>`:''}</small>
      <button class="btn ${status(e)==='approved'?'on':''}" data-id="${e.id}" data-v="approved">Approve</button><button class="btn ${status(e)==='rejected'?'on':''}" data-id="${e.id}" data-v="rejected">Reject</button></div>`).join('')}</div>
      <p class="note">Your choice is saved on this device only.</p>`);
    document.querySelectorAll('.btn').forEach(b=>b.onclick=()=>{decisions[b.dataset.id]=b.dataset.v;try{localStorage.setItem('decisions',JSON.stringify(decisions))}catch(e){}screens.approvals()})}
};
function route(){const h=location.hash.slice(1)||'books',i=h.indexOf('-'),name=i<0?h:h.slice(0,i),id=i<0?'':h.slice(i+1);
  (screens[name]||screens.books)(id);
  const tab={book:'books',concept:'concepts'}[name]||name;
  $('nav').innerHTML=`<div class="in">${D.manifest.tabs.map(t=>`<a href="#${t.id}" class="${t.id===tab?'on':''}">${t.label}</a>`).join('')}</div>`;
  window.scrollTo(0,0)}
async function unlock(buf,pass){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:buf.slice(0,16),iterations:600000},base,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(16,28)},key,buf.slice(28))));
}
(async()=>{
  const res=await fetch('content.enc').catch(()=>null);
  if(!res||!res.ok){$('view').textContent='The locked content has not been added yet.';return}
  const buf=new Uint8Array(await res.arrayBuffer());
  $('view').innerHTML='<form id="f"><h2>Locked</h2><p><input id="pw" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required></p><p><button class="btn">Unlock</button></p><p class="note" id="msg"></p></form>';
  $('f').onsubmit=async ev=>{ev.preventDefault();$('msg').textContent='Unlocking…';
    try{D=await unlock(buf,$('pw').value)}catch(e){$('msg').textContent='Wrong password.';return}
    addEventListener('hashchange',route);route()};
})();
