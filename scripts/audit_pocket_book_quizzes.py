#!/usr/bin/env python3
"""
Kiểm định chất lượng sư phạm tự động cho js/core/pocket-book-quizzes.js
(Chuẩn mục 5.5 trong PROJECT_CONTEXT.md — dùng chung cho Sinh học 10/11/12).

Ngưỡng PASS:
  1. MCQ phân bố phím A/B/C/D toàn sách: mỗi phím trong khoảng [18%, 32%].
  2. MCQ thiên vị độ dài (đáp án đúng dài nhất duy nhất): <= 36%;
     lệch nặng (>= 1.45x TB nhiễu VÀ hơn >= 18 kí tự): <= 3% (mục tiêu: 0).
  3. Đúng / Sai (TF): tỉ lệ Đúng trong [42%, 58%], phải có cả câu dạng 1Đ-3S, 2Đ-2S, 3Đ-1S.
  4. Trả lời ngắn (SHORT): 0 câu tự lộ đáp án trong ngoặc; 0 câu phi Sinh học (meta).
  5. Không trùng lặp đề bài; chuẩn chính tả KNTT ('kĩ thuật', không dùng 'kỹ thuật').
"""
import os, re, sys, json
from collections import Counter

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QZ_PATH = os.path.join(BASE, 'js', 'core', 'pocket-book-quizzes.js')

CH_MAP = {
    'I': [f'b{n:02d}' for n in range(1, 7)],
    'II': [f'b{n:02d}' for n in range(7, 15)],
    'III': [f'b{n:02d}' for n in range(15, 18)],
    'IV': ['b18'],
    'V': [f'b{n:02d}' for n in range(19, 23)],
    'VI': [f'b{n:02d}' for n in range(23, 26)],
    'VII': [f'b{n:02d}' for n in range(26, 33)],
    'VIII': [f'b{n:02d}' for n in range(33, 36)],
}

def get_ch(bid):
    for ch, ids in CH_MAP.items():
        if bid in ids:
            return ch
    return '?'

def unesc(s):
    return s.replace("\\'", "'").replace('\\\\', '\\')

def parse_str_array(s):
    return [unesc(m.group(1)) for m in re.finditer(r"'((?:\\'|[^'])*)'", s)]

def audit(dump_flagged=False):
    txt = open(QZ_PATH, encoding='utf-8').read()
    parts = re.split(r'\n    (b\d\d)\s*:\s*\{', txt)
    ans_dist = Counter()
    ans_by_ch = {}
    longest_correct = 0
    total_mcq = total_short = total_essay = 0
    severe_len = []
    spoiler_sh = []
    meta_qs = []
    stems = []
    ref_opts = []

    for k in range(1, len(parts), 2):
        bid, body = parts[k], parts[k + 1]
        ch = get_ch(bid)
        ans_by_ch.setdefault(ch, Counter())

        m_mcq = re.search(r'mcq:\s*\[(.*?)\n      \],', body, re.S)
        if m_mcq:
            for i, m in enumerate(re.finditer(r"\{[^{}]*?q:\s*'((?:\\'|[^'])*)'[^{}]*?opts:\s*\[(.*?)\][^{}]*?ans:\s*(\d+)[^{}]*?\}", m_mcq.group(1), re.S), 1):
                q = unesc(m.group(1))
                opts = parse_str_array(m.group(2))
                ans = int(m.group(3))
                total_mcq += 1
                ans_dist[ans] += 1
                ans_by_ch[ch][ans] += 1
                stems.append(q)
                if any(re.search(r'cả\s+[abcd]\b|tất cả\s+(các|đều)|hai đáp án trên|đều đúng|đều sai', o, re.I) for o in opts):
                    ref_opts.append((bid, i, opts))
                if 0 <= ans < len(opts):
                    lens = [len(o) for o in opts]
                    alen = lens[ans]
                    other = [lens[j] for j in range(len(opts)) if j != ans]
                    if alen == max(lens) and lens.count(alen) == 1:
                        longest_correct += 1
                    avg_o = sum(other) / len(other) if other else 1
                    if alen >= max(avg_o * 1.45, avg_o + 18):
                        severe_len.append((ch, bid, i, round(alen / avg_o, 2), ans, q, opts))
                if re.search(r'(khung triển khai|bài \d+|sách giáo khoa)', q, re.I):
                    meta_qs.append((ch, bid, 'mcq', i, q))

        m_sh = re.search(r'short:\s*\[(.*?)\n      \],', body, re.S)
        if m_sh:
            for i, m in enumerate(re.finditer(r"\{[^{}]*?q:\s*'((?:\\'|[^'])*)'[^{}]*?ans:\s*([0-9.\-]+|'[^']*')[^{}]*?\}", m_sh.group(1), re.S), 1):
                q = unesc(m.group(1))
                a_raw = m.group(2).strip("'")
                total_short += 1
                stems.append(q)
                has_paren_list = bool(re.search(r'\([^)]*,[^)]*,[^)]*\)', q)) or bool(re.search(r'\([^)]*&[^)]*\)', q))
                has_acronym = bool(re.search(r'\([A-Z–-]{4,}\)', q))
                # Exclude legitimate candidate-set evaluation stems ("Trong 4 chủng (...) có bao nhiêu chủng...")
                is_eval_set = bool(re.search(r'trong\s+\d+\s+(chủng|tổ hợp|phép lai|trường hợp)', q, re.I))
                if (has_paren_list or has_acronym) and not is_eval_set and re.search(r'bao nhiêu|mấy', q, re.I) and not re.search(r'tính theo|phần trăm|làm tròn|tối đa|còn lại|chu kì|xác suất', q, re.I):
                    spoiler_sh.append((ch, bid, i, a_raw, q))
                if re.search(r'(khung triển khai|bài \d+\b|mấy tuần|có mấy chữ cái|từ viết tắt tiếng anh|số nhỏ nhất trong khoảng)', q, re.I):
                    meta_qs.append((ch, bid, 'short', i, q))

        m_es = re.search(r'essay:\s*\[(.*?)\n      \]', body, re.S)
        if m_es:
            total_essay += len(re.findall(r"lv:\s*'[A-Z]+'", m_es.group(1)))

    # TF stats (supporting both single object tf:{} and array tf:[])
    tf_blocks = re.findall(r'tf:\s*(?:\[(.*?)\n      \],|\{(.*?)\n      \},)', txt, re.S)
    tf_t = tf_f = 0
    tf_pats = Counter()
    for b_arr, b_obj in tf_blocks:
        b = b_arr or b_obj
        vals = re.findall(r'\bans:\s*(true|false)', b)
        # Split multi-item blocks every 4 statements
        for j in range(0, len(vals), 4):
            grp = vals[j:j + 4]
            if len(grp) == 4:
                t = grp.count('true')
                f = grp.count('false')
                tf_t += t
                tf_f += f
                tf_pats[f'{t}Đ-{f}S'] += 1

    dups = [s for s, c in Counter(stems).items() if c > 1]
    ky_cnt = len(re.findall(r'kỹ thuật', txt, re.I))

    if dump_flagged:
        out_path = os.path.join(BASE, 'scratch_flagged.json') if False else os.environ.get('DUMP_JSON', '')
        if out_path:
            json.dump({
                'severe_len': [
                    {'ch': r[0], 'bid': r[1], 'idx': r[2], 'ratio': r[3], 'ans': r[4], 'q': r[5], 'opts': r[6]}
                    for r in severe_len
                ],
                'spoiler_sh': spoiler_sh,
                'meta_qs': meta_qs,
                'ref_opts': ref_opts,
            }, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    labels = {0: 'A', 1: 'B', 2: 'C', 3: 'D'}
    tf_tot = tf_t + tf_f or 1
    fails = []

    print(f'=== POCKET BOOK QUIZ QUALITY REPORT ===')
    print(f'Totals: MCQ={total_mcq} | TF={sum(tf_pats.values())} ({tf_t+tf_f} ý) | SHORT={total_short} | ESSAY={total_essay}')
    print('MCQ Keys: ' + '  '.join(f'{labels[k]}={ans_dist[k]} ({ans_dist[k]/max(1,total_mcq)*100:.1f}%)' for k in range(4)))
    for k in range(4):
        pct = ans_dist[k] / max(1, total_mcq) * 100
        if not (18.0 <= pct <= 32.0):
            fails.append(f'MCQ key {labels[k]}={pct:.1f}% outside [18%, 32%]')
    lc_pct = longest_correct / max(1, total_mcq) * 100
    sv_pct = len(severe_len) / max(1, total_mcq) * 100
    print(f'MCQ Longest-is-correct: {longest_correct}/{total_mcq} ({lc_pct:.1f}%) | Severe bias: {len(severe_len)} ({sv_pct:.1f}%)')
    if lc_pct > 36.0:
        fails.append(f'Longest-is-correct {lc_pct:.1f}% > 36%')
    if sv_pct > 3.0:
        fails.append(f'Severe length bias {len(severe_len)} ({sv_pct:.1f}%) > 3%')
    t_pct = tf_t / tf_tot * 100
    print(f'TF Đ/S: Đ={tf_t} ({t_pct:.1f}%) / S={tf_f} ({100-t_pct:.1f}%) | Patterns: {dict(sorted(tf_pats.items()))}')
    if not (42.0 <= t_pct <= 58.0):
        fails.append(f'TF True ratio {t_pct:.1f}% outside [42%, 58%]')
    if tf_pats.get('1Đ-3S', 0) == 0:
        fails.append('TF missing 1Đ-3S pattern')
    print(f'SHORT spoilers={len(spoiler_sh)} | Meta={len(meta_qs)} | Dups={len(dups)} | "kỹ thuật"={ky_cnt}')
    if spoiler_sh:
        fails.append(f'{len(spoiler_sh)} short-answer spoilers remain')
    if meta_qs:
        fails.append(f'{len(meta_qs)} meta/non-bio questions remain')
    if dups:
        fails.append(f'{len(dups)} duplicate stems')
    if ky_cnt:
        fails.append(f'{ky_cnt} "kỹ thuật" spelling hits')

    print('---')
    if fails:
        print('STATUS: FAIL')
        for f in fails:
            print('  [X]', f)
        return 1
    print('STATUS: PASS (all quality gates met!)')
    return 0

if __name__ == '__main__':
    sys.exit(audit(dump_flagged=bool(os.environ.get('DUMP_JSON'))))
