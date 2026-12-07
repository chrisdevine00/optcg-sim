"""Split Bandai's per-set Q&A PDFs (text from `pdftotext -layout`) into one entry per ruling.

Each table row has the question and answer in two columns and the card label ("OP18-005 Kung Fu
Jugon") on a line at the bottom of the row. A row is the text between two labels. The raw text is
Bandai's and stays in .cache (it is not ours to publish); the committed ledger holds paraphrases.

Usage: python3 scripts/qa/parse.py .cache/qa-audit > .cache/qa-audit/rulings.json
"""
import json, os, re, sys, glob

ID = re.compile(r'^\s{0,12}((?:OP|ST|EB|PRB|P)\d*-\d{3})\b\s*(.*)$')

def columns(line):
    # Question column starts near col 25-35, answer near col 85-95 (layout varies by file).
    return line

def split_file(path):
    lines = open(path, encoding='utf-8').read().splitlines()
    rows, buf = [], []
    for ln in lines:
        m = ID.match(ln)
        if m and not ln.strip().startswith('Card No.'):
            rest = m.group(2)
            # A label line may carry a tail of the question column after the name.
            rows.append({'card': m.group(1), 'label': rest.strip(), 'text': '\n'.join(buf).strip()})
            buf = []
        elif ln.strip() and 'Card No.' not in ln:
            buf.append(ln)
    return rows

def qa(text):
    # Split each line at the widest run of spaces past column 70: left question, right answer.
    q, a = [], []
    for ln in text.splitlines():
        m = None
        for mm in re.finditer(r'\s{2,}', ln):
            if mm.start() > 60:
                m = mm
                break
        if m:
            q.append(ln[:m.start()].strip())
            a.append(ln[m.end():].strip())
        else:
            if len(ln) - len(ln.lstrip()) > 70:
                a.append(ln.strip())
            else:
                q.append(ln.strip())
    return ' '.join(x for x in q if x), ' '.join(x for x in a if x)

out = []
for p in sorted(glob.glob(os.path.join(sys.argv[1], 'qa_*.txt'))):
    f = os.path.basename(p)[:-4]
    for i, r in enumerate(split_file(p), 1):
        q, a = qa(r['text'])
        out.append({'file': f, 'n': i, 'card': r['card'], 'question': q, 'answer': a})
json.dump(out, sys.stdout, indent=1, ensure_ascii=False)
