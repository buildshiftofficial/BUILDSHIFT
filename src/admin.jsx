import React, { useEffect, useState } from 'react';
import site from './config/site';
import projects from './config/projects';
import { api, API } from './app';
import { apply } from './content';
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const list = s => s.split(',').map(x=>x.trim()).filter(Boolean);

export default function Editor() {
  const [data,setData] = useState(null), [msg,setMsg] = useState('');
  useEffect(() => { api('/content').then(r=>r.json()).then(c => {
    const d = structuredClone(c || { site:{ email:site.email, phone:site.phone, whatsapp:site.whatsapp, location:site.location, socials:site.socials }, projects });
    d.projects.forEach(p => { p.stack = p.stack.join(', '); p.features = p.features.join(', '); });
    setData(d); }).catch(e=>setMsg(e.message)); }, []);
  if (!data) return <p role="status">{msg || 'Loading website content…'}</p>;
  const change = f => { const d = structuredClone(data); f(d); setData(d); setMsg('Unsaved changes.'); };
  const input = (label,value,set,type='text') => <label>{label}<input type={type} value={value} onChange={e=>change(d=>set(d,e.target.value))}/></label>;
  const social = label => input(label+' link', data.site.socials.find(s=>s.label===label)?.url||'', (d,url)=>{ d.site.socials = d.site.socials.filter(s=>s.label!==label); if(url) d.site.socials.push({label,url}); }, 'url');
  async function upload(e,i) {
    const file = e.target.files[0]; e.target.value=''; if(!file) return; setMsg('Uploading…');
    try { const {id} = await (await api('/images',{method:'POST',headers:{'Content-Type':file.type},body:file})).json();
      setData(old => { const d = structuredClone(old); d.projects[i].images.push(API+'/images/'+id); return d; }); setMsg('Uploaded. Press Save website to publish.'); }
    catch(x) { setMsg(x.message); }
  }
  async function saveAll() {
    const d = structuredClone(data);
    d.projects.forEach(p => { p.slug ||= slugify(p.name); p.stack = list(p.stack); p.features = list(p.features); });
    try { await api('/content',{method:'PUT',body:JSON.stringify(d)}); apply(structuredClone(d)); setMsg('Website saved.'); } catch(x) { setMsg(x.message); }
  }
  return <details><summary>Edit website</summary>
    <h3>Contact details</h3><div className="edit">
      {[['email','Email'],['phone','Phone'],['whatsapp','WhatsApp number with country code'],['location','Location']].map(([k,l])=><React.Fragment key={k}>{input(l,data.site[k],(d,v)=>d.site[k]=k==='whatsapp'?v.replace(/\D/g,''):v)}</React.Fragment>)}
      {['GitHub','Instagram','LinkedIn'].map(l=><React.Fragment key={l}>{social(l)}</React.Fragment>)}</div>
    {data.projects.map((p,i)=><div className="card edit" key={i}>
      {[['name','Project name'],['category','Category'],['text','Description'],['stack','Technologies, comma separated'],['features','Features, comma separated'],['liveUrl','Live link (https)']].map(([k,l])=><React.Fragment key={k}>{input(l,p[k],(d,v)=>d.projects[i][k]=v)}</React.Fragment>)}
      <label>Add screenshot (under 2 MB, first one is the cover)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e,i)}/></label>
      <div>{p.images.map(src=><button type="button" className="thumb" key={src} title="Remove screenshot" onClick={()=>change(d=>d.projects[i].images=d.projects[i].images.filter(x=>x!==src))}><img src={src} alt=""/>Remove</button>)}</div>
      <button type="button" className="btn ghost" onClick={()=>confirm('Remove '+(p.name||'this project')+'?')&&change(d=>d.projects.splice(i,1))}>Remove project</button></div>)}
    <button type="button" className="btn ghost" onClick={()=>change(d=>d.projects.push({slug:'',name:'',category:'',text:'',liveUrl:'',images:[],stack:'',features:''}))}>Add project</button>
    <button type="button" className="btn" onClick={saveAll}>Save website</button><p role="status">{msg}</p></details>;
}
