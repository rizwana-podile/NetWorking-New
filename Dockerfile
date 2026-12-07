FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
EXPOSE 4100
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4100/health || exit 1
CMD ["node", "src/server.js"]
