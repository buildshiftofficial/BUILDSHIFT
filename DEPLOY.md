# Deploy guide
Push the portfolio folder to a private GitHub repository first. Never commit passwords or keys.
1. **Neon** (neon.tech): create a project, copy the connection string (keep `sslmode=require`). Tables are created automatically.
2. **Resend** (resend.com): sign up with buildshiftofficial@gmail.com and create an API key. Without your own domain it can only email that address.
3. **Render**: New > Web Service > your repo. Root directory `server`, build `npm install`, start `npm start`. Environment:
   - DATABASE_URL: from Neon
   - JWT_SECRET: a long random string (`openssl rand -hex 32`)
   - ADMIN_EMAIL, ADMIN_PASSWORD: your admin login (strong password)
   - RESEND_API_KEY: from Resend
   - FRONTEND_URL: your Vercel URL, no trailing slash (put a placeholder for now)
4. **Vercel**: import the same repo, framework Vite, root directory the repo root. Add VITE_API_URL = your Render URL, no trailing slash. Deploy.
5. Set FRONTEND_URL on Render to the real Vercel URL and redeploy.
6. Test: create a customer, order, check email; sign in as admin, add a collaborator, assign the order; sign in as collaborator, upload.

Free Render services sleep when idle, so the first request can be slow.
