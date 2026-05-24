# ─────────────────────────────────────────────
# Stage 1: Build the frontend
# ─────────────────────────────────────────────
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy package files first (layer cache optimization)
COPY frontend/package*.json ./
RUN npm ci

# Copy source and build
COPY frontend/ ./
RUN npm run build

# ─────────────────────────────────────────────
# Stage 2: Build the backend
# ─────────────────────────────────────────────
FROM node:20-alpine AS backend-builder

WORKDIR /app/backend

# Copy package files first
COPY backend/package*.json ./
RUN npm ci

# Copy source
COPY backend/ ./

# Generate Prisma client then compile TypeScript
RUN npx prisma generate
RUN npm run build

# ─────────────────────────────────────────────
# Stage 3: Production runtime
# ─────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# Install only what the runtime needs
RUN apk add --no-cache tini

# ── Frontend runtime files ──
WORKDIR /app/frontend
COPY frontend/package*.json ./
COPY --from=frontend-builder /app/frontend/.next ./.next
COPY --from=frontend-builder /app/frontend/public ./public
COPY --from=frontend-builder /app/frontend/next.config.* ./
RUN npm ci --omit=dev && npm cache clean --force

# ── Backend runtime files ──
WORKDIR /app/backend
COPY backend/package*.json ./
COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=backend-builder /app/backend/generated ./generated
COPY --from=backend-builder /app/backend/prisma ./prisma

RUN npm ci --omit=dev && npm cache clean --force

# ── Start script ──
WORKDIR /app
COPY start.sh ./start.sh
RUN chmod +x ./start.sh

# Expose both ports
EXPOSE 3000 3001

# Use tini as PID 1 (handles signals correctly)
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["./start.sh"]