'use strict';
(() => {
  const bag=document.querySelector('#open-bag');
  if(bag){
    const icon=bag.querySelector('svg');
    if(icon){icon.setAttribute('viewBox','0 0 32 32');icon.setAttribute('width','26');icon.setAttribute('height','26');icon.setAttribute('stroke-width','1.8');icon.innerHTML='<path d="M5.5 11h21l-1.4 16H6.9L5.5 11Z" stroke-linejoin="round"/><path d="M11 12V9a5 5 0 0 1 10 0v3" stroke-linecap="round"/><path d="M11 17v1.5M21 17v1.5" stroke-linecap="round"/>'}
  }
  const quantity=(id,minus,plus)=>{
    const input=document.getElementById(id);if(!input)return;
    const clamp=()=>input.value=String(Math.max(1,Math.min(20,Math.floor(Number(input.value)||1))));
    input.addEventListener('change',clamp);
    document.getElementById(minus).onclick=()=>{clamp();input.value=Math.max(1,Number(input.value)-1)};
    document.getElementById(plus).onclick=()=>{clamp();input.value=Math.min(20,Number(input.value)+1)};
  };
  quantity('shop-quantity','shop-minus','shop-plus');quantity('detail-quantity','detail-minus','detail-plus');
  document.querySelectorAll('body.lookbook-page .rw__mhead').forEach(head=>{
    const button=document.createElement('button');button.type='button';button.className='rw__focus-model';button.dataset.rwZoom='';button.textContent='Focus model ↗';button.setAttribute('aria-label','Focus on this model');head.append(button);
  });
  const bagDialog=document.getElementById('bag-dialog');
  if(bagDialog && window.RunwayBag){
    const catalog=window.__RUNWAY_CATALOG__;
    const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);
    const continueButton=document.createElement('button');continueButton.type='button';continueButton.id='bag-continue';continueButton.textContent='Continue';
    const confirm=document.createElement('div');confirm.id='bag-confirm';confirm.hidden=true;
    const heading=document.createElement('h3');heading.textContent='Review your items';
    const summary=document.createElement('div');summary.id='bag-confirm-summary';
    const note=document.createElement('p');note.textContent='WhatsApp opens with your item list ready. Review it, then send it to ABIGOLD to arrange payment and delivery.';
    const contact=document.createElement('a');contact.id='bag-whatsapp';contact.target='_blank';contact.rel='noopener noreferrer';contact.textContent='Contact ABIGOLD on WhatsApp ↗';
    const back=document.createElement('button');back.type='button';back.id='bag-edit';back.textContent='← Edit bag';
    confirm.append(heading,summary,note,contact,back);
    bagDialog.insertBefore(continueButton,document.getElementById('export-bag'));
    bagDialog.insertBefore(confirm,document.getElementById('export-bag'));
    const details=()=>{
      const rows=[];let total=0;
      for(const entry of window.RunwayBag.entries){
        const item=catalog.items.find(p=>[...p.variants,...(p.colourways||[]).flatMap(c=>c.variants)].some(v=>v.id===entry.id));
        if(!item)continue;
        const colour=(item.colourways||[]).find(c=>c.variants.some(v=>v.id===entry.id));
        const choice=colour||item,variant=choice.variants.find(v=>v.id===entry.id);
        if(!variant)continue;
        const line=choice.price*entry.quantity;total+=line;
        rows.push({name:item.name,colour:colour?.name||item.colors?.[0]||'Original',size:variant.o.join(' / '),quantity:entry.quantity,unit:choice.price,line});
      }
      return {rows,total};
    };
    function refresh(){
      const {rows,total}=details();continueButton.disabled=!rows.length;
      summary.replaceChildren();
      const lines=['Hi ABIGOLD, I would like to buy these items:',''];
      rows.forEach((item,i)=>{
        const row=document.createElement('p');row.textContent=`${i+1}. ${item.name} · ${item.colour} · Size ${item.size} · Qty ${item.quantity} — ${money(item.line)}`;summary.append(row);
        lines.push(`${i+1}. ${item.name}`,`Colour: ${item.colour} | Size: ${item.size} | Quantity: ${item.quantity}`,`Unit price: ${money(item.unit)} | Line total: ${money(item.line)}`,'');
      });
      const subtotal=document.createElement('strong');subtotal.textContent=`Subtotal: ${money(total)}`;summary.append(subtotal);
      lines.push(`Subtotal: ${money(total)}`,'Please let me know the payment and delivery options.');
      contact.href='https://wa.me/601167898242?text='+encodeURIComponent(lines.join('\n'));
      contact.setAttribute('aria-disabled',rows.length?'false':'true');
      if(!rows.length)showEdit();
    }
    function showEdit(){bagDialog.classList.remove('bag-confirming');confirm.hidden=true;continueButton.hidden=false}
    continueButton.onclick=()=>{refresh();if(continueButton.disabled)return;bagDialog.classList.add('bag-confirming');confirm.hidden=false;continueButton.hidden=true};
    back.onclick=showEdit;
    bagDialog.addEventListener('close',showEdit);
    document.addEventListener('bestline:bag-render',refresh);
    refresh();
  }
  const fly=(source)=>{
    if(!source||!bag)return;
    bag.classList.remove('bag-pulse');void bag.offsetWidth;bag.classList.add('bag-pulse');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const start=source.getBoundingClientRect(),end=bag.getBoundingClientRect();
    if(!start.width||!start.height)return;
    const photo=source.cloneNode();photo.removeAttribute('id');photo.alt='';photo.className='bestline-fly';
    Object.assign(photo.style,{left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px'});document.body.append(photo);
    photo.animate([{transform:'translate(0,0) scale(1)',opacity:.95},{transform:`translate(${end.left+end.width/2-start.left-start.width/2}px,${end.top+end.height/2-start.top-start.height/2}px) scale(.08)`,opacity:.15}],{duration:720,easing:'cubic-bezier(.16,.84,.25,1)'}).finished.finally(()=>photo.remove());
  };
  if(!document.body.classList.contains('shoes-page')){
    const shopImage=document.querySelector('#shop-detail-image');let start=0;
    shopImage?.addEventListener('pointerdown',e=>start=e.clientX);
    shopImage?.addEventListener('pointerup',e=>{const select=document.querySelector('#shop-colour'),diff=e.clientX-start;if(Math.abs(diff)>42&&select?.options.length>1){select.value=String((Number(select.value)+(diff<0?1:-1)+select.options.length)%select.options.length);select.dispatchEvent(new Event('change',{bubbles:true}))}});
  }
  if(!document.querySelector('runway-section'))return;
  const catalog=window.__RUNWAY_CATALOG__;
  const modal=document.querySelector('#piece-dialog'),image=modal?.querySelector('#detail-img'),track=modal?.querySelector('#detail-track');
  if(!modal||!catalog)return;
  // Positions are measured against the actual ten model cutouts shipped with
  // the shop. Avoid applying them if an owner has replaced the model photo.
  const modelPins=[
    ['your-look.webp',[[49,39],[49,67],[59,92]]],
    ['brother-check.webp',[[49,8],[52,35],[49,66],[49,51],[57,92]]],
    ['original-look-4.webp',[[50,32],[48,94],[48,24]]],
    ['original-look-6.webp',[[51,37],[52,95],[49,32]]],
    ['original-look-3.webp',[[50,35],[51,94],[51,52]]],
    ['original-look-2.webp',[[49,35],[52,95],[48,22]]],
    ['brother-hood.webp',[[46,38],[49,69],[44,93],[46,53],[46,10]]],
    ['brother-layer.webp',[[51,40],[53,22],[51,76],[50,34],[54,94]]],
    ['brother-black.webp',[[47,41],[48,74],[52,94],[48,9],[48,28]]],
    ['brother-navy.webp',[[49,40],[50,75],[52,94],[48,9],[49,30]]]
  ];
  const zoneFor=name=>/cap|hat|beanie/i.test(name)?[48,9]:/sneaker|shoe|boot|trainer|jordan|orbit|luka/i.test(name)?[53,93]:/short|trouser|pant|jean|denim/i.test(name)?[50,73]:/tee|t-shirt|polo|shirt/i.test(name)?[50,39]:[50,38];
  catalog.looks.forEach((look,i)=>{
    const hero=document.querySelector(`.rw__hero[data-index="${i}"]`);
    if(!hero)return;
    const preset=modelPins[i]?.[0]===look.image.split('/').pop()?modelPins[i][1]:null;
    const placed=[];
    look.products.forEach((id,j)=>{
      const product=catalog.items.find(item=>item.id===id);
      const pin=hero.querySelector(`[data-rw-pin="${j+1}"]`);
      if(!pin||!product)return;
      let [x,y]=preset?.[j]||look.pins?.[j]||zoneFor(product.name);
      // Keep every number tappable: step down until it clears the ones already placed.
      if(!preset)while(y<92&&placed.some(([px,py])=>Math.abs(px-x)<19&&Math.abs(py-y)<11))y+=1;
      placed.push([x,y]);
      pin.style.left=x+'%';pin.style.top=y+'%';
      pin.dataset.tip=product.name;
      pin.setAttribute('aria-label',`${j+1}: ${product.name}`);
    });
  });
  let product=null,variant=null,index=0,card=null,swipeX=0;
  const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);
  const src=value=>typeof value==='string'&&value.includes('/assets/')&&!value.startsWith('assets/')?'assets/'+value.split('/assets/').pop():value;
  const choices=()=>product?[product,...(product.colourways||[])]:[];
  function select(i){
    if(i<0||i>=choices().length)return;
    const next=choices()[i],old=index;index=i;variant=next;
    if(old!==i&&!matchMedia('(prefers-reduced-motion: reduce)').matches){image.animate([{opacity:.4,filter:'blur(7px)',transform:`translateX(${i>old?18:-18}px)`},{opacity:1,filter:'blur(0)',transform:'translateX(0)'}],{duration:320,easing:'ease-out'})}
    image.src=src(next.image);image.alt=product.name+' in '+(next.name||next.colors?.[0]||'original colour');
    document.querySelector('#detail-price').textContent=next.price?money(next.price):'Price pending';
    document.querySelector('#detail-colour').textContent='Colour: '+(next.name||next.colors?.[0]||'Original');
    const sizes=document.querySelector('#detail-size'),buttons=document.querySelector('#detail-sizes');sizes.replaceChildren();buttons.replaceChildren();
    const available=(next.sizes||[]).map((label,j)=>({label,variant:next.variants?.[j]}));
    const order=['S','M','L','XL'];
    const ordered=[...order.map(label=>available.find(s=>s.label.toUpperCase()===label)).filter(Boolean),...available.filter(s=>!order.includes(s.label.toUpperCase()))];
    ordered.forEach(({label,variant:choice})=>{
      const option=document.createElement('option');option.value=String(choice?.id||'');option.textContent=label;option.disabled=!choice?.a;sizes.append(option);
      const button=document.createElement('button');button.type='button';button.textContent=label;button.disabled=!choice?.a;button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',label+(choice?.a?'':' unavailable'));
      button.onclick=()=>{sizes.value=option.value;syncSizeButtons();document.querySelector('#detail-add').textContent='Add to bag';document.querySelector('#detail-stock').textContent='Selected size '+label};
      buttons.append(button);
    });
    sizes.selectedIndex=-1;
    document.querySelector('#detail-add').disabled=!next.price||!next.variants?.some(v=>v.a);
    document.querySelector('#detail-add').textContent=next.price?'Select a size':'Availability pending';
    document.querySelector('#detail-stock').textContent=next.variants?.some(v=>v.a)?'Select an available size':'Currently unavailable';
    document.querySelector('#detail-feedback').textContent='';
    track.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('selected',j===i);b.setAttribute('aria-current',j===i?'true':'false')});
  }
  function syncSizeButtons(){
    const selected=document.querySelector('#detail-size').selectedOptions[0]?.textContent;
    document.querySelectorAll('#detail-sizes button').forEach(button=>button.setAttribute('aria-pressed',String(Boolean(selected)&&button.textContent===selected)));
  }
  function open(cardEl){
    const panel=cardEl.closest('[data-rw-panel]');
    const look=catalog.looks[Number(panel?.dataset.rwPanel)];
    const id=look?.products[Number(cardEl.dataset.rwCard)-1];
    const p=catalog.items.find(item=>item.id===id);if(!p)return;
    openProduct(p,cardEl);
  }
  function openProduct(p,cardEl){
    product=p;card=cardEl;index=0;
    document.querySelector('#detail-name').textContent=p.name;
    document.querySelector('#detail-kicker').textContent=(p.category==='shoes'?'HEAD PIECES':'ABIGOLD')+' / THE PIECE';
    document.querySelector('#detail-quantity').value='1';
    track.replaceChildren(...choices().map((choice,j)=>{const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Show '+(choice.name||choice.colors?.[0]||'original colour'));const img=document.createElement('img');img.src=src(choice.image);img.alt='';button.append(img);button.onclick=()=>select(j);return button}));
    track.hidden=choices().length<2;modal.querySelector('.detail-swipe-hint').hidden=choices().length<2;
    select(0);modal.showModal();
  }
  window.AbigoldOpenProduct=variantId=>{
    const p=catalog.items.find(item=>[...item.variants,...(item.colourways||[]).flatMap(c=>c.variants)].some(v=>v.id===variantId));
    if(!p)return;
    openProduct(p,null);
    const colourIndex=[p,...(p.colourways||[])].findIndex(c=>c.variants.some(v=>v.id===variantId));
    select(Math.max(0,colourIndex));
    const size=document.getElementById('detail-size');size.value=String(variantId);
    if(size.value===String(variantId)){document.getElementById('detail-add').textContent='Add to bag';syncSizeButtons()}
  };
  document.addEventListener('click',e=>{
    const detail=e.target.closest('.piece-detail');
    const cardEl=detail?.closest('[data-rw-card]')||e.target.closest('.rw__item[data-rw-card]');
    const extra=e.target.closest('.new-piece[data-bestline-product-id]');
    if((!cardEl&&!extra)||e.target.closest('button,select,input,label,a')&&!detail)return;
    e.preventDefault();e.stopPropagation();
    if(extra){const p=catalog.items.find(x=>x.id===extra.dataset.bestlineProductId);if(p)openProduct(p,extra)}else open(cardEl);
  },true);
  document.querySelector('.detail-close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  document.querySelector('#detail-size').onchange=()=>{syncSizeButtons();document.querySelector('#detail-add').textContent='Add to bag'};
  document.querySelector('#detail-add').onclick=async()=>{
    const size=document.querySelector('#detail-size'),add=document.querySelector('#detail-add');
    const id=Number(size.value),qty=Math.max(1,Math.min(20,Number(document.querySelector('#detail-quantity').value)||1));
    if(!Number.isSafeInteger(id)||size.selectedIndex<0){document.querySelector('#detail-feedback').textContent='Choose a size first.';return}
    add.disabled=true;
    try{await window.RunwayBag.add([{id,quantity:qty}]);fly(image);document.querySelector('#detail-feedback').textContent=`${qty} added to your bag`;add.textContent='Added to bag ✓'}
    catch(err){document.querySelector('#detail-feedback').textContent=err.message}
    finally{setTimeout(()=>{add.disabled=false;add.textContent='Add to bag'},1500)}
  };
  image.addEventListener('pointerdown',e=>{swipeX=e.clientX});
  image.addEventListener('pointerup',e=>{const delta=e.clientX-swipeX;if(Math.abs(delta)>42&&choices().length>1)select((index+(delta<0?1:-1)+choices().length)%choices().length)});
  image.draggable=false;
  document.addEventListener('click',e=>{
    const pin=e.target.closest('[data-rw-pin]');if(!pin)return;
    const figure=pin.closest('.rw__figure');
    const model=figure?.querySelector('.rw__art>img[data-model-image]')||figure?.querySelector('img[data-model-image]');
    if(!model)return;
    const number=pin.dataset.rwPin;
    if(model.classList.contains('bestline-model-focus')&&model.dataset.focusPin===number){
      model.classList.remove('bestline-model-focus');delete model.dataset.focusPin;
      figure.querySelectorAll('.bestline-focus-halo').forEach(el=>el.remove());
      figure.closest('runway-section')?.clearHot?.();
      return;
    }
    document.querySelectorAll('.bestline-model-focus').forEach(el=>{if(el!==model){el.classList.remove('bestline-model-focus');delete el.dataset.focusPin}});
    const box=figure.getBoundingClientRect(),spot=pin.getBoundingClientRect();
    const x=Math.max(10,Math.min(90,(spot.left+spot.width/2-box.left)/box.width*100));
    const y=Math.max(7,Math.min(95,(spot.top+spot.height/2-box.top)/box.height*100));
    figure.style.setProperty('--focus-tx',((50-x)*.55).toFixed(2)+'%');
    figure.style.setProperty('--focus-ty',((50-y)*.55).toFixed(2)+'%');
    model.dataset.focusPin=number;
    model.classList.add('bestline-model-focus');
    const halo=document.createElement('span');halo.className='bestline-focus-halo';halo.style.left=x+'%';halo.style.top=y+'%';
    figure.querySelectorAll('.bestline-focus-halo').forEach(el=>el.remove());figure.append(halo);
    setTimeout(()=>halo.remove(),900);
  });
  document.addEventListener('bestline:cart-added',()=>{
    if(modal.open)return;
    const active=document.activeElement?.closest('.rw__item');
    fly(active?.querySelector('.rw__media img')||document.querySelector('.rw__item.is-hot .rw__media img'));
  });
})();
