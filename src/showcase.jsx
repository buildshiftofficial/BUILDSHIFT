import React, { useState } from 'react';
const demos = { Salon:['Look your best','Book a visit','Hair, skin and nails.'], Clinic:['Care that listens','Book a visit','Consultations and follow-ups.'],
  Gym:['Train your way','Book a trial','Weights, classes and coaching.'], 'Coaching institute':['Learn with focus','Book a demo class','Courses, faculty and admissions.'], Restaurant:['Dinner, done well','Reserve a table','Menu, private dining and events.'] };
export default function Showcase() {
  const [k,setK] = useState('Salon'); const [title,cta,text] = demos[k];
  return <section className="showcase"><div><h2>See it for your business.</h2>{Object.keys(demos).map(n=><button key={n} className="choice" aria-pressed={n===k} onClick={()=>setK(n)}><b>{n}</b><span>A home page for a {n.toLowerCase()}</span></button>)}<p>Examples only. Your name, photos and details go here.</p></div>
    <div className="phone"><b>Your {k.toLowerCase()}</b><div className="photo">Your photo</div><h3>{title}</h3><p>{text}</p><span className="btn">{cta}</span></div></section>;
}
