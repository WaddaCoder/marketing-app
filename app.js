(function(){
'use strict';
var D={},LADDER=[.9,1,1.1,1.25,1.4,1.6];
var main=document.getElementById('main');
function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var step=get('mk_fs',innerWidth>=700?3:1),fork=get('mk_fork','explore'),decisions=get('decisions',{});
var view='home',id='';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function by(a,i){return a.filter(function(x){return x.id===i})[0]}
// [[concept:id]] and [[book:id|words to show]] in any data text become links
function rich(s){return esc(s||'').replace(/\[\[(concept|book):([\w-]+)(?:\|([^\]]+))?\]\]/g,function(m,t,i,label){var o=by(t==='book'?D.books:D.concepts,i);return o?'<a class="link" href="'+(t==='book'?'#book-'+i:conceptHref(i))+'">'+(label||esc(o.title||o.name))+'</a>':(label||'')})}
function moduleFor(c){return D.modules.filter(function(m){return m.covers.indexOf(c)>-1})[0]}
function conceptHref(c){var m=moduleFor(c);return m?'#module-'+m.id:'#concept-'+c}
function size(n){step=Math.max(0,Math.min(LADDER.length-1,n));document.documentElement.style.setProperty('--fs',LADDER[step]);set('mk_fs',step)}
function li(a){return'<ul>'+a.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function table(h,r){return'<table><tr>'+h.map(function(x){return'<th>'+esc(x)+'</th>'}).join('')+'</tr>'+r.map(function(c){return'<tr>'+c.map(function(x){return'<td>'+esc(x)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}

/* figures */
var G='#C2255C',O='#0B7A75',W='#A8410A';
function box(x,y,w,t,c){return'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="42" rx="8" fill="#FFF7EE" stroke="'+c+'"/><text x="'+(x+w/2)+'" y="'+(y+26)+'" text-anchor="middle">'+t+'</text>'}
function svg(h,b,l){return'<svg viewBox="0 0 340 '+h+'" role="img" aria-label="'+l+'">'+b+'</svg>'}
var FIG={
line:svg(150,box(60,10,220,'Open',G)+box(60,90,220,'Close: certainty is high',O),'A straight line of rising certainty from the open to the close'),
publicity:svg(150,box(60,10,220,'Publicity: the birth',G)+box(60,90,220,'Advertising: the upkeep',O),'Publicity launches a brand and advertising maintains it'),
bottomup:svg(150,box(60,90,220,'Tactic that works at the front',G)+box(60,10,220,'Strategy built from it',O),'Strategy built upward from a working tactic'),
enemy:svg(150,box(60,10,220,'Old idea in the mind',G)+box(60,90,220,'Your idea, set against it',O),'A new idea defined against the old one it opposes'),
hammer:svg(150,box(60,10,220,'Hammer: a picture',G)+box(60,90,220,'Nail: one word in the mind',O),'A visual hammer above, driving a verbal nail into the mind'),
usp:svg(220,box(70,10,200,'A proposition',W)+box(70,80,200,'That rivals do not offer',G)+box(70,150,200,'That pulls buyers over',O),'Three tests in order: a proposition, unique, and strong enough to pull buyers'),
tree:svg(150,box(110,10,120,'One category',W)+box(10,90,150,'Branch: new brand',G)+box(180,90,150,'Branch: new brand',O),'One category splitting into two branches, each open to a new brand'),
focus:svg(200,box(10,10,320,'Many products, many messages',W)+box(70,64,200,'One audience',O)+box(115,118,110,'One word',G),'A funnel narrowing from many messages to one word'),
square:svg(200,'<path d="M60 180L180 30L300 180Z" fill="none" stroke="#D9BFB0" stroke-width="4"/>'+box(120,8,120,'Defend: hold',G)+box(10,66,148,'Flank: go round',W)+box(182,66,148,'Attack: go through',O)+box(105,150,150,'Guerrilla: under',W),'The leader on a mountain: the leader defends, others go through, round or under it'),
ladder:svg(200,'<path d="M90 10V190M250 10V190" stroke="#D9BFB0" stroke-width="4"/>'+box(80,14,180,'1  Leader',G)+box(80,66,180,'2  Against the leader',O)+box(80,118,180,'3  Find a hole',W),'A ladder with the leader on the top rung, the challenger second and the third looking for a hole'),
spectrum:svg(150,box(8,12,100,'Generic name',W)+box(120,12,100,'Almost generic',G)+box(232,12,100,'Coined',G)+'<path d="M10 76H330" stroke="#D9BFB0" stroke-width="2"/><text x="10" y="96">describes the category</text><text x="330" y="96" text-anchor="end">means nothing yet</text>'+box(70,104,200,'Goal: your brand = the word',O),'Spectrum from generic to coined, with the goal of the brand becoming the word'),
two:svg(130,box(70,10,200,'Category: energy drink',G)+'<path d="M170 52V76" stroke="#C2255C" stroke-width="2"/>'+box(70,76,200,'Brand: Red Bull',O),'Category name above brand name'),
seesaw:svg(130,'<path d="M40 40L300 90" stroke="#C2255C" stroke-width="5"/><path d="M170 65l-22 45h44z" fill="#D9BFB0"/><text x="40" y="28">New product up</text><text x="300" y="116" text-anchor="end">Old product down</text>','Seesaw: new product rises, old sinks')};

/* accordion rails: open state is kept per page */
function openKey(){return'mk_open_'+view+'_'+id}
function railWrap(i,num,title,sub,body){var o=get(openKey(),[]).indexOf(i)>-1;
return'<div class="rail" id="w'+i+'"><button class="rh" data-rail="'+i+'" aria-expanded="'+o+'" aria-controls="r'+i+'"><span class="n">'+num+'</span><span class="t">'+esc(title)+'<small>'+esc(sub)+'</small></span><span class="chev">›</span></button><div class="rb" id="r'+i+'"'+(o?'':' hidden')+'>'+body+'</div></div>'}
var expandTools='<div class="tools"><button class="pill" data-all="1">Expand all</button><button class="pill" data-all="0">Collapse all</button></div>';
function moduleRail(r,i){return railWrap(i,i+1,r.t,r.s,'<span class="label">Core claim</span>'+r.claim.map(function(p){return'<p>'+esc(p)+'</p>'}).join('')+'<span class="label">Key points</span>'+li(r.points)+'<p class="mute">'+esc(r.pin)+'</p>'+(r.fig?FIG[r.fig]:'')+(r.table?'<span class="label">'+esc(r.table.title)+'</span>'+table(r.table.head,r.table.rows):'')+'<div class="call ana"><b>Analogy</b><span class="tag">my gloss</span><br>'+esc(r.analogy)+'</div><div class="call hook"><b style="color:var(--gold)">Use it when</b><br>'+esc(r.hook)+'</div><div class="call lens"><b>Market lens</b><br>'+esc(r.lens||'Awaiting source')+'</div>')}

/* examples */
function status(e){return decisions[e.id]||e.status}
function shown(){return D.examples.filter(function(e){return status(e)==='approved'})}
function link(u,l){return'<a class="link" href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(l)+'</a>'}
function source(e){var s=e.source;if(s.type==='book'){var b=by(D.books,s.book);return'<a class="link" href="#book-'+s.book+'">'+esc(b.title)+'</a>, '+esc(b.unit||'p.')+' '+esc(s.page)}
if(s.type==='email')return'Your email to Al Ries';return'Proposed by Claude, approved by you'+(s.url?' · '+link(s.url,s.label):'')}
function exRow(e){var c=by(D.concepts,e.concept);return'<div class="row"><b>'+esc(e.title)+'</b><div>'+rich(e.text)+'</div><small>'+source(e)+' · <a class="link" href="'+conceptHref(c.id)+'">'+esc(c.name)+'</a></small></div>'}
function rows(a,empty){return a.length?a.join(''):'<p class="mute">'+empty+'</p>'}
function card(href,num,title,sub,chip){return'<a class="card" href="'+href+'">'+(num?'<span class="num">'+num+'</span>':'')+'<span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small>'+(chip||'')+'</span></a>'}
var shortChip='<span class="chip short">Short entry</span>';
function shortConcepts(){return D.concepts.filter(function(c){return!moduleFor(c.id)})}
function bookRef(x){var b=by(D.books,x.id);return'<a class="row" href="#book-'+b.id+'"><b>'+esc(b.title)+'</b>'+(x.page?'<small>'+esc(b.unit||'p.')+' '+x.page+'</small>':'')+'</a>'}
function crumb(href,l){return'<p><a class="pill" href="'+href+'">‹ '+l+'</a></p>'}

var screens={
home:function(){var n=D.modules.length;
return'<div class="banner">'+n+' topics are written in depth, covering '+(D.concepts.length-shortConcepts().length)+' of '+D.concepts.length+' ideas. '+(shortConcepts().length?'The other '+shortConcepts().length+' are short entries, still to be written.':'Each topic states which pages it was built from.')+'</div><input type="search" id="q" placeholder="Search topics, books, examples" aria-label="Search"><div id="res"></div>'},
module:function(){var m=by(D.modules,id);if(!m)return null;var b=m.boundary;
var h=crumb('#home','Modules')+'<div class="hero"><h3>'+esc(m.title)+'</h3><div class="mute">'+esc(m.coverage)+'</div><q>'+esc(m.hero)+'</q><div class="mute">'+esc(m.heroBy)+'</div></div><div class="banner">'+esc(m.note)+'</div>'+expandTools+m.rails.map(moduleRail).join('')+
'<div class="sec"><h4>'+esc(b.title)+'</h4><p class="mute">'+esc(b.intro)+'</p>'+table(b.head,b.rows)+'</div>';
var linked=[];m.covers.forEach(function(k){by(D.concepts,k).related.forEach(function(r){if(m.covers.indexOf(r)<0&&linked.indexOf(r)<0)linked.push(r)})});
h+='<h2>Examples from the books</h2>'+rows(shown().filter(function(e){return m.covers.indexOf(e.concept)>-1}).map(exRow),'None added yet.')+'<h2>Linked ideas</h2><p>'+linked.map(function(r){var x=by(D.concepts,r);return x?'<a class="pill" href="'+conceptHref(r)+'">'+esc(x.name)+'</a>':''}).join(' ')+'</p>';
h+='<div class="fork"><b>Where next?</b><div class="tools"><button class="pill'+(fork==='spar'?' on':'')+'" data-fork="spar">Spar on this</button><button class="pill'+(fork!=='spar'?' on':'')+'" data-fork="explore">Keep exploring</button></div>';
if(fork==='spar')h+='<p class="mute">'+esc(m.challenge.intro)+'</p>'+m.challenge.items.map(function(q){return'<div class="q">'+esc(q[0])+'<div><button class="pill" data-line="1">Show the line</button><div class="ans" hidden>'+esc(q[1])+'</div></div></div>'}).join('');
return h+'</div><details><summary>Sources and further reading</summary>'+li(m.sources)+'</details><details><summary>Honest caveats</summary>'+li(m.caveats)+'</details>'},
concept:function(){var c=by(D.concepts,id);if(!c)return null;
return crumb('#home','Modules')+'<div class="hero"><h3>'+esc(c.name)+'</h3>'+shortChip+'<p>'+rich(c.definition)+'</p>'+(c.note?'<p>'+rich(c.note)+'</p>':'')+'</div><h2>Taught in</h2>'+c.books.map(bookRef).join('')+
'<h2>Examples</h2>'+rows(shown().filter(function(e){return e.concept===id}).map(exRow),'None added yet.')+
'<h2>Linked ideas</h2><p>'+c.related.map(function(r){var x=by(D.concepts,r);return x?'<a class="pill" href="'+conceptHref(r)+'">'+esc(x.name)+'</a>':''}).join(' ')+'</p>'},
thinkers:function(){return'<h2>Thinkers</h2><div class="grid">'+D.thinkers.map(function(t){return'<button class="card" data-more="1" aria-expanded="false"><span><b style="font-family:var(--serif);color:var(--gold)">'+esc(t[0])+'</b><small>'+esc(t[1])+'</small><small hidden>'+esc(t[2])+'</small></span></button>'}).join('')+'</div><h2>Books</h2><p class="mute">'+D.books.length+' books, each with its own page.</p><div class="books">'+D.books.map(function(b){return'<a href="#book-'+b.id+'"><img src="'+b.cover+'" alt="">'+esc(b.title)+'</a>'}).join('')+'</div>'},
book:function(){var b=by(D.books,id);if(!b)return null;var ex=shown().filter(function(e){return e.source.book===id});
var h=crumb('#thinkers','Thinkers')+'<div class="hero bookhead"><img src="'+b.cover+'" alt=""><div><h3>'+esc(b.title)+'</h3><div class="mute">'+esc(b.author)+(b.year?' · '+b.year:'')+'</div><p>'+rich(b.core)+'</p></div></div><div class="sec"><h4>'+esc(b.modelName)+'</h4><ol>'+b.model.map(function(x){return'<li>'+rich(x)+'</li>'}).join('')+'</ol></div>';
if(b.chapters)h+='<h2>Chapters</h2>'+expandTools+b.chapters.map(function(c,i){var u=b.unit?b.unit+' ':'pp. ';return railWrap(i,i+1,c.t.replace(/^\d+\.\s*/,''),u+c.from+(c.to>c.from?'–'+c.to:''),'<p>'+rich(c.s)+'</p>')}).join('');
return h+'<h2>Concepts in this book</h2>'+rows(D.concepts.filter(function(c){return c.books.some(function(x){return x.id===id})}).map(function(c){return'<a class="row" href="'+conceptHref(c.id)+'"><b>'+esc(c.name)+'</b><small>'+esc(c.definition)+'</small></a>'}),'None linked yet.')+
'<h2>Examples cited</h2>'+rows(ex.map(exRow),'None added yet.')+'<h2>Page-by-page notes</h2><p>'+link(b.ledger,'Open the ledger in Notion')+'</p>'},
clashes:function(){return'<h2>Clashes</h2>'+D.clashes.map(function(c){return'<details><summary>'+esc(c[0])+'</summary><div class="two"><p>'+esc(c[1])+'</p><p>'+esc(c[2])+'</p></div></details>'}).join('')},
approvals:function(){var p=D.examples.filter(function(e){return e.added==='claude'});
return crumb('#home','Modules')+'<h2>Approvals</h2><p class="mute">Examples Claude proposes stay hidden until you approve them. Your choice is saved on this device only.</p>'+p.map(function(e){var s=status(e);return'<div class="row"><b>'+esc(e.title)+'</b><div>'+rich(e.text)+'</div><small>'+esc(by(D.concepts,e.concept).name)+(e.source.url?' · '+link(e.source.url,e.source.label):'')+'</small><p><button class="pill'+(s==='approved'?' on':'')+'" data-id="'+e.id+'" data-v="approved">Approve</button><button class="pill'+(s==='rejected'?' on':'')+'" data-id="'+e.id+'" data-v="rejected">Reject</button></p></div>'}).join('')}
};

/* search */
function text(o){return JSON.stringify(o).toLowerCase()}
function results(q){var h='';q=q.trim().toLowerCase();var el=document.getElementById('res');if(!el)return;
if(q.length<2){var pending=D.examples.filter(function(e){return e.added==='claude'&&status(e)==='proposed'}).length;
h='<div class="grid">'+D.modules.map(function(m,i){return card('#module-'+m.id,i+1,m.title,m.subtitle,'<span class="chip '+esc(m.status.toLowerCase())+'">'+esc(m.status)+'</span>')}).join('')+shortConcepts().map(function(c,i){return card('#concept-'+c.id,D.modules.length+i+1,c.name,c.definition,shortChip)}).join('')+'</div>'+
'<p><a class="pill" href="#approvals">Approvals'+(pending?' ('+pending+' waiting)':'')+'</a></p><details><summary>Version and changes</summary>'+li(D.manifest.changelog.map(function(x){return'v'+x[0]+', '+x[1]+': '+x[2]}))+'</details>'}
else{var hit=[];
D.modules.forEach(function(m){m.rails.forEach(function(r,i){if(text(r).indexOf(q)>-1)hit.push('<button class="card" data-hit="'+m.id+'" data-i="'+i+'"><span class="num">'+(i+1)+'</span><span><b>'+esc(r.t)+'</b><small>'+esc(m.title)+'</small></span></button>')});if(text([m.title,m.boundary]).indexOf(q)>-1)hit.push(card('#module-'+m.id,'',m.title,'Topic'))});
shortConcepts().forEach(function(c){if(text(c).indexOf(q)>-1)hit.push(card('#concept-'+c.id,'',c.name,c.definition))});
D.books.forEach(function(b){if(text(b).indexOf(q)>-1)hit.push(card('#book-'+b.id,'',b.title,'Book · '+b.author))});
D.thinkers.forEach(function(t){if(text(t).indexOf(q)>-1)hit.push(card('#thinkers','',t[0],'Thinker'))});
D.clashes.forEach(function(c){if(text(c).indexOf(q)>-1)hit.push(card('#clashes','',c[0],'Clash'))});
var ex=shown().filter(function(e){return text(e).indexOf(q)>-1});
var total=hit.length+ex.length;
h=total?'<p class="mute">'+total+' found'+(ex.length>60?', first 60 examples shown':'')+'</p><div class="grid">'+hit.join('')+'</div>'+ex.slice(0,60).map(exRow).join(''):'<p class="mute">No match.</p>'}
el.innerHTML=h}

var query='';
function render(){var h=screens[view]();if(h===null){view='home';id='';h=screens.home()}
main.innerHTML=h;
if(view==='home'){document.getElementById('q').value=query;results(query)}
var tab={module:'home',concept:'home',approvals:'home',book:'thinkers'}[view]||view;
[].forEach.call(document.querySelectorAll('nav a'),function(a){a.dataset.tab===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})}
function keep(){var y=scrollY;render();scrollTo(0,y)}
function route(){var h=location.hash.slice(1)||'home',i=h.indexOf('-');view=i<0?h:h.slice(0,i);id=i<0?'':h.slice(i+1);
if(view==='books')view='thinkers';if(view==='concept'&&moduleFor(id)){id=moduleFor(id).id;view='module'}
if(!screens[view]){view='home';id=''}
render();scrollTo(0,0)}

document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!D.manifest)return;var d=b.dataset;
if(b.id==='up')size(step+1);else if(b.id==='dn')size(step-1);
else if(d.hit!==undefined){var k='mk_open_module_'+d.hit,o=get(k,[]);if(o.indexOf(+d.i)<0)o.push(+d.i);set(k,o);addEventListener('hashchange',function f(){removeEventListener('hashchange',f);var w=document.getElementById('w'+d.i);if(w)w.scrollIntoView({block:'center'})});location.hash='module-'+d.hit}
else if(d.rail!==undefined){var i=+d.rail,op=get(openKey(),[]),at=op.indexOf(i);at<0?op.push(i):op.splice(at,1);set(openKey(),op);b.setAttribute('aria-expanded',at<0);document.getElementById('r'+i).hidden=at>-1}
else if(d.all!==undefined){set(openKey(),+d.all?[].map.call(document.querySelectorAll('[data-rail]'),function(x){return+x.dataset.rail}):[]);keep()}
else if(d.fork){fork=d.fork;set('mk_fork',fork);keep()}
else if(d.line){b.nextElementSibling.hidden=false;b.hidden=true}
else if(d.more){var s=b.querySelectorAll('small')[1];s.hidden=!s.hidden;b.setAttribute('aria-expanded',!s.hidden)}
else if(d.v){decisions[d.id]=d.v;set('decisions',decisions);keep()}});
document.addEventListener('input',function(e){if(e.target.id==='q'){query=e.target.value;results(query)}});
addEventListener('scroll',function(){var s=scrollY>(document.body.classList.contains('small')?10:80);document.body.classList.toggle('small',s)},{passive:true});
size(step);

(function(){function j(p){return fetch(p).then(function(r){if(!r.ok)throw Error(p);return r.json()})}
j('data/manifest.json').then(function(m){D.manifest=m;
return Promise.all([Promise.all(m.books.map(j)),j(m.concepts),j(m.examples),Promise.all(m.modules.map(j)),j(m.thinkers),j(m.clashes)])}).then(function(a){
D.books=a[0];D.concepts=a[1];D.examples=a[2];D.modules=a[3];D.thinkers=a[4];D.clashes=a[5];
document.getElementById('ver').textContent='Version '+D.manifest.version+' · '+D.manifest.date;
addEventListener('hashchange',route);route()}).catch(function(){main.textContent='Could not load the content files. Reload to try again.'})})();
})();
