#!/usr/bin/env sh
set -eu
if ! command -v mvn >/dev/null 2>&1; then
  echo "Maven was not found. Import the project into Eclipse using Maven Existing Projects, or install Maven and add it to PATH." >&2
  exit 1
fi
exec mvn spring-boot:run
