FROM denoland/deno:alpine-2.4.3

# Install system Chromium + fonts (incl. MS core fonts)
RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      harfbuzz \
      ca-certificates \
      fontconfig \
      ttf-liberation \
      ttf-dejavu \
      msttcorefonts-installer \
      curl \
      coreutils \
  && update-ms-fonts && fc-cache -f

# Environment for puppeteer-core to find Chromium and Deno cache location.
# PUPPETEER_SKIP_DOWNLOAD avoids any attempt to fetch a bundled Chromium (we use system package).
ENV CHROMIUM_PATH=/usr/bin/chromium-browser \
    DENO_DIR=/deno-dir \
    PORT=3000 \
    LD_LIBRARY_PATH=/usr/lib:/usr/local/lib

EXPOSE 3000

WORKDIR /app

COPY . .

# Pre-cache all dependencies (incl. npm:puppeteer-core via import map) so runtime can use --cached-only.
# Explicit --config ensures import map is honored during the cache phase.
RUN deno cache --reload --config=deno.json --node-modules-dir server.ts \
 && echo "Verifying puppeteer-core cached:" \
 && deno info server.ts | grep -i "puppeteer-core" || (echo "puppeteer-core NOT cached" && exit 1)

# Warmup caches 
RUN timeout 10s deno -A server.ts || [ $? -eq 124 ] || exit 1 

# Minimal, targeted permissions
CMD ["run", \
    "--config=deno.json", \
    "--node-modules-dir", \
    "--cached-only", \
    "--no-check", \
    "--allow-net", \
    "--allow-env", \
    "--allow-run", \
    "--allow-read", \
    "--allow-write", \
    "--allow-sys", \
    "/app/server.ts"]
