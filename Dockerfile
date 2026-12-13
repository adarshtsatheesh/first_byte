FROM node:20-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN chown -R node:node /app
USER node
RUN SUPABASE_URL=http://build SUPABASE_SERVICE_KEY=build npm run build
ENV RUNNER_TYPE=local NODE_ENV=production PORT=7860 MAX_RUN=4
EXPOSE 7860
CMD ["npm","start"]
