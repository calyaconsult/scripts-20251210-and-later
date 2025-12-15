#!/bin/bash

# Check if an extension argument is provided
if [ $# -ne 1 ]; then
    echo "Usage: $0 <extension>"
    exit 1
fi

# Normalize the extension to handle cases where a leading dot is included or not
extension="$1"
clean_ext="${extension#.}"  # Removes a leading dot if present
pattern="*.$clean_ext"       # Construct the glob pattern (e.g., *.html)

# Use 'find' to locate files, skipping 'node_modules' and '.git' directories
# -prune skips the directory and prevents further descent into it
count=$(find . \
    \( -type d -name "node_modules" -o -type d -name ".git" \) -prune \
    -o \
    -type f -name "$pattern" -print \
    | wc -l)

# Output the result
echo "Number of files with extension '$extension': $count"
