#!/usr/bin/env bash
# Pone el equipo en rendimiento máximo durante N minutos (10 por defecto)
# y restaura el estado anterior al terminar o al interrumpir con Ctrl+C.
#
# Uso:
#   sudo ./scripts/rendimiento-max.sh          # 10 minutos
#   sudo ./scripts/rendimiento-max.sh 15       # 15 minutos
#   ./scripts/rendimiento-max.sh --dry-run     # solo muestra lo que haría
set -u

DURATION_MIN=10
DRY_RUN=0
if [ "${1:-}" = "--dry-run" ]; then
  DRY_RUN=1
  shift
fi
if [ "${1:-}" != "" ]; then
  DURATION_MIN="$1"
fi
case "$DURATION_MIN" in
  ''|*[!0-9]*) echo "Duración inválida: $DURATION_MIN. Usa minutos, por ejemplo: 10" >&2; exit 2 ;;
esac
DURATION_SEC=$((DURATION_MIN * 60))

if [ "$DRY_RUN" -eq 0 ] && [ "$(id -u)" -ne 0 ]; then
  echo "Este script necesita permisos de administrador." >&2
  echo "Ejecútalo así: sudo $0 ${DURATION_MIN}" >&2
  exit 1
fi

LOG_FILE="/var/log/ihc-rendimiento-max.log"
STATE_DIR=""
RESTORED=0

log() {
  local msg="[$(date '+%Y-%m-%d %H:%M:%S')] $*"
  echo "$msg"
  if [ "$DRY_RUN" -eq 0 ]; then
    echo "$msg" >> "$LOG_FILE" 2>/dev/null || true
  fi
}

have() { command -v "$1" >/dev/null 2>&1; }

restore_state() {
  [ "$DRY_RUN" -eq 1 ] && return
  [ "$RESTORED" -eq 1 ] && return
  RESTORED=1
  trap - INT TERM EXIT

  log "Restaurando el gestor de energía anterior..."

  if [ -f "$STATE_DIR/profile" ]; then
    local prev_profile
    prev_profile="$(cat "$STATE_DIR/profile")"
    if have powerprofilesctl && [ -n "$prev_profile" ]; then
      powerprofilesctl set "$prev_profile" >/dev/null 2>&1 || true
    fi
  fi

  if [ -f "$STATE_DIR/platform_profile" ]; then
    local prev_platform
    prev_platform="$(cat "$STATE_DIR/platform_profile")"
    if [ -w /sys/firmware/acpi/platform_profile ] && [ -n "$prev_platform" ]; then
      echo "$prev_platform" > /sys/firmware/acpi/platform_profile 2>/dev/null || true
    fi
  fi

  if [ -f "$STATE_DIR/boost" ]; then
    local prev_boost
    prev_boost="$(cat "$STATE_DIR/boost")"
    if [ -w /sys/devices/system/cpu/cpufreq/boost ] && [ -n "$prev_boost" ]; then
      echo "$prev_boost" > /sys/devices/system/cpu/cpufreq/boost 2>/dev/null || true
    fi
  fi

  if [ -f "$STATE_DIR/policies" ]; then
    while read -r policy governor min_freq max_freq; do
      [ -d "$policy" ] || continue
      echo "$min_freq" > "$policy/scaling_min_freq" 2>/dev/null || true
      echo "$max_freq" > "$policy/scaling_max_freq" 2>/dev/null || true
      echo "$governor" > "$policy/scaling_governor" 2>/dev/null || true
    done < "$STATE_DIR/policies"
  fi

  if [ -f "$STATE_DIR/tlp_mode" ]; then
    local tlp_prev
    tlp_prev="$(cat "$STATE_DIR/tlp_mode")"
    if have tlp && [ -n "$tlp_prev" ]; then
      case "$tlp_prev" in
        battery|BAT|bat) tlp bat >/dev/null 2>&1 || true ;;
        AC|ac) tlp ac >/dev/null 2>&1 || true ;;
        *) tlp start >/dev/null 2>&1 || true ;;
      esac
      log "TLP restaurado a modo $tlp_prev."
    fi
  fi

  log "Estado anterior restaurado."
  [ "$DRY_RUN" -eq 0 ] && rm -rf "$STATE_DIR" 2>/dev/null || true
}

cleanup() {
  if [ -n "${SLEEP_PID:-}" ]; then
    kill "$SLEEP_PID" 2>/dev/null || true
  fi
  restore_state
}
trap cleanup INT TERM EXIT

log "Rendimiento máximo durante ${DURATION_MIN} minuto(s)."
log "Equipo: $(hostname)"
if have curl; then
  if curl -fsS --max-time 2 http://localhost:5173/ >/dev/null 2>&1; then
    log "Aplicación detectada en http://localhost:5173/."
  else
    log "Aviso: la aplicación no responde en http://localhost:5173/. Puedes iniciarla igualmente."
  fi
fi

if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN: se usarían estos mecanismos:"
  have powerprofilesctl && log "  - powerprofilesctl set performance"
  have cpupower && log "  - cpupower frequency-set -g performance"
  have tlp && log "  - TLP: forzar modo AC (funciona también con batería, sin cable)"
  log "  - gobernador 'performance' y frecuencia mínima = máxima en cada policy"
  log "  - boost de CPU a 1 y platform_profile a performance (si existen)"
  log "  - restauración automática al terminar ${DURATION_MIN} minuto(s)"
  exit 0
fi

STATE_DIR="$(mktemp -d /run/ihc-rendimiento.XXXXXX)" || { echo "No se pudo crear el estado temporal" >&2; exit 1; }

# Guarda el estado anterior.
for policy in /sys/devices/system/cpu/cpufreq/policy*; do
  [ -d "$policy" ] || continue
  printf '%s %s %s %s\n' \
    "$policy" \
    "$(cat "$policy/scaling_governor" 2>/dev/null || echo schedutil)" \
    "$(cat "$policy/scaling_min_freq" 2>/dev/null || echo 0)" \
    "$(cat "$policy/scaling_max_freq" 2>/dev/null || echo 0)" >> "$STATE_DIR/policies"
done

if [ -r /sys/devices/system/cpu/cpufreq/boost ]; then
  cat /sys/devices/system/cpu/cpufreq/boost > "$STATE_DIR/boost" 2>/dev/null || true
fi
if [ -r /sys/firmware/acpi/platform_profile ]; then
  cat /sys/firmware/acpi/platform_profile > "$STATE_DIR/platform_profile" 2>/dev/null || true
fi
if have powerprofilesctl; then
  powerprofilesctl get > "$STATE_DIR/profile" 2>/dev/null || true
fi
if have tlp; then
  tlp-stat -s 2>/dev/null | awk -F'= ' '/^Mode[[:space:]]*=/{gsub(/^[ \t]+|[ \t]+$/, "", $2); print $2; exit}' > "$STATE_DIR/tlp_mode" 2>/dev/null || true
fi

# Aplica rendimiento máximo.
# En batería, TLP normalmente aplica schedutil/low-power. Forzamos su modo AC
# durante la prueba para no depender del cable, y lo restauramos al terminar.
if have tlp; then
  tlp ac >/dev/null 2>&1 && log "TLP: modo AC forzado (sin necesidad de cable)." || log "TLP: no se pudo forzar modo AC."
fi

if have powerprofilesctl; then
  powerprofilesctl set performance >/dev/null 2>&1 && log "powerprofilesctl: performance" || log "powerprofilesctl no pudo aplicarse."
fi

if have cpupower; then
  cpupower frequency-set -g performance >/dev/null 2>&1 && log "cpupower: gobernador performance" || log "cpupower no pudo aplicarse; se usará sysfs."
fi

for policy in /sys/devices/system/cpu/cpufreq/policy*; do
  [ -d "$policy" ] || continue
  max_freq="$(cat "$policy/cpuinfo_max_freq" 2>/dev/null || cat "$policy/scaling_max_freq" 2>/dev/null || echo '')"
  [ -n "$max_freq" ] || continue
  echo performance > "$policy/scaling_governor" 2>/dev/null || true
  echo "$max_freq" > "$policy/scaling_max_freq" 2>/dev/null || true
  echo "$max_freq" > "$policy/scaling_min_freq" 2>/dev/null || true
  if [ -w "$policy/energy_performance_preference" ]; then
    echo performance > "$policy/energy_performance_preference" 2>/dev/null || true
  fi
done

if [ -w /sys/devices/system/cpu/cpufreq/boost ]; then
  echo 1 > /sys/devices/system/cpu/cpufreq/boost 2>/dev/null || true
fi
if [ -w /sys/firmware/acpi/platform_profile ]; then
  echo performance > /sys/firmware/acpi/platform_profile 2>/dev/null || true
fi

log "Modo máximo activo. Esperando ${DURATION_MIN} minuto(s)..."
sleep "$DURATION_SEC" &
SLEEP_PID=$!
wait "$SLEEP_PID" 2>/dev/null || true

log "Tiempo cumplido."
restore_state
