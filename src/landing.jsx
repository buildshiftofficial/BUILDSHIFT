import React from 'react';
import { Link } from 'react-router-dom';
import projects from './config/projects';
import { book } from './sections';
const services = [['▣','Website development','Responsive, search-friendly business websites.'],['ϟ','Web applications','Custom apps built around how you work.'],['⛒','E-commerce','Online stores with catalogue and checkout.'],['⚙','Maintenance and support','Updates and fixes after launch.']];
const why = [['Built around your goals','Scope agreed before we start.'],['Modern tech stack','React, Next.js, Node.js and more.'],['Clear communication','You stay in the loop.'],['Works on every screen','Designed for phone and laptop.']];
export default function Landing() {
  return <>
    <section className="lead"><div><span className="pill">Open for new projects</span>
      <h1>Modern websites.<br/>Powerful digital <em>experiences.</em></h1>
      <p>BUILDSHIFT builds fast, clean websites and web apps for businesses, startups and creators.</p>
      <button className="btn" onClick={()=>book()}>Get a quote →</button> <Link className="btn line" to="/#projects">▶ View our work</Link>
      <ul className="tech">{['Next.js','React','Node.js','MongoDB','Tailwind CSS'].map(t=><li key={t}>{t}</li>)}</ul></div>
      <div className="mac" aria-hidden="true"><div><i>● ● ●</i><u>&lt;/&gt;</u><strong>Build. Beyond. <em>Ordinary.</em></strong><span>with BUILDSHIFT |</span></div></div></section>
    <section id="services" className="trio"><div><small>Our services</small><h2>Everything you need for a <em>strong</em> online presence.</h2><Link className="btn line" to="/#businesses">Explore by business →</Link></div>
      <div className="four">{services.map(([i,t,d])=><button key={t} onClick={()=>book()}><u>{i}</u><span><b>{t}</b>{d}</span></button>)}</div>
      <ul><small>Why choose us?</small>{why.map(([t,d])=><li key={t}><b>{t}</b>{d}</li>)}</ul></section>
    <section id="projects"><small>Our work</small><h2>Projects you can open.</h2><p>Concept projects built by BUILDSHIFT, not client work.</p>
      <div className="work">{projects.map(p=><a key={p.slug} href={p.liveUrl} target="_blank" rel="noreferrer"><div className="frame">{p.images[0]?<img src={p.images[0]} alt=""/>:<iframe src={p.liveUrl} title={p.name+' preview'} loading="lazy" tabIndex="-1" sandbox="allow-scripts allow-same-origin"/>}</div><span><b>{p.name}</b>{p.category}</span><u>→</u></a>)}
        <div className="cta"><h3>Ready to build something together?</h3><p>Let’s turn your idea into reality.</p><button className="btn" onClick={()=>book()}>Contact us →</button></div></div></section>
  </>;
}
