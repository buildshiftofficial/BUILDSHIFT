import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import industries from './data';
import projects from './config/projects';
import { View, Demo } from './views';

export const book = d => dispatchEvent(new CustomEvent('book',{detail:d||{}}));
const still = {marks:{1:1,4:2,6:1,9:1},filter:'All',done:2,qty:[1,2,1,0],day:4};
const heads = ['right now','schedule','pipeline','list','progress','bill'];
const Shot = ({g,n}) => <div className={'shot'+(n%3===1?' inv':'')} style={{'--a':g.color}} inert="" aria-hidden="true"><h4>{g.list[n][2]} {heads[n%6]}</h4><div className="pane"><View kind={n%6} ind={g} unit={g.list[n][2]} s={still} set={()=>{}}/></div></div>;
const Card = ({g,n,title,text}) => <Link className="card" to={`/${g.slug}/${n}`}><Shot g={g} n={n}/><h3>{title||g.list[n][0]}</h3><p>{text||g.list[n][1]}</p><b>See the screens</b></Link>;
const Hero = ({g,title,text,crumb}) => <section className="dark hero" style={{'--a':g.color}}><div>{crumb&&<p><Link to="/">Home</Link> / {g.name}</p>}<h1>{title}</h1><p>{text}</p><button className="btn" onClick={()=>book({slug:g.slug})}>Book</button> <a className="btn line" href="#businesses">See the businesses</a></div>
  <div><Demo key={g.slug} ind={g} unit={g.list[0][2]} kind={6} title={g.list[0][0]}/><p className="note">Example screens. Names and numbers are invented.</p></div></section>;

const systems = [[3,0,'Commerce','Take orders and keep stock in one place.'],[1,2,'CRM','Give every lead an owner and a next step.'],[0,3,'Teams','Attendance, classes and approvals.'],[2,3,'Kitchen and orders','See each order move to done.'],[5,4,'Members','Plans, renewals and follow-ups.'],[8,2,'Dispatch','Track every job from start to finish.']];
const calls = [['A clinic','Is my report ready?',0,'Report ready: blood test'],['A restaurant','The usual, to take away.',2,'Repeat last order'],['A transporter','Where is my load?',8,'In transit, due tomorrow']];
const steps = [['Book','Tell us your business and goal.'],['Plan','We agree screens, scope and price in writing.'],['Build','You try each part before it goes live.'],['Run','We deploy, hand over and support.']];

export function Home() {
  const [pick,setPick]=useState('0/0'), [call,setCall]=useState(0), [sent,setSent]=useState(false), [pi,pn]=pick.split('/').map(Number), c=calls[call], cg=industries[c[2]];
  return <><Hero g={industries[0]} title="Software that fits the way you work." text="Websites and business systems built around your team. Try the screens, then book yours."/>
    <section id="businesses"><h2>Systems that work together</h2><p>Start with the one you need most and add the rest later.</p><div className="cards">{systems.map(([i,n,t,d])=><Card key={t} g={industries[i]} n={n} title={t} text={d}/>)}</div></section>
    <section><h2>Pick your business. See your screens.</h2><div className="picker"><label>What do you run?<select value={pick} onChange={e=>setPick(e.target.value)}>{industries.map((g,i)=><optgroup key={g.slug} label={g.name}>{g.list.map((b,n)=><option key={b[0]} value={i+'/'+n}>{b[0]}</option>)}</optgroup>)}</select></label><Link className="btn" to={`/${industries[pi].slug}/${pn}`}>Show me my screens</Link></div>
      <div className="cards"><Card g={industries[pi]} n={pn}/><Card g={industries[1]} n={0}/><Card g={industries[6]} n={0}/></div>
      <div className="list">{industries.map(g=><Link key={g.slug} to={'/'+g.slug}><b>{g.name}</b><span>{g.list.length} kinds of business</span></Link>)}</div></section>
    <section><h2>The phone rings. The right record opens.</h2><div className="tabs">{calls.map((x,i)=><button key={x[0]} aria-pressed={call===i} onClick={()=>{setCall(i);setSent(false)}}><b>{x[0]}</b><span>{x[1]}</span></button>)}</div>
      <div className="record" style={{'--a':cg.color}}><aside><b>{cg.name}</b>{cg.stages.map(x=><span key={x}>{x}</span>)}</aside><div><p>On call with {cg.who[call]}</p><h3>“{c[1]}”</h3><div className="card"><b>{c[3]}</b><br/><button className="btn" onClick={()=>setSent(true)}>{sent?'Sent ✓':'Send update'}</button></div></div></div></section>
    <section id="process"><h2>Book. Plan. Build. Run.</h2><ol className="steps">{steps.map(([t,d])=><li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></section>
    <section id="projects"><h2>Concept projects</h2><p>Demonstration work, not client work.</p><div className="cards">{projects.map(p=><div className="card" key={p.slug}><h3>{p.name}</h3><p>{p.text}</p>{p.liveUrl?<a href={p.liveUrl} target="_blank" rel="noreferrer">View project</a>:<p>Live link coming soon</p>}</div>)}</div></section>
    <section id="questions"><h2>Questions</h2>{[['What does it cost?','It depends on scope. Book and we will quote.'],['Can screens be changed?','Yes, they are starting points.'],['Do you help with hosting?','Yes. Hosting and domain costs are discussed separately.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section></>;
}

export function Industry() {
  const {slug}=useParams(), g=industries.find(x=>x.slug===slug);
  if (!g) return <section><h1>Page not found</h1><Link to="/">Back to home</Link></section>;
  return <><Hero g={g} crumb title={g.head} text={`Websites and software for ${g.name.toLowerCase()} businesses.`}/><section id="businesses"><h2>Which one is yours?</h2><div className="cards">{g.list.map((b,n)=><Card key={b[0]} g={g} n={n}/>)}</div></section></>;
}

const read = f => new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(r.result.split(',')[1]); r.onerror=no; r.readAsDataURL(f); });
export function Booking() {
  const [d,setD]=useState(null), [msg,setMsg]=useState(''), [state,setState]=useState('');
  useEffect(()=>{ const open=e=>{setD(e.detail);setMsg('');setState('')}; addEventListener('book',open); return ()=>removeEventListener('book',open); },[]);
  if (!d) return null;
  const g=industries.find(x=>x.slug===d.slug);
  async function send(e) {
    e.preventDefault(); const data=Object.fromEntries(new FormData(e.currentTarget)), file=data.logo; delete data.logo;
    if (file.size>2e6) return setMsg('Please choose a logo under 2 MB.');
    setState('busy'); setMsg('');
    try { if (file.size) data.logo={name:file.name,data:await read(file)};
      const r=await fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,layout:d.layout,theme:d.theme})});
      if(!r.ok) throw 0; setState('done'); }
    catch { setState(''); setMsg('Your request was not sent. Please try again or email us.'); }
  }
  const field=(name,label,extra)=><label>{label}<input name={name} maxLength="200" {...extra}/></label>;
  return <div className="modal" role="dialog" aria-modal="true" aria-label="Book a website"><div>
    <button className="close" onClick={()=>setD(null)}>Close</button>
    {state==='done' ? <><h2>Request sent</h2><p>Our team will connect with you shortly.</p></> : <form onSubmit={send}>
      <h2 className="wide">{d.business?`Create a website: ${d.business}`:'Book your website'}</h2>
      <label className="wide">Type of business<select name="type" required defaultValue={d.business?`${g.name}: ${d.business}`:''}><option value="">Choose one</option>{industries.flatMap(x=>x.list.map(b=><option key={x.slug+b[0]}>{x.name}: {b[0]}</option>))}<option>Other</option></select></label>
      {field('business','Business name',{required:true})}{field('name','Your name',{required:true})}{field('email','Email',{type:'email',required:true})}{field('phone','Phone',{type:'tel',required:true})}
      {field('city','City')}{field('colours','Preferred colours')}
      <label className="wide">Logo (PNG, JPG, under 2 MB)<input type="file" name="logo" accept="image/png,image/jpeg"/></label>
      <label className="wide">Pages and features you need<textarea name="details" rows="4" maxLength="3000" required/></label>
      <input className="hp" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true"/>
      <button className="btn wide" disabled={state==='busy'}>{state==='busy'?'Sending…':'Send'}</button><p className="wide" role="alert">{msg}</p></form>}
  </div></div>;
}
