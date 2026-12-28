FROM node:22-slim
ENV PLAYWRIGHT_BROWSERS_PATH=/navigateur
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npx playwright install --with-deps --only-shell chromium && rm -rf /var/lib/apt/lists/*
COPY . .
RUN mkdir -p donnees && chown node:node donnees
USER node
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
VOLUME /app/donnees
CMD ["node", "src/server.js"]
