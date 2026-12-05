#!/usr/bin/env python3
"""Gera index.html com as 3 abas (IA aplicada, Inglês, C# Backend).

- IA aplicada: fragmento pronto em src/ia-*.html (copiado do site original).
- Inglês e C#: gerados a partir dos .md em src/ (mesmo formato de cards).

Uso:  python tools/build.py
"""
import html
import os
import re
import sys
import unicodedata
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')

TRANS = 'grid-template-rows 260ms var(--ease-out), opacity 200ms var(--ease-out), margin-top 260ms var(--ease-out)'
CHEVRON = ('<span style="display:grid;transform:rotate(-90deg);transition:transform 220ms var(--ease-spring)">'
           '<svg width="16" height="16" aria-hidden="true"><polyline points="4,6 8,10 12,6" fill="none" '
           'style="stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"></polyline></svg></span>')

PALETTE = ['#3767A8', '#B87A12', '#5A4BD1', '#2F8A5B', '#C23B5E', '#0E7C86', '#8A6A3F',
           '#6B4FA0', '#A8452B', '#2E7D5B', '#4A6FA5', '#9A4D8E', '#3F7F3F']

TYPE_COLORS = {'Documentação': '#3767A8', 'Livro': '#8A6A3F', 'Artigo': '#0E7C86', 'Exercício': '#2F8A5B'}
SVG_ATTR = ('viewBox="0 0 24 24" width="%d" height="%d" fill="none" stroke="currentColor" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"')
TYPE_PATHS = {
    'Documentação': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path>'
                    '<path d="M16 13H8"></path><path d="M16 17H8"></path><path d="M10 9H8"></path>',
    'Livro': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>',
    'Exercício': '<path d="m18 16 4-4-4-4"></path><path d="m6 8-4 4 4 4"></path><path d="m14.5 4-5 16"></path>',
    'Artigo': '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9c0-1.1.9-2 2-2h2"></path>'
              '<path d="M18 14h-8"></path><path d="M15 18h-5"></path><path d="M10 6h8v4h-8z"></path>',
}

# palavra-chave na referência -> domínio (só para o favicon da miniatura)
DOMAINS = [
    ('microsoft learn', 'learn.microsoft.com'), ('dotnet.microsoft.com', 'dotnet.microsoft.com'),
    ('postgresql', 'postgresql.org'), ('mdn', 'developer.mozilla.org'), ('owasp', 'owasp.org'),
    ('refactoring.guru', 'refactoring.guru'), ('docker', 'docker.com'), ('github', 'github.com'),
    ('serilog', 'serilog.net'), ('opentelemetry', 'opentelemetry.io'), ('polly', 'pollydocs.org'),
    ('rabbitmq', 'rabbitmq.com'), ('masstransit', 'masstransit.io'), ('nsubstitute', 'nsubstitute.github.io'),
    ('kubernetes', 'kubernetes.io'), ('microservices.io', 'microservices.io'), ('adr.github.io', 'adr.github.io'),
    ('oauth.net', 'oauth.net'), ('pro git', 'git-scm.com'),
    ('redis', 'redis.io'), ('cs50', 'cs50.harvard.edu'), ('neetcode', 'neetcode.io'), ('visualgo', 'visualgo.net'),
    ('exercism', 'exercism.org'), ('nand2tetris', 'nand2tetris.org'), ('benchmarkdotnet', 'benchmarkdotnet.org'),
    ('martin fowler', 'martinfowler.com'), ('emily bache', 'github.com'),
]


def slug(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*([^*\n]+?)\*(?![\w*])', r'<em>\1</em>', t)
    return t


def plain(t):
    return re.sub(r'[`*]', '', t)


# ---------- Markdown simples -> HTML (painéis) ----------
def md_to_html(lines):
    out, i = [], 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip():
            i += 1
        elif ln.startswith('```'):
            j = i + 1
            while j < len(lines) and not lines[j].startswith('```'):
                j += 1
            out.append('<pre><code>%s</code></pre>' % html.escape('\n'.join(lines[i + 1:j])))
            i = j + 1
        elif ln.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            head, body = rows[0], [r for r in rows[2:]]
            out.append('<table><thead><tr>%s</tr></thead><tbody>%s</tbody></table>' % (
                ''.join('<th>%s</th>' % inline(c) for c in head),
                ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % inline(c) for c in r) for r in body)))
        elif re.match(r'^\d+\. ', ln):
            items = []
            while i < len(lines) and re.match(r'^\d+\. ', lines[i]):
                items.append(re.sub(r'^\d+\. ', '', lines[i]))
                i += 1
            out.append('<ol>%s</ol>' % ''.join('<li>%s</li>' % inline(x) for x in items))
        elif ln.startswith('- '):
            items = []
            while i < len(lines) and lines[i].startswith('- '):
                items.append(lines[i][2:])
                i += 1
            out.append('<ul>%s</ul>' % ''.join('<li>%s</li>' % inline(x) for x in items))
        else:
            para = [ln]
            i += 1
            while i < len(lines) and lines[i].strip() and not re.match(r'^(\||- |\d+\. |```)', lines[i]):
                para.append(lines[i])
                i += 1
            out.append('<p>%s</p>' % inline(' '.join(para)))
    return ''.join(out)


# ---------- Referências ----------
def parse_ref(raw):
    s = raw.strip().rstrip('.')
    book = False
    m = re.match(r'^\*(.+?)\*(.*)$', s)
    m2 = re.match(r'^(.*?), \*(.+?)\*(.*)$', s)
    if m:
        title, book = '%s%s' % (m.group(1), m.group(2)), True
    elif m2:
        title, book = '%s — %s%s' % (m2.group(1), m2.group(2), m2.group(3)), True
    else:
        m = re.match(r'^(.*?), "(.*)"$', s) or re.match(r'^(.*?), `(.+)`$', s)
        title = '%s — %s' % (m.group(1), m.group(2).replace('"', '')) if m else s.replace('"', '')
    if '(livro' in s.lower():
        book = True
    title = plain(title)
    title = title[0].upper() + title[1:]
    domain = None
    low = s.lower()
    if not book:
        for key, dom in DOMAINS:
            if key in low:
                domain = dom
                break
    kind = 'Livro' if book else 'Documentação'
    return {'title': title, 'kind': kind, 'domain': domain, 'query': plain(title)}


def parse_exercise(raw):
    s = raw.strip().rstrip('.')
    m = re.match(r'^HackerRank "(.+)"$', s)
    title = 'HackerRank — %s' % m.group(1) if m else s
    query = ('HackerRank ' + m.group(1)) if m else ('LeetCode ' + s[3:] if s.startswith('LC ') else s)
    query = re.sub(r'\s*\(.*\)$', '', query)
    return {'title': title, 'kind': 'Exercício', 'domain': None, 'query': query}


def ref_html(r):
    color = TYPE_COLORS[r['kind']]
    url = 'https://www.google.com/search?q=' + urllib.parse.quote_plus(r['query'])
    if r['domain']:
        thumb = ('<img alt="" width="22" height="22" loading="lazy" referrerpolicy="no-referrer" class="gr-thumb__icon" '
                 'src="https://www.google.com/s2/favicons?sz=64&amp;domain=%s"/>' % r['domain'])
        thumb_open = '<span class="gr-thumb" aria-hidden="true">'
    else:
        thumb = '<svg %s>%s</svg>' % (SVG_ATTR % (22, 22), TYPE_PATHS[r['kind']])
        thumb_open = '<span class="gr-thumb" aria-hidden="true" style="color:var(--t)">'
    return ('<a href="%s" target="_blank" rel="noopener noreferrer" class="gr-topicbody__ref" style="--t:%s" '
            'title="Abre uma busca por esta referência (o roadmap não traz link direto)">'
            '%s%s</span><span class="gr-topicbody__reftitle">%s</span>'
            '<span class="gr-typeicon" style="--t:%s" title="%s" role="img" aria-label="%s"><svg %s>%s</svg></span></a>'
            % (url, color, thumb_open, thumb, html.escape(r['title']), color, r['kind'], r['kind'],
               SVG_ATTR % (14, 14), TYPE_PATHS[r['kind']]))


# ---------- Parser dos roadmaps ----------
PANEL_LABELS = [
    ('Leitor e ponto', 'Leitor e chegada'), ('Como este', 'Como funciona'), ('A cadeia', 'Cadeia de dores'),
    ('Fio condutor', 'Fio condutor'), ('Ritmo semanal', 'Ritmo semanal'), ('Checkpoints', 'Checkpoints'),
    ('Recursos', 'Recursos'), ('Livros e fontes', 'Livros e fontes'), ('Notas', 'Notas'),
    ('Como treinar', 'Como treinar'), ('Mapa rápido', 'Mapa rápido'), ('Quanto tempo', 'Tempo e o que pular'),
]
MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro',
          'Novembro', 'Dezembro']


TAGS_RE = re.compile(r'(?:^|(?<=[.!?")] ))((?:`[^`]+`(?:, )?)+)\.?$')


def parse_topic(line, with_refs):
    m = re.match(r'^(\d+)\. \*\*(.+?)\*\*\s*(.*)$', line)
    name = plain(m.group(2).rstrip('.'))
    body = m.group(3)
    refs, tags, ex_txt, ref_txt = [], [], None, None
    if with_refs:
        if ' Treino: ' in body:
            body, ex_txt = body.split(' Treino: ', 1)
        if ' Ref: ' in body:
            body, ref_txt = body.split(' Ref: ', 1)
            tm = TAGS_RE.search(ref_txt)          # tags que vêm depois do "Ref:"
            if tm and tm.start() > 0:
                tags += re.findall(r'`([^`]+)`', tm.group(1))
                ref_txt = ref_txt[:tm.start()].rstrip()
            refs += [parse_ref(x) for x in re.split(r';\s*', ref_txt.strip()) if x.strip()]
        tm = TAGS_RE.search(body)                  # tags que vêm antes do "Ref:"
        if tm:
            tags = re.findall(r'`([^`]+)`', tm.group(1)) + tags
            body = body[:tm.start()].rstrip()
        if ex_txt:
            refs += [parse_exercise(x) for x in re.split(r'(?:, |; )(?=LC \d|HackerRank )', ex_txt.strip().rstrip('.')) if x.strip()]
    return {'name': name, 'desc': body.strip(), 'tags': tags, 'refs': refs}


def parse_roadmap(path, kind, prefix):
    lines = open(path, encoding='utf8').read().split('\n')
    title = lines[0][2:].strip()
    data = {'title': title, 'panels': [], 'sections': [], 'parts': {}, 'checkpoints': {}}
    cur = None      # seção atual
    panel = None    # painel atual
    part = None
    mode = None     # onde estamos dentro da seção
    section_re = re.compile(r'^## \d\d\. ') if kind == 'cs' else re.compile(r'^## (%s):' % '|'.join(MONTHS))

    for ln in lines[1:]:
        if ln.startswith('# '):
            pm = re.match(r'^# PARTE ([ABC]): (.+)$', ln)
            part = {'key': pm.group(1), 'name': pm.group(2).capitalize()} if pm else part
            cur = panel = None
            continue
        if ln.strip() == '---':
            continue
        if section_re.match(ln):
            panel = None
            head = ln[3:].strip()
            if kind == 'cs':
                m = re.match(r'^(\d\d)\. (.+?)(?: \((.+?)\))?$', head)
                cur = {'num': m.group(1), 'title': m.group(2), 'duration': m.group(3), 'part': part['key'] if part else None}
            else:
                mon, focus = head.split(':', 1)
                cur = {'num': '%02d' % (MONTHS.index(mon) + 1), 'title': mon, 'focus': focus.strip(), 'part': None}
            cur.update({'dor': '', 'topics': [], 'activities': [], 'weekly': '', 'done': '', 'project': None})
            data['sections'].append(cur)
            mode = None
            continue
        if ln.startswith('## '):
            cur = None
            panel = {'heading': ln[3:].strip(), 'lines': []}
            data['panels'].append(panel)
            continue
        if cur is None:
            if panel is not None:
                panel['lines'].append(ln)
            continue
        # dentro de uma seção
        if ln.startswith('**Dor:**'):
            cur['dor'] = ln[len('**Dor:**'):].strip()
        elif ln.strip() == '**Tópicos**':
            mode = 'topics'
        elif ln.strip() == '**Atividades**':
            mode = 'acts'
        elif ln.startswith('**Prática semanal:**'):
            cur['weekly'] = ln.split(':**', 1)[1].strip()
            mode = None
        elif ln.startswith('**Pronto quando:**'):
            cur['done'] = ln.split(':**', 1)[1].strip()
            mode = None
        elif re.match(r'^\*\*Projeto \d+: ', ln):
            m = re.match(r'^\*\*Projeto (\d+): (.+?)\.\*\*\s*(.*)$', ln)
            body, _, done = m.group(3).partition(' Pronto quando: ')
            cur['project'] = {'eyebrow': 'PROJETO %s' % m.group(1), 'name': m.group(2), 'desc': body.strip(),
                              'done': done.strip(), 'id': '%s-projeto-%s' % (prefix, m.group(1))}
            mode = None
        elif ln.startswith('**Atividade (sem projeto novo):**'):
            cur['project'] = {'eyebrow': 'ATIVIDADE', 'name': 'Sem projeto novo', 'desc': ln.split(':**', 1)[1].strip(),
                              'done': '', 'id': '%s-atividade-%s' % (prefix, cur['num'])}
            mode = None
        elif ln.startswith('**Checkpoint Parte'):
            m = re.match(r'^\*\*Checkpoint Parte ([ABC]):\*\*\s*(.*)$', ln)
            data['checkpoints'][m.group(1)] = m.group(2)
            mode = None
        elif mode == 'topics' and re.match(r'^\d+\. ', ln):
            cur['topics'].append(parse_topic(ln, with_refs=(kind == 'cs')))
        elif mode == 'acts' and ln.startswith('- '):
            cur['activities'].append(ln[2:].strip())

    # tabela de partes (C#)
    for p in data['panels']:
        if p['heading'].startswith('Como este'):
            for row in p['lines']:
                m = re.match(r'^\| ([ABC])\. (.+?) \| (.+?) \| (.+?) \| (.+?) \|$', row)
                if m:
                    data['parts'][m.group(1)] = {'name': m.group(2), 'sections': m.group(3), 'duration': m.group(4),
                                                 'result': m.group(5)}
    return data


# ---------- Geração de HTML ----------
def card_html(sid, side, tid, t):
    body = '<p class="gr-topicbody__desc">%s</p>' % inline(t['desc'])
    if t['tags']:
        body += '<div class="gr-tech">%s</div>' % ''.join('<span class="gr-tech__tag">%s</span>' % html.escape(x) for x in t['tags'])
    if t['refs']:
        body += '<div class="gr-topicbody__refs">%s</div>' % ''.join(ref_html(r) for r in t['refs'])
    return ('<div data-link="%s" data-side="%s" class="gr-card" style="max-width:540px"><div data-node="%s" class="gr-card__head">'
            '<button type="button" class="gr-unbtn gr-card__title">%s</button></div>'
            '<div style="display:grid;grid-template-rows:0fr;opacity:0;margin-top:-4px;transition:%s">'
            '<div style="min-height:0;overflow:hidden"><div class="gr-topicbody">%s</div></div></div></div>'
            % (sid, side, tid, html.escape(t['name']), TRANS, body))


def project_html(pid, eyebrow, name, blocks, icon):
    inner = ''.join(blocks)
    return ('<div style="grid-column:1 / -1;grid-row:2;position:relative;z-index:3;display:flex;flex-direction:column;gap:10px;margin-top:18px">'
            '<div class="gr-project" data-project="%s" style="margin-left:auto;margin-right:auto">'
            '<button type="button" class="gr-unbtn gr-project__head" aria-expanded="false">%s'
            '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span class="gr-eyebrow gr-project__eyebrow">%s</span>'
            '<span class="gr-project__name">%s</span></span>%s</button>'
            '<div style="display:grid;grid-template-rows:0fr;opacity:0;margin-top:-4px;transition:%s"><div style="min-height:0;overflow:hidden">'
            '<div style="display:flex;flex-direction:column;gap:10px;padding:4px 4px 4px 42px">%s</div></div></div></div></div>'
            % (pid, icon, html.escape(eyebrow), html.escape(name), CHEVRON, TRANS, inner))


def block(label, content_html):
    return '<div class="rm-block"><span class="gr-eyebrow">%s</span>%s</div>' % (label, content_html)


def desc_span(t):
    return '<span class="gr-project__desc">%s</span>' % inline(t)


def section_html(prefix, idx, sec, kind, icon):
    sid = '%s-secao-%s' % (prefix, slug(sec['title']) + ('-' + sec['num'] if kind == 'cs' else ''))
    color = PALETTE[idx % len(PALETTE)]
    n = len(sec['topics'])
    half = (n + 1) // 2
    cards = []
    for i, t in enumerate(sec['topics']):
        tid = '%s-%s-%s' % (prefix, sec['num'], slug(t['name']))
        cards.append(card_html(sid, 'l' if i < half else 'r', tid, t))
    left, right = ''.join(cards[:half]), ''.join(cards[half:])

    info = []
    if kind == 'en':
        info.append('<strong>Foco: %s.</strong>' % html.escape(sec['focus']))
    if kind == 'cs' and sec['duration']:
        info.append('<strong>Duração:</strong> %s.' % html.escape(sec['duration']))
    info.append('<strong>Dor:</strong> %s' % inline(sec['dor']))
    info_html = ''.join('<p style="margin:0;font-size:13.5px;line-height:1.55;color:var(--text-body);text-wrap:pretty">%s</p>' % x
                        for x in info)

    proj = ''
    if kind == 'en':
        blocks = []
        if sec['activities']:
            blocks.append(block('ATIVIDADES', '<ul>%s</ul>' % ''.join('<li>%s</li>' % inline(a) for a in sec['activities'])))
        if sec['weekly']:
            blocks.append(block('PRÁTICA SEMANAL', desc_span(sec['weekly'])))
        if sec['done']:
            blocks.append(block('PRONTO QUANDO', desc_span(sec['done'])))
        proj = project_html('en-pratica-%s' % slug(sec['title']), 'PRÁTICA DO MÊS', 'Atividades e meta', blocks, icon)
    elif sec['project']:
        p = sec['project']
        blocks = [desc_span(p['desc'])]
        if p['done']:
            blocks.append(block('PRONTO QUANDO', desc_span(p['done'])))
        proj = project_html(p['id'], p['eyebrow'], p['name'], blocks, icon)

    return ('<section data-section="%s" style="--c:%s;position:relative;display:grid;grid-template-columns:minmax(0,1fr) 216px minmax(0,1fr);'
            'column-gap:64px;row-gap:12px;align-items:start;padding-bottom:56px;scroll-margin-top:8px">'
            '<div class="gr-spine" style="left:50%%;bottom:0px;background:var(--line-strong)"></div>'
            '<div style="grid-column:2;grid-row:1;position:relative;z-index:4;height:206px;margin-bottom:0">'
            '<div style="position:absolute;left:0;right:0;top:80px;display:flex;flex-direction:column;gap:8px">'
            '<button type="button" data-secnode="%s" aria-expanded="false" title="Sobre a seção" class="gr-unbtn gr-secnode">'
            '<span class="gr-secnode__num">%s</span><span class="gr-secnode__title">%s</span>%s</button>'
            '<div style="display:grid;grid-template-rows:0fr;opacity:0;margin-top:-8px;transition:%s;margin-left:-44px;margin-right:-44px">'
            '<div style="min-height:0;overflow:hidden;padding:0 4px 8px;margin:0 -4px -8px"><div class="gr-secinfo">%s</div></div></div></div></div>'
            '<div style="grid-column:1;grid-row:1;position:relative;z-index:2;display:flex;grid-template-columns:none;flex-direction:column;'
            'align-items:flex-end;gap:10px;min-width:0;padding-left:0;margin-left:0;border-left:none">%s</div>'
            '<div style="grid-column:3;grid-row:1;position:relative;z-index:2;display:flex;grid-template-columns:none;flex-direction:column;'
            'align-items:flex-start;gap:10px;min-width:0;padding-left:0;margin-left:0;border-left:none">%s</div>%s</section>'
            % (sid, color, sid, sec['num'], html.escape(sec['title']), CHEVRON, TRANS, info_html, left, right, proj))


def part_banner(kind, key, name, meta, text):
    return ('<div class="rm-part" data-kind="%s"><span class="gr-eyebrow">%s</span><span class="rm-part__name">%s</span>%s</div>'
            % (kind, html.escape(key), html.escape(name), text))


def panel_label(heading):
    for k, v in PANEL_LABELS:
        if heading.startswith(k):
            return v
    return heading


def roadmap_block(rid, prefix, kind, data, icon_svg, project_icon, hidden):
    title = data['title']
    sub = ''
    if ':' in title:
        title, sub = [x.strip() for x in title.split(':', 1)]
        sub = sub[0].upper() + sub[1:]
    h1 = ('<h1 style="margin:0;max-width:760px;display:flex;align-items:center;gap:14px;font:800 38px/1.12 var(--font-sans);'
          'letter-spacing:-.03em;color:var(--text-strong);text-wrap:balance">%s%s</h1>' % (icon_svg, html.escape(title)))
    subtitle = '<p class="rm-sub">%s</p>' % html.escape(sub) if sub else ''

    chips, panels = [], []
    for i, p in enumerate(data['panels']):
        pid = '%s-panel-%d' % (prefix, i)
        chips.append('<button type="button" class="yg-tag" data-panel="%s" aria-expanded="false">%s</button>'
                     % (pid, html.escape(panel_label(p['heading']))))
        panels.append('<div class="rm-panelwrap" data-panelwrap="%s" style="display:grid;grid-template-rows:0fr;opacity:0;margin-top:-4px;'
                      'transition:%s"><div style="min-height:0;overflow:hidden"><div class="rm-panel"><span class="gr-eyebrow">%s</span>%s</div></div></div>'
                      % (pid, TRANS, html.escape(p['heading']), md_to_html(p['lines'])))
    chips_html = ('<div style="position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-top:6px;max-width:820px">%s</div>'
                  % ''.join(chips))

    head = ('<div class="gr-rmhead" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;'
            'padding:0 4px 32px;margin-top:10px">%s%s%s%s</div>' % (h1, subtitle, chips_html, ''.join(panels)))

    parts = []
    last_part = None
    for idx, sec in enumerate(data['sections']):
        if kind == 'cs' and sec['part'] != last_part:
            if last_part is not None and last_part in data['checkpoints']:
                parts.append(part_banner('checkpoint', 'CHECKPOINT PARTE %s' % last_part, 'Onde você chega',
                                         '', '<span class="rm-part__text">%s</span>' % inline(data['checkpoints'][last_part])))
            info = data['parts'].get(sec['part'], {})
            pname = info.get('name', '')
            text = ''
            if info:
                text = ('<span class="rm-part__text">Seções %s · %s. %s</span>'
                        % (html.escape(info['sections']), html.escape(info['duration']), inline(info['result'])))
            parts.append(part_banner('part', 'PARTE %s' % sec['part'], pname.split('. ', 1)[-1], '', text))
            last_part = sec['part']
        parts.append(section_html(prefix, idx, sec, kind, project_icon))
    if kind == 'cs' and last_part in data['checkpoints']:
        parts.append(part_banner('checkpoint', 'CHECKPOINT PARTE %s' % last_part, 'Onde você chega', '',
                                 '<span class="rm-part__text">%s</span>' % inline(data['checkpoints'][last_part])))

    canvas = ('<div data-canvas style="position:relative"><svg width="0" height="0" aria-hidden="true" style="position:absolute;left:0;top:0;'
              'pointer-events:none;z-index:1;overflow:visible"><path fill="none" style="stroke:var(--line-strong);stroke-width:1"></path></svg>%s</div>'
              % ''.join(parts))
    return '<div class="gr-rm" data-rm="%s"%s>%s%s</div>' % (rid, ' hidden' if hidden else '', head, canvas)


ICON_EN = ('<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" '
           'stroke-linejoin="round" aria-hidden="true" style="flex:none;display:block"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/>'
           '<path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>')
ICON_CO = ('<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" '
           'stroke-linejoin="round" aria-hidden="true" style="flex:none;display:block"><rect width="16" height="16" x="4" y="4" rx="2"/>'
           '<rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/>'
           '<path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>')
ICON_CS = ('<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" '
           'stroke-linejoin="round" aria-hidden="true" style="flex:none;display:block"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/>'
           '<path d="m14.5 4-5 16"/></svg>')


def main():
    ia_canvas = open(os.path.join(SRC, 'ia-canvas.html'), encoding='utf8').read()
    ia_h1 = open(os.path.join(SRC, 'ia-h1.html'), encoding='utf8').read()
    head = open(os.path.join(SRC, 'head.html'), encoding='utf8').read()
    icon = re.search(r'<span class="gr-project__icon".*?</span></span>', ia_canvas, re.S).group(0)

    en = parse_roadmap(os.path.join(SRC, 'roadmap-ingles.md'), 'en', 'en')
    cs = parse_roadmap(os.path.join(SRC, 'roadmap-csharp-backend.md'), 'cs', 'cs')
    co = parse_roadmap(os.path.join(SRC, 'roadmap-computacao.md'), 'cs', 'co')

    ia_block = ('<div class="gr-rm" data-rm="ia"><div class="gr-rmhead" style="display:flex;flex-direction:column;align-items:center;'
                'text-align:center;gap:10px;padding:0 4px 32px;margin-top:10px">%s</div>%s</div>' % (ia_h1, ia_canvas))
    rms = [ia_block,
           roadmap_block('ingles', 'en', 'en', en, ICON_EN, icon, True),
           roadmap_block('csharp', 'cs', 'cs', cs, ICON_CS, icon, True),
           roadmap_block('computacao', 'co', 'cs', co, ICON_CO, icon, True)]

    nav = ''.join('<a class="gr-switch__item"%s data-rm="%s" href="?r=%s">%s</a>'
                  % (' data-on="true" aria-current="page"' if i == 0 else '', rid, rid, label)
                  for i, (rid, label) in enumerate([('ia', 'IA aplicada'), ('ingles', 'Inglês'), ('csharp', 'C# Backend'), ('computacao', 'Computação')]))

    page = (head + '<body>\n<div data-screen-label="Ganeko Roadmap" class="gr-root"><div style="flex:1;min-height:0;display:flex;position:relative">'
            '<main style="flex:1;min-width:0;overflow-y:auto;overflow-x:hidden;padding-right:0;transition:padding-right 360ms var(--ease-out)">'
            '<div style="margin:0 auto;padding:48px 40px 160px"><div style="display:flex;flex-direction:column;align-items:center;'
            'text-align:center;gap:10px;padding:0 4px"><nav aria-label="Roadmaps" class="gr-switch"><span aria-hidden="true" class="gr-switch__pill"></span>%s</nav></div>'
            '%s</div></main></div></div>\n<script src="assets/app.js"></script>\n<script src="assets/progress.js"></script>\n</body>\n</html>\n' % (nav, ''.join(rms)))
    page = page.replace('<link rel="stylesheet" href="assets/style.css">',
                        '<link rel="stylesheet" href="assets/style.css">\n<link rel="stylesheet" href="assets/extra.css">')
    with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf8') as f:
        f.write(page)

    for name, d in (('Inglês', en), ('C#', cs), ('Computação', co)):
        n_t = sum(len(s['topics']) for s in d['sections'])
        n_r = sum(len(t['refs']) for s in d['sections'] for t in s['topics'])
        print('%s: %d seções, %d tópicos, %d refs, %d painéis' % (name, len(d['sections']), n_t, n_r, len(d['panels'])))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    main()
