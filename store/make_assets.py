"""스토어 등록용 그림 만들기: 아이콘 512, 구글 대표 그림 1024x500, 안드로이드·아이폰 화면 캡처(설명 글 포함).
실행: python3 store/make_assets.py <앱 이름> <화면 캡처 폴더> <Pretendard 폰트 폴더>
화면 캡처는 ci-app-screens 브랜치의 02-study.png, 03-lectures.png, 04b-play-loaded.png 를 써요(에뮬레이터에서 찍은 앱 화면)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

NAME, SHOTS, FONTS = sys.argv[1], sys.argv[2], sys.argv[3]
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'assets')
os.makedirs(OUT, exist_ok=True)
BRAND = (15, 95, 89)
CREAM = (247, 245, 240)

def font(weight, size):
    return ImageFont.truetype(os.path.join(FONTS, f'Pretendard-{weight}.otf'), size)

def center_text(d, y, text, f, w, fill):
    tw = d.textlength(text, font=f)
    d.text(((w - tw) / 2, y), text, font=f, fill=fill)

def rounded(im, r):
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width, im.height), r, fill=255)
    out = Image.new('RGBA', im.size)
    out.paste(im, (0, 0), mask)
    return out

# 1) 아이콘 512 (구글 플레이)
icon = Image.open(os.path.join(ROOT, '..', 'public', 'icon-1024.png')).convert('RGBA')
icon.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'play-icon-512.png'))

# 2) 구글 대표 그림 1024x500
fg = Image.new('RGB', (1024, 500), BRAND)
d = ImageDraw.Draw(fg)
ic = icon.resize((180, 180), Image.LANCZOS)
fg.paste(ic, (90, 160), ic)
d.text((310, 150), NAME, font=font('ExtraBold', 64), fill='white')
d.text((312, 240), '청소년상담사 3급 · 6분 요점 강의', font=font('SemiBold', 34), fill=(214, 236, 232))
d.text((312, 292), '칠판 판서 · AI 음성 · 확인 문제 · 간격 복습', font=font('Medium', 28), fill=(170, 210, 203))
fg.save(os.path.join(OUT, 'play-feature-1024x500.png'))

# 3) 화면 캡처 + 설명 글
shots = [
    ('02-study.png', '오늘 할 강의와 복습을 한눈에', '다음 강의 · 오늘 복습 · 시험까지 남은 날'),
    ('03-lectures.png', '6과목, 6분 요점 강의', '기본서와 기출 5년 치로 만든 요점 정리'),
    ('04b-play-loaded.png', '칠판 판서로 듣는 AI 강의', '장면마다 확인 문제 · 틀린 개념은 다시'),
]
sizes = {'android-1080x2160': (1080, 2160), 'iphone-6.9-1320x2868': (1320, 2868), 'iphone-6.5-1284x2778': (1284, 2778)}
for tag, (W, H) in sizes.items():
    for i, (fn, title, sub) in enumerate(shots, 1):
        canvas = Image.new('RGB', (W, H), BRAND)
        d = ImageDraw.Draw(canvas)
        s = W / 1080
        center_text(d, int(110 * s), title, font('ExtraBold', int(66 * s)), W, 'white')
        center_text(d, int(205 * s), sub, font('Medium', int(36 * s)), W, (200, 228, 223))
        shot = Image.open(os.path.join(SHOTS, fn)).convert('RGB')
        top = int(300 * s)
        avail_h = H - top
        sw = int(W * 0.84)
        sh = int(shot.height * sw / shot.width)
        if sh > avail_h + int(60 * s):  # 아래는 살짝 잘려도 괜찮아요(휴대폰 화면이 아래로 이어지는 느낌)
            pass
        shot = shot.resize((sw, sh), Image.LANCZOS)
        frame = Image.new('RGB', (sw + int(24 * s), sh + int(24 * s)), (10, 60, 56))
        frame = rounded(frame, int(56 * s))
        canvas.paste(frame, ((W - frame.width) // 2, top), frame)
        canvas.paste(rounded(shot, int(44 * s)), ((W - sw) // 2, top + int(12 * s)), rounded(shot, int(44 * s)))
        canvas.save(os.path.join(OUT, f'{tag}-{i}.png'))
print('만든 파일:', sorted(os.listdir(OUT)))
