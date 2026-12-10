"""Render brand-approved share cards from existing site photo assets.

Usage: python3 scripts/generate-social-og.py --font-dir /usr/share/fonts/opentype/noto
Uses NotoSansCJK-{Regular,Bold}.ttc (Traditional Chinese face, index 3).
"""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1] / 'public'
W, H = 1200, 630
CASES = [
    ('overview-20261210', '林口、龜山在地', '台北市、新北市、桃園市到府',
     ('居家清潔', '裝潢細清', '退租入住', '大掃除', '廚房重油汙', '浴室除霉'),
     'cases/site-cleaning-hero.jpg', '特殊清潔也可詢問'),

]

def make(font_dir, item):
    slug, headline, area, services, photo, detail = item
    def font(size, bold=False):
        return ImageFont.truetype(str(font_dir / ('NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc')), size, index=3)
    image = ImageOps.fit(ImageOps.exif_transpose(Image.open(ROOT / photo)).convert('RGB'), (W,H), centering=(.50,.53))
    image = ImageEnhance.Color(image).enhance(.70)
    image = Image.blend(image, Image.new('RGB',(W,H),'#123939'),.44)
    d=ImageDraw.Draw(image)
    d.rounded_rectangle((270,30,930,604), radius=34, fill='#143532')
    d.rounded_rectangle((286,22,914,590), radius=28, fill='#FAF8F0', outline='#E7D8AC',width=2)
    d.rounded_rectangle((530,22,670,29),radius=3,fill='#19665C')
    def center(y,text,size,color='#173C39',bold=False):
        ft=font(size,bold)
        assert d.textlength(text,font=ft)<540
        d.text((600,y),text,fill=color,font=ft,anchor='mm')
    logo=Image.open(ROOT/'brand/logo-mark-transparent.png').convert('RGBA')
    logo.thumbnail((61,61),Image.Resampling.LANCZOS)
    image.paste(logo,(356,60),logo)
    d.text((424,91),'潔淨坊清潔工作室',fill='#173C39',font=font(33,True),anchor='lm')
    center(173,headline,67,bold=True)
    d.rounded_rectangle((317,225,883,296),radius=16,fill='#19665C')
    center(260,area,38,'#FFFFFF',True)
    if len(services)==6:
        for i,label in enumerate(services):
            x=320+(i%2)*286;y=315+(i//2)*56
            d.rounded_rectangle((x,y,x+274,y+48),radius=12,fill='#EBF1E8')
            d.text((x+137,y+23),label,font=font(30,True),fill='#254642',anchor='mm')
        center(502,detail,26,'#375952')
    else:
        for i,label in enumerate(services):
            center(329+i*55,label,34,bold=True)
            if i!=len(services)-1:d.line((375,356+i*55,825,356+i*55),fill='#D7E1D7',width=2)
        center(493,detail,28,'#375952')
    center(548,'LINE 傳照片詢價｜jjf.tw',32,'#0A5147',True)
    dest=ROOT/'og'/f'{slug}.jpg';dest.parent.mkdir(exist_ok=True)
    image.save(dest,'JPEG',quality=86,optimize=True,subsampling=1)
    print(dest.relative_to(ROOT),dest.stat().st_size)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--font-dir',type=Path,default=Path('/usr/share/fonts/opentype/noto'))
    opts=ap.parse_args()
    for case in CASES: make(opts.font_dir,case)
