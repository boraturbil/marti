# 3. parti havuzlarını yeniden üretir: v3/ içinden  bash rev/new200/yayimla3.sh
for f in tools/harvest/out/raw_*.json; do id=$(basename $f .json); id=${id#raw_}; grep -q "^\['$id'" rev/new200/bagla3.js || continue
 node tools/harvest/50_merge.js --only $id >/dev/null && node tools/harvest/60_emit.js --only $id >/dev/null || echo "HATA $id"; done
git checkout -q -- tools/harvest/out/*.md; node tools/harvest/61_bilinirlik.js | tail -1; node tools/gen_pool_registry.js | tail -1
