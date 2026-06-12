#!/bin/bash

set -e

if [ -z "$DOCKER_USERNAME" ]; then
  echo "ERROR: DOCKER_USERNAME no esta definido"
  exit 1
fi

TAG="${GITHUB_SHA:-$(git rev-parse --short HEAD)}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

VITE_API_URL="${VITE_API_URL:-/api}"

SERVICES=(
  "client|Dockerfile.client|--build-arg VITE_API_URL=$VITE_API_URL"
  "api-gateway|src/api-gateway/Dockerfile|"
  "admin-service|src/admin-service/Dockerfile|"
  "ubicacion-funciones-service|src/ubicacion-funciones-service/Dockerfile|"
  "peliculas-categoria-service|src/peliculas-categoria-service/Dockerfile|"
  "auth-service|src/auth/Dockerfile|"
  "compra-boletos-service|src/compra-boletos-service/Dockerfile|"
  "seleccion-asientos-service|src/seleccion-asientos/Dockerfile|"
)

echo "============================================"
echo "Build & Push - FilmStars Containers"
echo "============================================"
echo "Docker Hub: $DOCKER_USERNAME"
echo "Tag: $TAG"
echo ""

FAILED=0

for entry in "${SERVICES[@]}"; do
  IFS='|' read -r name dockerfile build_args <<< "$entry"
  image="$DOCKER_USERNAME/filmstars-$name"

  echo "==> Building $image:$TAG"
  if docker build $build_args -t "$image:$TAG" -t "$image:latest" -f "$dockerfile" "$ROOT_DIR"; then
    echo "    Pushing $image:$TAG"
    docker push "$image:$TAG"
    docker push "$image:latest"
    echo "    [OK] $name"
  else
    echo "    [FAIL] $name"
    FAILED=1
  fi
  echo ""
done

if [ "$FAILED" -ne 0 ]; then
  echo "✗ Algunas imagenes fallaron"
  exit 1
fi

echo "✓ Todas las imagenes generadas y subidas exitosamente"
