#!/bin/bash

set -e

NAME="$1"
DOCKERFILE="$2"
BUILD_ARGS="${3:-}"

if [ -z "$NAME" ] || [ -z "$DOCKERFILE" ]; then
  echo "ERROR: Debes proporcionar nombre y Dockerfile"
  echo "Uso: $0 <name> <dockerfile> [build_args]"
  exit 1
fi

if [ -z "$IMAGE_PREFIX" ]; then
  echo "ERROR: IMAGE_PREFIX no esta definido"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
OUTPUT_DIR="${GITHUB_OUTPUT_DIR:-$ROOT_DIR/build-results}"
OUTPUT_FILE="$OUTPUT_DIR/$NAME.json"

mkdir -p "$OUTPUT_DIR"

TAG="${IMAGE_TAG:-${GITHUB_SHA:-$(git rev-parse --short HEAD)}}"
IMAGE="${IMAGE_PREFIX}${NAME}"

VITE_API_URL="${VITE_API_URL:-/api}"
BUILD_ARGS="${BUILD_ARGS//--build-arg VITE_API_URL=\/api/--build-arg VITE_API_URL=$VITE_API_URL}"

echo "============================================"
echo "Building: $IMAGE:$TAG"
echo "Dockerfile: $DOCKERFILE"
echo "Build args: ${BUILD_ARGS:-none}"
echo "============================================"

if docker build $BUILD_ARGS -t "$IMAGE:$TAG" -f "$DOCKERFILE" "$ROOT_DIR"; then
  echo "Pushing $IMAGE:$TAG"
  if docker push "$IMAGE:$TAG"; then
    echo "[OK] $NAME pushed successfully"
    echo "{\"name\":\"$NAME\",\"image\":\"$IMAGE\",\"tag\":\"$TAG\",\"status\":\"PUSHED\"}" > "$OUTPUT_FILE"
  else
    echo "[FAIL] Push failed: $NAME"
    echo "{\"name\":\"$NAME\",\"image\":\"$IMAGE\",\"tag\":\"$TAG\",\"status\":\"FAIL_PUSH\"}" > "$OUTPUT_FILE"
    exit 1
  fi
else
  echo "[FAIL] Build failed: $NAME"
  echo "{\"name\":\"$NAME\",\"image\":\"$IMAGE\",\"tag\":\"$TAG\",\"status\":\"FAIL_BUILD\"}" > "$OUTPUT_FILE"
  exit 1
fi
