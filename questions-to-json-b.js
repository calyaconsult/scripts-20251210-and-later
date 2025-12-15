/*
  Wird von compile-questions-list.sh aufgerufen
*/
const fs = require('fs');
const path = require('path');

function parseQuestionsFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split(/\r?\n/);

  const result = {};
  let currentPath = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue; // skip empty lines

    // Check if line is a path (starts with ./ or / or similar)
    // A simple heuristic: if line contains no colon, treat as path
    if (!trimmed.includes(':')) {
      currentPath = trimmed;
      if (!result[currentPath]) {
        result[currentPath] = {};
      }
    } else {
      // line is like: filename: Q: some text
      // parse filename and question text
      const match = trimmed.match(/^([^:]+):[^:]+:(.+)$/);
      if (match && currentPath) {
        const filename = match[1].trim();
        const question = match[2].trim();
        if (typeof result[currentPath][filename] === "undefined") {
          result[currentPath][filename] = question;
        } else {
          // skip
        }
      } else {
        // line format unexpected, you can handle errors here if needed
        console.warn(`Skipping invalid line: ${line}`);
      }
    }
  }

  return result;
}

// Example usage:
// old version: const parsed = parseQuestionsFile('questions.txt');
const parsed = parseQuestionsFile('all-questions.txt');
console.log(JSON.stringify(parsed, null, 2));
