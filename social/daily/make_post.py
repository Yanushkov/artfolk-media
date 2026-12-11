#!/usr/bin/env python3
"""Daily IG post 1080x1350 in ArtFolk "galereya" style (dark boards, light on canvas).
Usage: make_post.py <photo> <out.jpg> --crop l,t,r,b --title "..." --sub "..." --price "..."
"""
import argparse, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONTS = '/tmp/fonts'
W, H = 1080, 1350

def font(name, size, var):
    f = ImageFont.truetype(f'{FONTS}/{name}.ttf', size)
    f.set_variation_by_name(var)
    return f

def wall():
    random.seed(7)
    im = Image.new('RGB', (W, H), (22, 22, 24))
    d = ImageDraw.Draw(im)
    x = 0
    while x < W:
        w = random.randint(58, 74)
        c = random.randint(20, 30)
        d.rectangle([x, 0, x + w, H], fill=(c, c, c + 2))
        for _ in range(40):  # grain
            gx = x + random.randint(2, w - 2)
            g = c + random.randint(-5, 5)
            d.line([gx, 0, gx + random.randint(-6, 6), H], fill=(g, g, g + 2), width=1)
        d.line([x, 0, x, H], fill=(8, 8, 9), width=3)
        x += w
    im = im.filter(ImageFilter.GaussianBlur(0.8))
    # spotlight from top centre
    light = Image.new('L', (W, H), 0)
    ImageDraw.Draw(light).ellipse([W * 0.08, -H * 0.15, W * 0.92, H * 0.78], fill=255)
    light = light.filter(ImageFilter.GaussianBlur(160))
    bright = Image.eval(im, lambda v: min(255, int(v * 2.3)))
    return Image.composite(bright, im, light)

def main():
    a = argparse.ArgumentParser()
    a.add_argument('photo'); a.add_argument('out')
    a.add_argument('--crop', required=True)
    a.add_argument('--title', required=True)
    a.add_argument('--sub', required=True)
    a.add_argument('--price', required=True)
    o = a.parse_args()
    im = wall()
    art = Image.open(o.photo).convert('RGB').crop(tuple(int(v) for v in o.crop.split(',')))
    maxw, maxh = 860, 760
    s = min(maxw / art.width, maxh / art.height)
    art = art.resize((int(art.width * s), int(art.height * s)), Image.LANCZOS)
    ax, ay = (W - art.width) // 2, 90 + (maxh - art.height) // 2
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).rectangle([ax + 10, ay + 22, ax + art.width + 10, ay + art.height + 26], fill=170)
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    im.paste((0, 0, 0), (0, 0), sh)
    im.paste(art, (ax, ay))
    d = ImageDraw.Draw(im)
    cream, gold = (241, 232, 214), (240, 184, 79)
    y = 90 + maxh + 70
    ft = font('pf', 76, 'Regular')
    d.text((W / 2, y), o.title, font=ft, fill=cream, anchor='mt')
    y += 112
    d.text((W / 2, y), o.sub, font=font('ms', 34, 'Regular'), fill=(200, 192, 178), anchor='mt')
    y += 66
    d.text((W / 2, y), o.price, font=font('ms', 38, 'SemiBold'), fill=gold, anchor='mt')
    d.text((W / 2, H - 70), 'A R T F O L K', font=font('ms', 26, 'Medium'), fill=(190, 160, 100), anchor='mb')
    im.save(o.out, quality=92)

if __name__ == '__main__':
    main()
