# ---- build stage ----
FROM node:24-alpine AS build
WORKDIR /app
# Prisma engines need OpenSSL on Alpine
RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

# ---- runtime stage ----
FROM node:24-alpine
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production

# node_modules keeps the Prisma CLI so migrations can run on startup
COPY --from=build /app/package.json /app/prisma.config.ts* ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma

RUN mkdir -p uploads && chown -R node:node /app
USER node

EXPOSE 4000
# Apply pending migrations, then start the API
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
