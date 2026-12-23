import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useParams, useLocation } from 'react-router-dom';
import site from './config/site';
import projects from './config/projects';
import { Shop, Account, Policy, API } from './app';
import { apply } from './content';
import './styles.css';

const nav = [['Home','top'],['Services','services'],['Work','work'],['Process','process'],['About','about'],['Contact','contact']];
const services = [
 ['Business websites','Sites for companies, startups, local businesses and brands, structured so visitors can find what you offer and get in touch.'],
 ['Web applications','Custom tools with sign-in, dashboards and interactive features.'],
 ['E-commerce','Product catalogues, carts and checkout for selling online.'],
 ['SaaS development','Subscription products and productivity software that can grow.'],
 ['Website redesign','Better design, usability and mobile layouts for an outdated site.'],
 ['Maintenance and support','Bug fixes, improvements and technical help after launch.']];
const steps = [['Discovery','We learn your business, audience and goals.'],['Strategy and design','We plan structure, brand direction and interface.'],['Development','We build the site or application.'],['Testing','We check devices, functions, accessibility and speed.'],['Launch and support','We deploy, hand over and discuss what comes next.']];
const faqs = [
 ['What do you build?','Business websites, online stores, web applications and SaaS products.'],
 ['How does the process work?','Discovery, design, development, testing, then launch.'],
 ['How long does a website take?','It depends on scope and content. We give a timeline after reviewing your requirements.'],
 ['Can you redesign my existing site?','Yes. Send us the link and what isn’t working.'],
 ['Do you offer maintenance?','Yes, on terms agreed for your project.'],
 ['Can you build custom applications?','Yes. Describe the workflow you need and we’ll confirm what’s feasible.'],
 ['How do I get a quotation?','Fill in the enquiry form below.'],
 ['Do you help with hosting and deployment?','Yes. Hosting and domain fees are discussed separately.']];

const Logo = () => { const [bad,setBad] = useState(false); return <Link to="/#top" className="logo">{bad ? 'BUILDSHIFT' : <img src="/assets/brand/buildshift-logo.png" alt="BUILDSHIFT" onError={()=>setBad(true)}/>}</Link>; };

function Header() {
  const [open,setOpen] = useState(false), [active,setActive] = useState('top'), { pathname, hash, key } = useLocation();
  useEffect(() => { setOpen(false); hash ? document.getElementById(hash.slice(1))?.scrollIntoView() : window.scrollTo(0,0); }, [pathname,hash,key]);
  useEffect(() => { const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin:'-45% 0px -50%' });
    nav.forEach(([,id]) => { const el = document.getElementById(id); el && o.observe(el); }); return () => o.disconnect(); }, [pathname]);
  return <header><Logo/>
    <button className="menu" aria-expanded={open} aria-controls="nav" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button>
    <nav id="nav" className={open?'open':''}>{nav.map(([n,id]) => <Link key={id} to={'/#'+id} aria-current={pathname==='/'&&active===id?'true':undefined}>{n}</Link>)}
      <Link to="/shop">Order</Link><Link to="/account">Sign in</Link><Link className="btn" to="/#contact">Let’s talk ↗</Link></nav></header>;
}

const Shot = ({p,i=0}) => <figure className="browser"><div><i/><i/><i/></div>{p.images[i] ? <img src={p.images[i]} alt={p.name+' screenshot'} loading="lazy"/> : <p><b>{p.name}</b>Screenshot coming soon</p>}</figure>;

function Contact() {
  const [state,setState] = useState('idle'), [msg,setMsg] = useState('');
  async function send(e) {
    e.preventDefault(); const f = e.currentTarget, d = Object.fromEntries(new FormData(f));
    if (d.website) return;
    if (site.formEndpoint) {
      setState('sending');
      try { const r = await fetch(site.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});
        if (!r.ok) throw 0; f.reset(); setMsg('Enquiry sent.'); }
      catch { setMsg('Your enquiry was not sent. Check your connection and try again.'); }
    } else if (site.email) {
      location.href = `mailto:${site.email}?subject=Project enquiry&body=${encodeURIComponent(Object.entries(d).filter(([k])=>k!=='website').map(([k,v])=>k+': '+v).join('\n'))}`;
      setMsg('Your email app should open. Press send there to complete your enquiry.');
    } else setMsg('Online enquiries are not set up yet, so nothing was sent.');
    setState('idle');
  }
  const input = (name,label,type='text',req=true) => <label>{label}<input name={name} type={type} required={req}/></label>;
  const select = (name,label,opts) => <label>{label}<select name={name} required defaultValue=""><option value="" disabled>Choose one</option>{opts.map(o=><option key={o}>{o}</option>)}</select></label>;
  return <section id="contact"><h2>Have an idea? Let’s make it real.</h2><p>Tell us about your business, your goals and what you want to build.</p>
    <form onSubmit={send}>
      {input('name','Full name')}{input('business','Business or brand name')}{input('email','Email address','email')}{input('phone','Phone number (optional)','tel',false)}
      {select('type','Project type',['Business Website','E-commerce Website','Web Application','SaaS Product','Website Redesign','Other'])}
      {select('budget','Estimated budget',site.budgets)}{select('timeline','Expected timeline',['Within 1 month','1–3 months','3+ months','Flexible'])}
      <label className="wide">Project description<textarea name="description" rows="5" minLength="20" required/></label>
      <input className="hp" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true"/>
      <button className="btn" disabled={state==='sending'}>{state==='sending'?'Sending…':'Send enquiry'}</button>
      <p className="wide" role="status">{msg}</p>
    </form></section>;
}

const Home = () => <>
  <section id="top" className="hero"><div><p>Web development and digital solutions</p><h1>Build beyond ordinary.</h1>
    <h3>We build digital experiences that move businesses forward.</h3>
    <p>From business websites to web applications, BUILDSHIFT turns ideas into modern digital products designed to perform and grow.</p>
    <Link className="btn" to="/#contact">Start a project</Link> <Link className="btn ghost" to="/#work">Explore our work</Link></div>
    <pre aria-hidden="true">{`const you = {\n  idea: 'ready',\n  site: null\n};\n\nbuildshift(you)\n  .design()\n  .develop()\n  .launch();`}</pre></section>
  <ul className="strip">{['Responsive development','Modern technologies','Performance focused','Business-oriented solutions'].map(x=><li key={x}>{x}</li>)}</ul>
  <section id="services"><h2>Digital solutions built around your business.</h2><div className="rows">{services.map(([t,d])=><details key={t} name="s"><summary>{t}</summary><p>{d}</p><Link to="/#contact">Ask about this service</Link></details>)}</div></section>
  <section id="work"><h2>A few things we’ve built.</h2><p>These are concept projects created by BUILDSHIFT, not client work.</p>
    {projects.map(p=><article className="project" key={p.slug}><Shot p={p}/><div><h3>{p.name}</h3><p>{p.category} (concept)</p><p>{p.text}</p>{p.stack.length>0&&<p>{p.stack.join(', ')}</p>}
      <Link className="btn ghost" to={'/work/'+p.slug}>Read case study</Link> {p.liveUrl ? <a className="btn" href={p.liveUrl} target="_blank" rel="noreferrer">View project</a> : <span>Live link coming soon</span>}</div></article>)}</section>
  <section id="process"><h2>From first idea to final launch.</h2><ol>{steps.map(([t,d])=><li key={t}><b>{t}</b><span>{d}</span></li>)}</ol></section>
  <section id="about"><h2>Small studio mindset. Big digital ambitions.</h2><p>BUILDSHIFT is a growing, independent web development studio. We care about the details, write maintainable code and design around the people who will use what we build. We communicate clearly and keep improving.</p></section>
  <section id="tech"><h2>Built with modern technology.</h2><p>Frontend: HTML, CSS, JavaScript, React, Next.js, Tailwind CSS.</p><p>Backend and data: Node.js, Express, REST APIs, PostgreSQL, MongoDB.</p><p>Tools: Git, GitHub, VS Code, Vercel.</p></section>
  <section id="why"><h2>Why choose us.</h2><p>We build around your goals, design something distinct, make it work across devices, keep the code maintainable, watch performance and communicate clearly.</p></section>
  <section id="faq"><h2>Common questions</h2><div className="rows">{faqs.map(([q,a])=><details key={q} name="f"><summary>{q}</summary><p>{a}</p></details>)}</div></section>
  <Contact/></>;

function Detail() {
  const p = projects.find(x=>x.slug===useParams().slug);
  if (!p) return <NotFound/>;
  return <section className="page"><h1>{p.name}</h1><p>{p.category}. A concept project by BUILDSHIFT.</p><p>{p.text}</p>
    <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul>{(p.images.length?p.images:['']).map((_,i)=><Shot key={i} p={p} i={i}/>)}
    {p.liveUrl&&<a className="btn" href={p.liveUrl} target="_blank" rel="noreferrer">View project</a>} <Link to="/#work">Back to work</Link></section>;
}
const NotFound = () => <section className="page"><h1>Page not found</h1><Link className="btn" to="/">Go to the homepage</Link></section>;

function App() {
  const [,setVersion] = useState(0);
  useEffect(() => { const update = () => setVersion(v=>v+1); addEventListener('content',update);
    fetch(API+'/content').then(r=>r.ok?r.json():null).then(apply).catch(()=>{}); return () => removeEventListener('content',update); }, []);
  return <BrowserRouter><Header/><main>
  <Routes><Route path="/" element={<Home/>}/><Route path="/work/:slug" element={<Detail/>}/><Route path="/shop" element={<Shop/>}/><Route path="/account" element={<Account/>}/><Route path="/privacy" element={<Policy type="privacy"/>}/><Route path="/terms" element={<Policy type="terms"/>}/><Route path="*" element={<NotFound/>}/></Routes></main>
  <footer><Logo/><p>Build beyond ordinary.</p>{site.email&&<p><a href={'mailto:'+site.email}>{site.email}</a></p>}{[site.phone,site.location].filter(Boolean).map(x=><p key={x}>{x}</p>)}
    {site.socials.map(s=><a key={s.url} href={s.url}>{s.label}</a>)}<p>© {new Date().getFullYear()} BUILDSHIFT. All rights reserved.</p><Link to="/privacy">Privacy policy</Link> <Link to="/terms">Terms</Link> <a href="#root">Back to top</a></footer>
  {site.whatsapp && <a className="btn wa" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hi BUILDSHIFT, I’d like to discuss a project.')}`} target="_blank" rel="noreferrer">WhatsApp</a>}
</BrowserRouter>;
}
createRoot(document.getElementById('root')).render(<App/>);
