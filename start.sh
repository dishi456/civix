#!/usr/bin/env bash
# One-command start for the Civix stack (MongoDB + backend in Docker, Angular dev server).
set -e
cd "$(dirname "$0")"

echo "==> MongoDB"
docker start civix-mongo 2>/dev/null || docker run -d --name civix-mongo -p 27017:27017 mongo:7
docker network create civix-net 2>/dev/null || true
docker network connect civix-net civix-mongo 2>/dev/null || true

echo "==> Backend (build jar + docker image)"
( cd backend && ./mvnw -q -DskipTests package && docker build -t civix-backend:latest . )
docker rm -f civix-backend 2>/dev/null || true
docker run -d --name civix-backend --network civix-net -p 8080:8080 \
  -e SPRING_DATA_MONGODB_URI=mongodb://civix-mongo:27017/civix \
  civix-backend:latest

echo "==> Frontend"
( cd frontend && npm install && npx ng serve --port 4400 )
