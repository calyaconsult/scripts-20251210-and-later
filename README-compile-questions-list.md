# Question Extraction and JSON Conversion Script

This project provides a Bash script for collecting the first question from various text files across multiple project directories and converting them into a structured JSON file.

## Overview

The script scans a predefined set of directories for `.txt` files and extracts **one question per file**, where a question is defined as a line starting with:

- `Q: `
- `**Q:** `

For each directory, the extracted questions are saved locally as `questions.txt`. All these results are then merged into a single file, `all-questions.txt`. Finally, a Node.js script (`questions-to-json-b.js`) converts the combined data into a final JSON file, `questions.json`.

## Features

- Searches multiple directories automatically.
- Extracts only the **first** matching question per text file.
- Saves per-directory results and a global combined list.
- Converts the final list into JSON using Node.js.
- Cleans up formatting with `sed`.

## Output Files

| File | Description |
|------|-------------|
| `DIR/questions.txt` | Extracted questions for each directory. |
| `all-questions.txt` | Unified list of all extracted questions. |
| `questions.json` | Final structured JSON output. |

## Search Pattern

The script looks for the following question formats:

Q: <text>
**Q:** <text>

Matches are case-sensitive and limited to **one per file**.

## Requirements

- Bash shell
- `grep`, `sed`
- Node.js
- The `questions-to-json-b.js` script (must produce JSON on stdout)

## How It Works (Step-by-Step)

1. A list of directories is defined inside the script.
2. For each directory:
   - `grep` searches all `.txt` files.
   - The first matching question in each file is collected.
   - Results are written to `/path/to/dir/questions.txt`.
   - Both the file path and its contents are appended to `all-questions.txt`.
3. The Node.js script is run to convert the merged data into JSON.
4. `sed` cleans up formatting (removing unwanted `**` markers).

## Customization

- Add or remove directories in the `DIRS=( ... )` array.
- Adjust the regex in the `grep` command to detect additional question formats.
- Modify the Node.js converter for different JSON structures.

## License

Unlicensed / Personal utility script. Use freely.
