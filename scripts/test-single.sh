#!/bin/bash

set -e

SERVICE="$1"

if [ -z "$SERVICE" ]; then
  echo "ERROR: Debes proporcionar un servicio como argumento"
  echo "Uso: $0 <service-name>"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
OUTPUT_DIR="${GITHUB_OUTPUT_DIR:-$ROOT_DIR/test-results}"
OUTPUT_FILE="$OUTPUT_DIR/$SERVICE.json"

mkdir -p "$OUTPUT_DIR"

echo "============================================"
echo "Testing: $SERVICE"
echo "============================================"

service_dir="$ROOT_DIR/src/$SERVICE"

if [ ! -d "$service_dir" ]; then
  echo "[SKIP] Directorio no encontrado: $service_dir"
  echo "{\"service\":\"$SERVICE\",\"status\":\"SKIP\",\"has_tests\":false}" > "$OUTPUT_FILE"
  exit 0
fi

test_dir="$service_dir/test/unit"
spec_count=$(find "$test_dir" -name "*.spec.ts" 2>/dev/null | wc -l)

if [ "$spec_count" -eq 0 ]; then
  echo "[NO TESTS] No hay archivos .spec.ts en test/unit/"
  echo "{\"service\":\"$SERVICE\",\"status\":\"NO_TESTS\",\"has_tests\":false}" > "$OUTPUT_FILE"
  exit 0
fi

echo "Encontrados $spec_count archivos de test"

cd "$service_dir"

echo "Instalando dependencias..."
install_log="$(mktemp)"
if ! pnpm install --silent > "$install_log" 2>&1; then
  echo "[FAIL] Error en pnpm install"
  cat "$install_log"
  rm -f "$install_log"
  echo "{\"service\":\"$SERVICE\",\"status\":\"FAIL_INSTALL\",\"has_tests\":true}" > "$OUTPUT_FILE"
  exit 1
fi
rm -f "$install_log"

echo "Ejecutando tests..."
if PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm test:cov > /dev/null 2>&1; then
  echo "[PASS] Tests pasaron exitosamente"
  echo "{\"service\":\"$SERVICE\",\"status\":\"PASS\",\"has_tests\":true}" > "$OUTPUT_FILE"
else
  echo "[FAIL] Tests fallaron o coverage < 75%"
  echo "{\"service\":\"$SERVICE\",\"status\":\"FAIL\",\"has_tests\":true}" > "$OUTPUT_FILE"
  exit 1
fi
