# Satvik Reddy — animated developer portfolio

The full original design with dark and white/orange/black light themes, automatic scrolling project cards (CogniFy and AirAware AI), responsive navigation, skills, achievements, animation controls and anonymous feedback.

## 1. Run locally

Install Node.js 22 LTS and Git if you don't already have them. Open this folder in VS Code, then run:

```bash
npm run dev
```

Open http://localhost:3000. No third-party dependencies are required. Run `npm run build` to check the build and `npm test` to run feedback API unit tests.

## 2. Push to GitHub

Create an empty repository at https://github.com/new named `satvik-portfolio` (choose public/private as preferred; leave README, license and .gitignore unchecked). Open this folder in your VS Code terminal. The folder must contain package.json and vercel.json directly.

```bash
git init
git add .
git commit -m "Initial animated portfolio"
git branch -M main
git remote add origin https://github.com/satvikreddy82/satvik-portfolio.git
git push -u origin main
```

The remote command assumes that GitHub username and repository name; change if needed. Authenticate through the Git credential prompt. Do not upload .env.local or your database secret.

## 3. Deploy to Vercel

Sign in with GitHub at https://vercel.com/new, import the repository and choose framework preset Other. Keep the project root at the folder with package.json. The included vercel.json sets the build command and public output directory. Click Deploy.

Future updates: commit and push on main; Vercel will redeploy when the Git integration is connected.

## 4. Enable and view anonymous feedback (optional)

The public website works without database credentials. Feedback submissions will report that the service is unavailable until the database is connected; no messages are silently discarded.

1. Create a separate Supabase project at https://supabase.com/dashboard.
2. Open SQL Editor, paste the contents of supabase/feedback.sql, and run it. Make sure the Data API is enabled and the public schema is exposed. The schema enables row level security, denies public reads/writes, and gives the server role insert access.
3. Find the project URL and a server-only **secret API key** (starts with sb_secret_) in Supabase project settings/API Keys. Do not use the browser's publishable key.
4. In Vercel, open Project > Settings > Environment Variables and add:
   - SUPABASE_URL = your project's URL
   - SUPABASE_SECRET_KEY = your secret API key
5. Select the Production environment and redeploy. To test locally, copy .env.example to .env.local, fill in these values and restart the local development server.
6. Open the live portfolio, submit a test message, and confirm it appears in Supabase > Table Editor > feedback. Visitors cannot list or read submissions via this website.

Existing feedback in the separately hosted ChatGPT Site is not automatically migrated. The public form uses basic input validation and cross-site browser request checks, but does not implement persistent rate limiting or CAPTCHA. Consider adding spam protection if the site receives abuse.

## Where to edit the portfolio

| File | What to edit |
| --- | --- |
| public/index.html | Name, biography, portrait, project cards, education, achievements, and page sections |
| public/style.css | Dark theme tokens, white/orange/black light theme, layout, animations and responsiveness |
| public/theme.js | Theme toggle and remembered preference |
| public/links.js | GitHub, LinkedIn, email, resume and each project's live/code URLs (currently blank at your request) |
| public/ui.js | Skills, project detail dialogs, contact form, menu, optional sound |
| public/project-carousel.js | Horizontal scrolling, swipe/drag and carousel speed |
| public/motion.js | Animated roles, particles, tilt, parallax, scroll reveals and motion controls |
| public/satvik.webp | Existing generated portrait; replace with your own preferred image if desired |
| api/feedback.js | Vercel feedback API; validates requests and saves them |
| supabase/feedback.sql | Database schema and access controls |
| vercel.json | Deployment configuration |

Each front-end section and major JavaScript block has comments. Project card graphics are animated CSS illustrations rather than actual application screenshots.
