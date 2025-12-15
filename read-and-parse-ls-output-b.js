/**
 * ls_parser.js
 * Reads ls -l output from STDIN and parses it into JSON.
 * 
 * Usage example:
 * ls -l | node ls_parser.js
 * wit `find`:
 * find . -type f -newermt 2025-08-19 -not -path '*odul*' -not -path '*.git*' -not -path '*filelists*' -not -name '*.jpg' -print0 | xargs -0 ls -l | node read-and-parse-ls-output-b.js > mtg/filelists/files-since-august-19-b.json
 *
 */

function parseLsL(output) {
  const lines = output.trim().split('\n');
  const result = [];

  // Skip the "total" line if present (first line often starts with "total")
  const dataLines = lines[0] && lines[0].startsWith('total') ? lines.slice(1) : lines;

  for (const line of dataLines) {
    if (!line.trim()) continue; // skip empty lines

    // Regular expression to parse ls -l format
    // Format: permissions links owner group size month day time/year name
    // This regex is highly optimized for the standard output format
    // const regex = /^([dl\-rwxsStT]{10})\s+(\d+)\s+(\S+)\s+(\S+)\s+(\d+)\s+(\w{3})\s+(\s*\d{1,2})\s+(\d{2}:\d{2}|\d{4})\s+(.+)$/;
    const regex = /^([dl\-][rwx\-]{9})\s+(\d+)\s+(\w+)\s+(\w+)\s+(\d+)\s+(\d{1,2}\.)\s+(Jan|Feb|Mär|Apr|Mai|Jun|Jul|Aug|Sep|Okt|Nov|Dez)\s+(\d{2}:\d{2})\s+(.*)$/;
    const match = line.match(regex);

    if (!match) {
      // Fallback/Simpler parsing for tricky filenames or non-standard locales
      const parts = line.trim().split(/\s+/);
      if (parts.length < 9) continue; 

      const [permissions, hardLinks, owner, group, size, day, month, timeOrYear, ...filenameParts] = parts;
      console.log(parts);
      const filename = filenameParts.join(' ');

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
    let name = filename.trim();
    let linkTarget = null;
    if (permissions[0] === 'l') {
      const arrowIndex = name.indexOf(' -> ');
      if (arrowIndex !== -1) {
        linkTarget = name.substring(arrowIndex + 4);
        name = name.substring(0, arrowIndex);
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
      day: parseInt(day.trim()),
      timeOrYear,
      filename: name,
      linkTarget: linkTarget || undefined,
      isDirectory: permissions[0] === 'd',
      isLink: permissions[0] === 'l',
      isFile: permissions[0] === '-',
      // Add other file types for completeness
      isSocket: permissions[0] === 's',
      isFifo: permissions[0] === 'p',
    });
  }

  return result;
}

// --- Node.js Standard Input Handler ---

let inputData = '';

// Set encoding to handle text data correctly
process.stdin.setEncoding('utf8');

// Collect data chunks from stdin
process.stdin.on('data', (chunk) => {
  inputData += chunk;
});

// Once all data is received, process it and output JSON
process.stdin.on('end', () => {
  try {
    const parsedOutput = parseLsL(inputData);
    console.log(JSON.stringify(parsedOutput, null, 2));
  } catch (error) {
    console.error("Error parsing input:", error.message);
    process.exit(1);
  }
});
