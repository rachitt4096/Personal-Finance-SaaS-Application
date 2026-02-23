#!/usr/bin/env bash
set -euo pipefail

APP_DIR=${APP_DIR:-"$HOME/personal-finance-saas"}
API_PORT=${API_PORT:-4000}

echo "Deploying Personal Finance SaaS in ${APP_DIR}"
cd "$APP_DIR"

echo "Installing backend dependencies"
npm install

echo "Building frontend"
npm --prefix client install
npm --prefix client run build

echo "Applying database migrations"
npm run db:migrate

echo "Restarting API process"
if command -v pm2 >/dev/null 2>&1; then
  pm2 describe personal-finance-api >/dev/null 2>&1 \
    && pm2 restart personal-finance-api \
    || pm2 start src/index.js --name personal-finance-api -- --port "$API_PORT"
else
  echo "pm2 not installed. Start server manually with: npm run start"
fi

echo "Deployment complete"
