# Deployment Guide - Free Hosting (Vercel + Supabase)

To deploy this School Uniform Management System for free, you will use **Vercel** for hosting the Next.js frontend/APIs, and **Supabase** for hosting the free PostgreSQL database.

---

## Step 1: Set Up your Free PostgreSQL Database on Supabase

1. Go to [Supabase](https://supabase.com) and sign up for a free account.
2. Click **New Project** and select a project name (e.g. `uniform-commerce`).
3. Set a secure **Database Password** (write this down).
4. Select a region close to your target users (e.g., *South Asia (Mumbai)* if in India).
5. Wait for the project instance to spin up (takes about 1-2 minutes).
6. Once ready, go to **Project Settings** -> **Database**.
7. Under **Connection string**, select **URI** and copy the string. It will look like this:
   `postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true`
   > [!IMPORTANT]
   > Replace `[YOUR-PASSWORD]` with the database password you chose.
   > The port `6543` with `?pgbouncer=true` is recommended for serverless deployment (Vercel) as it uses connection pooling.

---

## Step 2: Push your Schema and Seed the Database

Open your local terminal in the project directory (`uniform-commerce`) and run:

```bash
# 1. Update the database URL temporarily to connect to your live Supabase DB
# (You can temporarily edit your local .env file with your copied Supabase URI)

# 2. Push the Prisma schema to Supabase to create the tables
npx prisma db push

# 3. Seed the tables with initial schools, teachers, and student demo data
npx prisma db seed
```

---

## Step 3: Deploy the Next.js Web App on Vercel

1. Push your codebase to a repository on **GitHub**, **GitLab**, or **Bitbucket**.
2. Go to [Vercel](https://vercel.com) and sign up/log in with your Git provider.
3. Click **Add New** -> **Project**.
4. Import your code repository.
5. In the **Configure Project** step, expand the **Environment Variables** section and add the following keys:

| Name | Value | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | *Your Supabase URI* | Copied in Step 1 (e.g., `postgresql://...`) |
| `NEXTAUTH_SECRET` | *Any random string* | Used to encrypt JWT session tokens (e.g., `tiruppur-uniform-hub-secret-key-prod`) |
| `NEXTAUTH_URL` | *Your Vercel deployment URL* | E.g. `https://your-project.vercel.app` (Optional: Next.js app handles this automatically on Vercel) |

6. Click **Deploy**. Vercel will build your application and launch it live in under 2 minutes.

---

## Verification & Usage
* Once deployed, Vercel will provide you with a public URL (e.g., `https://uniform-commerce.vercel.app`).
* Open the link, and you can log in using the preloaded seed credentials!
