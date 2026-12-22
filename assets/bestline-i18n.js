'use strict';
/* Customer-facing Arabic switch. Original English strings stay available on every toggle. */
(() => {
  const dictionary = {'Scarves':'الطرح والخمارات','Scarf wall':'حائط الطرح','Abaya Rail':'عارضة العبايات','Looks':'الإطلالات','THE SCARF WALL':'حائط الطرح والخمارات','A piece for every look.':'لكل إطلالة طرحتها.','HEAD PIECES / THE EDIT':'الطرح والخمارات / المجموعة','Scarf Atelier.':'ركن الطرح.','Drag or swipe the wheel to discover a piece.':'اسحبي العجلة لاكتشاف قطعة جديدة.','SIZE · AVAILABILITY PENDING':'المقاس · بانتظار التوفر','SIZE':'المقاس','Size':'المقاس','HEAD PIECES / THE PIECE':'الطرح والخمارات / القطعة','SCARF ATELIER / HEAD PIECES':'ركن الطرح / إكسسوارات الرأس','HEAD PIECES':'الطرح والخمارات','Search scarves':'ابحثي عن طرحة أو خمار','Search abayas':'ابحثي عن عباية','ABIGOLD ABAYAS':'عبايات ABIGOLD','View all head pieces ↗':'عرض كل الطرح ↗','Ten abaya looks. Tap a piece, pick your size, make it yours.':'عشر إطلالات بالعباية. اختاري القطعة والمقاس اللي يناسبك.','Sample look · choose a size for each piece':'إطلالة مقترحة · اختاري مقاس كل قطعة','Complete the look':'كمّلي الإطلالة','Add full look to bag':'أضيفي الإطلالة كاملة للسلة','Focus model ↗':'تكبير الموديل ↗','In this look':'في هذه الإطلالة','Hover a piece · click to look closer':'مرّري على القطعة أو اضغطي لرؤيتها','Download look shortlist':'تحميل قائمة الإطلالة','No abayas match that search':'لا توجد عباية بهذا الاسم','Floating wheel':'العجلة','← Floating wheel':'← العجلة','Wall Show ↗':'عرض الحائط ↗','Your styling bag':'سلة المشتريات','View details':'عرض التفاصيل','View details →':'عرض التفاصيل ←','ABIGOLD / THE PIECE':'ABIGOLD / القطعة','Add to bag':'أضيفي للسلة','Added to bag ✓':'تمت الإضافة ✓','Choose your size':'اختاري مقاسك','Choose a size':'اختاري مقاساً','Select a size':'اختاري مقاساً','DRAG THE WHEEL':'اسحبي العجلة','SHUFFLE':'ترتيب عشوائي','More looks':'إطلالات أكثر','Top':'للأعلى','↑ Top':'↑ للأعلى',
    'Looks':'الإطلالات','Scarves':'الأحذية','Scarf wall':'جدار الأحذية','Abaya Rail':'عارضة الملابس',
    'In this look':'في هذه الإطلالة','Focus model ↗':'التركيز على الموديل ↗',
    'Ten abaya looks. Tap a piece, pick your size, make it yours.':'عشر إطلالات مختلفة. اختر القطعة والمقاس المناسبين لك.',
    'Illustrative product visuals':'صور توضيحية للمنتجات','THE SCARF WALL':'جدار الأحذية',
    'A piece for every look.':'مكان لكل حذاء.','HEAD PIECES / THE EDIT':'الأحذية / المجموعة',
    'Scarf Atelier.':'معرض الأحذية.','Drag or swipe the wheel to discover a piece.':'اسحب لاكتشاف حذاء آخر.',
    'Wall Show ↗':'عرض الجدار ↗','←  Floating wheel':'←  العجلة العائمة','← Floating wheel':'← العجلة العائمة',
    'View details':'عرض التفاصيل','View details →':'عرض التفاصيل ←','DRAG THE WHEEL':'اسحب العجلة',
    'SIZE':'مقاس الحذاء','Choose your size':'اختر مقاسك','Choose a size':'اختر مقاساً','Select a size':'اختر مقاساً',
    'Add to bag':'أضف إلى السلة','Added to bag ✓':'تمت الإضافة ✓','Quantity':'الكمية','QUANTITY':'الكمية','Size':'المقاس','SIZE':'المقاس',
    'Colour:':'اللون:','Front':'الأمام','Back':'الخلف','Currently unavailable':'غير متوفر حالياً',
    'Availability pending':'بانتظار التوفر','Price pending':'السعر غير متوفر','Select an available size':'اختر مقاساً متوفراً',
    'Swipe the photo to see another colour':'اسحب الصورة لرؤية لون آخر','MORE VIEWS':'صور أخرى',
    'ABIGOLD / THE PIECE':'ABIGOLD / القطعة','HEAD PIECES / THE PIECE':'الأحذية / القطعة',
    'Your styling bag':'سلة المشتريات','Review your bag, then contact ABIGOLD on WhatsApp to arrange payment and delivery. No payment is collected on this website.':'راجع مشترياتك ثم تواصل مع ABIGOLD عبر واتساب لترتيب الدفع والتوصيل.',
    'Continue':'متابعة','Review your items':'راجع مشترياتك','← Edit bag':'← تعديل السلة',
    'Contact ABIGOLD on WhatsApp ↗':'تواصل مع ABIGOLD عبر واتساب ↗',
    'WhatsApp opens with your item list ready. Review it, then send it to ABIGOLD to arrange payment and delivery.':'سيُفتح واتساب بقائمة مشترياتك. راجعها ثم أرسلها إلى ABIGOLD لترتيب الدفع والتوصيل.',
    'Close':'إغلاق','Close ×':'إغلاق ×','Search abayas':'ابحث عن الملابس','Search scarves':'ابحث عن الأحذية',
    'ABIGOLD ABAYAS':'ABIGOLD ABAYAS','Hover a piece · click to look closer':'مرر المؤشر فوق قطعة أو اضغط لرؤيتها',
    'View all head pieces ↗':'عرض كل الأحذية ↗','SHUFFLE':'خلط',
    'Red Varsity Long Sleeve':'قميص رياضي أحمر بأكمام طويلة','Washed Black Denim Shorts':'شورت جينز أسود',
    'Classic White Sneakers':'حذاء أبيض كلاسيكي','White Base Tee':'تي شيرت أبيض',
    'Checked Overshirt':'قميص كاروهات','Tshirt':'تي شيرت','Sweatshirt':'سويت شيرت',
    'Hoodie Black':'هودي أسود','Sweatshirt Plus':'سويت شيرت بلس','Hoodie':'هودي',
    'White / Red Low Top':'حذاء أبيض وأحمر','Neon Pink Runner':'حذاء جري وردي',
    'Black / White Zoom Runner':'حذاء جري أسود وأبيض','Silver / Teal Zoom Runner':'حذاء جري فضي وفيروزي',
    'Black / White Runner':'حذاء جري أسود وأبيض','Triple Black Low':'حذاء أسود كامل',
    'Black / Cement Low':'حذاء أسود ورمادي','Royal Blue High':'حذاء أزرق عالي',
    'White / Cement Three':'حذاء أبيض ورمادي','Earth Brown Runner':'حذاء جري بني',
    'Light Grey Runner':'حذاء جري رمادي فاتح','Black Air Low':'حذاء أسود منخفض'
    ,'Air Jordan 12 Retro':'إير جوردان ١٢','Tatum 5 Orbit':'تاتوم ٥ أوربت','Luka 5':'لوكا ٥',
    'Floral LA Cap':'قبعة لوس أنجلوس مزهرة','Light Denim Shorts':'شورت جينز فاتح',
    'Stone Hoodie':'هودي حجري','Black Track Pants':'بنطال رياضي أسود','Black & White Sneakers':'حذاء أسود وأبيض',
    'Black Puffer Jacket':'جاكيت أسود مبطن','Sand Hoodie':'هودي رملي','Cream Relaxed Trousers':'بنطال كريمي واسع',
    'Black Wide-Leg Jeans':'جينز أسود واسع','White Low-Top Sneakers':'حذاء أبيض منخفض','Navy Quilted Jacket':'جاكيت كحلي مبطن',
    'Black Relaxed Trousers':'بنطال أسود واسع','Black Low-Top Shoes':'حذاء أسود منخفض','White Layer Tee':'تي شيرت أبيض',
    'Black Cap':'قبعة سوداء','White Sneakers':'حذاء أبيض','Blue Jays Cap':'قبعة زرقاء',
    'Black Hoodie':'هودي أسود','HUGO Cap':'قبعة هيوغو','Orange Polo':'بولو برتقالي',
    'Complete the look':'أكمل الإطلالة','Add full look':'أضف الإطلالة كاملة','Your Street Edit':'إطلالتك',
    'Tap to view other angles':'اضغط لرؤية زوايا أخرى','Zoom image ↗':'تكبير الصورة ↗',
    'SIZE · AVAILABILITY PENDING':'مقاس الحذاء · بانتظار التوفر',
    'Hover a piece · click to look closer':'مرر على القطعة ثم اضغط للتفاصيل'
  };
  const attributeNames=['aria-label','title','placeholder'];
  const textState=new WeakMap(),attributeState=new WeakMap();
  let language='ar',scheduled=false;Object.assign(dictionary,{'Loading abayas…':'جاري تحميل العبايات…','A local outfit shortlist. No payment or order is collected here. Product visuals and sample prices are illustrative; use actual product photography for sales.':'قائمة مشتريات مبدئية. لا يتم الدفع هنا، والصور والأسعار توضيحية.','Your bag is empty. Choose an item and size to get started.':'السلة فاضية. اختاري قطعة ومقاس للبدء.','Close':'إغلاق','CONCEPT PREVIEW':'إطلالة مقترحة','Sample prices · choose sizes':'أسعار مبدئية · اختاري المقاسات','PHOTO REFERENCE PREVIEW':'إطلالة مقترحة','Close ×':'إغلاق ×','Continue':'متابعة','Scarves':'الطرح والخمارات','Scarf wall':'حائط الطرح','Abaya Rail':'عارضة العبايات','Looks':'الإطلالات','THE SCARF WALL':'حائط الطرح والخمارات','A piece for every look.':'لكل إطلالة طرحتها.','HEAD PIECES / THE EDIT':'الطرح والخمارات / المجموعة','Scarf Atelier.':'ركن الطرح.','Drag or swipe the wheel to discover a piece.':'اسحبي العجلة لاكتشاف قطعة جديدة.','SIZE · AVAILABILITY PENDING':'المقاس · بانتظار التوفر','SIZE':'المقاس','Size':'المقاس','HEAD PIECES / THE PIECE':'الطرح والخمارات / القطعة','SCARF ATELIER / HEAD PIECES':'ركن الطرح / إكسسوارات الرأس','HEAD PIECES':'الطرح والخمارات','Search scarves':'ابحثي عن طرحة أو خمار','Search abayas':'ابحثي عن عباية','ABIGOLD ABAYAS':'عبايات ABIGOLD','View all head pieces ↗':'عرض كل الطرح ↗','Ten abaya looks. Tap a piece, pick your size, make it yours.':'عشر إطلالات بالعباية. اختاري القطعة والمقاس اللي يناسبك.','Sample look · choose a size for each piece':'إطلالة مقترحة · اختاري مقاس كل قطعة','Complete the look':'كمّلي الإطلالة','Add full look to bag':'أضيفي الإطلالة كاملة للسلة','Focus model ↗':'تكبير الموديل ↗','In this look':'في هذه الإطلالة','Hover a piece · click to look closer':'مرّري على القطعة أو اضغطي لرؤيتها','Download look shortlist':'تحميل قائمة الإطلالة','No abayas match that search':'لا توجد عباية بهذا الاسم','Floating wheel':'العجلة','← Floating wheel':'← العجلة','Wall Show ↗':'عرض الحائط ↗','Your styling bag':'سلة المشتريات','View details':'عرض التفاصيل','View details →':'عرض التفاصيل ←','ABIGOLD / THE PIECE':'ABIGOLD / القطعة','Add to bag':'أضيفي للسلة','Added to bag ✓':'تمت الإضافة ✓','Choose your size':'اختاري مقاسك','Choose a size':'اختاري مقاساً','Select a size':'اختاري مقاساً','DRAG THE WHEEL':'اسحبي العجلة','SHUFFLE':'ترتيب عشوائي','More looks':'إطلالات أكثر','Top':'للأعلى','↑ Top':'↑ للأعلى'});
  const translate=value=>{
    const trimmed=value.trim();
    if(dictionary[trimmed])return value.replace(trimmed,dictionary[trimmed]);
    if(/^LOOK \d+ \/ EDITION$/.test(trimmed))return value.replace(trimmed,'إطلالة '+trimmed.split(' ')[1]);if(trimmed.startsWith('Add full look — '))return value.replace('Add full look — ','أضيفي الإطلالة كاملة — ');if(trimmed.startsWith('Colour: '))return value.replace('Colour: ','اللون: ');
    if(trimmed.startsWith('Selected size '))return value.replace('Selected size ','المقاس المختار: ');
    if(trimmed.startsWith('Show ')&&trimmed.endsWith(' colour'))return value.replace('Show ','عرض ').replace(' colour','');
    return value;
  };
  function updateText(node){
    const current=node.data;let state=textState.get(node);
    if(!state||current!==state.rendered)state={source:current,rendered:current};
    const rendered=language==='ar'?translate(state.source):state.source;
    textState.set(node,{source:state.source,rendered});
    if(current!==rendered)node.data=rendered;
  }
  function updateAttributes(element){
    const state=attributeState.get(element)||{};
    for(const name of attributeNames){
      if(!element.hasAttribute(name))continue;
      const current=element.getAttribute(name);let entry=state[name];
      if(!entry||current!==entry.rendered)entry={source:current,rendered:current};
      const rendered=language==='ar'?translate(entry.source):entry.source;
      state[name]={source:entry.source,rendered};
      if(current!==rendered)element.setAttribute(name,rendered);
    }
    attributeState.set(element,state);
  }
  function apply(){
    document.documentElement.lang=language;
    document.documentElement.classList.toggle('bestline-ar',language==='ar');
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(node.nodeType===Node.TEXT_NODE){
        if(!node.parentElement?.closest('script,style,svg,noscript'))updateText(node);
      }else updateAttributes(node);
    }
    const toggle=document.querySelector('.bestline-lang');
    if(toggle){
      toggle.setAttribute('aria-label',language==='ar'?'Switch to English':'التبديل إلى العربية');
      const label=language==='ar'?'EN':'عربي';
      if(toggle.textContent!==label)toggle.textContent=label;
    }
  }
  function init(){
    const header=document.querySelector('.site-header'),cart=header?.querySelector('#open-bag');
    if(!header||!cart)return;
    const toggle=document.createElement('button');toggle.type='button';toggle.className='bestline-lang';toggle.setAttribute('aria-label','التبديل إلى العربية');
    cart.before(toggle);
    toggle.addEventListener('click',()=>{
      language=language==='ar'?'en':'ar';
      try{localStorage.setItem('abigold-language',language)}catch{}
      apply();
    });
    try{language=localStorage.getItem('abigold-language')==='en'?'en':'ar'}catch{}
    apply();
    const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;apply()})});
    observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
