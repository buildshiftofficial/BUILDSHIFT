// Vercel function. Set RESEND_API_KEY in Vercel > Settings > Environment Variables.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { logo, website, ...f } = req.body || {};
  if (website) return res.status(200).json({ ok:true }); // spam trap
  if (!f.business || !/^\S+@\S+\.\S+$/.test(f.email)) return res.status(400).json({ error:'Missing details' });
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error:'Email is not set up' });
  const attachments = logo && /\.(png|jpe?g)$/i.test(logo.name) && logo.data.length < 2.8e6 ? [{ filename:'logo.'+logo.name.split('.').pop(), content:logo.data }] : [];
  const r = await fetch('https://api.resend.com/emails', { method:'POST', headers:{ Authorization:'Bearer '+process.env.RESEND_API_KEY, 'Content-Type':'application/json' },
    body:JSON.stringify({ from:'BUILDSHIFT <onboarding@resend.dev>', to:process.env.NOTIFY_EMAIL || 'buildshiftofficial@gmail.com', reply_to:f.email, subject:'New booking: '+String(f.business).slice(0,80),
      text:Object.entries(f).map(([k,v])=>k+': '+String(v).slice(0,3000)).join('\n'), attachments }) });
  if (!r.ok) { console.error(await r.text()); return res.status(502).json({ error:'Email failed' }); }
  res.status(200).json({ ok:true });
}
