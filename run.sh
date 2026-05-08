#!/bin/zsh
set -euo pipefail

backend_pid=""

cleanup() {
	if [[ -n "$backend_pid" ]]; then
		kill "$backend_pid" 2>/dev/null || true
	fi
}

trap cleanup EXIT INT TERM

(cd backend && mvn spring-boot:run) &
backend_pid=$!

cd frontend
npm run dev -- --host 0.0.0.0