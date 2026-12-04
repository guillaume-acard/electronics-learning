"""Part identification popups: wrap every resistor value ("470 Ω", "4.7 kΩ", "1 MΩ") and capacitor value
("100 nF", "10 µF", "22 pF") in a text in a hover/focus popup, drawn by circuits/init.js: the resistor with its colour
bands, the capacitor as it looks (ceramic disc with its printed code, or electrolytic can with its stripe), and other parts by name (LED, BC547,
NE555, push button…) with a drawing of how they look and where their legs are (circuits/partpop.js)."""
import re

SP = r'[\s  ]?'
VAL = re.compile(r'(?<![\d.,–\-])(\d+(?:[.,]\d+)?)' + SP + r'(?:([kM]?)Ω|([pnµuμ])F\b)')
OHM = {'': 1, 'k': 1e3, 'M': 1e6}
FARAD = {'p': 1e-12, 'n': 1e-9, 'µ': 1e-6, 'μ': 1e-6, 'u': 1e-6}


# other parts: (regex, key in circuits/partpop.js). Longer names first; each key is wrapped once per text.
PARTS = [(re.compile(r), k) for r, k in [
    (r'SC39-11SURKWA', 'sc39'), (r'DC10G\b', 'dc10g'), (r'TSOP38238', 'tsop'), (r'TSAL6200|\bIR LED', 'irled'),
    (r'\bLM35(?:DZ)?\b', 'lm35'), (r'\bBC54[79][ABC]?\b', 'bc547'), (r'\bSS8050\b', 'ss8050'),
    (r'\b1N4007\b', '1n4007'), (r'\b1N4148\b', '1n4148'),
    (r'\bNE555\b', 'NE555'), (r'\bLM386\b', 'LM386'), (r'\bLM358\b', 'LM358'), (r'\bLM339N?\b', 'LM339'), (r'\bL293D\b', 'L293D'),
    (r'\bCD4017\b', 'CD4017'), (r'\bCD4511\b', 'CD4511'), (r'\bCD4518\b', 'CD4518'), (r'\bCD4060\b', 'CD4060'), (r'\bCD4013\b', 'CD4013'),
    (r'\bLEDs?\b(?! strip| bar)', 'led'), (r'[Pp]ush buttons?', 'button'), (r'\bpotentiometer\b|\bpot\b', 'pot'), (r'\btrimmer\b', 'trimmer'),
    (r'\brelay\b', 'relay'), (r'\b(?:active |passive )?buzzer\b', 'buzzer'), (r'\bpiezo(?: disc)?\b', 'piezo'), (r'\bspeaker\b', 'speaker'),
    (r'\bquartz\b', 'quartz'), (r'\bLDR\b', 'ldr'), (r'\b9 V battery\b', 'batt9'), (r'\bDC motor\b', 'motor'),
    (r'\bjacks?\b', 'jack'), (r'[Rr]esistor network', 'rnet'), (r'\binductor\b', 'inductor'), (r'\b18650\b', 'cell')]]
PART_RE = re.compile('|'.join(f'(?P<p{i}>{r.pattern})' for i, (r, k) in enumerate(PARTS)))


def annotate(html):
    """Wrap each single resistor or capacitor value found in the text parts of html (never inside a tag)."""
    def rep(m):
        n = float(m.group(1).replace(',', '.'))
        if n <= 0:
            return m.group(0)
        if m.group(3):
            return f'<span class="rc" tabindex="0" data-farad="{n * FARAD[m.group(3)]:g}">{m.group(0)}</span>'
        return f'<span class="rc" tabindex="0" data-ohm="{n * OHM[m.group(2)]:g}">{m.group(0)}</span>'
    seen = set()

    def part(m):
        k = PARTS[int(m.lastgroup[1:])][1]
        if k in seen:
            return m.group(0)
        seen.add(k)
        return f'<span class="rc" tabindex="0" data-part="{k}">{m.group(0)}</span>'
    out, depth = [], 0          # parts first (never inside a link or an existing span), then values in the remaining text
    for p in re.split(r'(<[^>]+>)', html):
        if p.startswith('<'):
            depth += 1 if re.match(r'<(a|span)\b', p) else -1 if re.match(r'</(a|span)>', p) else 0
            out.append(p)
        else:
            out.append(p if depth else PART_RE.sub(part, p))
    return ''.join(p if p.startswith('<') else VAL.sub(rep, p) for p in re.split(r'(<[^>]+>)', ''.join(out)))
