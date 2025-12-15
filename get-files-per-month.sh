MONTHNAME="december"
YEAR="2025"
MONTHBEGIN="2025-10-01"
NEXTMONTHBEGIN="2025-11-01"
OUTFILE="/home/mike/public_html/mtg/filelists/files-${MONTHNAME}-${YEAR}.frag.html"
find . -type f -name '*.html' -newermt $MONTHBEGIN -not -newermt $NEXTMONTHBEGIN -print0 | xargs -0 ls -l  | sed -E 's/^.*\.\/((mtg|Surface)?.*)$/<li><a href="\/\1">\1<\/a><\/li>/' > $OUTFILE
echo "HTML written to ${OUTFILE}"
