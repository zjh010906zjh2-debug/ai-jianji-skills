# 字幕断句（手工定断点，绝不拆词）：把逐句稿（ASR 原文写法，用 | 分隔）对到 cut.json 的字级时间上
# usage: python3 split_lines.py <cut.json> <lines_raw.txt> <out lines.json>
#   lines_raw.txt：一行一句 / 或用 | 分隔；写 ASR 原文（含错字），显示用的改字放 FIX 表
import json, sys
FIX = [('峰', '锋'), ('读对', '赌对')]  # ASR 错字 → 正确写法，按每期改
cut = json.load(open(sys.argv[1])); W = cut['words']
raw = [x.strip() for x in open(sys.argv[2], encoding='utf-8').read().replace('\n', '|').split('|') if x.strip()]
chars = []; own = []
for i, w in enumerate(W):
    for c in w['t']: chars.append(c); own.append(i)
s = ''.join(chars); pos = 0; out = []
for r in raw:
    j = s.find(r, pos)
    if j < 0: sys.exit(f'对不上：{r}  （附近是：{s[pos:pos + 30]}）')
    a, b = own[j], own[j + len(r) - 1]; pos = j + len(r)
    t = r
    for x, y in FIX: t = t.replace(x, y)
    out.append({'text': t, 's': W[a]['s'], 'e': W[b]['e']})
json.dump({'lines': out, 'end': cut['end'], 'edl': cut['edl']}, open(sys.argv[3], 'w'), ensure_ascii=False)
for i, l in enumerate(out): print(i, f"{l['s']:.2f}-{l['e']:.2f}", l['text'])
