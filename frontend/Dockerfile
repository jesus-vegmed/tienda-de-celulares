# Build Stage
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Run Stage
FROM node:20-alpine

WORKDIR /app
COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./package.json

# Install prod dependencies for adapter-node
# Note: User might need to install adapter-node first. 
# For now, we assume standard node server or preview
RUN npm install --production

EXPOSE 3000
CMD ["node", "build"]
