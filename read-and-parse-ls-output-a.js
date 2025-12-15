#!/usr/bin/env node

// parseLsL function
function parseLsL(output) {
  const lines = output.trim().split('\n');
  const result = [];

  // Skip the "total" line if present (first line often starts with "total")
  const dataLines = lines[0].startsWith('total') ? lines.slice(1) : lines;

  for (const line of dataLines) {
    if (!line.trim()) continue; // skip empty lines

    // Regular expression to parse ls -l format
    // Format: permissions links owner group size month day time/year name
    const regex = /^([dl\-rwxsStT]{10})\s+(\d+)\s+(\S+)\s+(\S+)\s+(\d+)\s+(\w{3})\s+(\d{1,2})\s+(\d{2}:\d{2}|\d{4})\s+(.+)$/;
    const match = line.match(regex);

    if (!match) {
      // Fallback: try to parse lines with spaces in filename
      const parts = line.trim().split(/\s+/);
      if (parts.length < 8) continue; // not enough parts

      const permissions = parts[0];
      const hardLinks = parts[1];
      const owner = parts[2];
      const group = parts[3];
      const size = parts[4];
      const month = parts[6];
      const day = parts[5];
      const timeOrYear = parts[7];
      const filename = parts.slice(8).join(' ');

      result.push({
        permissions,
        type: permissions[0],
        hardLinks: parseInt(hardLinks),
        owner,
        group,
        size: parseInt(size),
        month,
        day: parseInt(day),
        timeOrYear,
        filename,
        isDirectory: permissions[0] === 'd',
        isLink: permissions[0] === 'l',
        isFile: permissions[0] === '-',
      });
      continue;
    }

    const [
      ,
      permissions,
      hardLinks,
      owner,
      group,
      size,
      month,
      day,
      timeOrYear,
      filename
    ] = match;

    // Detect if it's a symbolic link and extract target
    let name = filename;
    let linkTarget = null;
    if (permissions[0] === 'l') {
      const arrowIndex = filename.indexOf(' -> ');
      if (arrowIndex !== -1) {
        name = filename.substring(0, arrowIndex);
        linkTarget = filename.substring(arrowIndex + 4);
      }
    }

    result.push({
      permissions,
      type: permissions[0],
      hardLinks: parseInt(hardLinks),
      owner,
      group,
      size: parseInt(size),
      month,
      day: parseInt(day),
      timeOrYear,
      filename: name,
      linkTarget: linkTarget || undefined,
      isDirectory: permissions[0] === 'd',
      isLink: permissions[0] === 'l',
      isFile: permissions[0] === '-',
      isSocket: permissions[0] === 's',
      isFifo: permissions[0] === 'p',
      isBlockDevice: permissions[0] === 'b',
      isCharDevice: permissions[0] === 'c',
    });
  }

  return result;
}

// Main script - read from stdin
async function main() {
  console.log("Example call:");
  console.log("find . -type f -newermt 2025-01-01 -not -path '*odul*' -not -path '*.git*' -not -path '*filelists*' -name '*empla*' -print0 | xargs -0 ls -l | node read-and-parse-ls-output-a.js > mtg/filelists/files-2025-12-1.json");
  const readline = require('readline');
  
  // Create readline interface for stdin
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });

  // Collect all input lines
  let inputLines = [];
  
  rl.on('line', (line) => {
    inputLines.push(line);
  });

  rl.on('close', () => {
    // Join all lines and parse
    const lsOutput = inputLines.join('\n');
    
    if (!lsOutput.trim()) {
      console.error('Error: No input received');
      process.exit(1);
    }

    try {
      const parsed = parseLsL(lsOutput);
      
      // Output as JSON with pretty formatting
      console.log(JSON.stringify(parsed, null, 2));
      
      // Optional: Add summary at the end (to stderr so it doesn't interfere with JSON output)
      const summary = {
        total: parsed.length,
        files: parsed.filter(item => item.isFile).length,
        directories: parsed.filter(item => item.isDirectory).length,
        links: parsed.filter(item => item.isLink).length,
      };
      console.error('\nSummary:', summary);
      
    } catch (error) {
      console.error('Error parsing ls output:', error.message);
      process.exit(1);
    }
  });
}

// Run the main function
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
