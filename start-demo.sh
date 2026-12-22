#!/usr/bin/env bash
# Starts the whole app.  --reset: wipe and re-create this project's demo data first.  --build: rebuild the backend.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

reset=false; build=false
for arg in "$@"; do
  case "$arg" in
    --reset) reset=true ;;
    --build) build=true ;;
    *) echo "Usage: ./start-demo.sh [--reset] [--build]"; exit 1 ;;
  esac
done

docker info >/dev/null 2>&1 || { echo "Docker is not running. Start Docker, then try again."; exit 1; }

if [ ! -f .env ]; then
  (umask 077; sed "s/^JWT_SECRET=.*/JWT_SECRET=$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')/" .env.example > .env)
  echo "Created .env with a new random JWT secret."
fi
port=$(sed -n 's/^BACKEND_PORT=//p' .env | tr -d '\r'); port=${port:-8090}
web=$(sed -n 's/^WEB_PORT=//p' .env | tr -d '\r'); web=${web:-5180}
[ -s /etc/timezone ] && export TZ="$(cat /etc/timezone)"

if (exec 3<>/dev/tcp/127.0.0.1/$web) 2>/dev/null; then
  echo "Port $web is already in use. The app may already be running: http://localhost:$web"; exit 1
fi

# Build first, so a failed build never wipes data. Host networking makes Maven downloads more reliable under WSL.
if $build || ! docker image inspect apex-gym-backend >/dev/null 2>&1; then
  docker build --network=host -t apex-gym-backend ./backend
fi
if $reset; then echo "Resetting demo data..."; docker compose down --volumes; fi
docker compose up -d --no-build

printf 'Waiting for the backend'
for i in $(seq 1 90); do
  curl -fs -m 2 "http://127.0.0.1:$port/api/health" >/dev/null 2>&1 && break
  if [ "$i" = 90 ]; then echo; echo "Backend did not start. Last log lines:"; docker compose logs --tail 40 backend; exit 1; fi
  printf '.'; sleep 1
done
echo " ready."

[ -d frontend/node_modules ] || (cd frontend && npm ci)
echo "Building the website..."
(cd frontend && npm run build --silent -- --logLevel warn)
cat <<MSG

  Open:    http://localhost:$web
  Admin:   admin@gym.com     / admin123
  Member:  john@example.com  / member123

  Ctrl+C stops the website. "docker compose stop" stops the backend and database.

MSG
cd frontend
API_TARGET="http://127.0.0.1:$port" exec npm run preview -- --port "$web" --strictPort
