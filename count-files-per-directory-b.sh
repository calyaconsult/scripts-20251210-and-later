#!/usr/bin/env bash
#
# count_ext.sh
#
# Usage:  ./count_ext.sh [path] [extension]
#
#   path       - directory to start the search (default: current dir)
#   extension  - file extension to count (default: html)
#
# The script ignores any 'node_modules' or '.git' sub‑directories it
# encounters, so you get a fast count without traversing those large
# trees.

set -euo pipefail

# ----- defaults -------------------------------------------------
start_dir="${1:-.}"                # first argument or current dir
ext="${2:-html}"                   # second argument or 'html'

# Normalise the extension: ensure it starts with a dot and is lower case
if [[ $ext != .* ]]; then
    ext=".$ext"
fi
ext_pattern=$(printf '%s' "$ext" | tr '[:upper:]' '[:lower:]')

# ----- find command ---------------------------------------------
# -type f          : only regular files
# -name "*$ext"    : match the extension (case‑insensitive)
# -prune           : stop find from descending into excluded dirs
# -o -print        : print the found files
count=$(find "$start_dir" \
        \( -name node_modules -o -name .git \) -prune -o \
        -type f -iname "*$ext_pattern" -print | wc -l)

# ----- output -------------------------------------------------
printf "Found %d file(s) with extension '%s' under '%s'\n" \
       "$count" "$ext" "$start_dir"
