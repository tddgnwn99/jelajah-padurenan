# Build context: repository root. Deploy only behind approved TLS proxy.
FROM node:24-bookworm-slim
WORKDIR /app
COPY mabar-hosted/package.json mabar-hosted/package-lock.json ./mabar-hosted/
RUN cd mabar-hosted && npm ci --omit=dev --ignore-scripts
COPY mabar-hosted/server.cjs ./mabar-hosted/
COPY docs/mabar109-protocol.js ./docs/
USER node
ENV NODE_ENV=production PORT=8789 MABAR109_BIND=0.0.0.0
EXPOSE 8789
CMD ["node","mabar-hosted/server.cjs"]
