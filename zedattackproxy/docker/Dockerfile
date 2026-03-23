# Use the official Playwright image
FROM mcr.microsoft.com/playwright:v1.56.1-noble

# Install curl to wait for ZAP and jq for JSON parsing
RUN apt-get update && apt-get install -y curl jq

# Set the working directory
WORKDIR /app

# Copy the package.json and install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy all team scripts
COPY zap/ui/scripts/ ./scripts/

# Copy the entrypoint script
COPY zap/ui/run-playwright.sh .

# Make the script executable
RUN chmod +x run-playwright.sh