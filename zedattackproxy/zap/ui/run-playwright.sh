#!/bin/bash

# Log function to log messages with timestamp
log() {
  local message="$1"
  local timestamp=$(date +%Y-%m-%dT%H:%M:%S%z)
  echo "$timestamp $message"
}

# Wait for ZAP to be ready
wait_for_zap() {
  log "Waiting for ZAP to be ready..."
  until curl -s -o /dev/null http://zap:8080; do
    log "Waiting for ZAP to be ready..."
    sleep 5
  done
  log "ZAP is ready."
}

# Function to run Playwright scripts
run_playwright_scripts() {
  local suite_dir="$1"
  for script in "$suite_dir"/*.js; do
    log "Running $suite_dir -> $script..."
    node "$script"
  done
}

# Function to check Playwright logs for errors
check_playwright_logs() {
  log "Checking Playwright logs for errors..."
  if awk '/Error occurred/ { found=1 } END { exit !found }' /app/results/playwright_detailed.log; then
    log "Error found in Playwright logs:"
    cat /app/results/playwright_detailed.log
    exit 1
  else
    log "No errors found in Playwright logs."
  fi
}

# Main script execution
main() {
  wait_for_zap

  # Run Playwright scripts only from folders containing 'suite' in their name
  for suite in scripts/*; do
    if [ -d "$suite" ] && [[ "$(basename "$suite")" == *"suite"* ]]; then
      run_playwright_scripts "$suite"
    fi
  done

  check_playwright_logs
}

main