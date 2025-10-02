# syntax=docker/dockerfile:1
# check=skip=SecretsUsedInArgOrEnv
# Multi-stage build for production
FROM public.ecr.aws/docker/library/node:18-bullseye-slim as build

WORKDIR /app

# Install Python and build dependencies for native modules
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    build-essential \
    libudev-dev \
    libusb-1.0-0-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy package.json and package-lock.json if available
COPY package*.json ./

# Clean install with specific flags to resolve dependency conflicts
RUN npm ci --legacy-peer-deps --force || npm install --legacy-peer-deps --force

# Install specific ajv version to fix compatibility
RUN npm install ajv@^8.12.0 --legacy-peer-deps --force

# Copy source code and build
COPY . .

# Set NODE_OPTIONS to increase memory limit and handle legacy dependencies
ENV NODE_OPTIONS="--max-old-space-size=8192 --openssl-legacy-provider"

# Set production environment variables for React build
ENV NODE_ENV=production
ENV REACT_APP_API_URL=https://api.tudublin-tallaght.kojable.com/api

RUN npm run build

# Production stage with Nginx
FROM public.ecr.aws/nginx/nginx:alpine

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built React app to nginx html directory
COPY --from=build /app/build /usr/share/nginx/html

# Add health check script
RUN echo '#!/bin/sh\ncurl -f http://localhost:3000/health || exit 1' > /health-check.sh
RUN chmod +x /health-check.sh

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD /health-check.sh

CMD ["nginx", "-g", "daemon off;"]
