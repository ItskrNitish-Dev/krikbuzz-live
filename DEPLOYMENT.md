# Hosting Krikbuzz Live

## Recommended first deployment

Use one Railway project with an app service and PostgreSQL. The app service hosts the compiled React client, Express, Socket.IO and the simulation worker. The database must have persistent storage. Keep the API at one replica. The Vercel frontend below is optional.

1. In [Railway](https://railway.com/new), create an empty project on the Free plan. Add a PostgreSQL service named **Postgres**. Keep the database private.
2. Add a GitHub service from [ItskrNitish-Dev/krikbuzz-live](https://github.com/ItskrNitish-Dev/krikbuzz-live), branch **main**. Use the repository root. Railway reads railway.json and builds the final Dockerfile stage. Leave build and start overrides empty.
3. In the app service, open Settings → Networking → Generate Domain. Let the process bind Railway's PORT. The service uses RAILWAY_PUBLIC_DOMAIN to infer its HTTPS origin. A first automatic build may fail readiness until the domain and variables exist. Redeploy after configuring them.
4. Add the following variables to the **app** service. Use Railway's variable reference picker for the database. Do not place secrets in GitHub or the frontend.

|Variable|Value|
|---|---|
|DATABASE_URL|`${{Postgres.DATABASE_URL}}` or the equivalent reference to your Postgres service|
|JWT_SECRET|A unique random value. Generate one locally with `openssl rand -hex 32`. Keep it stable across deploys.|
|SEED_DEMO|`true` for the initial deployment to populate teams, articles and simulated fixtures|
|ADMIN_EMAIL|Your admin email for the initial seed|
|ADMIN_PASSWORD|A unique strong password of 10–72 bytes for the initial seed|

5. Leave ORIGIN and SERVE_CLIENT unset for the default Railway domain. If using a custom domain, set PUBLIC_ORIGIN to its exact HTTPS origin and SERVE_CLIENT=true. Use a single canonical domain. Never copy the development .env wholesale.
6. Deploy. Startup applies pending Prisma migrations, optionally seeds, then runs Node. The health check uses `/api/v1/health/ready`. Open the public app URL, sign in and verify the admin dashboard. Remove ADMIN_EMAIL and ADMIN_PASSWORD and set SEED_DEMO=false after successful initialization. Existing accounts are never promoted or overwritten by the seed. Without seeding, a new installation has no fixtures and no initial administrator.

## Optional Vercel frontend and Railway backend

Start with the working Railway deployment. Keep the Railway domain and PostgreSQL service.

1. [Import the GitHub repository on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FItskrNitish-Dev%2Fkrikbuzz-live) using the repository root and Node 24. Keep the project configuration in vercel.ts. It installs dev dependencies, runs npm run build and serves client/dist.
2. Add **VITE_RAILWAY_ORIGIN** on Vercel, for example `https://your-app.up.railway.app`. This public value must have no path, credentials, query or fragment. Rebuild if it changes. No database URL, admin password or JWT secret belongs in Vercel.
3. After the frontend gets its stable production URL, clear PUBLIC_ORIGIN, set Railway's **ORIGIN** to that URL, for example `https://your-project.vercel.app`, and set **SERVE_CLIENT=false**. Redeploy Railway. Use the Vercel URL for visitors. Only the configured frontend origin can use protected browser actions. Preview deployments need their own isolated backend for full testing.
4. Check `/api/v1/health/ready` on both domains. Sign in on Vercel, reload a nested match URL and confirm the session survives. Check the browser network panel for a WebSocket connection to the Railway domain. Vercel forwards /api requests, keeping HttpOnly cookies on the frontend domain. Socket.IO connects directly to Railway. Do not route WebSocket upgrades through Vercel.
5. To revert to Railway alone, clear PUBLIC_ORIGIN, ORIGIN and SERVE_CLIENT on Railway and redeploy. The database stays in place.

## Cost and operational limits

Check [Railway pricing](https://railway.com/pricing) and [Vercel Hobby eligibility](https://vercel.com/docs/plans/hobby) before launch. Treat free credits as a budget. The application and database both use resources. Active simulations and connected fans can keep services awake. Monitor usage and volume size. Do not enable paid upgrades for a zero-spend demo.

The worker sleeps when there are no scheduled jobs or pending events. An admin command wakes it after commit. Startup checks durable work again. If the host sleeps, live play can pause until it wakes. A trial or free deployment does not guarantee continuous scoring. Back up PostgreSQL before upgrading. See PROJECT_STATUS.md for development release limits, including unavailable external email.

## Recovering a failed Railway build

If the build log rejects a secret mount such as `network_ca`, verify that the service is building the latest commit of `main` from the repository root. The hosted Dockerfile uses no build mounts and needs no CA variable. For a connected GitHub service, deploy the latest commit. Retrying an older failed deployment can reuse its original source. For an archive upload, use a fresh export of the current branch with Dockerfile and railway.json at the archive root.

If the image builds but startup fails, check the deploy logs separately. The app requires DATABASE_URL, JWT_SECRET and a public domain or an explicit HTTPS ORIGIN. The startup command applies the database migrations before listening on Railway's PORT. Check the public readiness path `/api/v1/health/ready` after startup.

For combined hosting, set SERVE_CLIENT=true to use the current RAILWAY_PUBLIC_DOMAIN even if an old ORIGIN remains. PUBLIC_ORIGIN overrides domain selection for a custom hostname. Before migrations the startup log prints the resolved frontend origin and whether the server serves the client. Check both values after moving the service to another project. An invalid variable stops startup before migrations.

## Ask AI

In the Railway server service, add GEMINI_API_KEY as a private runtime variable and redeploy. GEMINI_MODEL defaults to gemini-3.8-flash. If the Gemini key is absent, OPENAI_API_KEY enables OpenAI instead. Failed Gemini requests never switch providers. Use an API project with access to the chosen model and monitor spend. The endpoint is public and allows ten requests per IP per minute. Set a project budget alert. Never use a VITE_ prefix for the key.

Open a simulated match and ask about the current score. Compare the response timestamp with the scorecard. The server sends the question, up to three previous exchanges and a limited public match snapshot to the configured provider. Threads are held in process memory, expire after 15 minutes of inactivity and can reset on restart. Missing credentials, timeouts or rejected provider requests produce AI_UNAVAILABLE. Remove both provider keys and redeploy to disable calls.
