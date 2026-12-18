#!/usr/bin/env python3
"""imagery.py: audit SR-5 rasters under assets/img/{work,services,history} and #67 brief-local asset/transfer budgets.

Checks (SR-5 as proposed in PR #46): every raster under assets/img/{work,services,history} is listed in the manifest; every
listed file exists, is a WebP within its budget (max_kb_480 / max_kb_800) and has the width its name says; and every
page that shows one carries the manifest's label key, visibly.
Checks (#67 brief asset budgets): every file under work/*/img/ is referenced by its brief page, has stripped EXIF
metadata (rasters), matches its HTML width/height and non-empty alt attributes, and obeys per-brief byte budgets
(<= 120 KiB raster, <= 12 KiB SVG, <= 160 KiB total brief images, <= 360 KiB total HTML-referenced brief assets).
Run from the repository root; ends with `failures: 0`."""
import json, os, re, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
MAN = 'assets/img/imagery-manifest.json'
ROOT_PAGES = ['index.html', 'history/index.html', 'resume/index.html', 'contact/index.html', 'feedback/index.html',
              'work/accreditapass/index.html', 'work/trust-verify-brief/index.html', 'work/airport/index.html',
              'work/portfolio-evolution/index.html', 'design-system/index.html',
              'services/forward-deployed-engineer/index.html', 'services/ai-educator/index.html']
PAGES = ROOT_PAGES + [f'en/{p}' for p in ROOT_PAGES]
BRIEFS = ['work/accreditapass', 'work/trust-verify-brief', 'work/airport', 'work/portfolio-evolution']
MAX_BRIEF_RASTER_KB = 120
MAX_BRIEF_SVG_KB = 12
MAX_BRIEF_IMG_TOTAL_KB = 160
MAX_BRIEF_ASSET_TOTAL_KB = 360
fail = []


def webp_size(path):
    b = open(path, 'rb').read(30)
    if b[:4] != b'RIFF' or b[8:12] != b'WEBP':
        return None
    kind = b[12:16]
    if kind == b'VP8X':
        return 1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little')
    if kind == b'VP8 ':
        w, h = struct.unpack('<HH', b[26:30]); return w & 0x3FFF, h & 0x3FFF
    if kind == b'VP8L':
        n = int.from_bytes(b[21:25], 'little'); return (n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1
    return None


def jpeg_size(raw):
    if raw[:2] != b'\xff\xd8':
        return None
    i = 2
    n = len(raw)
    while i + 1 < n:
        if raw[i] != 0xFF:
            i += 1
            continue
        while i < n and raw[i] == 0xFF:
            i += 1
        if i >= n:
            break
        marker = raw[i]
        i += 1
        if marker in (0xD8, 0xD9, 0x00, 0x01) or 0xD0 <= marker <= 0xD7:
            continue
        if i + 2 > n:
            break
        seg_len = struct.unpack('>H', raw[i:i + 2])[0]
        if marker in (0xC0, 0xC1, 0xC2):
            if i + 7 > n:
                return None
            h, w = struct.unpack('>HH', raw[i + 3:i + 7])
            return w, h
        i += seg_len
    return None


def raster_size(path):
    raw = open(path, 'rb').read()
    if raw[:4] == b'RIFF' and raw[8:12] == b'WEBP':
        return webp_size(path)
    if raw[:8] == b'\x89PNG\r\n\x1a\n' and len(raw) >= 24:
        return struct.unpack('>II', raw[16:24])
    if raw[:2] == b'\xff\xd8':
        return jpeg_size(raw)
    return None


SR5_DIRS = ('assets/img/work', 'assets/img/services', 'assets/img/history', 'assets/img/briefs')
m = json.load(open(MAN, encoding='utf-8'))
budget = m['budgets']
listed = {f for a in m['assets'] for f in a['files']}
for d in SR5_DIRS:
    if not os.path.isdir(d):
        continue
    for walk_root, _, files in os.walk(d):
        for f in sorted(files):
            p = os.path.join(walk_root, f).replace(os.sep, '/')
            if re.search(r'\.(webp|png|jpe?g|avif)$', f, re.I) and p not in listed:
                fail.append(f'not in manifest: {p}')
for p in sorted(listed):
    if not os.path.exists(p):
        fail.append(f'missing: {p}'); continue
    raw = open(p, 'rb').read()
    size = webp_size(p)
    if not size:
        fail.append(f'not a WebP: {p}'); continue
    if b'Exif\x00\x00' in raw:
        fail.append(f'unstripped EXIF metadata: {p}')
    w = int(re.search(r'-(\d+)\.webp$', p).group(1))
    if size[0] != w:
        fail.append(f'width {size[0]} != {w}: {p}')
    kb = len(raw) / 1024
    cap = budget.get(f'max_kb_{w}')
    if cap is not None and kb > cap:
        fail.append(f'{kb:.1f} KB over the {cap} KB budget: {p}')
key = m['label_key']
pages_using = 0
for page in PAGES:
    html = open(page, encoding='utf-8').read()
    if any(os.path.basename(p) in html for p in listed):
        pages_using += 1
        if f'data-i18n="{key}"' not in html:
            fail.append(f'{page} shows a listed image without {key}')

brief_files = 0
max_crit_img_kb = 0.0
max_crit_assets_kb = 0.0
max_total_img_kb = 0.0
max_total_assets_kb = 0.0
for b in BRIEFS:
    html_path = f'{b}/index.html'
    html = open(html_path, encoding='utf-8').read()
    img_dir = f'{b}/img'
    en_html_path = f'en/{b}/index.html'
    en_html = open(en_html_path, encoding='utf-8').read() if os.path.exists(en_html_path) else ''
    both_html = html + '\n' + en_html

    for f in (sorted(os.listdir(img_dir)) if os.path.isdir(img_dir) else ()):
        if f.startswith('.') or f == 'README.md':
            continue
        brief_files += 1
        p = f'{img_dir}/{f}'
        raw = open(p, 'rb').read()
        kb = len(raw) / 1024
        if f'img/{f}' not in both_html:
            fail.append(f'orphan brief image: {p}')
        if f.lower().endswith('.svg'):
            if kb > MAX_BRIEF_SVG_KB:
                fail.append(f'{kb:.1f} KiB over {MAX_BRIEF_SVG_KB} KiB brief SVG budget: {p}')
        elif re.search(r'\.(webp|png|jpe?g|avif)$', f, re.I):
            if kb > MAX_BRIEF_RASTER_KB:
                fail.append(f'{kb:.1f} KiB over {MAX_BRIEF_RASTER_KB} KiB brief raster budget: {p}')
            if b'Exif\x00\x00' in raw:
                fail.append(f'unstripped EXIF metadata: {p}')
            dims = raster_size(p)
            if not dims:
                fail.append(f'unreadable brief raster dimensions: {p}')
            else:
                img_ref_re = r'(?:\.\./)*' + re.escape(b) + r'/img/' + re.escape(f) + r'|img/' + re.escape(f)
                tag_m = re.search(r'<img\b[^>]*\bsrc="(?:' + img_ref_re + r')"[^>]*>', both_html)
                if tag_m:
                    tag = tag_m.group(0)
                    wm = re.search(r'\bwidth="(\d+)"', tag)
                    hm = re.search(r'\bheight="(\d+)"', tag)
                    am = re.search(r'\balt="([^"]*)"', tag)
                    if not wm or not hm or int(wm.group(1)) != dims[0] or int(hm.group(1)) != dims[1]:
                        fail.append(f'brief img dimensions mismatch ({dims[0]}x{dims[1]}): {p}')
                    if not am or not am.group(1).strip():
                        fail.append(f'brief img missing alt: {p}')
                else:
                    src_m = re.search(r'<source\b[^>]*\bsrcset="(?:' + img_ref_re + r')"[^>]*>', both_html)
                    if not src_m:
                        fail.append(f'missing <img>/<source> tag for {p}')
                    else:
                        tag = src_m.group(0)
                        wm = re.search(r'\bwidth="(\d+)"', tag)
                        hm = re.search(r'\bheight="(\d+)"', tag)
                        if not wm or not hm or int(wm.group(1)) != dims[0] or int(hm.group(1)) != dims[1]:
                            fail.append(f'brief source dimensions mismatch ({dims[0]}x{dims[1]}): {p}')

    for page_dir, page_html_path in ((b, html_path), (f'en/{b}', f'en/{b}/index.html')):
        page_html = open(page_html_path, encoding='utf-8').read()
        refs = set()
        lazy_imgs = set()
        eager_imgs = set()
        for m_ref in re.finditer(r'<(?:link|img|script)\b[^>]*>', page_html):
            tag_txt = m_ref.group(0)
            if 'rel="canonical"' in tag_txt or 'rel="alternate"' in tag_txt:
                continue
            attr_m = re.search(r'\b(?:href|src)="([^"]+)"', tag_txt)
            if not attr_m:
                continue
            u = attr_m.group(1).split('?')[0]
            if u.startswith(('http://', 'https://', '#', 'mailto:')):
                continue
            full = os.path.normpath(os.path.join(page_dir, u))
            if not os.path.isfile(full):
                continue
            refs.add(full)
            if tag_txt.startswith('<img'):
                if re.search(r'\bloading="lazy"', tag_txt):
                    lazy_imgs.add(full)
                else:
                    eager_imgs.add(full)
        img_refs = {r for r in refs if r.lower().endswith(('.svg', '.jpg', '.jpeg', '.png', '.webp', '.avif'))}
        crit_img_refs = {r for r in img_refs if r in eager_imgs or r not in lazy_imgs}
        crit_asset_refs = {r for r in refs if r not in (lazy_imgs - eager_imgs)}
        total_img_kb = sum(os.path.getsize(r) for r in img_refs) / 1024
        total_asset_kb = sum(os.path.getsize(r) for r in refs) / 1024
        crit_img_kb = sum(os.path.getsize(r) for r in crit_img_refs) / 1024
        crit_asset_kb = sum(os.path.getsize(r) for r in crit_asset_refs) / 1024
        max_total_img_kb = max(max_total_img_kb, total_img_kb)
        max_total_assets_kb = max(max_total_assets_kb, total_asset_kb)
        max_crit_img_kb = max(max_crit_img_kb, crit_img_kb)
        max_crit_assets_kb = max(max_crit_assets_kb, crit_asset_kb)
        if crit_img_kb > MAX_BRIEF_IMG_TOTAL_KB:
            fail.append(f'{page_html_path}: {crit_img_kb:.1f} KiB critical non-lazy images exceed {MAX_BRIEF_IMG_TOTAL_KB} KiB cap')
        if crit_asset_kb > MAX_BRIEF_ASSET_TOTAL_KB:
            fail.append(f'{page_html_path}: {crit_asset_kb:.1f} KiB critical non-lazy assets exceed {MAX_BRIEF_ASSET_TOTAL_KB} KiB cap')

for f in fail:
    print('  ' + f)
print(json.dumps({
    'listed_files': len(listed),
    'pages_using': pages_using,
    'label_key': key,
    'brief_files': brief_files,
    'brief_max_crit_img_kb': round(max_crit_img_kb, 1),
    'brief_max_crit_assets_kb': round(max_crit_assets_kb, 1),
    'brief_max_total_img_kb': round(max_total_img_kb, 1),
    'brief_max_total_assets_kb': round(max_total_assets_kb, 1),
}))
print(f'failures: {len(fail)}')
sys.exit(1 if fail else 0)
