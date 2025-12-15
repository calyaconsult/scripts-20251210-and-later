function parseLsL(lsOutput) {
    console.log("Doesn't work with German date format.");
    // Split input into lines, filter out empty lines and the "total X" header
    const lines = lsOutput.split('\n')
        .map(line => line.trimEnd())
        .filter(line => line && !line.startsWith('total '));

    // Regex pattern to match standard `ls -l` line structure
    const lsLRegex = /^([-bcdlpSsDgTt][rwxst-]{9})\s+(\d+)\s+(\S+)\s+(\S+)\s+(\d+)\s+(\w{3})\s+(\d{1,2})\s+(\d{2}:\d{2}|\d{4})\s+(.*)$/;

    // Map 3-letter month abbreviations to 0-indexed month numbers
    const monthMap = {
        Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
        Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
    };

    return lines.map(line => {
        const match = line.match(lsLRegex);
        if (!match) {
            return { error: 'Could not parse line', rawLine: line };
        }

        // Extract matched groups
        const [
            , permissions, linksStr, owner, group, sizeStr,
            monthStr, dayStr, timeOrYear, namePart
        ] = match;

        // Parse numeric fields
        const links = parseInt(linksStr, 10);
        const sizeBytes = parseInt(sizeStr, 10);
        const day = parseInt(dayStr, 10);

        // Handle date parsing (handles both time for recent files and year for older files)
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        let year, hours, minutes;

        if (timeOrYear.includes(':')) {
            // Recent file: date includes time (HH:MM)
            [hours, minutes] = timeOrYear.split(':').map(Number);
            const fileMonth = monthMap[monthStr];
            // Adjust year if file month is later than current month (previous year)
            year = fileMonth > currentMonth ? currentYear - 1 : currentYear;
        } else {
            // Older file: date includes year instead of time
            year = parseInt(timeOrYear, 10);
            hours = 0;
            minutes = 0;
        }

        const fileMonth = monthMap[monthStr];
        if (fileMonth === undefined) {
            return { error: 'Invalid month format', rawLine: line, month: monthStr };
        }

        // Create standardized date object
        const modifiedDate = new Date(year, fileMonth, day, hours, minutes);

        // Handle symbolic links (split name and target)
        let name, target;
        if (permissions.startsWith('l')) {
            const linkParts = namePart.split(/\s+->\s+/);
            name = linkParts[0];
            target = linkParts[1] || null;
        } else {
            name = namePart;
            target = null;
        }

        // Extract file type from permissions string
        const fileType = permissions[0];

        // Break down permissions into readable structure
        const permissionsDetails = {
            owner: {
                read: permissions[1] === 'r',
                write: permissions[2] === 'w',
                execute: permissions[3] === 'x',
                setuid: permissions[3] === 's' || permissions[3] === 'S'
            },
            group: {
                read: permissions[4] === 'r',
                write: permissions[5] === 'w',
                execute: permissions[6] === 'x',
                setgid: permissions[6] === 's' || permissions[6] === 'S'
            },
            others: {
                read: permissions[7] === 'r',
                write: permissions[8] === 'w',
                execute: permissions[9] === 'x',
                sticky: permissions[9] === 't' || permissions[9] === 'T'
            }
        };

        return {
            fileType,
            permissions,
            permissionsDetails,
            links,
            owner,
            group,
            sizeBytes,
            modifiedDate: modifiedDate.toISOString(),
            name,
            target
        };
    });
}
const lsOut = `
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
console.log(parseLsL(lsOut));
