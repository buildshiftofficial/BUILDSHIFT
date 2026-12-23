import express from 'express'; import cors from 'cors'; import pg from 'pg'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import limit from 'express-rate-limit';
const { DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, FRONTEND_URL, RESEND_API_KEY, NOTIFY_EMAIL='buildshiftofficial@gmail.com', PORT=4000 } = process.env;
if (!DATABASE_URL || !JWT_SECRET || !FRONTEND_URL) throw new Error('Set DATABASE_URL, JWT_SECRET and FRONTEND_URL');
const db = new pg.Pool({ connectionString: DATABASE_URL }); const q = async (s,p) => (await db.query(s,p)).rows;
await q(`create table if not exists users(id serial primary key,name text not null,email text unique not null,hash text not null,role text not null default 'user');
create table if not exists orders(id serial primary key,user_id int not null references users,items jsonb not null,phone text,note text,status text not null default 'New',assignee int references users,url text,file bytea,filename text,created timestamptz default now())`);
if (ADMIN_EMAIL && ADMIN_PASSWORD) await q(`insert into users(name,email,hash,role) values('Admin',$1,$2,'admin') on conflict(email) do nothing`,[ADMIN_EMAIL.toLowerCase(), await bcrypt.hash(ADMIN_PASSWORD,12)]);

const app = express(); app.set('trust proxy',1); app.use(cors({origin:FRONTEND_URL}), express.json({limit:'50kb'}));
const slow = limit({windowMs:15*60e3,limit:20});
const h = f => (req,res,next) => Promise.resolve(f(req,res,next)).catch(next);
const fail = (res,code,error) => res.status(code).json({error});
const only = (...roles) => h(async (req,res,next) => { let id; try { id = jwt.verify((req.headers.authorization||'').slice(7),JWT_SECRET).id; } catch { return fail(res,401,'Please sign in again.'); }
  const [u] = await q('select id,name,email,role from users where id=$1',[id]); if (!u || !roles.includes(u.role)) return fail(res,403,'You do not have access.'); req.user=u; next(); });
async function mail(subject,text){ if(!RESEND_API_KEY) return console.warn('Email not configured');
  const r = await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:'BUILDSHIFT <onboarding@resend.dev>',to:NOTIFY_EMAIL,subject,text})});
  if(!r.ok) console.error('Email failed',r.status,await r.text()); }
const newUser = async (b,role) => { const {name,email,password}=b||{};
  if(!name?.trim() || !/^\S+@\S+\.\S+$/.test(email) || !(password?.length>=8)) return null;
  const [u] = await q('insert into users(name,email,hash,role) values($1,$2,$3,$4) on conflict(email) do nothing returning id,name,role',[name.trim(),email.toLowerCase(),await bcrypt.hash(password,12),role]); return u; };
const session = u => ({token:jwt.sign({id:u.id},JWT_SECRET,{expiresIn:'7d'}), name:u.name, role:u.role});

await q(`create table if not exists content(id int primary key,data jsonb not null); create table if not exists images(id serial primary key,type text not null,data bytea not null)`);
app.get('/content',h(async(_,res)=>{ const [c]=await q('select data from content where id=1'); res.json(c?.data??null); }));
app.put('/content',only('admin'),h(async(req,res)=>{ const {site,projects}=req.body||{}, link=u=>!u||/^https:\/\//.test(u), text=v=>typeof v==='string';
  const ok = site && ['email','phone','whatsapp','location'].every(k=>text(site[k])) && Array.isArray(site.socials) && site.socials.every(x=>text(x.label)&&link(x.url)) && Array.isArray(projects) && projects.length<=30
    && projects.every(p=>p.name?.trim()&&p.slug&&text(p.category)&&text(p.text)&&link(p.liveUrl)&&[p.images,p.stack,p.features].every(Array.isArray)) && new Set(projects.map(p=>p.slug)).size===projects.length;
  if(!ok) return fail(res,400,'Each project needs a unique name, and links must start with https://');
  await q('insert into content(id,data) values(1,$1) on conflict(id) do update set data=$1',[JSON.stringify({site,projects})]); res.json({ok:true}); }));
app.post('/images',only('admin'),express.raw({type:['image/png','image/jpeg','image/webp'],limit:'2mb'}),h(async(req,res)=>{ if(!Buffer.isBuffer(req.body)||!req.body.length) return fail(res,400,'Use a PNG, JPG or WebP under 2 MB.');
  const [i]=await q('insert into images(type,data) values($1,$2) returning id',[req.get('content-type'),req.body]); res.json(i); }));
app.get('/images/:id',h(async(req,res)=>{ const [i]=await q('select type,data from images where id=$1',[parseInt(req.params.id)||0]); if(!i) return fail(res,404,'No image.'); res.set({'Content-Type':i.type,'Cache-Control':'public,max-age=31536000','X-Content-Type-Options':'nosniff'}).send(i.data); }));
app.get('/health',(_,res)=>res.send('ok'));
app.post('/register',slow,h(async(req,res)=>{ const u=await newUser(req.body,'user'); u?res.json(session(u)):fail(res,400,'Use a new email and a password of 8 or more characters.'); }));
app.post('/login',slow,h(async(req,res)=>{ const [u]=await q('select * from users where email=$1',[String(req.body.email).toLowerCase()]);
  if(!u || u.role!==req.body.role || !await bcrypt.compare(String(req.body.password),u.hash)) return fail(res,401,'Wrong email, password or sign-in type.'); res.json(session(u)); }));
app.post('/enquiry',slow,h(async(req,res)=>{ await mail('New enquiry',Object.entries(req.body).map(([k,v])=>k+': '+v).join('\n').slice(0,5000)); if(!RESEND_API_KEY) return fail(res,503,'Email is not set up.'); res.json({ok:true}); }));
app.post('/orders',slow,only('user'),h(async(req,res)=>{ const {items,phone='',note=''}=req.body;
  if(!Array.isArray(items)||!items.length||items.length>20||!items.every(i=>typeof i==='string'&&i.length<80)) return fail(res,400,'Your cart is empty or invalid.');
  const [o]=await q('insert into orders(user_id,items,phone,note) values($1,$2,$3,$4) returning id',[req.user.id,JSON.stringify(items),String(phone).slice(0,30),String(note).slice(0,3000)]);
  await mail(`New order #${o.id}`,`${req.user.name} <${req.user.email}>\nPhone: ${phone}\nItems: ${items.join(', ')}\n\n${note}`).catch(console.error); res.json(o); }));
app.get('/orders',only('user','collab','admin'),h(async(req,res)=>{ const {role,id}=req.user;
  const where = role==='admin'?'':role==='user'?'where o.user_id=$1':'where o.assignee=$1';
  const contact = role==='admin'?',u.email,o.phone':'';
  res.json(await q(`select o.id,o.items,o.note,o.status,o.assignee,o.url,o.filename,u.name${contact} from orders o join users u on u.id=o.user_id ${where} order by o.id desc`,role==='admin'?[]:[id])); }));
app.get('/collabs',only('admin'),h(async(_,res)=>res.json(await q(`select id,name from users where role='collab'`))));
app.post('/collabs',only('admin'),h(async(req,res)=>{ const u=await newUser(req.body,'collab'); u?res.json(u):fail(res,400,'Use a new email and a password of 8 or more characters.'); }));
app.patch('/orders/:id',only('admin'),h(async(req,res)=>{ const {status,assignee}=req.body;
  await q(`update orders set status=coalesce($2,status),assignee=coalesce((select id from users where id=$3 and role='collab'),assignee) where id=$1`,[req.params.id,status||null,assignee||null]); res.json({ok:true}); }));
app.put('/orders/:id/work',only('collab'),express.raw({type:'application/octet-stream',limit:'10mb'}),h(async(req,res)=>{
  const file = Buffer.isBuffer(req.body)&&req.body.length?req.body:null, url=String(req.query.url||'');
  if(!file && !/^https:\/\//.test(url)) return fail(res,400,'Add a ZIP file or an https link.');
  const r=await q(`update orders set file=coalesce($3,file),filename=coalesce($4,filename),url=coalesce($5,url),status='Submitted for review' where id=$1 and assignee=$2 returning id`,[req.params.id,req.user.id,file,file?`order-${Number(req.params.id)}.zip`:null,url||null]);
  if(!r.length) return fail(res,404,'That project is not assigned to you.'); await mail(`Work uploaded for order #${r[0].id}`,req.user.name+' uploaded work.').catch(console.error); res.json({ok:true}); }));
app.get('/orders/:id/file',only('admin','collab'),h(async(req,res)=>{ const [o]=await q('select file,filename,assignee from orders where id=$1',[req.params.id]);
  if(!o?.file || (req.user.role==='collab'&&o.assignee!==req.user.id)) return fail(res,404,'No file.'); res.attachment(o.filename).send(o.file); }));
app.use((e,_,res,__)=>{ console.error(e); fail(res,e.status||500,'Something went wrong. Please try again.'); });
app.listen(PORT);
