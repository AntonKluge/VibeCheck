# .devcontainer/Dockerfile
FROM mcr.microsoft.com/devcontainers/typescript-node:dev-22-bookworm

USER root
WORKDIR /workspace

RUN corepack enable

COPY package.json yarn.lock ./

RUN corepack prepare "yarn@$(node -p 'require(\"./package.json\").packageManager.split(\"@\")[1]')" --activate

RUN yarn install --immutable

COPY . .

USER node
WORKDIR /workspace

CMD [ "bash" ]
