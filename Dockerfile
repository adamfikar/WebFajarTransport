# ==============================================================================
# FAJAR TRANSPORT — PRODUCTION VPS DOCKERFILE (Next.js + Payload CMS 3.0)
# ==============================================================================
FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps || npm install --legacy-peer-deps

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV DOCKER_BUILD=true
# Placeholder build-time env so Payload initializes cleanly during image build
ENV PAYLOAD_SECRET=build-time-placeholder-secret-replace-in-runtime
ENV DATABASE_URI=file:./data/build-temp.db
RUN mkdir -p /app/data && npm run generate:importmap && npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/src ./src
COPY --from=builder /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p /app/media /app/data && chown -R nextjs:nodejs /app/media /app/data

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
