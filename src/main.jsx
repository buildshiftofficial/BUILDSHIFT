import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useParams, useLocation } from 'react-router-dom';
import industries from './data';
import site from './config/site';
import projects from './config/projects';
import { View, Demo, layouts } from './views';
import { Home, Industry, Booking, book } from './sections';
import './styles.css';

const mail = (s='Project enquiry') => `mailto:${site.email}?subject=${encodeURIComponent(s)}`;
const themes = { Violet:'#6b3fe0', Teal:'#0f766e', Rose:'#be185d', Amber:'#b45309', Blue:'#1d4ed8' };

function trim(img) {
  const c=document.createElement('canvas'), w=c.width=img.naturalWidth, h=c.height=img.naturalHeight, x=c.getContext('2d'); x.drawImage(img,0,0);
  const d=x.getImageData(0,0,w,h).data; let l=w,t=h,r=0,b=0;
  for (let p=0;p<d.length;p+=4) if (d[p+3]>40 && (d[3]<40 || Math.abs(d[p]-d[0])+Math.abs(d[p+1]-d[1])+Math.abs(d[p+2]-d[2])>60)) { const i=p/4, px=i%w, py=Math.floor(i/w); l=Math.min(l,px); r=Math.max(r,px); t=Math.min(t,py); b=Math.max(b,py); }
  if (r<=l || b<=t) return img.src;
  const o=document.createElement('canvas'); o.width=r-l+1; o.height=b-t+1; o.getContext('2d').drawImage(c,l,t,o.width,o.height,0,0,o.width,o.height); return o.toDataURL();
}
function Logo() {
  const [src,setSrc]=useState('/assets/brand/buildshift-logo.png'), [bad,setBad]=useState(false);
  useEffect(()=>{ const img=new Image(); img.onload=()=>{ try { setSrc(trim(img)); } catch {} }; img.src='/assets/brand/buildshift-logo.png'; },[]);
  return <Link to="/" className="logo">{bad?'BUILDSHIFT':<img src={src} alt="BUILDSHIFT" onError={()=>setBad(true)}/>}</Link>;
}
const all = industries.flatMap(g=>g.list.map((b,n)=>({g,b,n,to:`/${g.slug}/${n}`})));

function ThemeButton() {
  const [t,setT]=useState(()=>{ try { return localStorage.getItem('theme')||'dark'; } catch { return 'dark'; } });
  useEffect(()=>{ document.documentElement.dataset.theme=t; try { localStorage.setItem('theme',t); } catch {} },[t]);
  return <button className="mode" aria-label={t==='dark'?'Switch to light mode':'Switch to dark mode'} onClick={()=>setT(t==='dark'?'light':'dark')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{t==='dark'?<><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></>:<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>}</svg></button>;
}

function Header() {
  const [drawer,setDrawer]=useState(false), [open,setOpen]=useState(''), [find,setFind]=useState(''), {pathname,hash,key}=useLocation();
  useEffect(()=>{ const esc=e=>e.key==='Escape'&&setDrawer(false); addEventListener('keydown',esc); return ()=>removeEventListener('keydown',esc); },[]);
  useEffect(()=>{ setDrawer(false); setOpen(''); setFind(''); hash?document.getElementById(hash.slice(1))?.scrollIntoView():scrollTo(0,0); },[pathname,hash,key]);
  const menus = {
    'What we build': layouts.map((l,i)=>[l,`/healthcare/0?layout=${i}`]),
    Industries: industries.map(g=>[g.name,'/'+g.slug]),
    'How we work': [['Our process','/#process'],['Concept projects','/#projects'],['Questions','/#questions']] };
  const hits = find==='search' ? [] : all.filter(x=>(x.b[0]+x.g.name).toLowerCase().includes(find.toLowerCase())).slice(0,8);
  return <header><Logo/>
    <nav>{Object.keys(menus).map(m=><button key={m} aria-expanded={open===m} onClick={()=>setOpen(open===m?'':m)}>{m} ▾</button>)}
      <button onClick={()=>{setOpen('');setFind(find?'':'search')}}>Search</button></nav><div className="actions"><ThemeButton/><button className="btn" onClick={()=>book()}>Book</button><button className="burger" aria-label="Open menu" aria-expanded={drawer} onClick={()=>{setOpen('');setFind('');setDrawer(true)}}><i/><i/><i/></button></div>
    <div className={'shade'+(drawer?' on':'')} onClick={()=>setDrawer(false)}/>
    <div className={'drawer'+(drawer?' on':'')}><button className="x" aria-label="Close menu" onClick={()=>setDrawer(false)}>✕</button>
      {Object.entries(menus).map(([m,links])=><details key={m}><summary>{m}</summary>{links.map(([l,to])=><Link key={l} to={to} onClick={()=>setDrawer(false)}>{l}</Link>)}</details>)}
      <button className="find" onClick={()=>{setDrawer(false);setFind('search')}}>Search</button><button className="btn" onClick={()=>{setDrawer(false);book()}}>Book</button></div>
    {menus[open||''] || open==='all' ? <div className="mega">{(menus[open]||Object.values(menus).flat()).map(([l,to])=><Link key={l} to={to}>{l}</Link>)}</div> : null}
    {find && <div className="mega"><input autoFocus placeholder="Search your business" onChange={e=>setFind(e.target.value||'search')}/>{hits.map(x=><Link key={x.to} to={x.to}>{x.b[0]}</Link>)}{find!=='search'&&!hits.length&&<button onClick={()=>book()}>Not listed? Book</button>}</div>}
  </header>;
}

function Layout() {
  const {slug,n}=useParams(), {search}=useLocation(), g=industries.find(x=>x.slug===slug), b=g?.list[n];
  const [kind,setKind]=useState(0), [theme,setTheme]=useState('Violet');
  useEffect(()=>{ const q=new URLSearchParams(search).get('layout'); setKind(q===null?Number(n)%6:Math.min(6,Math.max(0,Number(q)||0))); },[slug,n,search]);
  if (!b) return <Page title="Page not found"/>;
  return <section className="page" style={{'--a':themes[theme]}}><Link to={'/'+g.slug}>← {g.name}</Link><h1>{b[0]}</h1><p>{b[1]}. Choose a layout and theme. Screens are examples with invented data.</p>
    <div className="chips">{layouts.map((l,i)=><button key={l} aria-pressed={kind===i} onClick={()=>setKind(i)}>{l}</button>)}</div>
    <div className="chips">{Object.entries(themes).map(([t,c])=><button key={t} aria-pressed={theme===t} onClick={()=>setTheme(t)}><i className="dot" style={{background:c}}/>{t}</button>)}</div>
    <Demo key={slug+n} ind={g} unit={b[2]} kind={kind} title={b[0]}/>
    <button className="btn" onClick={()=>book({slug,business:b[0],layout:layouts[kind],theme})}>Book this design</button></section>;
}
const Page = ({title,children}) => <section className="page"><h1>{title}</h1>{children}<Link to="/">Back to home</Link></section>;

createRoot(document.getElementById('root')).render(<BrowserRouter><Header/><main><Routes>
  <Route path="/" element={<Home/>}/><Route path="/:slug" element={<Industry/>}/><Route path="/:slug/:n" element={<Layout/>}/>
  <Route path="/privacy" element={<Page title="Privacy policy"><p>When you use the Book form we collect your name, business details, email, phone and logo, and email them to ourselves through Resend so we can reply. Our host (Vercel) and Google Fonts receive technical data such as your IP address. Email us to have your details deleted.</p></Page>}/>
  <Route path="/terms" element={<Page title="Terms of use"><p>Layouts and sample data are illustrations, not client work. Work begins only after scope, price and timeline are agreed in writing. All BUILDSHIFT site content is all rights reserved.</p></Page>}/>
  <Route path="*" element={<Page title="Page not found"/>}/></Routes></main>
  <footer><div><Logo/><p>Build beyond ordinary.</p><a href={mail()}>{site.email}</a></div>
    <div><b>Industries</b>{industries.map(g=><Link key={g.slug} to={'/'+g.slug}>{g.name}</Link>)}</div>
    <div><b>Company</b><Link to="/#process">How we work</Link><Link to="/#projects">Projects</Link><Link to="/#questions">Questions</Link></div>
    <div><b>Legal</b><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div><p>© {new Date().getFullYear()} BUILDSHIFT. All rights reserved.</p></footer>
  <button className="btn float" onClick={()=>book()}>Book</button><Booking/></BrowserRouter>);
