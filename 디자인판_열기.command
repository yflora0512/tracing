#!/bin/zsh
cd "$(dirname "$0")"
# 이미 켜져 있으면 창만 연다
if curl -s -o /dev/null -m 2 http://localhost:4124/; then
  open "http://localhost:4124/#/design"
  exit 0
fi
npx vite build || exit 1
(sleep 2; open "http://localhost:4124/#/design") &
npx vite preview --port 4124 --strictPort
