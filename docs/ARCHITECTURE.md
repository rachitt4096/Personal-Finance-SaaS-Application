# Personal Finance SaaS Architecture

## Backend
- **Runtime:** Node.js + Express
- **Core patterns:** Route-controller-model layers, async error wrapper, centralized error middleware
- **Security:** JWT access + refresh tokens, password hashing with bcrypt, role-based route guard
- **Data access:** PostgreSQL with parameterized SQL through `pg`

## Database
- Normalized relational schema (`users`, `roles`, `user_roles`, `accounts`, `categories`, `transactions`, `budgets`)
- Indexed transaction access paths for dashboard and filter queries
- Refresh-token revocation table for secure session lifecycle

## Frontend
- React + Vite single-page app
- Context-based auth state
- Dashboard and transactions pages consuming backend APIs

## Deployment
- GitHub Actions pipeline for lint/test/build and EC2 deployment
- EC2 deploy script installs dependencies, applies migrations, and restarts PM2 process
