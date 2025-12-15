import re
from datetime import datetime

# The raw data string provided
raw_data = """
ls -lt ./mtg/Phoenix_Work_in_Progress/ccch_Development/ | head -n4
-rw-r--r-- 1 mike users 4531 11. Sep 18:12 CSV-Sortable-Table-Script-Function-Decomposition-Claude.txt
-rw-r--r-- 1 mike users 8576 14. Dez 05:51 Showcase_ Traffic Dashboard - Data Dezember 2025.json
-rw-r--r-- 1 mike users 3827 30. Jul 18:46 md-to-html-template.html

ls -lt ./mtg/current-project/txt/ | head -n4
-rw-r--r-- 1 mike users   16980 14. Dez 11:37 md-to-html-template.html
-rw-r--r-- 1 mike users    4489 14. Dez 06:12 IM-Santa-DVD-Lmarena.txt

ls -lt ./mtg/current-project/scenario/ | head -n4
-rw-r--r-- 1 mike users     3026 17. Aug 19:49 md-to-html-template.html
-rw-r--r-- 1 mike users     9537  6. Aug 06:32 Fall-of-America-Claude.txt

ls -lt ./mtg/BD/generated-html/md-to-html/Files-DESKTOP_58RLN54_20240521/  | head -n4
-rw-r--r-- 1 mike users  2820 21. Mai 2024  md-to-html-template.html
-rw-r--r-- 1 mike users  4363 21. Mai 2024  backup-log-20240521.txt

ls -lt ./mtg/BD/generated-html/md-to-html/ | head -n4
-rw-r--r-- 1 mike users 18185 11. Nov 2024  Property-Evaluation.txt
-rw-r--r-- 1 mike users  8180 18. Aug 08:15 md-to-html-template.html

ls -lt ./mtg/BD/txt/ | head -n4
-rw-r--r-- 1 mike users   11009 14. Dez 11:32 md-to-html-template.html
-rw-r--r-- 1 mike users    8434 14. Dez 09:43 The-Year-In-Review-2025-2-ChatGPT.txt
"""

MONTH_MAP = {
    'Jan': 1, 'Feb': 2, 'Mär': 3, 'Apr': 4, 'Mai': 5, 'Jun': 6,
    'Jul': 7, 'Aug': 8, 'Sep': 9, 'Okt': 10, 'Nov': 11, 'Dez': 12
}

CURRENT_YEAR = 2025 

def parse_date_to_timestamp(day_str, month_str, time_or_year_str):
    day = int(day_str.replace('.', ''))
    month = MONTH_MAP.get(month_str, 1)
    
    if ':' in time_or_year_str:
        year = CURRENT_YEAR
        hour, minute = map(int, time_or_year_str.split(':'))
    else:
        year = int(time_or_year_str)
        hour, minute = 0, 0
        
    dt = datetime(year, month, day, hour, minute)
    return dt.timestamp()

def format_duration(seconds):
    """
    Converts seconds into a readable string: 'Xd Xh Xm Xs'
    """
    seconds = int(abs(seconds))
    days, seconds = divmod(seconds, 86400)
    hours, seconds = divmod(seconds, 3600)
    minutes, seconds = divmod(seconds, 60)
    
    parts = []
    if days > 0: parts.append(f"{days}d")
    if hours > 0: parts.append(f"{hours}h")
    if minutes > 0: parts.append(f"{minutes}m")
    # Always show seconds, even if 0, if it's the only unit
    if seconds > 0 or not parts: parts.append(f"{seconds}s")
    
    return " ".join(parts)

def analyze_directories(data):
    paths_data = {}
    current_path = None
    
    lines = data.strip().split('\n')
    
    for line in lines:
        line = line.strip()
        if not line: continue
            
        if line.startswith('ls -lt'):
            match = re.search(r'ls -lt (.*) \|', line)
            if match:
                current_path = match.group(1).strip()
                paths_data[current_path] = {'template': None, 'txt': None}
            continue
            
        if current_path:
            file_match = re.search(r'\d+\s+(\d+\.)\s+(\w+)\s+(\d{2}:\d{2}|\d{4})\s+(.*)', line)
            
            if file_match:
                day_part = file_match.group(1)
                month_part = file_match.group(2)
                time_year_part = file_match.group(3)
                filename = file_match.group(4)
                
                timestamp = parse_date_to_timestamp(day_part, month_part, time_year_part)
                
                if filename == 'md-to-html-template.html':
                    paths_data[current_path]['template'] = timestamp
                
                elif filename.endswith('.txt') and paths_data[current_path]['txt'] is None:
                    paths_data[current_path]['txt'] = timestamp
                    paths_data[current_path]['txt_name'] = filename

    return paths_data

def print_report(paths_data):
    # Increased column width for DETAILS to fit the new text format
    print(f"{'DIRECTORY':<60} | {'STATUS':<30} | {'DETAILS'}")
    print("-" * 130)
    
    for path, data in paths_data.items():
        template_ts = data.get('template')
        txt_ts = data.get('txt')
        
        status = []
        details = ""
        
        if template_ts: status.append("HTML found")
        else: status.append("NO HTML")
            
        if txt_ts: status.append("TXT found")
        else: status.append("NO TXT")
            
        status_str = ", ".join(status)
        
        if template_ts and txt_ts:
            diff = txt_ts - template_ts
            readable_diff = format_duration(diff)
            
            if diff > 0:
                details = f"TXT is newer by {readable_diff}"
            elif diff < 0:
                details = f"HTML is newer by {readable_diff}"
            else:
                details = "Timestamps are identical"
        elif template_ts:
            details = "Waiting for content (.txt)"
        elif txt_ts:
            details = "Missing template"
            
        print(f"{path:<60} | {status_str:<30} | {details}")

# Run the script
processed_data = analyze_directories(raw_data)
print_report(processed_data)
