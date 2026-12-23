# Deploy guide
Push the portfolio folder to a private GitHub repository first. Never commit passwords or keys.
1. **Neon** (neon.tech): create a project, copy the connection string (keep `sslmode=require`). Tables are created automatically.
2. **Resend** (resend.com): sign up with buildshiftofficial@gmail.com and create an API key. Without your own domain it can only email that address.
3. **Render**: New > Web Service > your repo. Root directory `server`, build `npm install`, start `npm start`. Environment:
   - DATABASE_URL: from Neon
   - JWT_SECRET: a long random string (`openssl rand -hex 32`)
   - RESEND_API_KEY: from Resend
   - FRONTEND_URL: your Vercel URL, no trailing slash (put a placeholder for now)
4. **Vercel**: import the same repo, framework Vite, root directory the repo root. Add VITE_API_URL = your Render URL, no trailing slash. Deploy.
5. Set FRONTEND_URL on Render to the real Vercel URL and redeploy.
6. Test: create a customer account, submit an order, check your email.

## Manage orders from the terminal
In `server`, create a file named `.env` containing `DATABASE_URL=your Neon string`, run `npm install` once, then:
- `node --env-file=.env manage.js orders`
- `node --env-file=.env manage.js add-collab "Name" email@example.com`
- `node --env-file=.env manage.js assign 3 email@example.com`
- `node --env-file=.env manage.js status 3 Completed`
- `node --env-file=.env manage.js download 3`

Free Render services sleep when idle, so the first request can be slow.
