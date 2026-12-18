const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=__dirname,datadir=path.join(root,'data');fs.mkdirSync(datadir,{recursive:true});
const read=(name,fallback)=>{try{return JSON.parse(fs.readFileSync(path.join(datadir,name),'utf8'))}catch{return fallback}};
const write=(name,data)=>{const dest=path.join(datadir,name),tmp=dest+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2));fs.renameSync(tmp,dest)};
let catalog=read('catalog.json',{looks:[],items:[]}),carts=read('carts.json',{}),auth=read('admin.json',null);
// Refresh only the supplied demo photography in memory. Owner replacements keep priority,
// and installing a front-end update never overwrites the owner's catalogue file.
const suppliedImageUpdates={
 'assets/your-shirt.webp':'assets/bestline-red-shirt-cutout.png',
 'assets/your-shorts.webp':'assets/bestline-denim-shorts-cutout.png',
 'assets/your-shoes.webp':'assets/bestline-white-low-cutout.png',
 'assets/brother-check-4.webp':'assets/bestline-white-tee-cutout.png',
 'assets/brother-layer-4.webp':'assets/bestline-white-tee-cutout.png'
};
for(const item of catalog.items){if(suppliedImageUpdates[item.image])item.image=suppliedImageUpdates[item.image]}
// Import bundled shoe previews once, keeping the customer's existing catalog edits intact.
const shoeImportMarker='shoe-previews-imported-v1.json';
if(!read(shoeImportMarker,false)){
 const additions=JSON.parse(fs.readFileSync(path.join(root,'assets','extra-shoes.json'),'utf8'));
 const ids=new Set(catalog.items.map(item=>item.id));
 let changed=false;
 for(const item of additions)if(!ids.has(item.id)){catalog.items.push(item);ids.add(item.id);changed=true}
 if(changed)write('catalog.json',catalog);
 write(shoeImportMarker,{importedAt:new Date().toISOString()});
}
// Upgrade only untouched shoe previews; preserve products already priced by the owner.
let previewUpgraded=false;
for(const item of catalog.items){
 if(item.collection!=='floating'||item.price!==0||item.sizes?.length!==1||item.sizes[0]!=='Details pending')continue;
 const start=item.variants[0].id;
 item.price=149;item.sizes=['40','41','42','43','44','45','46'];item.stock=item.sizes.map(()=>5);
 item.variants=item.sizes.map((size,i)=>({id:start+i,a:true,o:[size]}));
 item.type='Shoe · sample catalogue price and stock';previewUpgraded=true;
}
// Give each sample size its own stable variant ID, including on installations
// where an earlier preview upgrade used overlapping IDs.
const variantIds=new Set();
for(const [index,item] of catalog.items.entries()){
 const all=[...item.variants,...(item.colourways||[]).flatMap(c=>c.variants)];
 if(item.type==='Shoe · sample catalogue price and stock'&&all.some(v=>variantIds.has(v.id))){
  item.variants.forEach((v,i)=>{v.id=990000000+index*100+i});previewUpgraded=true;
 }
 for(const v of all)variantIds.add(v.id);
}
if(previewUpgraded)write('catalog.json',catalog);
// One illustrative angle set makes the gallery usable immediately. The admin
// may replace these with actual product photography; never reimport afterward.
if(!read('shoe-angle-demo-imported-v1.json',false)){
 const example=catalog.items.find(item=>item.id==='silver-teal-zoom-runner');
 if(example&&!example.gallery?.length){example.gallery=['assets/silver-teal-angle-front.png','assets/silver-teal-angle-heel.png'];write('catalog.json',catalog)}
 write('shoe-angle-demo-imported-v1.json',{importedAt:new Date().toISOString()});
}
function passwordHash(password,salt){return crypto.scryptSync(password,salt,64).toString('hex')}
function matchesPassword(password){if(!auth)return false;const stored=Buffer.from(auth.hash,'hex'),candidate=Buffer.from(passwordHash(password,auth.salt),'hex');return stored.length===candidate.length&&crypto.timingSafeEqual(stored,candidate)}
function validPassword(password){return typeof password==='string'&&password.length>=10&&password.length<=128}
function session(res){let id=crypto.randomBytes(24).toString('hex');sessions.set(id,Date.now()+86400000);return respond(res,200,{ok:true},{'Set-Cookie':`admin_session=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`})}
const sessions=new Map();const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
function respond(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data))}
function body(req){return new Promise((ok,no)=>{let chunks=[],size=0;req.on('data',x=>{size+=x.length;if(size>8e6){no(Error('Too large'));req.destroy()}else chunks.push(x)});req.on('end',()=>{try{ok(JSON.parse(Buffer.concat(chunks).toString()))}catch{no(Error('Invalid JSON'))}});req.on('error',no)})}
function permitted(req){let raw=(req.headers.cookie||'').match(/(?:^|;\s*)admin_session=([a-f0-9]+)/)?.[1];return raw&&sessions.get(raw)>Date.now()}
function file(res,target){fs.stat(target,(err,st)=>{if(err||!st.isFile())return respond(res,404,{error:'Not found'});res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});fs.createReadStream(target).pipe(res)})}
http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');const pathname=url.pathname;if(pathname.startsWith('/api/')){
 if(pathname==='/api/admin/status'&&req.method==='GET')return respond(res,200,{configured:!!auth});
 if(pathname==='/api/admin/setup'&&req.method==='POST'){if(auth)return respond(res,409,{error:'Admin password is already set'});let data=await body(req);if(!validPassword(data.password))return respond(res,400,{error:'Use a password of 10–128 characters'});const salt=crypto.randomBytes(16).toString('hex'),created={salt,hash:passwordHash(data.password,salt)};write('admin.json',created);auth=created;return session(res)}
 if(pathname==='/api/admin/login'&&req.method==='POST'){if(!auth)return respond(res,409,{error:'Create your admin password first'});let data=await body(req);if(!matchesPassword(String(data.password||'')))return respond(res,401,{error:'Wrong password'});return session(res)}
 if(pathname==='/api/admin/logout'&&req.method==='POST'){let id=(req.headers.cookie||'').match(/admin_session=([a-f0-9]+)/)?.[1];sessions.delete(id);return respond(res,200,{ok:true},{'Set-Cookie':'admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'})}
 if(pathname==='/api/catalog'&&req.method==='GET')return respond(res,200,catalog);
 if(pathname==='/api/cart'&&req.method==='PUT'){let data=await body(req);if(!/^[a-f0-9-]{36}$/.test(data.id||'')||!Array.isArray(data.items)||data.items.length>50||!data.items.every(x=>Number.isSafeInteger(x.id)&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=20))return respond(res,400,{error:'Invalid cart'});carts[data.id]={items:data.items,updatedAt:new Date().toISOString()};write('carts.json',carts);return respond(res,200,{ok:true})}
 if(!permitted(req))return respond(res,401,{error:'Admin login required'});
 if(pathname==='/api/admin/password'&&req.method==='POST'){let data=await body(req);if(!matchesPassword(String(data.currentPassword||'')))return respond(res,401,{error:'Current password is incorrect'});if(!validPassword(data.newPassword))return respond(res,400,{error:'Use a new password of 10–128 characters'});let salt=crypto.randomBytes(16).toString('hex'),updated={salt,hash:passwordHash(data.newPassword,salt)};write('admin.json',updated);auth=updated;sessions.clear();return respond(res,200,{ok:true},{'Set-Cookie':'admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'})}
 if(pathname==='/api/admin/carts'&&req.method==='GET')return respond(res,200,carts);
 if(pathname==='/api/admin/catalog'&&req.method==='PUT'){let data=await body(req);if(!Array.isArray(data.looks)||!Array.isArray(data.items)||data.looks.length<catalog.looks.length||data.looks.length>50||data.items.length>300)return respond(res,400,{error:'Invalid catalog'});
 const ids=new Set(),variants=new Set();for(const item of data.items){if(!item||typeof item.id!=='string'||!/^[a-z0-9-]{1,80}$/.test(item.id)||ids.has(item.id)||typeof item.name!=='string'||!item.name.trim()||item.name.length>100||!Number.isFinite(item.price)||item.price<0||item.price>99999||typeof item.image!=='string'||(!item.image.startsWith('assets/')&&item.image!==catalog.items.find(x=>x.id===item.id)?.image)||item.image.includes('..')||!Array.isArray(item.sizes)||item.sizes.length<1||item.sizes.length>24||!Array.isArray(item.variants)||item.variants.length!==item.sizes.length)return respond(res,400,{error:'Invalid item'});ids.add(item.id);
 if(item.category&&!['shoes','jackets','outfit','clothing'].includes(item.category))return respond(res,400,{error:'Invalid category'});if(item.colors&&(!Array.isArray(item.colors)||item.colors.length>20||!item.colors.every(x=>typeof x==='string'&&x.length<=40)))return respond(res,400,{error:'Invalid colors'});
 if(item.gallery&&(!Array.isArray(item.gallery)||item.gallery.length>12||!item.gallery.every(x=>typeof x==='string'&&x.startsWith('assets/')&&!x.includes('..'))))return respond(res,400,{error:'Invalid angle photos'});
 if(item.onRail!==undefined&&typeof item.onRail!=='boolean')return respond(res,400,{error:'Invalid rail visibility'});
 if(item.railViews&&(!item.railViews||typeof item.railViews!=='object'||Array.isArray(item.railViews)||Object.keys(item.railViews).some(k=>!['side','front','back'].includes(k)||typeof item.railViews[k]!=='string'||!item.railViews[k].startsWith('assets/')||item.railViews[k].includes('..'))))return respond(res,400,{error:'Invalid rail photos'});
 if(!item.variants.every((v,i)=>Number.isSafeInteger(v.id)&&!variants.has(v.id)&&typeof v.a==='boolean'&&Array.isArray(v.o)&&v.o.length===1&&v.o[0]===item.sizes[i]))return respond(res,400,{error:'Invalid variants'});for(const v of item.variants)variants.add(v.id);
 if(item.stock&&(!Array.isArray(item.stock)||item.stock.length!==item.sizes.length||!item.stock.every(x=>Number.isInteger(x)&&x>=0&&x<=100000)))return respond(res,400,{error:'Invalid stock'})}
 for(const item of data.items){if(item.colourways){if(!Array.isArray(item.colourways)||item.colourways.length>12)return respond(res,400,{error:'Too many colours'});for(const c of item.colourways){if(!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>40||!Number.isFinite(c.price)||c.price<0||c.price>99999||typeof c.image!=='string'||!c.image.startsWith('assets/')||c.image.includes('..')||!Array.isArray(c.sizes)||!c.sizes.length||c.sizes.length>24||!Array.isArray(c.stock)||c.stock.length!==c.sizes.length||!c.stock.every(x=>Number.isInteger(x)&&x>=0&&x<=100000)||!Array.isArray(c.variants)||c.variants.length!==c.sizes.length||c.gallery&&(!Array.isArray(c.gallery)||c.gallery.length>12||!c.gallery.every(x=>typeof x==='string'&&x.startsWith('assets/')&&!x.includes('..'))))return respond(res,400,{error:'Invalid colour details'});for(let i=0;i<c.variants.length;i++){let v=c.variants[i];if(!Number.isSafeInteger(v.id)||variants.has(v.id)||typeof v.a!=='boolean'||!Array.isArray(v.o)||v.o.length!==1||v.o[0]!==c.sizes[i])return respond(res,400,{error:'Invalid colour sizes'});variants.add(v.id)}}}}
 for(let i=0;i<data.looks.length;i++){let look=data.looks[i];if(typeof look.name!=='string'||!look.name.trim()||look.name.length>100||typeof look.image!=='string'||(i>=catalog.looks.length&&!look.image.startsWith('assets/'))||look.image.includes('..')||!Array.isArray(look.products)||look.products.length<1||look.products.length>30||(i<catalog.looks.length&&look.products.length!==catalog.looks[i].products.length)||look.products.some(id=>!ids.has(id)))return respond(res,400,{error:'Invalid look'})}
 catalog=data;write('catalog.json',catalog);return respond(res,200,{ok:true})}
 if(pathname==='/api/admin/image'&&req.method==='POST'){let data=await body(req),match=String(data.image||'').match(/^data:image\/(png|jpeg|webp);base64,([a-zA-Z0-9+/=]+)$/);if(!match)return respond(res,400,{error:'Upload PNG, JPEG or WebP'});let bytes=Buffer.from(match[2],'base64');if(bytes.length>5e6)return respond(res,400,{error:'Image too large'});let name='upload-'+crypto.randomBytes(8).toString('hex')+'.'+(match[1]==='jpeg'?'jpg':match[1]);fs.writeFileSync(path.join(root,'assets',name),bytes);return respond(res,200,{path:'assets/'+name})}
 return respond(res,404,{error:'Not found'})}
 let name=decodeURIComponent(pathname==='/'?'/index.html':pathname),target=path.resolve(root,'.'+name);if(!target.startsWith(root+path.sep)||name.startsWith('/data/')||name==='/server.js'||name==='/package.json')return respond(res,403,{error:'Forbidden'});
 if(name==='/index.html'||name==='/shoes.html'||name==='/wall.html'||name==='/rail.html'){let source=fs.readFileSync(target,'utf8').replace('__CATALOG_JSON__',JSON.stringify(catalog).replace(/</g,'\\u003c'));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(source)}file(res,target)
 }catch(e){respond(res,400,{error:e.message||'Request failed'})}}).listen(3002,'0.0.0.0',()=>{console.log('ABIGOLD: http://localhost:3002');try{for(const entries of Object.values(require('node:os').networkInterfaces()))for(const address of entries||[])if(address.family==='IPv4'&&!address.internal)console.log('Phone on the same Wi-Fi: http://'+address.address+':3002/admin.html')}catch{console.log('For your phone, find the laptop IPv4 Address with ipconfig and open http://<IPv4 Address>:3000/admin.html')}});
