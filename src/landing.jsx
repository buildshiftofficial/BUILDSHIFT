import React from 'react';
import { Link } from 'react-router-dom';
import projects from './config/projects';
import { book } from './sections';
import { Demo } from './views';
import industries from './data';
const services = [['Website development','Responsive, search-friendly business websites.'],['Web applications','Custom apps built around how you work.'],['E-commerce','Online stores with catalogue and checkout.'],['Maintenance and support','Updates and fixes after launch.']];
const why = [['Built around your goals','Scope agreed before we start.'],['Modern tech stack','React, Next.js, Node.js and more.'],['Clear communication','You stay in the loop.'],['Works on every screen','Designed for phone and laptop.']];
export default function Landing() {
  return <>
    <section className="lead"><div>
      <h1>Websites and web apps for growing businesses</h1>
      <p>Tell us how your business works. We design the screens with you, build them and help you run them.</p>
      <button className="btn" onClick={()=>book()}>Book a website</button> <Link className="btn line" to="/#projects">See our work</Link>
      <p className="tech">Built with React, Next.js, Node.js, MongoDB and Tailwind CSS</p></div>
      <div><Demo ind={industries[0]} unit="Room" kind={1} title="Your clinic"/><p className="note">Try it: tap a slot. Sample names, not client data</p></div></section>
    <section id="services" className="trio"><div><h2>What we can build for you</h2><Link className="btn line" to="/#businesses">Explore by business →</Link></div>
      <div className="four">{services.map(([t,d])=><button key={t} onClick={()=>book()}><span><b>{t}</b>{d}</span></button>)}</div>
      <ul><h3>How we work with you</h3>{why.map(([t,d])=><li key={t}><b>{t}</b>{d}</li>)}</ul></section>
    <section id="projects"><h2>Projects you can open</h2><p>Concept projects built by BUILDSHIFT, not client work.</p>
      <div className="work">{projects.map(p=><a key={p.slug} href={p.liveUrl} target="_blank" rel="noreferrer"><div className="frame">{p.images[0]?<img src={p.images[0]} alt=""/>:<iframe src={p.liveUrl} title={p.name+' preview'} loading="lazy" tabIndex="-1" sandbox="allow-scripts allow-same-origin"/>}</div><span><b>{p.name}</b>{p.category}</span><u>→</u></a>)}
        <div className="cta"><h3>Have a project in mind?</h3><p>Send us the details and we will reply with next steps.</p><button className="btn" onClick={()=>book()}>Book a website</button></div></div></section>
  </>;
}
