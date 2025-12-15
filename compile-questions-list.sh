#!/bin/bash

BASE="/home/mike/public_html/mtg"

# List directories to search
DIRS=(
  "$BASE/BD/generated-html/md-to-html/Files-DESKTOP_58RLN54_20240521"
  "$BASE/BD/generated-html/md-to-html"
  "$BASE/BD/txt"
  "$BASE/current-project/scenario"
  "$BASE/current-project/generated-html/BSK"
  "$BASE/current-project/txt/bkp"
  "$BASE/current-project/txt"
)

# Start fresh
> all-questions.txt

# Extract questions from each directory
for d in "${DIRS[@]}"; do
    outfile="$d/questions.txt"

    # Extract one matching question per file
    grep -E -m 1 -I -H '^Q: |^\*\*Q:\*\* ' "$d"/*.txt > "$outfile"

    # Append marker + file to master file
    echo "$outfile" >> all-questions.txt
    cat "$outfile" >> all-questions.txt
done

# Convert to JSON
node "$BASE/questions-to-json-b.js" > questions.json

# Cleanup formatting
sed -i 's/"\*\* /"/g' questions.json
