const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const story=$('.story'),visual=$('.visual-sticky'),film=$('#hero-film'),header=$('#site-header'),button=$('#motion-toggle'),trace=$('.gold-trace path'),caption=$('#story-word');
let ringScene=null,ringAttempted=false,ringLoading=false;const ringHost=$('#ring-host');
const mobile=matchMedia('(max-width:999px)'),fine=matchMedia('(pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const desktopPin={matches:false};
const theme=$('#theme'),quote=$('#quote'),catalog=$('.catalog-scroll'),track=$('#product-track');
const defaults={motion:'on',intensity:1,speed:1,gold:'#d4af37',title:'Alianças em Ouro 18K que celebram a união eterna.',subtitle:$('.hero-description').textContent,banner:$('.photo-layer img').getAttribute('src'),products:{}};
const stored=store.get('rda-studio-v1',{});
let config={...defaults,...stored,products:stored?.products||{}};
try{if(localStorage.getItem('rda-motion')==='off'&&!Object.hasOwn(stored,'motion'))config.motion='off'}catch{}
const number=(v,min,max,d)=>Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):d;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function safeImage(v,fallback){try{const s=String(v||'').trim();if(/^assets\/images\/[a-zA-Z0-9_.-]+$/.test(s))return s;const u=new URL(s);return u.protocol==='https:'?u.href:fallback}catch{return fallback}}
const cards=$$('.product');const originals=Object.fromEntries(cards.map(el=>[el.dataset.category,{name:$('h3',el).textContent,collection:$('.label',el).textContent,image:$('img',el).getAttribute('src')}]));
let light=false;try{light=localStorage.getItem('rda-preview-theme')==='light'}catch{}
function setTheme(){document.body.classList.toggle('light',light);theme.textContent=light?'☾ Escuro':'☀ Claro';theme.setAttribute('aria-pressed',String(light))}
setTheme();theme.addEventListener('click',()=>{light=!light;setTheme();try{localStorage.setItem('rda-preview-theme',light?'light':'dark')}catch{}});
let selectedFilter='all',visible=true,catalogVisible=false,frame=0,last=0,lastDraw=0,time=0,x=0,y=0,tx=0,ty=0,progress=0,filmLoaded=false,filmFailed=false,headerHeight=0,traceLength=trace.getTotalLength(),storyDirty=true;
trace.style.strokeDasharray=String(traceLength);
const motes=[];for(let i=0;i<(mobile.matches?11:24);i++){const d=document.createElement('i');d.className='mote';d.style.left=(6+i*37%90)+'%';d.style.top=(9+i*23%78)+'%';$('.motes').append(d);motes.push(d)}
const enabled=()=>config.motion!=='off'&&!reduced.matches;
function measure(){if(!story.hidden){const art=$('.mobile-art');const sr=story.getBoundingClientRect(),ar=art.getBoundingClientRect();if(ar.height>0){story.style.setProperty('--art-top',Math.round(ar.top-sr.top-10)+'px');story.style.setProperty('--art-height',Math.round(ar.height+20)+'px')}}ringScene?.resize();headerHeight=header.offsetHeight||100;document.documentElement.style.setProperty('--header-h',headerHeight+'px');catalog.style.setProperty('--catalog-height',Math.ceil(track.getBoundingClientRect().height)+'px');syncFilm();storyDirty=true;request()}
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
function catalogMotion(){
 if(!enabled()||!desktopPin.matches||selectedFilter!=='all'){track.style.removeProperty('--catalog-x');return}
 const rect=catalog.getBoundingClientRect(),distance=Math.max(1,catalog.offsetHeight-$('.catalog-pin').offsetHeight);
 const p=clamp((headerHeight+16-rect.top)/distance);
 track.style.setProperty('--catalog-x',(-Math.max(0,track.scrollWidth-$('.catalog-pin').clientWidth)*p)+'px');
}
function render(now){
 frame=0;if(document.hidden)return;
 const dt=last?Math.min(120,now-last):16;last=now;
 const active=enabled(),strength=active?number(config.intensity,.35,1.5,1):0;
 if(active&&visible)time+=dt*.001*number(config.speed,.4,1.5,1);
 if(!story.hidden&&(visible||storyDirty)){
  const r=story.getBoundingClientRect(),sticky=$('.visual-sticky');
  const distance=Math.max(240,story.offsetHeight-sticky.offsetHeight,mobile.matches?innerHeight*.65:0);
  progress=active?clamp((window.scrollY-Math.max(0,window.scrollY+r.top-headerHeight))/distance):0;
  const smooth=1-Math.exp(-dt/125);x+=(tx-x)*smooth;y+=(ty-y)*smooth;
  const mx=active&&fine.matches?x:0,my=active&&fine.matches?y:0;
  const fx=Math.sin(time*.66)*strength,fy=Math.sin(time*.53+1)*strength,arc=Math.sin(progress*Math.PI)*strength;
  visual.style.setProperty('--photo-x',(mx*16+fx*8)+'px');
  visual.style.setProperty('--photo-y',(my*11+fy*6-progress*12*strength)+'px');
  visual.style.setProperty('--photo-zoom',String(1.025+arc*.065));
  visual.style.setProperty('--light-x',(54+mx*25+fx*4)+'%');visual.style.setProperty('--light-y',(45+my*22+fy*4)+'%');
  story.style.setProperty('--story-progress',String(progress));
  trace.style.strokeDashoffset=String(active?traceLength*(.85-progress*.85):0);
  const words=progress<.33?'Dois caminhos, uma história.':progress<.67?'Cada detalhe tem significado.':'Juntos, para sempre.';
  if(caption.textContent!==words)caption.textContent=words;
  motes.forEach((d,i)=>{d.hidden=!active;d.style.transform='translate3d('+(fx*(i%4+1)*8+mx*12)+'px,'+(fy*(i%5+1)*9-progress*30)+'px,0)';d.style.opacity=String(.28+(Math.sin(time*.9+i)+1)*.21)});
  if(ringScene&&active&&(now-lastDraw>=33||storyDirty)){lastDraw=now;ringScene.draw({x:mx,y:my,p:progress,time,intensity:strength});}
  if(filmLoaded&&active&&!ringScene)film.playbackRate=number(config.speed,.7,1.3,1);
  storyDirty=false;
 }
 if(catalogVisible||!active)catalogMotion();
 if(active&&visible&&!story.hidden)request();
}
function syncFilm(){
 if(ringScene){film.pause();return}
 const allowed=!story.hidden&&enabled()&&(visible||story.getBoundingClientRect().top<innerHeight&&story.getBoundingClientRect().bottom>0)&&!document.hidden&&!navigator.connection?.saveData&&!filmFailed;
 if(!allowed){film.pause();return}
 if(!filmLoaded){
  filmLoaded=true;film.muted=true;film.playsInline=true;
  const webm=mobile.matches?film.dataset.mobileWebm:film.dataset.webm;
  const mp4=mobile.matches?film.dataset.mobileSource:film.dataset.source;
  const sources=film.canPlayType('video/webm; codecs="vp9"')?[[webm,'video/webm'],[mp4,'video/mp4']]:[[mp4,'video/mp4'],[webm,'video/webm']];
  for(const [url,type] of sources){const source=document.createElement('source');source.src=url;source.type=type;film.append(source)}
  film.load();
 }
 if(film.paused)film.play().catch(e=>{if(e.name!=='AbortError')console.warn('Reprodução automática:',e.name,e.message)});
}
film.addEventListener('playing',()=>{visual.classList.add('film-ready');$('#visual-note').textContent='Animação fotográfica ilustrativa';});
film.addEventListener('error',()=>{filmFailed=true;visual.classList.remove('film-ready');$('#visual-note').textContent='Imagem ilustrativa';});
async function startRings(){
 if(ringAttempted||ringLoading||ringScene||story.hidden||!enabled()||navigator.connection?.saveData)return;
 ringLoading=true;ringAttempted=true;
 try{
  const mod=await import('./ring-scene.js?v=12');
  if(story.hidden||!enabled()){ringAttempted=false;return}
  ringScene=mod.createScene(ringHost,{mobile:()=>mobile.matches,onLost:()=>{ringScene?.dispose();ringScene=null;visual.classList.remove('webgl-ready');syncFilm();request()}});
  visual.classList.add('webgl-ready');film.pause();$('#visual-note').textContent='Modelo 3D ilustrativo';request();
 }catch(e){console.warn('Alternativa fotográfica:',e.message);syncFilm()}finally{ringLoading=false}
}
function syncMotion(){
 document.documentElement.classList.toggle('motion-on',enabled());
 button.textContent=reduced.matches?'Movimento reduzido':enabled()?'Pausar efeitos':'Ativar efeitos';
 button.setAttribute('aria-pressed',String(!enabled()));
 button.disabled=reduced.matches;
 if(!enabled()&&ringScene){ringScene.dispose();ringScene=null;ringAttempted=false;visual.classList.remove('webgl-ready');$('#visual-note').textContent='Imagem ilustrativa'}
 if(enabled())startRings();
 if(!enabled()){tx=ty=x=y=0;$$('.product,.hero-copy .btn').forEach(e=>e.style.transform='')}
 syncFilm();
 measure();
}
button.addEventListener('click',()=>{config.motion=enabled()?'off':'on';store.set('rda-studio-v1',config);syncMotion()});
reduced.addEventListener('change',syncMotion);
story.addEventListener('pointermove',e=>{if(!enabled()||!fine.matches)return;const r=visual.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1);request()},{passive:true});
story.addEventListener('pointerleave',()=>{tx=ty=0;request()},{passive:true});
addEventListener('scroll',()=>{storyDirty=true;request()},{passive:true});
addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',()=>{last=0;syncFilm();if(!document.hidden){storyDirty=true;request()}});
if('ResizeObserver'in window)new ResizeObserver(()=>{measure()}).observe(header);
if('IntersectionObserver'in window){
 const watch=new IntersectionObserver(e=>{visible=e[0].isIntersecting;syncFilm();if(visible){last=0;request()}});
 watch.observe(story);
 const cwatch=new IntersectionObserver(e=>{catalogVisible=e[0].isIntersecting;if(catalogVisible)request()});
 cwatch.observe(catalog);
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen');else if(e.boundingClientRect.top>innerHeight)e.target.classList.remove('seen')}),{threshold:.04});
 $$('.section h2,.product,.atelier img').forEach((el,i)=>{el.classList.add('appear');el.style.transitionDelay=(i%4)*45+'ms';obs.observe(el)});
}else{catalogVisible=true}
if(fine.matches)$$('.product,.hero-copy .btn').forEach(el=>{
 el.addEventListener('pointermove',e=>{if(!enabled())return;const r=el.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5;el.style.transform=el.classList.contains('product')?'perspective(850px) rotateY('+a*5+'deg) rotateX('+(-b*5)+'deg)':'translate('+a*7+'px,'+b*7+'px)'});
 el.addEventListener('pointerleave',()=>el.style.transform='');
});
function filter(value){
 selectedFilter=value;cards.forEach(el=>el.hidden=value!=='all'&&el.dataset.category!==value);
 $$('.cat[data-filter],.filter-tab[data-filter]').forEach(c=>{const on=c.dataset.filter===value;c.classList.toggle('active',on);if(on)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});
 catalog.classList.toggle('filtered',value!=='all');track.scrollLeft=0;track.style.removeProperty('--catalog-x');measure();
}
// Filters are URL routes; route handler owns catalog state.
function productName(id){return $('h3',cards.find(el=>el.dataset.category===id))?.textContent||''}
$$('.customize-product').forEach(el=>el.addEventListener('click',()=>{const name=productName(el.dataset.product);quote.elements.referencia.value=name;$('#quote-model').hidden=false;$('#quote-model').textContent='Modelo selecionado: '+name;navigate('#personalizar')}));
quote.addEventListener('submit',e=>{
 e.preventDefault();const d=new FormData(quote),phone=String(d.get('telefone')||'').replace(/\D/g,'');const name=String(d.get('nome')||'').trim();
 if(!name){quote.elements.nome.setCustomValidity('Informe seu nome.');quote.elements.nome.reportValidity();return}
 if(phone.length<10||phone.length>13){quote.elements.telefone.setCustomValidity('Informe um telefone com DDD.');quote.elements.telefone.reportValidity();return}
 const lines=['Olá, Rei das Alianças! Gostaria de solicitar um orçamento.','Nome: '+name,'Telefone: '+d.get('telefone'),'Referência: '+(d.get('referencia')||'A definir'),'Material: '+d.get('material'),'Modelo: '+d.get('modelo'),'Aro 1: '+(d.get('aro1')||'A confirmar'),'Aro 2: '+(d.get('aro2')||'A confirmar'),'Acabamento: '+d.get('acabamento'),'Gravação: '+(d.get('gravacao')||'A definir')];
 location.href='https://wa.me/5511952070845?text='+encodeURIComponent(lines.join('\n'));
});
['nome','telefone'].forEach(k=>quote.elements[k].addEventListener('input',()=>quote.elements[k].setCustomValidity('')));
const studio=$('#studio'),form=$('#studio-form'),fields=form.elements;
function applyConfig(){
 document.documentElement.style.setProperty('--gold',/^#[0-9a-f]{6}$/i.test(config.gold)?config.gold:defaults.gold);
 if(config.title!==defaults.title) $('.hero-copy h1').textContent=String(config.title||defaults.title).slice(0,140);
 else $('.hero-copy h1').innerHTML='Alianças em Ouro 18K que <em>celebram a união eterna.</em>';
 $('.hero-description').textContent=String(config.subtitle||defaults.subtitle).slice(0,280);
 $('.photo-layer img').src=safeImage(config.banner,defaults.banner);
 for(const el of cards){const id=el.dataset.category,data={...originals[id],...config.products[id]};$('h3',el).textContent=String(data.name||originals[id].name).slice(0,100);$('.label',el).textContent=String(data.collection||originals[id].collection).slice(0,60);$('img',el).src=safeImage(data.image,originals[id].image);$('a.btn',el).href='https://wa.me/5511952070845?text='+encodeURIComponent('Olá! Gostaria de um orçamento para '+$('h3',el).textContent+'.')}
 syncMotion();
}
function fillProduct(){const id=fields.product.value,d={...originals[id],...config.products[id]};fields.productName.value=d.name;fields.productCollection.value=d.collection;fields.productImage.value=d.image}
function openStudio(){for(const k of ['motion','intensity','speed','gold','title','subtitle','banner'])fields[k].value=config[k];fields.product.replaceChildren(...Object.entries(originals).map(([k,v])=>new Option(v.name,k)));fillProduct();$('#studio-feedback').textContent='';studio.showModal()}
fields.product.addEventListener('change',fillProduct);
$('#studio-open').addEventListener('click',openStudio);$('#studio-close').addEventListener('click',()=>studio.close());
form.addEventListener('submit',e=>{e.preventDefault();for(const k of ['motion','gold','title','subtitle','banner'])config[k]=fields[k].value;for(const k of ['intensity','speed'])config[k]=Number(fields[k].value);const id=fields.product.value;config.products[id]={name:fields.productName.value,collection:fields.productCollection.value,image:safeImage(fields.productImage.value,originals[id].image)};store.set('rda-studio-v1',config);applyConfig();$('#studio-feedback').textContent='Configuração salva apenas neste navegador.'});
$('#studio-reset').addEventListener('click',()=>{config={...defaults,products:{}};store.set('rda-studio-v1',config);applyConfig();studio.close()});
const drawer=$('#site-menu'),menuOpen=$('#menu-open'),menuClose=$('#menu-close');
function openMenu(){if(drawer.open)return;drawer.showModal();document.body.classList.add('menu-open');menuOpen.setAttribute('aria-expanded','true');menuClose.focus()}
function closeMenu(){if(drawer.open)drawer.close()}
menuOpen.addEventListener('click',openMenu);menuClose.addEventListener('click',closeMenu);
drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeMenu()}});
drawer.addEventListener('close',()=>{document.body.classList.remove('menu-open');menuOpen.setAttribute('aria-expanded','false');menuOpen.focus({preventScroll:true})});
const pageNames={inicio:'Início',catalogo:'Catálogo',colecoes:'Coleções',personalizar:'Personalizar',medidas:'Guia de medidas',sobre:'Sobre nós',atendimento:'Atendimento'};
const filters=new Set(['all','casamento','noivado','moderno','textura']);
let currentRoute='';
function route(){
 const hash=location.hash.slice(1)||'inicio',parts=hash.split('/');
 const view=Object.hasOwn(pageNames,parts[0])?parts[0]:'inicio';
 const selected=view==='catalogo'&&filters.has(parts[1])?parts[1]:'all';
 const key=view+(view==='catalogo'&&selected!=='all'?'/'+selected:'');
 if(currentRoute===key)return;
 $$('.route-view').forEach(el=>{el.hidden=el.dataset.view!==view});
 if(view==='catalogo'){filter(selected);cards.filter(el=>!el.hidden).forEach(el=>el.classList.add('seen'))}
 $$('.drawer-link,.desktop-nav a[href^="#"]').forEach(el=>{if(el.getAttribute('href')==='#'+key)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 currentRoute=key;
 document.title=pageNames[view]+' · Rei das Alianças';
 visible=view==='inicio';storyDirty=true;last=0;if(visible){startRings();ringScene?.resize()}syncFilm();
 window.scrollTo({top:0,behavior:'instant'});measure();request();
}
function navigate(hash){if(location.hash!==hash)history.pushState(null,'',hash);route()}
addEventListener('hashchange',route);
addEventListener('popstate',route);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const h=a.getAttribute('href');if(!h)return;e.preventDefault();closeMenu();navigate(h)});
route();applyConfig();measure();
