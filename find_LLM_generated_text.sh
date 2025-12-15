find . -type f -not -path '*odul*' -name '*laude*' > LLM-generated.txt
find . -type f -not -path '*odul*' -name '*tgpt*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*tGPT*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*istral*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*eepseek*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*eepSeek*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*qwen*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*Qwen*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*erplex*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*iniMa*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*inima*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*imi*' >> LLM-generated.txt
find . -type f -not -path '*odul*' -name '*rena*' >> LLM-generated.txt
cat LLM-generated.txt | sort | uniq | grep '\.html' | sed 's/^\(.*\)$/<li><a href="\1">\1<\/a><\/li>/' > LLM-generated-sorted.html
cat LLM-generated.txt | sort | uniq | grep '\.txt' | sed 's/^\(.*\)$/<li><a href="\1">\1<\/a><\/li>/' >> LLM-generated-sorted.html
cat LLM-generated.txt | sort | uniq | grep '\.md' | sed 's/^\(.*\)$/<li><a href="\1">\1<\/a><\/li>/' >> LLM-generated-sorted.html
