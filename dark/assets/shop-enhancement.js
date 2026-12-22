(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rail=document.querySelector('#clothing-rail');
  if(rail){
  const pieces=[...rail.querySelectorAll('.rail-piece')];
  const catalog=window.__RUNWAY_CATALOG__;
  const clothing=(catalog?.items||[]).filter(p=>p.category==='jackets'||p.category==='clothing'||(!p.category&&/jacket|hoodie|sweatshirt|coat|overshirt/i.test(p.name)));
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','rail-curve');svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<defs><linearGradient id="boutique-brass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#eadcbc"/><stop offset=".5" stop-color="#c1a676"/><stop offset="1" stop-color="#79613e"/></linearGradient></defs><path fill="none" stroke="#45321b" stroke-opacity=".17" stroke-width="6"/><path fill="none" stroke="url(#boutique-brass)" stroke-width="5"/><path fill="none" stroke="#fff6df" stroke-opacity=".85" stroke-width="1"/>';
  rail.prepend(svg);
  const progress=document.createElement('span');progress.className='rail-progress';progress.setAttribute('aria-hidden','true');
  document.querySelector('#clothing-collection .rail-footer')?.append(progress);
  pieces.forEach((piece,i)=>{
    const tag=document.createElement('span');tag.className='rail-price';tag.textContent='$'+Number(clothing[i]?.price||0).toFixed(0);piece.append(tag);
  });
  rail.tabIndex=0;rail.setAttribute('role','region');rail.setAttribute('aria-label','Abaya rail. Drag, swipe, or use arrow keys to browse.');
  let position=0,target=0,last=0,down=false,moved=false,startX=0,startTarget=0,velocity=0,frame=0;
  const metrics=()=>{const w=rail.clientWidth,phone=w<700,gap=phone?104:Math.max(126,Math.min(174,w/8)),start=phone?58:90,sag=phone?32:72;return {w,gap,start,sag,max:Math.max(0,start+(pieces.length-1)*gap-(w-(phone?55:90)))}};
  function draw(){
    const {w,gap,start,sag,max}=metrics();if(!w)return;
    target=Math.max(0,Math.min(max,target));
    position=reduced.matches?target:position+(target-position)*.13;
    const baseline=14;
    svg.setAttribute('viewBox',`0 0 ${w} 170`);
    const paths=svg.querySelectorAll('path');
    paths[0].setAttribute('d',`M0 ${baseline+4} Q${w/2} ${baseline+2*sag+4} ${w} ${baseline+4}`);
    paths[1].setAttribute('d',`M0 ${baseline} Q${w/2} ${baseline+2*sag} ${w} ${baseline}`);
    paths[2].setAttribute('d',`M0 ${baseline-2} Q${w/2} ${baseline+2*sag-2} ${w} ${baseline-2}`);
    pieces.forEach((piece,i)=>{
      const x=start+i*gap-position,t=(x-w/2)/(w/2),y=baseline+sag*(1-t*t);
      piece.style.left=x+'px';piece.style.top=y+'px';
      if(!piece.matches(':hover,:focus-visible'))piece.style.setProperty('--swing',Math.max(-8,Math.min(8,velocity*-.035))+'deg');
      piece.style.visibility=x< -140||x>w+140?'hidden':'visible';
    });
    progress.style.setProperty('--progress',max?String(position/max):'0');
    velocity*=.87;
    if(Math.abs(target-position)>.08||Math.abs(velocity)>.1){frame=requestAnimationFrame(draw)}else{position=target;velocity=0;frame=0}
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  rail.addEventListener('wheel',e=>{
    if(!pieces.length)return;
    const {max}=metrics();if(!max)return;
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    const next=Math.max(0,Math.min(max,target+delta));
    if(next===target)return;
    e.preventDefault();velocity=delta;target=next;schedule();
  },{passive:false});
  rail.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;down=true;moved=false;startX=e.clientX;startTarget=target;velocity=0;
  });
  rail.addEventListener('pointermove',e=>{
    if(!down)return;const dx=e.clientX-startX;if(Math.abs(dx)>6&&!moved){moved=true;rail.setPointerCapture(e.pointerId);rail.classList.add('dragging')}
    if(moved){const {max}=metrics();const next=Math.max(0,Math.min(max,startTarget-dx));velocity=next-target;target=next;schedule()}
  });
  const end=e=>{if(!down)return;down=false;rail.classList.remove('dragging');if(rail.hasPointerCapture(e.pointerId))rail.releasePointerCapture(e.pointerId);if(moved&&!reduced.matches){const {max}=metrics();target=Math.max(0,Math.min(max,target+velocity*5));schedule()}setTimeout(()=>moved=false,0)};
  rail.addEventListener('pointerup',end);rail.addEventListener('pointercancel',end);
  rail.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation()}},true);
  rail.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();target+=e.key==='ArrowRight'?metrics().gap:-metrics().gap;schedule()});
  window.addEventListener('resize',schedule);schedule();
  }
  const shoe=document.querySelector('#shoe-orbit');
  const gallery=window.ShoeAtelier;
  if(shoe&&gallery?.shoes.length){
    const shoes=gallery.shoes,n=shoes.length,buttons=[...shoe.querySelectorAll('.orbit-shoe')];
    const mod=(value,count)=>(value%count+count)%count;
    const controls=shoe.querySelector('.orbit-controls');
    const scrubber=document.createElement('div');scrubber.className='shoe-scrubber';
    scrubber.innerHTML='<input id="shoe-wheel" type="range" min="0" max="'+(n-1)+'" step="0.01" value="0" aria-label="Drag to browse pieces"><div class="shoe-wheel-caption"><span>01</span><span>DRAG THE WHEEL</span><span>'+String(n).padStart(2,'0')+'</span></div>';
    controls.querySelector('span')?.remove();controls.insertBefore(scrubber,document.querySelector('#shoe-next'));
    const range=scrubber.querySelector('input');
    const sizes=document.createElement('div');sizes.className='shoe-size-preview';shoe.append(sizes);
    let current=gallery.index(),target=current,frame=0,dragging=false,dragged=false,startX=0,startTarget=0;
    const points=[
      {r:-2.5,x:.27,y:.93,s:.18,o:0},{r:-2,x:.41,y:.78,s:.30,o:1},
      {r:-1,x:.53,y:.55,s:.48,o:1},{r:0,x:.67,y:.34,s:.69,o:1},
      {r:1,x:.83,y:.26,s:.44,o:1},{r:2,x:1.01,y:.27,s:.24,o:1},
      {r:2.5,x:1.18,y:.36,s:.17,o:0}
    ];
    const mobilePoints=[
      {r:-2.5,x:-.08,y:.80,s:.15,o:0},{r:-2,x:.10,y:.70,s:.26,o:.7},
      {r:-1,x:.25,y:.49,s:.43,o:1},{r:0,x:.55,y:.30,s:.58,o:1},
      {r:1,x:.94,y:.22,s:.38,o:1},{r:2,x:1.24,y:.19,s:.20,o:.7},
      {r:2.5,x:1.38,y:.17,s:.12,o:0}
    ];
    function sample(r,path){
      r=Math.max(-2.5,Math.min(2.5,r));let j=0;while(j<path.length-2&&r>path[j+1].r)j++;
      const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(path.length-1,j+2)],t=(r-b.r)/(c.r-b.r);
      const curve=k=>{const m0=(c[k]-a[k])/(c.r-a.r)*(c.r-b.r),m1=(d[k]-b[k])/(d.r-b.r)*(c.r-b.r);return (2*t*t*t-3*t*t+1)*b[k]+(t*t*t-2*t*t+t)*m0+(-2*t*t*t+3*t*t)*c[k]+(t*t*t-t*t)*m1};
      return {x:curve('x'),y:curve('y'),s:curve('s'),o:Math.max(0,Math.min(1,curve('o')))};
    }
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
    let orbitVisible=true;
    function render(time=0){
      frame=0;
      if(!orbitVisible||document.hidden)return;
      current+=reducedMotion.matches?target-current:(target-current)*.16;
      buttons.forEach((button,i)=>{
        const r=mod(i-current+n/2,n)-n/2,p=sample(r,shoe.clientWidth<=850?mobilePoints:points);
        const centerWeight=Math.exp(-Math.pow(r/.65,2));
        const tilt=reducedMotion.matches?0:Math.max(-13,Math.min(13,-r*8+(target-current)*Math.min(1,Math.abs(r))*2));
        const bob=reducedMotion.matches?0:Math.sin(time*.0017+i*.31)*(2+8*centerWeight);
        button.style.setProperty('--shoe-x',(p.x*100)+'%');button.style.setProperty('--shoe-y',(p.y*100)+'%');button.style.setProperty('--shoe-y-mobile',(p.y*100)+'%');
        button.style.setProperty('--shoe-scale',p.s);button.style.setProperty('--shoe-opacity',p.o);
        button.style.setProperty('--shoe-tilt',tilt.toFixed(2)+'deg');button.style.setProperty('--shoe-bob',bob.toFixed(2)+'px');
        button.style.setProperty('--shoe-z',Math.round(20-Math.abs(r)*4));
        button.style.setProperty('--shoe-events',p.o<.25?'none':'auto');
      });
      if(!dragging)range.value=String(Math.max(0,Math.min(n-1,mod(target,n))));
      if(Math.abs(target-current)<=.002)current=target;
      if(!reducedMotion.matches||current!==target)frame=requestAnimationFrame(render);
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(render)}
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{orbitVisible=entries[0].isIntersecting;document.body.classList.toggle('shoe-scene-visible',orbitVisible);if(orbitVisible)schedule()},{threshold:.01}).observe(shoe);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
    function updateSizePreview(){
      const item=shoes[gallery.index()];sizes.replaceChildren();
      const caption=document.createElement('span');caption.className='shoe-size-caption';caption.textContent='SIZE'+(item.sizes[0]==='Details pending'?' · AVAILABILITY PENDING':'');sizes.append(caption);
      const grid=document.createElement('div');grid.className='shoe-size-buttons';
      const pending=item.sizes[0]==='Details pending',labels=pending?['40','41','42','43','44','45','46']:item.sizes;
      labels.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=pending||!item.variants[i]?.a;b.title=b.disabled?'Size not yet available':'View '+item.name+' in size '+label;b.onclick=()=>{gallery.open(gallery.index());document.querySelector('#shop-size').value=String(item.variants[i].id);document.querySelectorAll('#shoe-modal-sizes button').forEach(x=>x.classList.toggle('selected',x.textContent===label))};grid.append(b)});sizes.append(grid);
    }
    function setTarget(value){
      target=value;const next=mod(Math.round(target),n);
      if(next!==gallery.index()){gallery.show(next);updateSizePreview()}
      schedule();
    }
    function nearestIndex(index){let delta=mod(index-mod(Math.round(target),n),n);if(delta>n/2)delta-=n;return Math.round(target)+delta}
    shoe.tabIndex=0;shoe.setAttribute('aria-label','Scarf orbit. Drag, swipe, use the wheel, or press arrow keys to browse.');
    shoe.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setTarget(Math.round(target)+(e.key==='ArrowRight'?1:-1))}});
    shoe.querySelector('#shoe-prev').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();setTarget(Math.round(target)-1)},true);
    shoe.querySelector('#shoe-next').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();setTarget(Math.round(target)+1)},true);
    range.addEventListener('input',()=>setTarget(Number(range.value)));
    shoe.addEventListener('wheel',e=>{if(!e.deltaX&&!e.deltaY)return;e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;setTarget(target+Math.max(-.7,Math.min(.7,delta/220)))},{passive:false});
    shoe.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.orbit-controls,.shoe-size-preview'))return;startX=e.clientX;startTarget=target;dragging=true;dragged=false;shoe.classList.add('shoe-dragging')},true);
    shoe.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-startX;if(Math.abs(dx)>7&&!dragged){dragged=true;shoe.setPointerCapture(e.pointerId)}if(dragged)setTarget(startTarget-dx/200)},true);
    shoe.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;shoe.classList.remove('shoe-dragging');if(shoe.hasPointerCapture(e.pointerId))shoe.releasePointerCapture(e.pointerId);if(dragged){e.preventDefault();e.stopImmediatePropagation();setTimeout(()=>dragged=false,0)}},true);
    shoe.addEventListener('pointercancel',()=>{dragging=false;dragged=false;shoe.classList.remove('shoe-dragging')},true);
    window.addEventListener('pointerup',e=>{if(dragging&&!shoe.contains(e.target)){dragging=false;dragged=false;shoe.classList.remove('shoe-dragging')}},true);
    shoe.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation()}},true);
    const observer=new MutationObserver(()=>{const actual=gallery.index();if(actual!==mod(Math.round(target),n)){target=nearestIndex(actual);updateSizePreview();schedule()}});
    buttons.forEach(b=>observer.observe(b,{attributes:true,attributeFilter:['class']}));
    updateSizePreview();render();
    const panel=document.querySelector('#shop-detail'),visual=panel.querySelector('.shop-visual'),fields=panel.querySelector('.shop-fields');
    const thumbnails=document.createElement('div');thumbnails.id='shoe-modal-gallery';visual.append(thumbnails);
    const modalSizes=document.createElement('div');modalSizes.id='shoe-modal-sizes';fields.insertBefore(modalSizes,document.querySelector('#shop-add'));
    // Keep the modal gallery within the selected product's colourways.
    function selectColour(index){
      const colour=document.querySelector('#shop-colour');
      if(!colour || index<0 || index>=colour.options.length)return;
      colour.value=String(index);colour.dispatchEvent(new Event('change',{bubbles:true}));
      const item=shoes.find(x=>x.id===panel.dataset.productId);
      if(item)renderSizes([item,...(item.colourways||[])][index]);
    }
    function renderSizes(item){
      modalSizes.replaceChildren();
      const title=document.createElement('span');title.textContent='SIZE';modalSizes.append(title);
      const grid=document.createElement('div');grid.className='shoe-size-buttons';
      const pending=!item?.price || item.sizes?.[0]==='Details pending';
      (pending?['Sizes pending']:item.sizes).forEach((label,i)=>{
        const b=document.createElement('button');b.type='button';b.textContent=label;
        b.disabled=pending||!item.variants[i]?.a;
        b.onclick=()=>{document.querySelector('#shop-size').value=String(item.variants[i].id);grid.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));document.querySelector('#shop-add').disabled=false;document.querySelector('#shop-add').textContent='Add to bag'};
        grid.append(b);
      });modalSizes.append(grid);
      document.querySelector('#shop-size').selectedIndex=-1;
      document.querySelector('#shop-add').disabled=true;
      document.querySelector('#shop-add').textContent=pending?'Availability pending':'Select a size';
    }
    document.addEventListener('shoe:open',e=>{
      const index=shoes.findIndex(x=>x.id===e.detail),item=shoes[index];if(!item)return;
      panel.dataset.productId=item.id;
      setTarget(nearestIndex(index));
      const choices=[item,...(item.colourways||[])];
      thumbnails.replaceChildren();thumbnails.hidden=choices.length<2;choices.forEach((variant,i)=>{
        const b=document.createElement('button');b.type='button';b.className=i===0?'selected':'';
        b.setAttribute('aria-label','Show '+(variant.name||variant.colors?.[0]||'original colour')+' of '+item.name);
        const img=document.createElement('img');img.src=variant.image;img.alt='';b.append(img);
        b.onclick=()=>selectColour(i);thumbnails.append(b);
      });
      renderSizes(item);
    });
    document.addEventListener('shoe:colour',e=>{
      if(panel.dataset.productId!==e.detail.id)return;
      thumbnails.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('selected',i===e.detail.index));
      const item=shoes.find(x=>x.id===e.detail.id);if(item)renderSizes([item,...(item.colourways||[])][e.detail.index]);
    });
    let touchX=0;
    visual.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;touchX=e.clientX});
    visual.addEventListener('pointerup',e=>{if(e.target.closest('button')||e.target.id==='shop-detail-image')return;const delta=e.clientX-touchX;if(Math.abs(delta)>45)selectColour(Number(document.querySelector('#shop-colour').value)+(delta<0?1:-1))});
    panel.addEventListener('keydown',e=>{if(!panel.classList.contains('shoe-mode')||!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.matches('input,select,button'))return;e.preventDefault();selectColour(Number(document.querySelector('#shop-colour').value)+(e.key==='ArrowRight'?1:-1))});
  }
  const add=document.querySelector('#shop-add');
  if(add?.onclick){
    const original=add.onclick;
    add.onclick=async e=>{
      const image=document.querySelector('#shop-detail-image');const source=image?.getBoundingClientRect();const url=image?.src;
      await original(e);
      if(!document.querySelector('#shop-feedback')?.textContent.includes('Added'))return;
      if(!reduced.matches&&source&&url){
        const bag=document.querySelector('#open-bag')?.getBoundingClientRect();
        if(bag){const flying=document.createElement('img');flying.src=url;flying.alt='';Object.assign(flying.style,{position:'fixed',zIndex:'1000',left:source.left+'px',top:source.top+'px',width:source.width+'px',height:source.height+'px',objectFit:'contain',pointerEvents:'none'});document.body.append(flying);
          const animation=flying.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${bag.left+bag.width/2-source.left-source.width/2}px,${bag.top+bag.height/2-source.top-source.height/2}px) scale(.05)`,opacity:.2}],{duration:600,easing:'cubic-bezier(.2,.75,.3,1)'});
          animation.finished.finally(()=>flying.remove());}
      }
    };
  }
})();
