'use strict';
(() => {
  const panel=document.querySelector('#shop-detail');
  if(!panel)return;
  const visual=panel.querySelector('.shop-visual');
  const main=panel.querySelector('#shop-detail-image');
  const lower=panel.querySelector('#shoe-modal-gallery');
  const progress=document.createElement('div');progress.id='shoe-product-progress';progress.innerHTML='<span>SWIPE OR DRAG TO EXPLORE</span><i><b></b></i><span id="shoe-product-count"></span>';visual.append(progress);
  const views=document.createElement('div');views.id='shoe-angle-views';
  views.innerHTML='<strong>MORE VIEWS</strong><div class="shoe-angle-track"></div><span>TAP TO VIEW OTHER ANGLES</span>';
  visual.append(views);
  const track=views.querySelector('.shoe-angle-track');
  let photos=[],current=0,revision=0,down=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  main.draggable=false;
  main.addEventListener('dragstart',e=>e.preventDefault());
  document.addEventListener('shoe:open',e=>{const product=(window.ShoeAtelier?.shoes||[]).find(p=>p.id===e.detail);const count=1+(product?.colourways?.length||0);progress.querySelector('#shoe-product-count').textContent='01 / '+String(count).padStart(2,'0');progress.querySelector('b').style.width=(100/count)+'%';progress.querySelector('b').style.transform='translateX(0)'});
  document.addEventListener('shoe:colour',e=>{const count=e.detail.choices?.length||1;progress.querySelector('#shoe-product-count').textContent=String(e.detail.index+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');progress.querySelector('b').style.width=(100/count)+'%';progress.querySelector('b').style.transform=`translateX(${e.detail.index*100}%)`});
  function change(index,direction=1){
    if(index===current||index<0||index>=photos.length)return;
    const next=photos[index],ticket=++revision;
    current=index;
    for(const [i,button] of [...track.children].entries()){
      button.classList.toggle('selected',i===index);
      button.setAttribute('aria-current',i===index?'true':'false');
    }
    const swap=()=>{if(ticket!==revision)return;main.src=next;main.alt=`View ${index+1} of this piece`;if(!reduce.matches)main.animate([{opacity:.38,transform:`translateX(${direction*28}px) scale(.985)`,filter:'blur(7px) drop-shadow(0 22px 16px #0002)'},{opacity:1,transform:'translateX(0) scale(1)',filter:'blur(0px) drop-shadow(0 22px 16px #0002)'}],{duration:330,easing:'cubic-bezier(.2,.8,.2,1)'})};
    const preload=new Image();preload.onload=()=>{if(ticket!==revision)return;if(reduce.matches){swap();return}const out=main.animate([{opacity:1,transform:'translateX(0) scale(1)',filter:'blur(0px)'},{opacity:.2,transform:`translateX(${-direction*32}px) scale(.985)`,filter:'blur(6px)'}],{duration:180,easing:'ease-in',fill:'forwards'});out.finished.then(()=>{out.cancel();swap()}).catch(()=>{})};preload.onerror=()=>{if(ticket===revision){current=index- direction;track.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('selected',i===current))}};preload.src=next;
  }
  function render(image,gallery){revision++;photos=[image,...gallery].filter(Boolean);current=0;track.replaceChildren();photos.forEach((src,i)=>{const button=document.createElement('button');button.type='button';button.className=i===0?'selected':'';button.setAttribute('aria-label',`View angle ${i+1}`);button.setAttribute('aria-current',i===0?'true':'false');const img=document.createElement('img');img.src=src;img.alt='';button.append(img);button.onclick=()=>change(i,i>current?1:-1);track.append(button)});views.hidden=photos.length<2;main.style.touchAction='pan-y'}
  let lastColourImage='';
  document.addEventListener('shoe:colour',e=>{if(!panel.classList.contains('shoe-mode'))return;const changed=lastColourImage&&lastColourImage!==e.detail.image&&panel.classList.contains('open');lastColourImage=e.detail.image;render(e.detail.image,e.detail.gallery);if(changed&&!reduce.matches)main.animate([{opacity:.3,filter:'blur(7px)',transform:'translateX(20px) scale(.98)'},{opacity:1,filter:'blur(0)',transform:'translateX(0) scale(1)'}],{duration:360,easing:'ease-out'})});
  main.addEventListener('pointerdown',e=>{if(!panel.classList.contains('shoe-mode')||photos.length<2||e.button!==0)return;down={x:e.clientX,y:e.clientY,id:e.pointerId};main.setPointerCapture(e.pointerId)});
  main.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2){const colour=panel.querySelector('#shop-colour');if(colour?.options.length>1){colour.value=String((Number(colour.value)+(dx<0?1:-1)+colour.options.length)%colour.options.length);colour.dispatchEvent(new Event('change',{bubbles:true}))}else change((current+(dx<0?1:-1)+photos.length)%photos.length,dx<0?1:-1)}});
  main.addEventListener('pointercancel',()=>down=null);
  // Native touch scrolling already works; add mouse dragging for the product strip.
  if(lower){let drag=null;lower.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;drag={x:e.clientX,left:lower.scrollLeft,moved:false,id:e.pointerId}});lower.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>4&&!drag.moved){drag.moved=true;lower.setPointerCapture(e.pointerId)}if(drag.moved)lower.scrollLeft=drag.left-dx});lower.addEventListener('pointerup',()=>{if(drag?.moved){lower.dataset.dragged='1';setTimeout(()=>delete lower.dataset.dragged,0)}drag=null});lower.addEventListener('click',e=>{if(lower.dataset.dragged){e.preventDefault();e.stopPropagation()}},true)}
})();
