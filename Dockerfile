FROM node:22-bookworm-slim

ENV NEXT_TELEMETRY_DISABLED=1 \
    PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    NODE_ENV=production \
    PORT=3001

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
      ca-certificates \
      fonts-dejavu-core \
      poppler-utils \
      python3 \
      python3-pip \
    && rm -rf /var/lib/apt/lists/* \
    && corepack enable \
    && corepack prepare pnpm@11.22.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY engine/package.json engine/package.json
COPY website/package.json website/package.json
COPY engine/requirements-legal.txt engine/requirements-legal.txt

RUN pnpm install --frozen-lockfile --filter engine... \
    && python3 -m pip install --no-cache-dir --break-system-packages \
      -r engine/requirements-legal.txt \
    && python3 -c "import reportlab; print(reportlab.Version)" \
    && pdfinfo -v

COPY engine engine

RUN pnpm --filter engine build \
    && chown -R node:node /app

WORKDIR /app/engine
USER node

EXPOSE 3001

CMD ["./node_modules/.bin/next", "start", "--port", "3001"]
