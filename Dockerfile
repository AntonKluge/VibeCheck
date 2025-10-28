# ---- base image ----
FROM node:22-slim

# Workdir at app root
WORKDIR /app

# Copy manifest files only (fast, cache-friendly)
COPY package.json yarn.lock ./

# Yarn 4 comes through Corepack; lock to the version in package.json
RUN corepack enable \
 && corepack prepare "yarn@$(node -p 'require("./package.json").packageManager.split("@")[1]')" --activate

# Install dependencies (production only, skip devDependencies)
RUN yarn workspaces focus --all --production

# Copy source files
COPY . .

# Build the application
RUN yarn build

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["yarn", "start"]
