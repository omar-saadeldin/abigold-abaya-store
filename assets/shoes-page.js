'use strict';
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
  const cartKey='runway-cart-id';let cartId=localStorage.getItem(cartKey);if(!cartId){cartId='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=crypto.getRandomValues(new Uint8Array(1))[0]&15;return(c==='x'?n:(n&3|8)).toString(16)});localStorage.setItem(cartKey,cartId)};const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(entries));(()=>Promise.resolve(new Response('{"ok":true}')))('/api/cart',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:cartId,items:entries})}).catch(()=>{}); } catch (_) {} };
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
const catalog=window.__RUNWAY_CATALOG__,items=catalog.items;
const shoe=p=>p.category==='shoes'||(!p.category&&/shoe|sneaker|retro|jordan|orbit|luka/i.test(p.name));
const shoeItems=items.filter(shoe),shoes=shoeItems.some(p=>p.collection==='floating')?shoeItems.filter(p=>p.collection==='floating'):shoeItems,orbit=document.querySelector('#orbit-items');let active=0,shown=null,selected=null;
const localImage=url=>typeof url==='string'&&url.includes('/assets/')&&!url.startsWith('assets/')?'assets/'+url.split('/assets/').pop():url;const money=n=>'$'+Number(n).toFixed(2),mod=(n,m)=>(n%m+m)%m;
function displayShoe(){if(!shoes.length)return;document.querySelector('#shoe-counter').textContent=String(active+1).padStart(2,'0')+' / '+String(shoes.length).padStart(2,'0');document.querySelector('#shoe-title').textContent=shoes[active].name;document.querySelector('#shoe-price').textContent=shoes[active].collection==='floating'&&!shoes[active].price?'PRODUCT PREVIEW':money(shoes[active].price);[...orbit.children].forEach((button,i)=>{let d=mod(i-active,shoes.length);button.className='orbit-shoe '+(d===0?'active':d===1?'after':d===shoes.length-1?'before':d===2?'far-after':'far-before');button.setAttribute('aria-current',d===0?'true':'false')})}
shoes.forEach((p,i)=>{let b=document.createElement('button');b.type='button';b.className='orbit-shoe';b.setAttribute('aria-label','View '+p.name);let img=document.createElement('img');img.src=localImage(p.image);img.alt=p.name;b.append(img);b.onclick=()=>{if(active===i)openProduct(p,'shoes');else{active=i;displayShoe()}};orbit.append(b);let tile=document.createElement('button');tile.type='button';let photo=document.createElement('img');photo.src=localImage(p.image);photo.alt='';let title=document.createElement('strong');title.textContent=p.name;let price=document.createElement('span');price.textContent=p.price?money(p.price):'Price pending';tile.className='wall-shoe';tile.append(photo,title,price);tile.onclick=()=>{active=i;displayShoe();openProduct(p,'wall')};document.querySelector('#shoe-grid').append(tile)});displayShoe();
document.querySelector('#shoe-prev').onclick=()=>{active=mod(active-1,shoes.length);displayShoe()};document.querySelector('#shoe-next').onclick=()=>{active=mod(active+1,shoes.length);displayShoe()};document.querySelector('#shoe-view').onclick=()=>shoes[active]&&openProduct(shoes[active],'shoes');const grid=document.querySelector('#shoe-grid'),wall=document.querySelector('#shoe-wall'),gridButton=document.querySelector('#shoe-grid-toggle'),wheel=document.querySelector('#shoe-orbit');
document.querySelector('#shoe-wall-count').textContent=String(shoes.length).padStart(2,'0');
const wallSearch=document.getElementById('wall-search');if(wallSearch)wallSearch.addEventListener('input',()=>{const query=wallSearch.value.trim().toLocaleLowerCase();let count=0;document.querySelectorAll('#shoe-grid .wall-shoe').forEach(tile=>{tile.hidden=!tile.querySelector('strong').textContent.toLocaleLowerCase().includes(query);if(!tile.hidden)count++});document.getElementById('shoe-wall-count').textContent=String(count).padStart(2,'0')});
// The wall is a separate page. Both pages use the same catalog and product view.
function rearrangeWall(change){const tiles=[...grid.children],before=new Map(tiles.map(tile=>[tile,tile.getBoundingClientRect()]));change();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(const tile of tiles){const start=before.get(tile),end=tile.getBoundingClientRect();const dx=start.left-end.left,dy=start.top-end.top;if(dx||dy)tile.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:470,easing:'cubic-bezier(.2,.75,.2,1)'})}}
document.querySelectorAll('[data-wall-cols]').forEach(button=>button.onclick=()=>{rearrangeWall(()=>{grid.dataset.cols=button.dataset.wallCols});document.querySelectorAll('[data-wall-cols]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))});
document.querySelector('#shoe-shuffle').onclick=()=>rearrangeWall(()=>{const tiles=[...grid.children];for(let i=tiles.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]]}grid.replaceChildren(...tiles)});

let sx=0;document.querySelector('#shoe-orbit').addEventListener('pointerdown',e=>sx=e.clientX);document.querySelector('#shoe-orbit').addEventListener('pointerup',e=>{let dx=e.clientX-sx;if(Math.abs(dx)>45&&shoes.length){active=mod(active+(dx<0?1:-1),shoes.length);displayShoe()}});
const panel=document.querySelector('#shop-detail'),backdrop=document.querySelector('#shop-backdrop'),colour=document.querySelector('#shop-colour'),size=document.querySelector('#shop-size'),thumbs=document.querySelector('#shop-thumbnails'),photo=document.querySelector('#shop-detail-image'),add=document.querySelector('#shop-add');
function update(){if(!shown)return;let choices=[shown,...(shown.colourways||[])];selected=choices[Number(colour.value)||0];photo.src=localImage(selected.image);photo.alt=shown.name+' in '+(selected.name||selected.colors?.[0]||'original colour');const pending=!selected.price;document.querySelector('#shop-cost').textContent=pending?'Price pending':money(selected.price);size.replaceChildren();selected.sizes.forEach((s,i)=>{let o=document.createElement('option');o.value=String(selected.variants[i]?.id||'');o.textContent=s+(selected.variants[i]?.a?'':' · Unavailable');o.disabled=!selected.variants[i]?.a;size.append(o)});add.disabled=pending||!selected.variants.some(v=>v.a);document.querySelector('#shop-stock').textContent=pending?'Price and availability will appear when set in admin.':add.disabled?'Currently unavailable':'Choose your size';thumbs.querySelectorAll('button').forEach((x,i)=>x.classList.toggle('selected',i===Number(colour.value)));document.dispatchEvent(new CustomEvent('shoe:colour',{detail:{id:shown.id,image:selected.image,gallery:selected.gallery||[],index:Number(colour.value),choices:choices.map(c=>({name:c.name||c.colors?.[0]||'Original',image:c.image,price:c.price}))}}))}
function openProduct(p,kind){shown=p;panel.classList.toggle('shoe-mode',kind==='shoes'||kind==='wall');panel.classList.toggle('wall-mode',kind==='wall');document.querySelector('#shop-type').textContent=kind==='shoes'||kind==='wall'?'SCARF ATELIER / HEAD PIECES':'THE CLOTHING RAIL';document.querySelector('#shop-name').textContent=p.name;colour.replaceChildren();thumbs.replaceChildren();[p,...(p.colourways||[])].forEach((c,i)=>{let option=document.createElement('option');option.value=String(i);option.textContent=c.name||c.colors?.[0]||'Original';colour.append(option);let b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show '+option.textContent);let img=document.createElement('img');img.src=localImage(c.image);img.alt='';b.append(img);b.onclick=()=>{colour.value=String(i);update()};thumbs.append(b)});colour.value='0';colour.parentElement.hidden=colour.options.length<2;document.querySelector('#shop-feedback').textContent='';document.querySelector('#shop-quantity').value='1';update();backdrop.hidden=false;panel.classList.add('open');panel.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';document.querySelector('#shop-close').focus();if(kind==='shoes'||kind==='wall')document.dispatchEvent(new CustomEvent('shoe:open',{detail:p.id}))}
function closeProduct(){if(zoom.open)zoom.close();panel.classList.remove('open','wall-mode');panel.setAttribute('aria-hidden','true');backdrop.hidden=true;document.body.style.overflow=''}
const zoom=document.querySelector('#shoe-zoom-dialog');document.querySelector('#shop-zoom').onclick=()=>{document.querySelector('#shoe-zoom-image').src=photo.src;document.querySelector('#shoe-zoom-image').alt=photo.alt;zoom.showModal()};document.querySelector('#shoe-zoom-close').onclick=()=>zoom.close();zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()});colour.onchange=update;document.querySelector('#shop-close').onclick=closeProduct;backdrop.onclick=closeProduct;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))closeProduct()});add.onclick=async()=>{let id=Number(size.value);if(!Number.isSafeInteger(id))return;add.disabled=true;try{await window.RunwayBag.add([{id,quantity:Math.max(1,Math.min(20,Number(document.querySelector('#shop-quantity')?.value)||1))}]);document.querySelector('#shop-feedback').textContent='Added to your styling bag ✓';add.textContent='Added ✓'}catch(e){document.querySelector('#shop-feedback').textContent=e.message}finally{add.disabled=!selected.variants.some(v=>v.a);setTimeout(()=>add.textContent='Add to styling bag →',1700)}};
window.AbigoldOpenProduct=variantId=>{
 const p=items.find(item=>[...item.variants,...(item.colourways||[]).flatMap(c=>c.variants)].some(v=>v.id===variantId));
 if(!p)return;
 const kind=shoe(p)?(document.body.classList.contains('wall-page')?'wall':'shoes'):'clothing';
 openProduct(p,kind);
 const index=[p,...(p.colourways||[])].findIndex(c=>c.variants.some(v=>v.id===variantId));
 colour.value=String(Math.max(0,index));colour.dispatchEvent(new Event('change',{bubbles:true}));
 size.value=String(variantId);
 if(kind==='clothing'){add.disabled=false;add.textContent='Add to styling bag →'}
 else {
   const label=[p,...(p.colourways||[])][Math.max(0,index)]?.variants.find(v=>v.id===variantId)?.o[0];
   const button=[...document.querySelectorAll('#shoe-modal-sizes button')].find(b=>b.textContent===label&&!b.disabled);
   if(button)button.click();
 }
};
window.ShoeAtelier={shoes,show(i){active=mod(i,shoes.length);displayShoe()},open(i){active=mod(i,shoes.length);displayShoe();openProduct(shoes[active],'shoes')},index(){return active}};
})();
