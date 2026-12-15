This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Prisma and Turso setup

Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env` for your Turso database. Keep the token private. The app uses Prisma's libSQL adapter at runtime. Turso's schema is changed by applying the checked-in SQL migrations, because Prisma's direct `db push`/migration connection is not supported.

Generate the Prisma client:

```powershell
bun run db:setup
```

For a new Turso database, apply both migrations in order with the Turso CLI, replacing `your-database-name` with your Turso database name:

```sh
turso db shell your-database-name < prisma/migrations/0001_init/migration.sql
turso db shell your-database-name < prisma/migrations/0002_auth/migration.sql
```

If you already applied `0001_init`, apply only `0002_auth`.

Then add the sample doctors to Turso:

```powershell
bun run db:seed
```

To regenerate only the typed Prisma client after changing `prisma/schema.prisma`, run `bun run db:generate`.
