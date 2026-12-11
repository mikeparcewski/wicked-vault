#!/usr/bin/env bash
# Real CLI coverage for independence from Crew's authentication profile.
set -euo pipefail
node "$(dirname "${BASH_SOURCE[0]}")/runtime-profile.mjs"
