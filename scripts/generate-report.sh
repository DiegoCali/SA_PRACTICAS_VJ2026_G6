#!/bin/bash

set -e

TYPE="$1"

if [ -z "$TYPE" ]; then
  echo "ERROR: Debes proporcionar el tipo de reporte"
  echo "Uso: $0 <test|build>"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
TEMPLATE_FILE="$ROOT_DIR/templates/report.html"

if [ "$TYPE" = "test" ]; then
  INPUT_DIR="${GITHUB_INPUT_DIR:-$ROOT_DIR/test-results}"
  REPORT_DIR="$ROOT_DIR/test-reports"
  REPORT_FILE="$REPORT_DIR/test-results.html"
  PIPELINE_TITLE="Reporte de Tests - FilmStars"
  
  services_total=0
  services_with_tests=0
  services_passed=0
  
  TABLE_ROWS=""
  
  for json_file in "$INPUT_DIR"/*.json; do
    [ -f "$json_file" ] || continue
    
    service=$(jq -r '.service' "$json_file")
    status=$(jq -r '.status' "$json_file")
    has_tests=$(jq -r '.has_tests' "$json_file")
    
    services_total=$((services_total + 1))
    
    if [ "$has_tests" = "true" ]; then
      services_with_tests=$((services_with_tests + 1))
      
      if [ "$status" = "PASS" ]; then
        services_passed=$((services_passed + 1))
        status_class="pass"
        status_text="✓ PASS"
        tests_display="Sí"
      elif [ "$status" = "FAIL" ] || [ "$status" = "FAIL_INSTALL" ]; then
        status_class="fail"
        status_text="✗ FAIL"
        tests_display="Sí"
      else
        status_class="skip"
        status_text="? UNKNOWN"
        tests_display="Sí"
      fi
    else
      if [ "$status" = "NO_TESTS" ]; then
        status_class="no-tests"
        status_text="⚠ NO TESTS"
      elif [ "$status" = "SKIP" ]; then
        status_class="skip"
        status_text="⊘ SKIP"
      else
        status_class="skip"
        status_text="? UNKNOWN"
      fi
      tests_display="No"
    fi
    
    TABLE_ROWS="${TABLE_ROWS}<tr>
              <td>$service</td>
              <td>$tests_display</td>
              <td><span class=\"status $status_class\">$status_text</span></td>
            </tr>
            "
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
  
  if [ "$validation_passed" = true ]; then
    VALIDATION_CLASS="pass"
    VALIDATION_STATUS="✓ VALIDACIÓN EXITOSA"
  else
    VALIDATION_CLASS="fail"
    VALIDATION_STATUS="✗ VALIDACIÓN FALLIDA"
  fi

elif [ "$TYPE" = "build" ]; then
  INPUT_DIR="${GITHUB_INPUT_DIR:-$ROOT_DIR/build-results}"
  REPORT_DIR="$ROOT_DIR/build-reports"
  REPORT_FILE="$REPORT_DIR/build-results.html"
  PIPELINE_TITLE="Reporte de Build & Push - FilmStars"
  
  services_total=0
  services_pushed=0
  
  TABLE_ROWS=""
  
  for json_file in "$INPUT_DIR"/*.json; do
    [ -f "$json_file" ] || continue
    
    name=$(jq -r '.name' "$json_file")
    image=$(jq -r '.image' "$json_file")
    tag=$(jq -r '.tag' "$json_file")
    status=$(jq -r '.status' "$json_file")
    
    services_total=$((services_total + 1))
    full_image="$image:$tag"
    
    if [ "$status" = "PUSHED" ]; then
      services_pushed=$((services_pushed + 1))
      status_class="pass"
      status_text="✓ PUSHED"
    elif [ "$status" = "FAIL_PUSH" ]; then
      status_class="fail"
      status_text="✗ FAIL PUSH"
    elif [ "$status" = "FAIL_BUILD" ]; then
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
  
  push_percentage=$(awk "BEGIN {if ($services_total > 0) printf \"%.1f\", ($services_pushed / $services_total) * 100; else print \"0.0\"}")
  
  validation_passed=true
  if [ "$services_pushed" -ne "$services_total" ]; then
    validation_passed=false
  fi
  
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
          <div class=\"value\" style=\"font-size:1rem;word-break:break-all;\">$(jq -r '.tag' "$INPUT_DIR"/*.json | head -1)</div>
        </div>"
  
  TABLE_COLUMNS="<th>Imagen</th>
              <th>Estado</th>"
  
  if [ "$validation_passed" = true ]; then
    VALIDATION_CLASS="pass"
    VALIDATION_STATUS="✓ TODAS LAS IMÁGENES PUSHED"
  else
    VALIDATION_CLASS="fail"
    VALIDATION_STATUS="✗ ALGUNAS IMÁGENES FALLARON"
  fi

else
  echo "ERROR: Tipo desconocido: $TYPE"
  echo "Uso: $0 <test|build>"
  exit 1
fi

mkdir -p "$REPORT_DIR"
timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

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
