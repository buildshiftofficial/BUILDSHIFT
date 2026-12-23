import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import projects from './config/projects';
import site from './config/site';
export const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k,v) => localStorage.setItem(k,JSON.stringify(v));
export async function api(path,opts={}) {
  const me=load('me'); const r = await fetch(API+path,{...opts,headers:{'Content-Type':'application/json',...(me&&{Authorization:'Bearer '+me.token}),...opts.headers}}).catch(()=>{ throw new Error('Cannot reach the server. It may be waking up; try again in a minute.'); });
  if(!r.ok) throw new Error((await r.json().catch(()=>({}))).error || 'Request failed.'); return r;
}
const post = (p,b,method='POST') => api(p,{method,body:JSON.stringify(b)});
const values = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)); };
const Field = ({label,...p}) => <label>{label}<input required {...p}/></label>;

function SignIn({ done, fixed }) {
  const [role,setRole]=useState('user'), [isNew,setNew]=useState(false), [msg,setMsg]=useState('');
  const r = fixed||role;
  async function submit(e){ const d=values(e); setMsg('Please wait…');
    try { const me=await (await post(isNew&&r==='user'?'/register':'/login',{...d,role:r})).json(); save('me',me); done(me); } catch(x){ setMsg(x.message); } }
  return <>{!fixed&&<p>{[['user','Customer'],['collab','Collaborator']].map(([v,n])=><button type="button" key={v} className={'btn '+(r===v?'':'ghost')} onClick={()=>{setRole(v);setNew(false);setMsg('')}}>{n}</button>)}</p>}
    <form onSubmit={submit}>{isNew&&<Field label="Full name" name="name"/>}<Field label="Email" name="email" type="email"/><Field label="Password" name="password" type="password" minLength="8"/>
    <button className="btn wide">{isNew?'Create account':'Sign in'}</button></form>
    {r==='user'&&<button className="btn ghost" onClick={()=>setNew(!isNew)}>{isNew?'I already have an account':'Create a customer account'}</button>}<p role="status">{msg}</p></>;
}

const groups = () => [
  ['Website templates', projects.map(p=>p.name+' style template')],
  ['Build', ['Business website','Web application','E-commerce development','SaaS development']],
  ['Care', ['Website redesign','Maintenance and support']]];
export function Shop() {
  const [cart,setCart]=useState(()=>load('cart')||[]), [me,setMe]=useState(()=>load('me')), [msg,setMsg]=useState(''), [sent,setSent]=useState(false), [busy,setBusy]=useState(false);
  const update = c => { setCart(c); save('cart',c); };
  async function order(e){ const d=values(e); setBusy(true); setMsg('');
    try { await post('/orders',{...d,items:cart}); update([]); setSent(true); } catch(x){ setMsg(x.message); } setBusy(false); }
  if(sent) return <section className="page"><h1>Order received</h1><p>Our team will connect with you shortly.</p><Link className="btn" to="/account">View my orders</Link></section>;
  return <section className="page"><h1>Build your package</h1><p>Pick what you need. We agree the scope and price with you before any work starts.</p>
    <div className="builder"><div>{groups().map(([g,items])=><fieldset key={g}><legend>{g}</legend>{items.map(x=><label className="pick" key={x}><input type="checkbox" checked={cart.includes(x)} onChange={()=>update(cart.includes(x)?cart.filter(i=>i!==x):[...cart,x])}/>{x}</label>)}</fieldset>)}</div>
    <aside className="summary"><h3>Your package</h3>{cart.length?<ul>{cart.map(x=><li key={x}>{x}</li>)}</ul>:<p>Nothing added yet.</p>}
    {cart.length>0&&(!me?<><p>Sign in to submit your order.</p><SignIn fixed="user" done={setMe}/></>:me.role!=='user'?<p>Sign out, then use a customer account to order.</p>:
      <form onSubmit={order}><Field label="Phone" name="phone" type="tel"/><label>What do you need?<textarea name="note" rows="4" required/></label><button className="btn" disabled={busy}>{busy?'Submitting…':'Submit order'}</button></form>)}
    <p role="status">{msg}</p></aside></div></section>;
}

export function Account() {
  const [me,setMe]=useState(()=>load('me')), [orders,setOrders]=useState(null), [msg,setMsg]=useState('');
  const refresh = async () => { try { setOrders(await (await api('/orders')).json()); } catch(x){ setMsg(x.message); } };
  useEffect(()=>{ me&&refresh(); },[me]);
  const run = async f => { setMsg('Saving…'); try { await f(); await refresh(); setMsg('Saved.'); } catch(x){ setMsg(x.message); } };
  if(!me) return <section className="page"><h1>Sign in</h1><SignIn done={setMe}/></section>;
  const upload = (e,id) => { e.preventDefault(); const f=e.currentTarget;
    run(()=>api(`/orders/${id}/work?url=${encodeURIComponent(f.url.value)}`,{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:f.file.files[0]})); };
  return <section className="page"><h1>{me.role==='collab'?'Assigned projects':'My orders'}</h1>
    <p>Signed in as {me.name}. <button className="btn ghost" onClick={()=>{localStorage.removeItem('me');setMe(null);setOrders(null);setMsg('')}}>Sign out</button></p><p role="status">{msg}</p>
    {orders?.length===0&&<p>Nothing here yet.</p>}
    {orders?.map(o=><article className="card" key={o.id}><h3>Order #{o.id}: {o.status}</h3><p>{o.items.join(', ')}</p><p>{o.note}</p>
      {me.role==='collab'&&<form onSubmit={e=>upload(e,o.id)}><label>Project ZIP (up to 10 MB)<input type="file" name="file" accept=".zip"/></label><label>Or live link<input type="url" name="url"/></label><button className="btn">Upload work</button></form>}</article>)}</section>;
}

const policies = {
  privacy: ['Privacy policy', [['What we collect','Your name, email, phone, order and enquiry details, and files uploaded by collaborators. Passwords are stored only as hashes.'],['How we use it','To manage accounts, handle orders and contact you. We do not sell your data.'],['Services we use','Vercel (website), Render (server), Neon (database), Resend (email) and Google Fonts.'],['Your browser','We use local storage to keep you signed in and remember your cart.'],['Your choices','Email us to see, correct or delete your data.']]],
  terms: ['Terms of use', [['Orders','Submitting an order is a request. Work starts only after scope, price and timeline are agreed in writing.'],['Demo projects','SENSO, MERIDIAN ACADEMY and ZIDIOTASK are concept projects, not client work.'],['Ownership','The BUILDSHIFT name, logo and site content are all rights reserved. Ownership of delivered work is set in each project agreement.'],['Accounts','Keep your password private and do not misuse the service.']]]};
export const Policy = ({type}) => <section className="page"><h1>{policies[type][0]}</h1>{policies[type][1].map(([h,t])=><div key={h}><h3>{h}</h3><p>{t}</p></div>)}<p>Contact: <a href={'mailto:'+site.email}>{site.email}</a></p></section>;
