# LocalBiz

A Karnataka-focused marketplace for discovering local businesses, makers, and services.

## Local development

1. Install Node.js and npm.
2. Install dependencies and create your local environment file:

   ```sh
   npm install
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`.
3. In `.env`, set your hosted Supabase project URL and publishable/anon key from **Supabase Dashboard → Project Settings → API**.
4. Start the development server:

   ```sh
   npm run dev
   ```

## Checks

```sh
npm run build
npm run test
```
