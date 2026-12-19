"""앱 아이콘과 첫 화면(스플래시) 그림을 한 번에 만들어요.

쓰는 법: python3 store/make_icons.py <Pretendard 글꼴 폴더> [글자]
  글자 기본값은 '우연'(출판사 '계획된 우연').
만드는 파일: public 아이콘(웹·PWA), 안드로이드 mipmap·스플래시, iOS 앱 아이콘·스플래시.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
FONT_DIR = sys.argv[1]
TEXT = sys.argv[2] if len(sys.argv) > 2 else '우연'
BG = (15, 95, 89)
INK = (255, 255, 255)
ACCENT = (242, 201, 76)
FONT = os.path.join(FONT_DIR, 'Pretendard-Bold.otf')


def mark(size, scale, bg=True):
    """글자 묶음(글자 + 노란 밑줄)을 size 정사각형 가운데에 그려요. scale은 글자 묶음 너비 비율."""
    S = size * 4  # 크게 그린 뒤 줄여서 가장자리를 매끄럽게
    im = Image.new('RGBA', (S, S), BG + (255,) if bg else (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    target_w = S * scale
    fs = 100
    f = ImageFont.truetype(FONT, fs)
    w = d.textbbox((0, 0), TEXT, font=f)[2]
    fs = int(fs * target_w / w)
    f = ImageFont.truetype(FONT, fs)
    l, t, r, b = d.textbbox((0, 0), TEXT, font=f)
    tw, th = r - l, b - t
    gap = th * 0.16
    bar_h = max(th * 0.075, 4)
    total_h = th + gap + bar_h
    x = (S - tw) / 2 - l
    y = (S - total_h) / 2 - t
    d.text((x, y), TEXT, font=f, fill=INK)
    bx0, bx1 = (S - tw) / 2, (S + tw) / 2
    by0 = (S - total_h) / 2 + th + gap
    d.rectangle([bx0, by0, bx1, by0 + bar_h], fill=ACCENT)
    return im.resize((size, size), Image.LANCZOS)


def rounded(im, radius_ratio):
    S = im.size[0]
    m = Image.new('L', (S * 4, S * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, S * 4 - 1, S * 4 - 1], radius=int(S * 4 * radius_ratio), fill=255)
    out = im.copy()
    out.putalpha(m.resize((S, S), Image.LANCZOS))
    return out


def circle(im):
    S = im.size[0]
    m = Image.new('L', (S * 4, S * 4), 0)
    ImageDraw.Draw(m).ellipse([0, 0, S * 4 - 1, S * 4 - 1], fill=255)
    out = im.copy()
    out.putalpha(m.resize((S, S), Image.LANCZOS))
    return out


def save(im, rel, mode=None):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    (im.convert(mode) if mode else im).save(p, optimize=True)
    print('만듦', rel, im.size)


FULL = 0.62   # 꽉 찬 아이콘에서 글자 너비
SAFE = 0.46   # 가장자리가 잘릴 수 있는 아이콘(안드로이드 적응형, 마스커블)

# 웹·PWA
big = mark(1024, FULL)
save(big, 'public/icon-1024.png')
save(rounded(mark(512, FULL), 0.22), 'public/icon-512.png')
save(rounded(mark(192, FULL), 0.22), 'public/icon-192.png')
save(mark(180, FULL), 'public/apple-touch-icon.png')
save(mark(512, SAFE), 'public/icon-maskable-512.png')

# iOS 앱 아이콘(투명 없이)
save(big, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 'RGB')

# 안드로이드
res = 'android/app/src/main/res'
for name, px in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    save(rounded(mark(px, FULL), 0.12), f'{res}/mipmap-{name}/ic_launcher.png')
    save(circle(mark(px, 0.56)), f'{res}/mipmap-{name}/ic_launcher_round.png')
    save(mark(int(px * 2.25), SAFE * 0.9), f'{res}/mipmap-{name}/ic_launcher_foreground.png')


def splash(w, h):
    im = Image.new('RGB', (w, h), BG)
    s = int(min(w, h) * 0.5)
    m = mark(s, 0.42)
    im.paste(m.convert('RGB'), ((w - s) // 2, (h - s) // 2))
    return im


for name, (w, h) in {'mdpi': (320, 480), 'hdpi': (480, 800), 'xhdpi': (720, 1280), 'xxhdpi': (960, 1600), 'xxxhdpi': (1280, 1920)}.items():
    save(splash(w, h), f'{res}/drawable-port-{name}/splash.png')
    save(splash(h, w) if name != 'xxxhdpi' else splash(1920, 1280), f'{res}/drawable-land-{name}/splash.png')
save(splash(480, 320), f'{res}/drawable/splash.png')
for n in ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']:
    save(splash(2732, 2732), f'ios/App/App/Assets.xcassets/Splash.imageset/{n}')
