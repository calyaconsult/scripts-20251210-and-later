function parseLsL(output) {
  console.log('Doesn't work correctly with German date format.');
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
      // Fallback: try to parse lines with spaces in filename (common with spaces or special chars)
      // This is a simplified fallback - very complex filenames may still fail
      const parts = line.trim().split(/\s+/);
      if (parts.length < 8) continue; // not enough parts

      const permissions = parts[0];
      const hardLinks = parts[1];
      const owner = parts[2];
      const group = parts[3];
      const size = parts[4];
      const month = parts[5];
      const day = parts[6];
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

// Example usage:
const lsOutput = `
-rw-r--r-- 1 mike users     7274  3. Dez 05:31 ./changed-files.html
-rw-r--r-- 1 mike users     3007  3. Nov 05:32 ./changed-files-Nov.html
-rw-r--r-- 1 mike users     6576  3. Okt 07:14 ./changed-files-october25.html
-rw-r--r-- 1 mike users      585  2. Nov 06:50 ./changed-files.txt
-rw-r--r-- 1 mike users     6057  9. Nov 06:21 ./cleaned-up-b.js
-rw-r--r-- 1 mike users   997291 12. Dez 05:10 ./EZB-Eurokurs.html
-rw-r--r-- 1 mike users      493 12. Dez 05:10 ./EZB-latest-EURCHF.js
-rwxr-xr-x 1 mike users     6710 30. Okt 10:36 ./file_keyword_search-a.sh
-rw-r--r-- 1 mike users     9178 12. Nov 04:50 ./filelist-2025-11-12.json
-rw-r--r-- 1 mike users    11109 13. Nov 04:50 ./filelist-2025-11-13.json
`;

const parsed = parseLsL(lsOutput);
console.log(JSON.stringify(parsed, null, 2));
