# Use official Node.js 20 Alpine base image
FROM node:20-alpine AS base

# Set working directory
WORKDIR /app

# Copy package manifests
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy application source code
COPY . .

# Expose backend port
EXPOSE 5000

# Set environment defaults
ENV PORT=5000
ENV NODE_ENV=production

# Start application
CMD ["node", "server.js"]
