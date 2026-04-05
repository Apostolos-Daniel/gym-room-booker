#!/usr/bin/env bash
# Purges the Notion content cache so the site re-fetches rooms and opening
# hours on the next request.
#
# Usage:
#   ./scripts/revalidate-notion.sh                        # defaults to http://localhost:3000
#   ./scripts/revalidate-notion.sh https://yoursite.com  # production

set -euo pipefail

SITE_URL="${1:-http://localhost:3000}"
ENV_FILE="$(dirname "$0")/../.env.local"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Error: .env.local not found at $ENV_FILE" >&2
  exit 1
fi

SECRET=$(grep -E '^NOTION_REVALIDATE_SECRET=' "$ENV_FILE" | cut -d '=' -f2- | tr -d '"' | tr -d "'")

if [[ -z "$SECRET" ]]; then
  echo "Error: NOTION_REVALIDATE_SECRET not set in .env.local" >&2
  exit 1
fi

echo "Revalidating Notion cache at $SITE_URL ..."

BODY_FILE=$(mktemp)
HTTP_CODE=$(curl -s -o "$BODY_FILE" -w "%{http_code}" -X POST "$SITE_URL/api/revalidate" \
  -H "x-revalidate-secret: $SECRET")
BODY=$(cat "$BODY_FILE")
rm -f "$BODY_FILE"

if [[ "$HTTP_CODE" == "200" ]]; then
  echo "Done. $BODY"
else
  echo "Failed (HTTP $HTTP_CODE): $BODY" >&2
  exit 1
fi
