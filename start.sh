#!/bin/sh
set -e

echo "Starting backend on port ${BACKEND_PORT:-3001}..."
cd /app/backend
PORT=${BACKEND_PORT:-3001} node dist/index.js &

echo "Starting frontend on port ${PORT:-3000}..."
cd /app/frontend
PORT=${PORT:-3000} node_modules/.bin/next start -p ${PORT:-3000} &

wait