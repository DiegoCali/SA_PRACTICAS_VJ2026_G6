#!/bin/bash

if [ -z "$DOCKER_USERNAME" ]; then
  echo "ERROR: DOCKER_USERNAME no esta definido"
  exit 1
fi

TAG="${GITHUB_SHA:-$(git rev-parse --short HEAD)}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
REPORT_DIR="$ROOT_DIR/build-reports"
REPORT_FILE="$REPORT_DIR/build-results.html"
TEMPLATE_FILE="$ROOT_DIR/templates/report.html"

mkdir -p "$REPORT_DIR"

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

declare -A RESULTS
FAILED=0

for entry in "${SERVICES[@]}"; do
  IFS='|' read -r name dockerfile build_args <<< "$entry"
  image="$DOCKER_USERNAME/filmstars-$name"

  echo "==> Building $image:$TAG"
  if docker build $build_args -t "$image:$TAG" -t "$image:latest" -f "$dockerfile" "$ROOT_DIR"; then
    echo "    Pushing $image:$TAG"
    if docker push "$image:$TAG" && docker push "$image:latest"; then
      echo "    [OK] $name"
      RESULTS[$name]="PUSHED"
    else
      echo "    [FAIL] Push failed: $name"
      RESULTS[$name]="FAIL_PUSH"
      FAILED=1
    fi
  else
    echo "    [FAIL] Build failed: $name"
    RESULTS[$name]="FAIL_BUILD"
    FAILED=1
  fi
  echo ""
done

services_total=${#SERVICES[@]}
services_pushed=0

for entry in "${SERVICES[@]}"; do
  IFS='|' read -r name _ _ <<< "$entry"
  if [ "${RESULTS[$name]}" = "PUSHED" ]; then
    services_pushed=$((services_pushed + 1))
  fi
done

push_percentage=$(awk "BEGIN {if ($services_total > 0) printf \"%.1f\", ($services_pushed / $services_total) * 100; else print \"0.0\"}")

validation_passed=true
if [ "$services_pushed" -ne "$services_total" ]; then
  validation_passed=false
fi

echo "============================================"
echo "RESUMEN DE BUILD & PUSH"
echo "============================================"
echo ""
printf "%-35s %-15s\n" "IMAGEN" "ESTADO"
echo "--------------------------------------------"

for entry in "${SERVICES[@]}"; do
  IFS='|' read -r name _ _ <<< "$entry"
  result="${RESULTS[$name]}"

  if [ "$result" = "PUSHED" ]; then
    status_display="✓ PUSHED"
  elif [ "$result" = "FAIL_PUSH" ]; then
    status_display="✗ FAIL PUSH"
  elif [ "$result" = "FAIL_BUILD" ]; then
    status_display="✗ FAIL BUILD"
  else
    status_display="? UNKNOWN"
  fi

  printf "%-35s %-15s\n" "$DOCKER_USERNAME/filmstars-$name:$TAG" "$status_display"
done

echo "============================================"
echo ""
echo "Imagenes pusheadas: $services_pushed/$services_total (${push_percentage}%)"
echo ""

if [ "$validation_passed" = true ]; then
  echo "✓ TODAS LAS IMÁGENES PUSHED"
else
  echo "✗ ALGUNAS IMÁGENES FALLARON"
fi

echo ""

timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

pushed_card_class="pass"
if [ "$services_pushed" -ne "$services_total" ]; then
  pushed_card_class="fail"
fi

SUMMARY_CARDS="<div class=\"summary-card info\">
        <div class=\"label\">Total Imágenes</div>
        <div class=\"value\">$services_total</div>
      </div>
      <div class=\"summary-card $pushed_card_class\">
        <div class=\"label\">Pushed a DockerHub</div>
        <div class=\"value\">$services_pushed/$services_total</div>
        <div class=\"subtext\">${push_percentage}%</div>
      </div>
      <div class=\"summary-card info\">
        <div class=\"label\">Tag</div>
        <div class=\"value\" style=\"font-size:1rem;word-break:break-all;\">$TAG</div>
      </div>"

TABLE_COLUMNS="<th>Imagen</th>
            <th>Estado</th>"

TABLE_ROWS=""
for entry in "${SERVICES[@]}"; do
  IFS='|' read -r name _ _ <<< "$entry"
  result="${RESULTS[$name]}"
  full_image="$DOCKER_USERNAME/filmstars-$name:$TAG"

  if [ "$result" = "PUSHED" ]; then
    status_class="pass"
    status_text="✓ PUSHED"
  elif [ "$result" = "FAIL_PUSH" ]; then
    status_class="fail"
    status_text="✗ FAIL PUSH"
  elif [ "$result" = "FAIL_BUILD" ]; then
    status_class="fail"
    status_text="✗ FAIL BUILD"
  else
    status_class="skip"
    status_text="? UNKNOWN"
  fi

  TABLE_ROWS="${TABLE_ROWS}<tr>
            <td>$full_image</td>
            <td><span class=\"status $status_class\">$status_text</span></td>
          </tr>
          "
done

if [ "$validation_passed" = true ]; then
  VALIDATION_CLASS="pass"
  VALIDATION_STATUS="✓ TODAS LAS IMÁGENES PUSHED"
else
  VALIDATION_CLASS="fail"
  VALIDATION_STATUS="✗ ALGUNAS IMÁGENES FALLARON"
fi

PIPELINE_TITLE="Reporte de Build & Push - FilmStars"

output=$(cat "$TEMPLATE_FILE")
output="${output//\{\{PIPELINE_TITLE\}\}/$PIPELINE_TITLE}"
output="${output//\{\{TIMESTAMP\}\}/$timestamp}"
output="${output//\{\{SUMMARY_CARDS\}\}/$SUMMARY_CARDS}"
output="${output//\{\{TABLE_COLUMNS\}\}/$TABLE_COLUMNS}"
output="${output//\{\{TABLE_ROWS\}\}/$TABLE_ROWS}"
output="${output//\{\{VALIDATION_CLASS\}\}/$VALIDATION_CLASS}"
output="${output//\{\{VALIDATION_STATUS\}\}/$VALIDATION_STATUS}"

echo "$output" > "$REPORT_FILE"

echo "Reporte HTML generado: $REPORT_FILE"

if [ "$FAILED" -ne 0 ]; then
  exit 1
fi

echo "✓ Todas las imagenes generadas y subidas exitosamente"
