# Host on Vercel

This project is **Vercel-compatible** (built on Replit). Deploy to Vercel, then add Supabase when you're ready.

## 1. Push your code to GitHub

Your repo is at **https://github.com/kabz8/hujambo1**. From your project folder, run:

```bash
# In your project folder (hujambo)
git init
git remote add origin https://github.com/kabz8/hujambo1.git
git add .
git commit -m "Initial commit"
git branch -M main
git push -u origin main
```

If the repo already has a `main` branch (e.g. from a README), pull first then push:

```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

## 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New** → **Project**.
3. Import the **kabz8/hujambo1** repository.
4. Vercel will use `vercel.json` (build command, output directory, API routes). Click **Deploy**.

Your app will be live at `https://hujambo1.vercel.app` (or the name Vercel assigns).

## 3. Environment variables (required for API)

In the Vercel project: **Settings** → **Environment Variables**. Add:

| Name             | Value                    | Notes                          |
|------------------|--------------------------|--------------------------------|
| `SESSION_SECRET` | Any long random string   | Required for auth/sessions.    |
| `NODE_ENV`       | `production`             | Optional; Vercel often sets it |

Example for `SESSION_SECRET` (run locally once):

```bash
# PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
```

Then **redeploy** the project (Deployments → … → Redeploy) so the new env vars are used.

## 4. Add Supabase later

When you want a database:

1. Create a project at [supabase.com](https://supabase.com) and get the **Database** connection string (URI).
2. In Vercel, add:
   - **`DATABASE_URL`** = your Supabase PostgreSQL connection string.
3. Run migrations once (from your machine with `DATABASE_URL` set):

   ```bash
   set DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@YOUR_PROJECT.supabase.co:5432/postgres
   npm run db:push
   ```

4. Redeploy on Vercel.

Until `DATABASE_URL` is set, API requests get **503** with a message to add `DATABASE_URL`; the frontend and static assets still work.

## Troubleshooting

- **Build fails**  
  Check the build log. Ensure `npm run build` works locally. Replit-only plugins are skipped when `REPL_ID` is unset (e.g. on Vercel).

- **API returns 503**  
  Without Supabase, DB-dependent routes will fail. Add `DATABASE_URL` (and run `db:push`) when you’re ready.

- **Repo is empty**  
  Follow step 1 above to push your code to `https://github.com/kabz8/hujambo1.git`.

## Local preview with Vercel

```bash
npm i -g vercel
vercel dev
```

This runs the app in a Vercel-like environment locally.
