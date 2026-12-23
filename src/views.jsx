import React, { useState } from 'react';
export const layouts = ['Status board','Schedule','Pipeline','List','Progress plan','Billing','Dashboard'];
export function View({ kind, ind, unit, s, set }) {
  const names = ind.who;
  const flip = i => set({ ...s, marks:{ ...s.marks, [i]:((s.marks[i]||0)+1)%3 } });
  const state = i => ['Open','Busy','Done'][s.marks[i]||0];
  const tile = (i,title,sub) => <button key={i} className={'tile s'+(s.marks[i]||0)} onClick={()=>flip(i)}><b>{title}</b><span>{sub||state(i)}</span></button>;
  if (kind===0) return <div className="grid">{Array.from({length:12},(_,i)=>tile(i,`${unit} ${i+1}`))}</div>;
  if (kind===1) return <div className="cal">{['9:00','11:00','13:00','15:00'].map((t,r)=><React.Fragment key={t}><em>{t}</em>{[0,1,2].map(c=>tile(r*3+c,names[(r+c*3)%8]))}</React.Fragment>)}</div>;
  if (kind===2) return <div className="grid">{ind.stages.map((st,c)=><div className="col" key={st}><b>{st}</b>{names.map((n,i)=>(s.marks['k'+i]??i%4)===c&&<button className="tile" key={n} onClick={()=>set({...s,marks:{...s.marks,['k'+i]:(c+1)%4}})}><b>{n}</b><span>Move →</span></button>)}</div>)}</div>;
  if (kind===3) return <><div className="chips">{['All','Open','Busy','Done'].map(f=><button key={f} aria-pressed={s.filter===f} onClick={()=>set({...s,filter:f})}>{f}</button>)}</div>{names.map((n,i)=>(s.filter==='All'||state(i)===s.filter)&&<button className="row" key={n} onClick={()=>flip(i)}><b>{n}</b><span>{unit} {i+1}</span><i>{state(i)}</i></button>)}</>;
  if (kind===4) { const steps=['Enquiry received',...ind.stages,'Follow-up']; return <><progress max={steps.length} value={s.done}/>{steps.map((st,i)=><button className="row" key={st} onClick={()=>set({...s,done:i<s.done?i:i+1})}><b>{i<s.done?'✓':'○'} {st}</b><i>{i<s.done?'Done':'Pending'}</i></button>)}</>; }
  if (kind===5) { const price=[500,800,250,150], total=price.reduce((t,p,i)=>t+p*(s.qty[i]),0); return <>{ind.items.map((it,i)=><div className="row" key={it}><b>{it}</b><span>₹{price[i]}</span><i>{[-1,1].map(d=><button key={d} aria-label={(d>0?'Add ':'Remove ')+it} onClick={()=>set({...s,qty:s.qty.map((q,j)=>j===i?Math.max(0,q+d):q)})}>{d>0?'+':'−'}</button>)} {s.qty[i]}</i></div>)}<div className="row total"><b>Total</b><i>₹{total}</i></div></>; }
  const bars=[34,48,41,56,62,45,29];
  return <><div className="stats">{[['Today',bars[s.day]],['This week',315],[unit+'s open',12]].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div><div className="bars">{bars.map((v,i)=><button key={i} aria-pressed={s.day===i} onClick={()=>set({...s,day:i})} style={{height:v*2}}>{'MTWTFSS'[i]}</button>)}</div></>;
}

export function Demo({ ind, unit, kind, title }) {
  const [s,set] = useState({marks:{1:1,4:2,6:1},filter:'All',done:2,qty:[1,1,0,0],day:4});
  const props = {kind,ind,unit,s,set};
  return <div className="devices"><div className="laptop"><div className="screen"><aside><b>{title}</b>{layouts.map((l,i)=><span key={l} className={i===kind?'on':''}>{l}</span>)}</aside><div className="pane"><h4>{layouts[kind]}</h4><View {...props}/></div></div></div>
    <div className="phone"><div className="pane"><h4>{title}</h4><View {...props}/></div></div></div>;
}

