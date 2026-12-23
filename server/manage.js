import pg from 'pg'; import bcrypt from 'bcryptjs'; import fs from 'node:fs'; import readline from 'node:readline/promises';
const db = new pg.Client({ connectionString: process.env.DATABASE_URL }); await db.connect();
const [cmd,a,b] = process.argv.slice(2); const q = async (s,p) => (await db.query(s,p)).rows;
if (cmd==='orders') console.table(await q('select o.id,u.name,u.email,o.phone,o.items::text,o.note,o.status,c.email as assigned from orders o join users u on u.id=o.user_id left join users c on c.id=o.assignee order by o.id'));
else if (cmd==='add-collab' && b) { const rl=readline.createInterface({input:process.stdin,output:process.stdout}); const pw=await rl.question('Password (8+ characters): '); rl.close();
  if (pw.length<8) console.log('Too short, nothing added.');
  else console.log((await q(`insert into users(name,email,hash,role) values($1,$2,$3,'collab') on conflict(email) do nothing returning id`,[a,b.toLowerCase(),await bcrypt.hash(pw,12)])).length?'Added.':'That email is already used.'); }
else if (cmd==='assign' && b) console.log((await q(`update orders set assignee=u.id,status='In progress' from users u where orders.id=$1 and u.email=$2 and u.role='collab' returning orders.id`,[a,b.toLowerCase()])).length?'Assigned.':'Order or collaborator not found.');
else if (cmd==='status' && b) console.log((await q('update orders set status=$2 where id=$1 returning id',[a,b])).length?'Updated.':'Order not found.');
else if (cmd==='download' && a) { const [o]=await q('select file,filename,url from orders where id=$1',[a]); if(o?.file){fs.writeFileSync(o.filename,o.file);console.log('Saved',o.filename);} console.log(o?.url||(o?.file?'':'Nothing uploaded.')); }
else console.log('Commands: orders | add-collab "Name" email | assign id email | status id text | download id');
await db.end();
