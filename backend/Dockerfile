FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
RUN npm ci --omit=dev --include-workspace-root -w backend
COPY backend/src ./backend/src
WORKDIR /app/backend
EXPOSE 5001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD wget -qO- http://127.0.0.1:5001/health || exit 1
CMD ["node", "src/server.js"]
