'use strict';
(async()=>{
try{
  const response=await fetch('catalog.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Catalogue could not load');
  window.__RUNWAY_CATALOG__=await response.json();
  if(!Array.isArray(window.__RUNWAY_CATALOG__?.items))throw new Error('Catalogue is unavailable');
window.RunwayBag = (() => {
  const storageKey = 'runway-styling-bag-v3';
  const catalogPromise = Promise.resolve({ok:true,json:()=>Promise.resolve(window.__RUNWAY_CATALOG__)}).then(response => {
    if (!response.ok) throw new Error('The product list could not load.');
    return response.json();
  }).then(data => {
    if (!data || !Array.isArray(data.items) || !data.items.every(p => typeof p.id === 'string' && typeof p.name === 'string' && Number.isFinite(p.price) && p.price >= 0 && Array.isArray(p.variants) && p.variants.every(v => Number.isSafeInteger(v.id) && typeof v.a === 'boolean' && Array.isArray(v.o) && v.o.every(o => typeof o === 'string')))) throw new Error('The product list is unavailable.');
    return data;
  });
  let entries = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) entries = saved.filter(e => e && Number.isSafeInteger(e.id) && Number.isSafeInteger(e.quantity) && e.quantity > 0 && e.quantity <= 20).slice(0,50);
  } catch (_) {}
  const money = value => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(value);
  const find = (catalog,id) => {
    for (const product of catalog.items) {
      const variant = [...product.variants,...(product.colourways||[]).flatMap(c=>c.variants)].find(v => v.id === id && v.a === true);
      if (variant) { const colour=(product.colourways||[]).find(c=>c.variants.some(v=>v.id===id));return { product:colour?{...product,...colour,name:product.name+' · '+colour.name}:product, variant }; }
    }
    return null;
  };
  const cartKey='runway-cart-id';let cartId;try{cartId=localStorage.getItem(cartKey)}catch(_){}if(!cartId){cartId='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=globalThis.crypto?.getRandomValues?globalThis.crypto.getRandomValues(new Uint8Array(1))[0]&15:Math.floor(Math.random()*16);return(c==='x'?n:(n&3|8)).toString(16)});try{localStorage.setItem(cartKey,cartId)}catch(_){}};const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(entries));(()=>Promise.resolve(new Response('{"ok":true}')))('/api/cart',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:cartId,items:entries})}).catch(()=>{}); } catch (_) {} };
  const notify = message => {
    const status = document.getElementById('bag-status');
    status.textContent = message; status.classList.add('is-on');
    clearTimeout(status.hideTimer); status.hideTimer = setTimeout(() => status.classList.remove('is-on'),2500);
  };
    async function render() {
    const catalog=await catalogPromise;
    entries=entries.filter(e=>find(catalog,e.id));
    document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=entries.reduce((sum,e)=>sum+e.quantity,0));
    const list=document.getElementById('bag-items');list.replaceChildren();
    let total=0;
    if(!entries.length){const empty=document.createElement('p');empty.className='bag-note';empty.textContent='Your bag is empty. Choose an item and size to get started.';list.append(empty)}
    for(const entry of entries){
      const {product,variant}=find(catalog,entry.id);
      total+=product.price*entry.quantity;
      const row=document.createElement('div');row.className='bag-row';
      const view=document.createElement('button');view.type='button';view.className='bag-product';view.setAttribute('aria-label','View '+product.name+' details');
      const image=document.createElement('img');image.src=product.image;image.alt='';
      const copy=document.createElement('span');copy.className='bag-product-copy';
      const title=document.createElement('strong');title.textContent=product.name;
      const meta=document.createElement('small');meta.textContent='Size '+variant.o.join(' / ')+' · '+money(product.price)+' each';
      copy.append(title,meta);view.append(image,copy);
      view.onclick=()=>{document.getElementById('bag-dialog').close();window.AbigoldOpenProduct?.(entry.id)};
      const controls=document.createElement('div');controls.className='bag-row-controls';
      const stepper=document.createElement('div');stepper.className='bag-row-quantity';stepper.setAttribute('aria-label','Quantity for '+product.name);
      const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Decrease '+product.name+' quantity');minus.onclick=()=>updateQuantity(entry.id,entry.quantity-1);
      const amount=document.createElement('span');amount.textContent=String(entry.quantity);amount.setAttribute('aria-label','Quantity '+entry.quantity);
      const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.disabled=entry.quantity>=20;plus.setAttribute('aria-label','Increase '+product.name+' quantity');plus.onclick=()=>updateQuantity(entry.id,entry.quantity+1);
      stepper.append(minus,amount,plus);
      const line=document.createElement('strong');line.className='bag-line-total';line.textContent=money(product.price*entry.quantity);
      const remove=document.createElement('button');remove.type='button';remove.className='bag-remove';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+product.name);remove.onclick=()=>updateQuantity(entry.id,0);
      controls.append(stepper,line,remove);row.append(view,controls);list.append(row);
    }
    document.getElementById('bag-total').textContent=entries.length?'Subtotal '+money(total):'';
    document.getElementById('export-bag').disabled=!entries.length;
    document.dispatchEvent(new CustomEvent('bestline:bag-render',{detail:{count:entries.length,total}}));
  }
  async function updateQuantity(id,quantity){
    const entry=entries.find(e=>e.id===id);if(!entry)return;
    if(quantity<=0)entries=entries.filter(e=>e.id!==id);
    else entry.quantity=Math.max(1,Math.min(20,Math.floor(quantity)));
    save();await render();
  }
async function add(items) {
    const catalog=await catalogPromise;
    for(const item of items){
      if(!Number.isSafeInteger(item.id)||!Number.isSafeInteger(item.quantity)||item.quantity<1||item.quantity>20||!find(catalog,item.id))throw new Error('Please choose an available size.');
      const existing=entries.find(e=>e.id===item.id);
      if(existing)existing.quantity=Math.min(20,existing.quantity+item.quantity);else entries.push({id:item.id,quantity:item.quantity});
    }
    save();await render();notify(items.length===1?'Piece saved to your styling bag':'Look saved to your styling bag');
  }
  document.getElementById('open-bag').addEventListener('click',()=>{render().then(()=>document.getElementById('bag-dialog').showModal()).catch(e=>notify(e.message));});
  document.getElementById('close-bag').addEventListener('click',()=>document.getElementById('bag-dialog').close());
  document.getElementById('bag-dialog').addEventListener('click',event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();}});
  document.getElementById('export-bag').addEventListener('click',async()=>{
    const catalog=await catalogPromise;
    const text=['ABIGOLD — STYLING SHORTLIST','Reference prices; no order or payment has been placed.','',...entries.map(e=>{const{product,variant}=find(catalog,e.id);return `${product.name} · Size ${variant.o.join(' / ')} · Quantity ${e.quantity}\n${product.url}`;})].join('\n\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='bestline-outfit-shortlist.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  render().catch(e=>notify(e.message));
  return {add,render,updateQuantity,get entries(){return entries.map(e=>({...e}));}};
})();
(()=>{
  const catalog=window.__RUNWAY_CATALOG__;
  const isShoe=p=>p.category==='shoes'||(!p.category&&/shoe|sneaker|retro|jordan|orbit|luka/i.test(p.name));
  const curated=catalog.items.filter(p=>!isShoe(p)&&p.onRail!==false&&(p.category==='jackets'||p.category==='clothing'||(!p.category&&/hoodie|jacket|overshirt|sweatshirt|shirt|tee|coat|polo|dress|blazer|trench|gown|top/i.test(p.name))));
  const cutout=p=>p.railViews?.front||!String(p.image).split('/').pop().startsWith('brother-');
  const clothes=(curated.length?curated:catalog.items.filter(p=>!isShoe(p)&&p.onRail!==false)).filter(cutout).slice(0,40);
  const zone=document.getElementById('rail-zone'),holder=document.getElementById('rail-garments'),progress=document.querySelector('.rail-progress i');
  const modal=document.getElementById('rail-detail'),photo=document.getElementById('rail-detail-photo');
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
  const asset=url=>typeof url==='string'&&url.startsWith('https://reel-ref-try-the-look.vercel.app/assets/')?'assets/'+url.split('/').pop():url;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const units=()=>{const phone=innerWidth<=820;return {phone,gap:phone?119:Math.max(125,Math.min(174,innerWidth/9)),start:phone?42:85,top:phone?38:20,sag:phone?32:75,scale:phone?.72:1}};
  let target=0,current=0,velocity=0,frame=0,down=false,dragged=false,startX=0,startTarget=0,dragVelocity=0,hover=-1,selected=null,colourIndex=0,view='front',source=null;
  holder.replaceChildren();
  const garments=clothes.map((item,i)=>{
    const button=document.createElement('button');button.type='button';button.className='rail-garment';button.setAttribute('aria-label',`View ${item.name}, ${money(item.price)}`);
    const body=document.createElement('span');body.className='rail-sway';const side=document.createElement('img');side.className='rail-face rail-side';side.src=asset(item.railViews?.side||item.railViews?.front||item.image);side.alt='';const front=document.createElement('img');front.className='rail-face rail-front';front.src=asset(item.railViews?.front||item.image);front.alt='';body.append(side,front);
    if(!item.railViews?.side)button.classList.add('rail-fallback-side');
    const tag=document.createElement('span');tag.className='rail-tag';tag.textContent=money(item.price);
    button.append(body,tag);holder.append(button);
    button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!down){hover=i;button.classList.add('is-hover');schedule()}});
    button.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!down){hover=-1;button.classList.remove('is-hover');schedule()}});
    button.onclick=()=>{if(dragged)return;if(matchMedia('(hover:none)').matches&&!button.classList.contains('is-hover')){holder.querySelectorAll('.is-hover').forEach(el=>el.classList.remove('is-hover'));button.classList.add('is-hover');hover=i;schedule();return}openItem(item,button)};
    return button;
  });
  let visible=garments.map((_,i)=>i);
  const maxScroll=()=>{const {start,gap}=units();return Math.max(0,start*2+Math.max(0,visible.length-1)*gap-zone.clientWidth)};
  const clamp=n=>Math.max(0,Math.min(maxScroll(),n));
  function render(){frame=0;const {gap,start,top,sag,scale}=units(),w=zone.clientWidth;if(!w)return;
    target=clamp(target);const diff=target-current;current=reduced.matches?target:current+diff*.14;velocity=(current-(render.previous||0));render.previous=current;
    const y=x=>top+sag*(1-Math.pow((x-w/2)/(w/2),2));const y0=y(0),yc=2*y(w/2)-y0;
    const svg=zone.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${w} ${zone.clientHeight}`);const path=`M0 ${y0} Q${w/2} ${yc} ${w} ${y0}`;
    svg.querySelector('.rail-shadow').setAttribute('d',`M0 ${y0+4} Q${w/2} ${yc+4} ${w} ${y0+4}`);svg.querySelector('.rail-gold').setAttribute('d',path);svg.querySelector('.rail-glint').setAttribute('d',`M0 ${y0-2} Q${w/2} ${yc-2} ${w} ${y0-2}`);
    garments.forEach((b,i)=>{const rank=visible.indexOf(i);if(rank<0){b.hidden=true;return}b.hidden=false;const x=start+rank*gap-current,focus=visible.indexOf(hover),shift=focus<0?0:Math.sign(rank-focus)*[0,50,24,9,0][Math.min(4,Math.abs(rank-focus))];b.style.left=(x+shift)+'px';b.style.top=y(x)+'px';b.style.setProperty('--swing',reduced.matches?'0deg':Math.max(-8,Math.min(8,-velocity*.32))+'deg');b.style.setProperty('--piece-scale',scale);b.style.visibility=x< -gap||x>w+gap?'hidden':'visible'});
    progress.style.left=maxScroll()?Math.max(0,Math.min(72,current/maxScroll()*72))+'%':'0%';
    if(Math.abs(target-current)>.08||(!reduced.matches&&Math.abs(velocity)>.18))frame=requestAnimationFrame(render);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render)}
  zone.addEventListener('wheel',e=>{if(modal.open)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(maxScroll()&&d){e.preventDefault();target=clamp(target+d*.9);schedule()}},{passive:false});
  zone.addEventListener('pointerdown',e=>{if(e.button!==0||modal.open)return;down=true;dragged=false;startX=e.clientX;startTarget=target;dragVelocity=0});
  zone.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-startX;if(Math.abs(dx)>6){dragged=true;if(!zone.hasPointerCapture(e.pointerId))zone.setPointerCapture(e.pointerId);holder.querySelectorAll('.is-hover').forEach(el=>el.classList.remove('is-hover'));hover=-1;const next=clamp(startTarget-dx*1.1);dragVelocity=next-target;target=next;schedule()}});
  const end=e=>{if(!down)return;down=false;if(zone.hasPointerCapture(e.pointerId))zone.releasePointerCapture(e.pointerId);if(dragged&&!reduced.matches){target=clamp(target+dragVelocity*5);schedule()}setTimeout(()=>dragged=false,0)};
  zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
  zone.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation()}},true);
  zone.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();target=clamp(target+(e.key==='ArrowRight'?1:-1)*units().gap);schedule()}});
  addEventListener('resize',schedule);document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
  document.getElementById('rail-search').addEventListener('input',e=>{const term=e.target.value.trim().toLocaleLowerCase();visible=garments.map((_,i)=>i).filter(i=>clothes[i].name.toLocaleLowerCase().includes(term));target=current=0;hover=-1;document.querySelector('.rail-hint span').textContent=visible.length?`${visible.length} piece${visible.length===1?'':'s'} · drag to browse`:'No abayas match that search';schedule()});
  schedule();
  function choices(){return selected?[selected,...(selected.colourways||[])]:[]}
  function chosen(){return choices()[colourIndex]}
  function setView(next){
    const previous=view,c=chosen();view=next;
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    const src=asset(c.railViews?.[view]||(view==='front'?c.image:c.railViews?.front||c.image));
    const update=()=>{photo.src=src;photo.alt=`${selected.name}, ${view} view`};
    if(previous!==next&&c.railViews?.back&&!reduced.matches){
      const first=photo.animate([{transform:'rotateY(0deg)',opacity:1},{transform:'rotateY(88deg)',opacity:.35}],{duration:220,easing:'ease-in',fill:'forwards'});
      first.finished.then(()=>{
        update();first.cancel();photo.animate([{transform:'rotateY(-88deg)',opacity:.35},{transform:'rotateY(0deg)',opacity:1}],{duration:260,easing:'ease-out'});
      }).catch(update);
    }else update();
    document.getElementById('rail-view-note').textContent=view==='back'&&!c.railViews?.back?'Back photo not uploaded yet; showing the available product photo.':'';
  }
  function choose(index){colourIndex=index;const c=chosen();document.getElementById('rail-detail-price').textContent=c.price?money(c.price):'Price pending';document.getElementById('rail-colour-label').textContent='Colour: '+(index?c.name:c.colors?.[0]||'Original');const list=document.getElementById('rail-colours');list.replaceChildren();choices().forEach((opt,i)=>{const b=document.createElement('button');b.type='button';b.className=i===index?'selected':'';b.setAttribute('aria-label',`View ${i?opt.name:opt.colors?.[0]||'original'} colour`);const im=document.createElement('img');im.src=asset(opt.railViews?.front||opt.image);im.alt='';b.append(im);b.onclick=()=>choose(i);list.append(b)});list.hidden=choices().length<2;
    const select=document.getElementById('rail-size'),buttons=document.getElementById('rail-sizes');select.replaceChildren();buttons.replaceChildren();const prompt=document.createElement('option');prompt.value='';prompt.textContent='Choose your size';select.append(prompt);
    const sizes=(c.sizes||[]).map((size,i)=>({size,variant:c.variants?.[i]}));const regular=['S','M','L','XL'];const ordered=[...regular.map(name=>sizes.find(s=>s.size.toUpperCase()===name)).filter(Boolean),...sizes.filter(s=>!regular.includes(s.size.toUpperCase()))];
    ordered.forEach(({size,variant})=>{const id=String(variant?.id||'');const option=document.createElement('option');option.value=id;option.textContent=size;option.disabled=!variant?.a;select.append(option);const button=document.createElement('button');button.type='button';button.className='rail-size-button';button.textContent=size;button.disabled=!variant?.a;button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',`${size}${variant?.a?'':' unavailable'}`);button.onclick=()=>selectSize(id);buttons.append(button)});
    select.value='';document.getElementById('rail-add').disabled=!c.price||!c.variants?.some(v=>v.a);document.getElementById('rail-add').textContent=c.price?'Choose a size':'Availability pending';document.getElementById('rail-stock').textContent=c.variants?.some(v=>v.a)?'Select an available size':'Currently unavailable';setView('front')}
  function selectSize(id){const select=document.getElementById('rail-size');select.value=id;document.querySelectorAll('#rail-sizes button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===select.selectedOptions[0]?.textContent)));document.getElementById('rail-add').textContent=id?'Add to bag':'Choose a size';document.getElementById('rail-stock').textContent=id?'Selected size '+select.selectedOptions[0]?.textContent:'Select an available size'}
  function openItem(item,origin){selected=item;source=origin||null;document.getElementById('rail-detail-name').textContent=item.name;document.getElementById('rail-detail-kicker').textContent='ABIGOLD / THE PIECE';document.getElementById('rail-qty').value='1';choose(0);modal.showModal();document.body.classList.add('rail-modal-open');if(origin&&!reduced.matches){const a=origin.getBoundingClientRect(),b=photo.getBoundingClientRect();photo.animate([{opacity:.3,transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(.45)`},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)'})}}
  const close=()=>{modal.close();document.body.classList.remove('rail-modal-open');holder.querySelectorAll('.is-hover').forEach(el=>el.classList.remove('is-hover'));hover=-1;schedule()};
  document.querySelector('.rail-detail-close').onclick=close;modal.addEventListener('close',()=>document.body.classList.remove('rail-modal-open'));
  modal.addEventListener('click',e=>{if(e.target===modal)close()});document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  document.getElementById('rail-size').onchange=e=>selectSize(e.target.value);
  const qty=document.getElementById('rail-qty');const normalize=()=>qty.value=String(Math.max(1,Math.min(20,Math.floor(Number(qty.value)||1))));qty.onchange=normalize;document.getElementById('rail-minus').onclick=()=>{normalize();qty.value=Math.max(1,Number(qty.value)-1)};document.getElementById('rail-plus').onclick=()=>{normalize();qty.value=Math.min(20,Number(qty.value)+1)};
  document.getElementById('rail-add').onclick=async()=>{const id=Number(document.getElementById('rail-size').value),button=document.getElementById('rail-add');if(!id){document.getElementById('rail-stock').textContent='Choose a size first.';return}normalize();button.disabled=true;try{const start=photo.getBoundingClientRect();const img=photo.cloneNode();img.removeAttribute('id');img.className='rail-fly';Object.assign(img.style,{left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px'});document.body.append(img);await window.RunwayBag.add([{id,quantity:Number(qty.value)}]);close();const bag=document.getElementById('open-bag').getBoundingClientRect();if(!reduced.matches){await img.animate([{transform:'none',opacity:1},{transform:`translate(${bag.left-start.left}px,${bag.top-start.top}px) scale(.07)`,opacity:.1}],{duration:720,easing:'cubic-bezier(.22,1,.36,1)'}).finished.catch(()=>{})}img.remove()}catch(e){document.getElementById('rail-stock').textContent=e.message}finally{button.disabled=false}};
  let startSwipe=0,lastGesture=0;photo.tabIndex=0;photo.setAttribute('aria-label','Swipe or tap to flip between front and back when both photos are available');
  photo.addEventListener('pointerdown',e=>startSwipe=e.clientX);
  photo.addEventListener('pointerup',e=>{const dx=e.clientX-startSwipe;if(Math.abs(dx)>45){lastGesture=Date.now();if(choices().length>1)choose((colourIndex+(dx<0?1:-1)+choices().length)%choices().length);else if(chosen().railViews?.back)setView(view==='front'?'back':'front')}});
  photo.addEventListener('click',()=>{if(Date.now()-lastGesture>400&&chosen().railViews?.back)setView(view==='front'?'back':'front')});
  photo.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&chosen().railViews?.back){e.preventDefault();setView(view==='front'?'back':'front')}});
  window.AbigoldOpenProduct=id=>{const item=catalog.items.find(p=>[...p.variants,...(p.colourways||[]).flatMap(c=>c.variants)].some(v=>v.id===id));if(!item)return;openItem(item,null);const index=[item,...(item.colourways||[])].findIndex(c=>c.variants.some(v=>v.id===id));choose(Math.max(0,index));selectSize(String(id))};
})();

  document.querySelector('.rail-hint span').textContent=document.querySelector('.rail-garment')?'Hover a piece · click to look closer':'No cutout clothing photos are on the rail yet. Add one in Admin → Abayas.';
  const polish=document.createElement('script');polish.src='assets/customer-polish.js';document.body.append(polish);
}catch(error){
  console.error('Abaya Rail:',error);
  document.querySelector('.rail-hint span').textContent='Could not load abayas. Restart ABIGOLD and reload this page.';
  document.getElementById('rail-zone').setAttribute('aria-label','Abayas unavailable');
}
})();
