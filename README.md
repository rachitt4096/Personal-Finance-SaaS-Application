# Personal Finance SaaS Platform

Resume-focused fullstack project designed for an Intuit-style fintech stack.

## Tech Stack
- Node.js, Express, PostgreSQL
- React (Vite)
- JWT authentication + role-based access control
- AWS EC2 deployment workflow (GitHub Actions)

## Key Features
- Secure auth flow: register/login/refresh/logout with hashed passwords and refresh-token revocation
- RBAC with `user` and `admin` roles
- Account management and transaction tracking APIs
- Query-optimized transaction listing with pagination + date filters
- Monthly income/expense/net summary endpoint for dashboard analytics
- Normalized PostgreSQL schema with indexes for scalability

## Project Structure
```text
personal-finance-saas/
├── src/
│   ├── index.js
│   ├── app.js
│   ├── middleware/
│   └── utils/
├── routes/
├── controllers/
├── models/
├── config/
├── sql/
├── scripts/
├── client/
├── infra/aws/
└── .github/workflows/
```

## API Highlights
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/me`
- `GET /api/v1/auth/admin/users` (`admin` only)
- `GET /api/v1/accounts`
- `POST /api/v1/accounts`
- `GET /api/v1/transactions`
- `POST /api/v1/transactions`
- `GET /api/v1/transactions/summary/monthly`

## Environment
Copy `.env.example` to `.env` and set values.

## Local Run (when you are ready)
```bash
npm install
npm run db:migrate
npm run dev
npm --prefix client install
npm run client:dev
```

## EC2 + CI/CD
- Workflow file: `.github/workflows/ci-cd.yml`
- Deploy script: `infra/aws/ec2-deploy.sh`
- Required repository secrets:
  - `EC2_HOST`
  - `EC2_USER`
  - `EC2_SSH_KEY`
  - `EC2_APP_DIR`
