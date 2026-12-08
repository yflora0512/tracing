#!/bin/zsh
cd "$(dirname "$0")"
npx vite build || exit 1
(sleep 1; open http://localhost:4124/) &
npx vite preview --port 4124
