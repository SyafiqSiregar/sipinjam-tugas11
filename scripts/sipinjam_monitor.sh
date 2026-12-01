#!/usr/bin/env bash
# Script pemantauan sederhana untuk instance Linux AWS EC2 (SIPINJAM)

set -euo pipefail

LOG_FILE="/tmp/sipinjam_health.log"
API_URL="${1:-http://127.0.0.1:8000/health}"
TIMESTAMP="$(date '+%Y-%m-%d %H:%M:%S %Z')"

{
  echo "========================================="
  echo "SIPINJAM EC2 Health Check: $TIMESTAMP"
  echo "Hostname : $(hostname)"
  echo "OS       : $(grep '^PRETTY_NAME=' /etc/os-release | cut -d= -f2 | tr -d '\"')"
  echo "Uptime   : $(uptime -p)"
  echo "Disk (/) : $(df -h / | awk 'NR==2 {print $3 \" / \" $2 \" (\" $5 \" terpakai)\"}')"
  echo "Memory   : $(free -m | awk '/Mem:/ {print $3 \" MB / \" $2 \" MB\"}')"
  if command -v curl >/dev/null 2>&1 && curl -fsS --max-time 2 "$API_URL" >/dev/null 2>&1; then
    echo "API      : AKTIF ($API_URL)"
  else
    echo "API      : BELUM BERJALAN ($API_URL)"
  fi
} | tee -a "$LOG_FILE"
