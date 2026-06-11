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

cat > "$REPORT_FILE" <<EOF
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reporte de Tests - FilmStars</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
      min-height: 100vh;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem;
      text-align: center;
    }
    .header h1 { font-size: 2rem; margin-bottom: 0.5rem; }
    .header .timestamp { opacity: 0.9; font-size: 0.9rem; }
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      padding: 2rem;
      background: #f8f9fa;
    }
    .summary-card {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      text-align: center;
    }
    .summary-card .label { font-size: 0.9rem; color: #6c757d; margin-bottom: 0.5rem; }
    .summary-card .value { font-size: 2rem; font-weight: bold; color: #343a40; }
    .summary-card .subtext { font-size: 0.85rem; color: #6c757d; margin-top: 0.25rem; }
    .summary-card.pass { border-left: 4px solid #28a745; }
    .summary-card.fail { border-left: 4px solid #dc3545; }
    .summary-card.info { border-left: 4px solid #007bff; }
    .results { padding: 2rem; }
    .results h2 { margin-bottom: 1rem; color: #343a40; }
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    th {
      background: #343a40;
      color: white;
      padding: 1rem;
      text-align: left;
      font-weight: 600;
    }
    td {
      padding: 1rem;
      border-bottom: 1px solid #e9ecef;
    }
    tr:last-child td { border-bottom: none; }
    tr:hover { background: #f8f9fa; }
    .status {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-weight: 600;
      font-size: 0.85rem;
    }
    .status.pass { background: #d4edda; color: #155724; }
    .status.fail { background: #f8d7da; color: #721c24; }
    .status.no-tests { background: #fff3cd; color: #856404; }
    .status.skip { background: #e2e3e5; color: #383d42; }
    .validation {
      padding: 2rem;
      background: #f8f9fa;
      text-align: center;
    }
    .validation-badge {
      display: inline-block;
      padding: 1rem 2rem;
      border-radius: 8px;
      font-size: 1.25rem;
      font-weight: bold;
    }
    .validation-badge.pass { background: #d4edda; color: #155724; }
    .validation-badge.fail { background: #f8d7da; color: #721c24; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Reporte de Tests - FilmStars</h1>
      <div class="timestamp">Generado: $timestamp</div>
    </div>
    
    <div class="summary">
      <div class="summary-card info">
        <div class="label">Total Servicios</div>
        <div class="value">$services_total</div>
      </div>
      <div class="summary-card $(if [ "$services_with_tests" -ge "$min_services_with_tests" ]; then echo "pass"; else echo "fail"; fi)">
        <div class="label">Servicios con Tests</div>
        <div class="value">$services_with_tests/$services_total</div>
        <div class="subtext">${coverage_percentage}% (mínimo ${min_services_with_tests})</div>
      </div>
      <div class="summary-card $(if [ "$services_passed" -eq "$services_with_tests" ]; then echo "pass"; else echo "fail"; fi)">
        <div class="label">Tests Pasados</div>
        <div class="value">$services_passed/$services_with_tests</div>
        <div class="subtext">${pass_percentage}%</div>
      </div>
    </div>
    
    <div class="results">
      <h2>Resultados por Servicio</h2>
      <table>
        <thead>
          <tr>
            <th>Servicio</th>
            <th>Tiene Tests</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
EOF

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
  
  cat >> "$REPORT_FILE" <<EOF
          <tr>
            <td>$service</td>
            <td>$tests_display</td>
            <td><span class="status $status_class">$status_text</span></td>
          </tr>
EOF
done

cat >> "$REPORT_FILE" <<EOF
        </tbody>
      </table>
    </div>
    
    <div class="validation">
      <div class="validation-badge $(if [ "$validation_passed" = true ]; then echo "pass"; else echo "fail"; fi)">
EOF

if [ "$validation_passed" = true ]; then
  echo "✓ VALIDACIÓN EXITOSA" >> "$REPORT_FILE"
else
  echo "✗ VALIDACIÓN FALLIDA" >> "$REPORT_FILE"
fi

cat >> "$REPORT_FILE" <<EOF
      </div>
    </div>
  </div>
</body>
</html>
EOF

echo "Reporte HTML generado: $REPORT_FILE"

if [ "$validation_passed" = true ]; then
  exit 0
else
  exit 1
fi
