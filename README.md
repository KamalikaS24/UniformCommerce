# Uniform Hub - Tiruppur School Uniform Management System

This web application provides a School Uniform Management System customized for uniform vendors in Tiruppur, India.

## Key Features

*   **Vendor Portal**: Manage measurements, update order production status, print measurement sheets.
*   **Teacher Portal**: Add/edit student profiles, configure uniform items, submit sizing requests.
*   **Admin Console**: Configure school prefix metadata.
*   **Relational Database**: Normalized tracking models using Prisma ORM.

## Setup Instructions

### Pre-requisites
*   Node.js 18+
*   PostgreSQL Database

### Quick Start
1.  Duplicate `.env.example` as `.env` and fill in `DATABASE_URL` and `NEXTAUTH_SECRET`.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Synchronize the database & generate Prisma client:
    ```bash
    npx prisma generate
    npx prisma db push
    ```
4.  Seed demo accounts & data:
    ```bash
    npx prisma db seed
    ```
    *(Configure package.json `prisma.seed` path if required)*
5.  Launch development server:
    ```bash
    npm run dev
    ```

### Seed Accounts
*   **Vendor Portal**: `vendor@uniforms.com` / `password123`
*   **Teacher (Green Valley)**: `teacher.gvm@school.com` / `password123`
*   **System Admin**: `admin@uniforms.com` / `password123`
