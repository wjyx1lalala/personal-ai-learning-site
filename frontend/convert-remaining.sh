#!/bin/bash
# 这个脚本可以帮助转换剩余的 .js/.jsx 文件
# 由于文件较多，建议手动转换或使用工具批量处理

echo "剩余需要转换的文件："
find src -name "*.jsx" -o -name "*.js" | grep -v node_modules | sort
