#!/bin/bash

set -e

SERVICES=(
  "admin-service"
  "api-gateway"
  "auth"
  "compra-boletos-service"
  "peliculas-categoria-service"
  "seleccion-asientos"
  "ubicacion-funciones-service"
)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
REPORT_DIR="$ROOT_DIR/test-reports"
REPORT_FILE="$REPORT_DIR/test-results.html"
TEMPLATE_FILE="$ROOT_DIR/templates/report.html"

mkdir -p "$REPORT_DIR"

declare -A RESULTS
declare -A HAS_TESTS

echo "============================================"
echo "Ejecutando tests de microservicios FilmStars"
echo "============================================"
echo ""

for service in "${SERVICES[@]}"; do
  echo "==> $service"
  
  service_dir="$ROOT_DIR/src/$service"
  
  if [ ! -d "$service_dir" ]; then
    echo "   [SKIP] Directorio no encontrado"
    RESULTS[$service]="SKIP"
    HAS_TESTS[$service]="NO"
    continue
  fi
  
  test_dir="$service_dir/test/unit"
  spec_count=$(find "$test_dir" -name "*.spec.ts" 2>/dev/null | wc -l)
  
  if [ "$spec_count" -eq 0 ]; then
    echo "   [NO TESTS] No hay archivos .spec.ts en test/unit/"
    RESULTS[$service]="NO_TESTS"
    HAS_TESTS[$service]="NO"
    continue
  fi
  
  HAS_TESTS[$service]="YES"
  echo "   Encontrados $spec_count archivos de test"
  
  cd "$service_dir"
  
  echo "   Instalando dependencias..."
  if ! pnpm install --silent > /dev/null 2>&1; then
    echo "   [FAIL] Error en pnpm install"
    RESULTS[$service]="FAIL_INSTALL"
    cd "$ROOT_DIR"
    continue
  fi
  
  echo "   Ejecutando tests..."
  if PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm test:cov > /dev/null 2>&1; then
    echo "   [PASS]"
    RESULTS[$service]="PASS"
  else
    echo "   [FAIL] Tests fallaron o coverage < 75%"
    RESULTS[$service]="FAIL"
  fi
  
  cd "$ROOT_DIR"
  echo ""
done

services_with_tests=0
services_passed=0
services_total=${#SERVICES[@]}

for service in "${SERVICES[@]}"; do
  if [ "${HAS_TESTS[$service]}" = "YES" ]; then
    services_with_tests=$((services_with_tests + 1))
    if [ "${RESULTS[$service]}" = "PASS" ]; then
      services_passed=$((services_passed + 1))
    fi
  fi
done

min_services_with_tests=$(awk "BEGIN {printf \"%d\", ($services_total * 0.75 + 0.999999)}")
coverage_percentage=$(awk "BEGIN {printf \"%.1f\", ($services_with_tests / $services_total) * 100}")
pass_percentage=$(awk "BEGIN {if ($services_with_tests > 0) printf \"%.1f\", ($services_passed / $services_with_tests) * 100; else print \"0.0\"}")

validation_passed=true
if [ "$services_with_tests" -lt "$min_services_with_tests" ]; then
  validation_passed=false
fi
if [ "$services_passed" -ne "$services_with_tests" ]; then
  validation_passed=false
fi

echo "============================================"
echo "RESUMEN DE RESULTADOS"
echo "============================================"
echo ""
printf "%-30s %-10s %-10s\n" "SERVICIO" "TESTS" "STATUS"
echo "--------------------------------------------"

for service in "${SERVICES[@]}"; do
  tests_status="${HAS_TESTS[$service]}"
  result="${RESULTS[$service]}"
  
  if [ "$result" = "PASS" ]; then
    status_display="✓ PASS"
  elif [ "$result" = "FAIL" ] || [ "$result" = "FAIL_INSTALL" ]; then
    status_display="✗ FAIL"
  elif [ "$result" = "NO_TESTS" ]; then
    status_display="⚠ NO TESTS"
  elif [ "$result" = "SKIP" ]; then
    status_display="⊘ SKIP"
  else
    status_display="? UNKNOWN"
  fi
  
  printf "%-30s %-10s %-10s\n" "$service" "$tests_status" "$status_display"
done

echo "============================================"
echo ""
echo "Servicios con tests:  $services_with_tests/$services_total (${coverage_percentage}%) [min ${min_services_with_tests}]"
echo "Tests pasados:        $services_passed/$services_with_tests (${pass_percentage}%)"
echo ""

if [ "$validation_passed" = true ]; then
  echo "✓ VALIDACIÓN EXITOSA"
else
  echo "✗ VALIDACIÓN FALLIDA"
fi

echo ""

timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

coverage_card_class="pass"
if [ "$services_with_tests" -lt "$min_services_with_tests" ]; then
  coverage_card_class="fail"
fi

tests_card_class="pass"
if [ "$services_passed" -ne "$services_with_tests" ]; then
  tests_card_class="fail"
fi

SUMMARY_CARDS="<div class=\"summary-card info\">
        <div class=\"label\">Total Servicios</div>
        <div class=\"value\">$services_total</div>
      </div>
      <div class=\"summary-card $coverage_card_class\">
        <div class=\"label\">Servicios con Tests</div>
        <div class=\"value\">$services_with_tests/$services_total</div>
        <div class=\"subtext\">${coverage_percentage}% (mínimo ${min_services_with_tests})</div>
      </div>
      <div class=\"summary-card $tests_card_class\">
        <div class=\"label\">Tests Pasados</div>
        <div class=\"value\">$services_passed/$services_with_tests</div>
        <div class=\"subtext\">${pass_percentage}%</div>
      </div>"

TABLE_COLUMNS="<th>Servicio</th>
            <th>Tiene Tests</th>
            <th>Estado</th>"

TABLE_ROWS=""
for service in "${SERVICES[@]}"; do
  tests_status="${HAS_TESTS[$service]}"
  result="${RESULTS[$service]}"
  
  if [ "$result" = "PASS" ]; then
    status_class="pass"
    status_text="✓ PASS"
  elif [ "$result" = "FAIL" ] || [ "$result" = "FAIL_INSTALL" ]; then
    status_class="fail"
    status_text="✗ FAIL"
  elif [ "$result" = "NO_TESTS" ]; then
    status_class="no-tests"
    status_text="⚠ NO TESTS"
  else
    status_class="skip"
    status_text="⊘ SKIP"
  fi
  
  tests_display=$(if [ "$tests_status" = "YES" ]; then echo "Sí"; else echo "No"; fi)
  
  TABLE_ROWS="${TABLE_ROWS}<tr>
            <td>$service</td>
            <td>$tests_display</td>
            <td><span class=\"status $status_class\">$status_text</span></td>
          </tr>
          "
done

if [ "$validation_passed" = true ]; then
  VALIDATION_CLASS="pass"
  VALIDATION_STATUS="✓ VALIDACIÓN EXITOSA"
else
  VALIDATION_CLASS="fail"
  VALIDATION_STATUS="✗ VALIDACIÓN FALLIDA"
fi

PIPELINE_TITLE="Reporte de Tests - FilmStars"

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

if [ "$validation_passed" = true ]; then
  exit 0
else
  exit 1
fi
