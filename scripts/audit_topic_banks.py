#!/usr/bin/env python3
"""
Kiểm định chất lượng sư phạm tự động cho 6 ngân hàng chuyên đề chính (CĐ 1–6)
theo chuẩn mục 5.5 của PROJECT_CONTEXT.md.
Hỗ trợ cờ: --only molecular,inheritance (kiểm tra từng đợt) hoặc mặc định toàn bộ 6 chuyên đề.
"""
import os, re, sys, argparse
from collections import Counter

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODS = [
    ('molecular',   ['js/modules/molecular/molecular-data.js',     'js/modules/molecular/molecular-extra.js']),
    ('inheritance', ['js/modules/inheritance/inheritance-data.js', 'js/modules/inheritance/inheritance-extra.js']),
    ('population',  ['js/modules/population/population-data.js',   'js/modules/population/population-extra.js']),
    ('pedigree',    ['js/modules/pedigree/pedigrees.js',           'js/modules/pedigree/pedigree-extra.js']),
    ('evolution',   ['js/modules/evolution/evolution-data.js',     'js/modules/evolution/evolution-extra.js']),
    ('ecology',     ['js/modules/ecology/ecology-data.js',         'js/modules/ecology/ecology-extra.js']),
]

def unesc(s):
    return s.replace("\\'", "'").replace('\\\\', '\\')

def extract_mcqs(txt):
    out = []
    seen_spans = []
    # Pattern 1: M(id, scope, question, [opts], ans, ...)
    for m in re.finditer(r"""\bM\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'((?:\\'|[^'])*)'\s*,\s*\[(.*?)\]\s*,\s*(\d+)\s*,""", txt, re.S):
        opts = [unesc(x.group(1)) for x in re.finditer(r"'((?:\\'|[^'])*)'", m.group(4))]
        if len(opts) == 4:
            out.append((m.group(1), unesc(m.group(3)), opts, int(m.group(5))))
            seen_spans.append((m.start(), m.end()))
    # Pattern 2: M(id, question, [opts], ans, ...) — used by pedigree-extra.js
    for m in re.finditer(r"""\bM\(\s*'([^']+)'\s*,\s*'((?:\\'|[^'])*)'\s*,\s*\[(.*?)\]\s*,\s*(\d+)\s*,""", txt, re.S):
        if any(s <= m.start() < e for s, e in seen_spans):
            continue
        opts = [unesc(x.group(1)) for x in re.finditer(r"'((?:\\'|[^'])*)'", m.group(3))]
        if len(opts) == 4:
            out.append((m.group(1), unesc(m.group(2)), opts, int(m.group(4))))
            seen_spans.append((m.start(), m.end()))
    # Pattern 3: { id: '...', type: 'mcq', question: '...', options: [...], answer: N }
    for m in re.finditer(r"""id\s*:\s*'([^']+)'[^{}]*?type\s*:\s*'mcq'[^{}]*?question\s*:\s*'((?:\\'|[^'])*)'[^{}]*?options\s*:\s*\[(.*?)\][^{}]*?answer\s*:\s*(\d+)""", txt, re.S):
        opts = [unesc(x.group(1)) for x in re.finditer(r"'((?:\\'|[^'])*)'", m.group(3))]
        if len(opts) == 4:
            out.append((m.group(1), unesc(m.group(2)), opts, int(m.group(4))))
            seen_spans.append((m.start(), m.end()))
    # Pattern 4: { type: 'mcq', question: '...', options: [...], answer: N } (no id, used by pedigrees.js)
    for m in re.finditer(r"""type\s*:\s*'mcq'\s*,\s*question\s*:\s*'((?:\\'|[^'])*)'\s*,\s*options\s*:\s*\[(.*?)\]\s*,\s*answer\s*:\s*(\d+)""", txt, re.S):
        if any(s <= m.start() < e for s, e in seen_spans):
            continue
        opts = [unesc(x.group(1)) for x in re.finditer(r"'((?:\\'|[^'])*)'", m.group(2))]
        if len(opts) == 4:
            out.append(('(anon)', unesc(m.group(1)), opts, int(m.group(3))))
    return out

def extract_tfs(txt):
    t_cnt = f_cnt = 0
    pats = Counter()
    for pat in (r"""\bTF\(\s*'[^']+'(.*?)\]\s*\)""", r"""type\s*:\s*'tf'.*?statements\s*:\s*\[(.*?)\]"""):
        for m in re.finditer(pat, txt, re.S):
            vals = re.findall(r"""answer\s*:\s*(true|false)""", m.group(1))
            if len(vals) == 4:
                t = vals.count('true'); f = vals.count('false')
                t_cnt += t; f_cnt += f
                pats[f'{t}Đ-{f}S'] += 1
    return t_cnt, f_cnt, pats

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='', help='Comma-separated topic names')
    args = ap.parse_args()
    allow = set(x.strip() for x in args.only.split(',') if x.strip())

    print(f'{"TOPIC":12s} | {"MCQ":>4s} | {"A/B/C/D":19s} | {"LONG%":>6s} | {"SEV":>3s} | {"TF Đ/S":14s} | {"1Đ-3S":>5s} | {"kỹ":>2s} | STATUS')
    print('-' * 102)
    overall_fail = False
    for name, files in MODS:
        if allow and name not in allow:
            continue
        txt = '\n'.join(open(os.path.join(BASE, rel), encoding='utf-8').read() for rel in files if os.path.exists(os.path.join(BASE, rel)))
        mcqs = extract_mcqs(txt)
        ans_d = Counter()
        long_c = sev_c = 0
        for qid, q, opts, ans in mcqs:
            ans_d[ans] += 1
            lens = [len(o) for o in opts]
            alen = lens[ans]
            other = [lens[j] for j in range(4) if j != ans]
            if alen == max(lens) and lens.count(alen) == 1:
                long_c += 1
            avg_o = sum(other) / 3
            if alen >= max(avg_o * 1.45, avg_o + 18):
                sev_c += 1
        tf_t, tf_f, tf_p = extract_tfs(txt)
        ky = len(re.findall(r'kỹ thuật', txt, re.I))
        n = len(mcqs) or 1
        l_pct = long_c / n * 100
        sv_pct = sev_c / n * 100
        tf_tot = tf_t + tf_f or 1
        t_pct = tf_t / tf_tot * 100

        errs = []
        for k in range(4):
            kp = ans_d[k] / n * 100
            if not (18.0 <= kp <= 32.0):
                errs.append(f'{["A","B","C","D"][k]}={kp:.0f}%')
        if l_pct > 36.0: errs.append(f'LONG={l_pct:.0f}%')
        if sv_pct > 3.0: errs.append(f'SEV={sev_c}')
        if tf_t + tf_f > 0:
            if not (42.0 <= t_pct <= 58.0): errs.append(f'TF={t_pct:.0f}%Đ')
            if tf_p.get('1Đ-3S', 0) == 0: errs.append('no-1Đ3S')
        if ky > 0: errs.append(f'kỹ={ky}')
        if errs: overall_fail = True
        status = 'PASS' if not errs else 'FAIL: ' + ', '.join(errs)
        ad_str = f'{ans_d[0]:2d}/{ans_d[1]:2d}/{ans_d[2]:2d}/{ans_d[3]:2d}'
        tf_str = f'{tf_t:2d}/{tf_f:2d} ({t_pct:2.0f}%)' if tf_t + tf_f else '-'
        print(f'{name:12s} | {len(mcqs):4d} | {ad_str:19s} | {l_pct:5.1f}% | {sev_c:3d} | {tf_str:14s} | {tf_p.get("1Đ-3S",0):5d} | {ky:2d} | {status}')
    return 1 if overall_fail else 0

if __name__ == '__main__':
    sys.exit(main())
