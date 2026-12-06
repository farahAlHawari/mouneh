"""يولّد رسمة النملية لهيرو الرئيسية كـSVG: جسم النملية مع المرطبانات والهدية، وبابين مسطّحين بينفتحوا بـCSS 3D.
تشغيل (من مجلد web): python3 scripts/gen_cabinet.py   ← بيكتب على src/features/home/assets/
بيحتاج: pip install qrcode
"""
import re, sys, pathlib, qrcode

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "src/features/home/assets")
OUT.mkdir(parents=True, exist_ok=True)

OL = "#5E1A24"          # خطوط الرسمة (خمري غامق)
CREAM = "#FBF4E9"; CLOTH = "#F8ECD6"
APR = "#E8A35C"; WINE = "#7A1F2B"
FONT = "'Cocon Next Arabic','Baloo Bhaijaan 2',sans-serif"
# الخشب (فاتح) والشبك (خمري فاتح)
W_BODY = "#A8693F"; W_BODY_D = "#8E5430"; W_DOOR = "#9C5D35"; W_EDGE = "#C08454"; SHELF = "#7E4527"
LAT = "#B4505F"; LAT_BG = "#F1D6D3"
INT_T = "#FDF8EF"; INT_B = "#F7EDDC"


def jar(i, cx, base, w, h, fill, fill_d, label, texture=""):
    """مرطبان زجاج بغطا قماش وخيط مشمشي ولصاقة كريمي (بوحدات صغيرة، بينكبّر بـg_scale)."""
    top = base - h
    x0 = cx - w / 2
    neck_w = w * 0.72
    body_top = top + 16
    s = [f'<g class="jar" id="jar{i}" style="transform-origin:{cx}px {base}px">',
         f'<ellipse cx="{cx}" cy="{base}" rx="{w*0.48:.1f}" ry="3.5" fill="{OL}" opacity=".18"/>',
         f'<rect x="{x0:.1f}" y="{body_top:.1f}" width="{w:.1f}" height="{base-body_top:.1f}" rx="{w*0.24:.1f}" '
         f'fill="url(#cab-g{i})" stroke="{OL}" stroke-width="2.6"/>',
         f'<defs><linearGradient id="cab-g{i}" x1="0" x2="1"><stop offset="0" stop-color="{fill}"/>'
         f'<stop offset=".7" stop-color="{fill}"/><stop offset="1" stop-color="{fill_d}"/></linearGradient></defs>',
         texture,
         f'<path d="M{x0+w*0.16:.1f} {body_top+12:.1f} Q{x0+w*0.1:.1f} {(body_top+base)/2:.1f} {x0+w*0.17:.1f} {base-12:.1f}" '
         f'stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>',
         f'<rect x="{cx-neck_w/2:.1f}" y="{top+6:.1f}" width="{neck_w:.1f}" height="14" rx="4" fill="{fill_d}" stroke="{OL}" stroke-width="2.2"/>']
    # غطا القماش بحاشية متموّجة
    cw = w * 0.5
    hem = top + 22
    seg = (2 * cw) / 5
    d = f'M{cx-cw:.1f} {hem:.1f} Q{cx-cw-2:.1f} {top-2:.1f} {cx:.1f} {top-5:.1f} Q{cx+cw+2:.1f} {top-2:.1f} {cx+cw:.1f} {hem:.1f} '
    for k in range(5):
        xa = cx + cw - seg * k
        xb = xa - seg
        d += f'Q{(xa+xb)/2:.1f} {hem+7:.1f} {xb:.1f} {hem:.1f} '
    s.append(f'<path d="{d}Z" fill="{CLOTH}" stroke="{OL}" stroke-width="2.2" stroke-linejoin="round"/>')
    # الخيط والفيونكة
    ty = top + 12
    s.append(f'<path d="M{cx-cw+3:.1f} {ty:.1f} Q{cx:.1f} {ty+4:.1f} {cx+cw-3:.1f} {ty:.1f}" stroke="{APR}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    s.append(f'<ellipse cx="{cx-6:.1f}" cy="{ty-1:.1f}" rx="6" ry="3.6" fill="none" stroke="{APR}" stroke-width="2.6" transform="rotate(-18 {cx-6:.1f} {ty-1:.1f})"/>')
    s.append(f'<ellipse cx="{cx+6:.1f}" cy="{ty-1:.1f}" rx="6" ry="3.6" fill="none" stroke="{APR}" stroke-width="2.6" transform="rotate(18 {cx+6:.1f} {ty-1:.1f})"/>')
    s.append(f'<circle cx="{cx:.1f}" cy="{ty+1:.1f}" r="2.6" fill="{APR}" stroke="{OL}" stroke-width="1"/>')
    # اللصاقة
    lw, lh = w * 0.78, 21
    ly = body_top + (base - body_top) * 0.5 - lh / 2 + 4
    s.append(f'<rect x="{cx-lw/2:.1f}" y="{ly:.1f}" width="{lw:.1f}" height="{lh}" rx="4" fill="{CREAM}" stroke="{WINE}" stroke-width="1.6"/>')
    fs = 12.5 if len(label) > 4 else 14
    s.append(f'<text x="{cx:.1f}" y="{ly+lh/2+4.6:.1f}" text-anchor="middle" font-family="{FONT}" font-weight="800" font-size="{fs}" fill="{WINE}">{label}</text>')
    s.append('</g>')
    return "".join(s)


def circles(cx, base, w, h, color, pts, r):
    return "".join(f'<circle cx="{cx+dx*w:.1f}" cy="{base-dy*h:.1f}" r="{r}" fill="{color}" stroke="{OL}" stroke-width="1" opacity=".9"/>' for dx, dy in pts)


def g_scale(inner, tx, ty, k):
    return f'<g transform="translate({tx} {ty}) scale({k})">{inner}</g>'


def body():
    return (f'<ellipse cx="1050" cy="1700" rx="640" ry="22" fill="#2B1A14" opacity=".12" filter="url(#cab-blur)"/>'
            f'<rect x="458" y="122" width="1187" height="1490" rx="62" fill="url(#cab-body)" stroke="{OL}" stroke-width="8"/>'
            f'<rect x="494" y="180" width="1111" height="1363" rx="46" fill="url(#cab-int)" stroke="{OL}" stroke-width="5"/>'
            + "".join(f'<rect x="494" y="{y}" width="1111" height="34" rx="17" fill="{SHELF}" stroke="{OL}" stroke-width="5"/>'
                      f'<rect x="510" y="{y+34}" width="1079" height="14" fill="{OL}" opacity=".08"/>' for y in (570, 1006, 1452)))


def jars():
    K = 4.1
    row1 = [(695, "مخلل", "#9DB05A", "#7A8C3E", lambda cx, b, w, h: circles(cx, b, w, h, "#C9D88A", [(-.2, .25), (.15, .32), (-.05, .55), (.2, .62), (-.22, .7)], 5), (60, 74)),
            (1045, "مكدوس", "#5B2333", "#3E1522", lambda cx, b, w, h: "".join(f'<ellipse cx="{cx+dx*w:.1f}" cy="{b-dy*h:.1f}" rx="9" ry="6" fill="#7A2E45" stroke="{OL}" stroke-width="1"/>' for dx, dy in [(-.16, .25), (.16, .3), (0, .55), (-.18, .68)]), (60, 64)),
            (1398, "دبس", "#4A2414", "#2E150B", lambda cx, b, w, h: f'<path d="M{cx-w*0.32:.1f} {b-h*0.62:.1f} q{w*0.3:.1f} -5 {w*0.6:.1f} 0" stroke="#8C4A2A" stroke-width="2.5" fill="none" opacity=".7"/>', (62, 74))]
    row2 = [(706, "زيت", "#D9B845", "#B8952A", lambda cx, b, w, h: f'<ellipse cx="{cx+4:.1f}" cy="{b-h*0.45:.1f}" rx="{w*0.22:.1f}" ry="{h*0.2:.1f}" fill="#F0D86A" opacity=".6"/>', (61, 72)),
            (1051, "زعتر", "#7E8B3E", "#5E6A28", lambda cx, b, w, h: "".join(f'<circle cx="{cx+dx*w:.1f}" cy="{b-dy*h:.1f}" r="1.6" fill="#C7B063"/>' for dx, dy in [(-.25, .2), (-.1, .3), (.12, .22), (.24, .34), (-.2, .62), (.05, .7), (.22, .6), (-.05, .45), (.15, .48)]), (58, 66)),
            (1404, "لبنة", "#F2E9D8", "#D8CCB4", lambda cx, b, w, h: circles(cx, b, w, h, "#FFFDF6", [(-.18, .22), (.12, .2), (-.02, .42), (.2, .45), (-.2, .5)], 7) + f'<rect x="{cx-w*0.42:.1f}" y="{b-h*0.78:.1f}" width="{w*0.84:.1f}" height="8" fill="#C9B13F" opacity=".55"/>', (60, 68))]
    out, i = [], 0
    for base, row in ((570, row1), (1006, row2)):
        for cx, name, f, fd, tex, (w, h) in row:
            out.append(g_scale(jar(i, 0, 0, w, h, f, fd, name, tex(0, 0, w, h)), cx, base, K))
            i += 1
    return "".join(out)


def qr_path(x, y, size):
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data("مونة | من إيد تيتة")
    q.make(fit=True)
    m = q.get_matrix(); c = size / len(m)
    d = "".join(f'M{x+j*c:.2f} {y+i*c:.2f}h{c+.3:.2f}v{c+.3:.2f}h-{c+.3:.2f}z' for i, r in enumerate(m) for j, v in enumerate(r) if v)
    return f'<path d="{d}" fill="#2B1A14"/>'


def gift():
    cx, base = 1052, 1452
    w, h = 600, 270
    x0, top = cx - w / 2, base - h
    s = [f'<g class="jar" id="jar6" style="transform-origin:{cx}px {base}px"><ellipse cx="{cx}" cy="{base}" rx="{w*0.5}" ry="14" fill="{OL}" opacity=".16"/>',
         f'<rect x="{x0+24}" y="{top+62}" width="{w-48}" height="{h-62}" rx="20" fill="{WINE}" stroke="{OL}" stroke-width="10"/>',
         f'<rect x="{cx-34}" y="{top+62}" width="68" height="{h-62}" fill="{APR}" stroke="{OL}" stroke-width="7"/>',
         # الغطا مع الفيونكة (بيتحرّك لحاله بين فترة وفترة)
         f'<g class="glid" style="transform-origin:{cx}px {top+78}px">',
         f'<rect x="{x0}" y="{top}" width="{w}" height="78" rx="20" fill="#8E2A36" stroke="{OL}" stroke-width="10"/>',
         f'<rect x="{x0+24}" y="{top+12}" width="{w*0.45}" height="10" rx="5" fill="#fff" opacity=".18"/>',
         f'<rect x="{cx-34}" y="{top}" width="68" height="78" fill="{APR}" stroke="{OL}" stroke-width="7"/>',
         f'<path d="M{cx} {top} C{cx-150} {top-140} {cx-205} {top+10} {cx} {top}Z" fill="{APR}" stroke="{OL}" stroke-width="8"/>',
         f'<path d="M{cx} {top} C{cx+150} {top-140} {cx+205} {top+10} {cx} {top}Z" fill="{APR}" stroke="{OL}" stroke-width="8"/>',
         f'<circle cx="{cx}" cy="{top}" r="22" fill="{APR}" stroke="{OL}" stroke-width="8"/></g>']
    # كرت الـQR
    qx, qy, qw, qh = x0 + 50, top + 88, 172, 172
    s.append(f'<g transform="rotate(-3 {qx+qw/2} {qy+qh/2})"><rect x="{qx}" y="{qy}" width="{qw}" height="{qh}" rx="16" fill="{CREAM}" stroke="{OL}" stroke-width="6"/>')
    s.append(qr_path(qx + 30, qy + 14, 112))
    s.append(f'<text x="{qx+qw/2}" y="{qy+qh-14}" text-anchor="middle" font-family="{FONT}" font-weight="800" font-size="21" fill="{WINE}">امسح واسمع تيتة</text></g>')
    # كرت «من إيد تيتة»
    tx, ty = cx + 62, top + 110
    s.append(f'<path d="M{cx+30} {top+66} Q{cx+70} {top+92} {tx+20} {ty+44}" stroke="{OL}" stroke-width="5" fill="none"/>')
    s.append(f'<g transform="rotate(-5 {tx+118} {ty+46})"><rect x="{tx}" y="{ty}" width="236" height="92" rx="18" fill="{CREAM}" stroke="{WINE}" stroke-width="6"/>'
             f'<circle cx="{tx+22}" cy="{ty+48}" r="7" fill="{OL}"/>'
             f'<text x="{tx+128}" y="{ty+60}" text-anchor="middle" font-family="{FONT}" font-weight="800" font-size="36" fill="{WINE}">من إيد تيتة</text></g>')
    s.append('</g>')
    return "".join(s)


DEFS = (f'<defs><linearGradient id="cab-body" x1="0" x2="1"><stop offset="0" stop-color="{W_BODY}"/><stop offset="1" stop-color="{W_BODY_D}"/></linearGradient>'
        f'<linearGradient id="cab-int" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{INT_T}"/><stop offset="1" stop-color="{INT_B}"/></linearGradient>'
        f'<filter id="cab-blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="14"/></filter></defs>')


def flat_door(side):
    """باب مسكّر مسطّح 593×1490 (نص واجهة النملية)؛ بيفتح بـrotateY من الطرف الخارجي."""
    w, h = 593, 1490
    kx = 524 if side == "l" else 49
    a, b = (W_DOOR, W_BODY_D) if side == "l" else (W_BODY_D, W_DOOR)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="none"><defs>'
            f'<linearGradient id="cab-d{side}" x1="0" x2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
            f'<pattern id="cab-lat{side}" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="64" height="64" fill="{LAT_BG}"/><path d="M0 0H64M0 0V64" stroke="{LAT}" stroke-width="9"/></pattern></defs>'
            f'<rect x="4" y="4" width="{w-8}" height="{h-8}" rx="22" fill="url(#cab-d{side})" stroke="{OL}" stroke-width="8"/>'
            f'<rect x="56" y="60" width="{w-112}" height="{h-120}" rx="6" fill="url(#cab-lat{side})" stroke="{W_EDGE}" stroke-width="10"/>'
            f'<rect x="56" y="60" width="{w-112}" height="{h-120}" rx="6" fill="none" stroke="{OL}" stroke-width="4" opacity=".55"/>'
            f'<rect x="{kx}" y="{h/2-50}" width="20" height="100" rx="5" fill="#E0B05A" stroke="{OL}" stroke-width="4"/></svg>')


body_svg = f'<svg class="cab-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 1750" aria-hidden="true">{DEFS}{body()}{jars()}{gift()}</svg>'
(OUT / "cabinet-body.svg").write_text(body_svg)
(OUT / "cabinet-door-l.svg").write_text(flat_door("l"))
(OUT / "cabinet-door-r.svg").write_text(flat_door("r"))
print("ok", len(body_svg))
