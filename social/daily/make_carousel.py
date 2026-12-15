#!/usr/bin/env python3
"""Daily IG carousel 1080x1350: 1 interior, 2 texture close-up, 3 whole work (gallery), 4 price.
Usage: make_carousel.py <photo.png> <corner.png> <outprefix> --crop l,t,r,b --title T --artist A --price P --sizes S --zoom x,y,w
"""
import argparse, random, subprocess, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

F = '/tmp/fonts'; W, H = 1080, 1350
CREAM, GOLD, DARK = (241, 232, 214), (240, 184, 79), (34, 28, 24)

def font(n, s, v):
    f = ImageFont.truetype(f'{F}/{n}.ttf', s); f.set_variation_by_name(v); return f

def shadow(im, box, blur=24, alpha=150, off=(10, 22)):
    sh = Image.new('L', im.size, 0)
    x0, y0, x1, y1 = box
    ImageDraw.Draw(sh).rectangle([x0 + off[0], y0 + off[1], x1 + off[0], y1 + off[1]], fill=alpha)
    im.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(blur)))

def fit(art, mw, mh):
    s = min(mw / art.width, mh / art.height)
    return art.resize((int(art.width * s), int(art.height * s)), Image.LANCZOS)

def interior(art):
    random.seed(3)
    im = Image.new('RGB', (W, H), (236, 228, 214))
    # plaster wall with soft light from the left
    g = Image.linear_gradient('L').rotate(90).resize((W, H))
    im = Image.composite(Image.new('RGB', (W, H), (214, 203, 186)), im, g)
    px = im.load()
    for _ in range(60000):
        x, y = random.randrange(W), random.randrange(int(H * 0.8))
        r, gg, b = px[x, y]; d = random.randint(-6, 6)
        px[x, y] = (r + d, gg + d, b + d)
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    d = ImageDraw.Draw(im)
    floor = int(H * 0.80)
    d.rectangle([0, floor, W, H], fill=(150, 112, 80))
    for x in range(0, W, 130):
        d.line([x, floor, x - 40, H], fill=(132, 97, 68), width=3)
    d.rectangle([0, floor - 14, W, floor], fill=(245, 240, 232))  # skirting board
    # sideboard
    sx0, sx1, sy0, sy1 = 150, 930, floor - 250, floor - 40
    shadow(im, (sx0, sy0, sx1, sy1), 30, 120, (0, 30))
    d.rectangle([sx0, sy0, sx1, sy1], fill=(176, 132, 92))
    d.rectangle([sx0, sy0, sx1, sy0 + 16], fill=(160, 118, 80))
    for i in range(1, 3):
        xx = sx0 + (sx1 - sx0) * i // 3
        d.line([xx, sy0 + 26, xx, sy1 - 10], fill=(150, 110, 74), width=3)
    for lx in (sx0 + 40, sx1 - 52):
        d.rectangle([lx, sy1, lx + 12, floor - 14], fill=(70, 52, 38))
    # books
    d.rectangle([250, sy0 - 40, 420, sy0], fill=(92, 104, 92)); d.rectangle([265, sy0 - 70, 400, sy0 - 40], fill=(198, 160, 110))
    # painting
    a = fit(art, 700, 520)
    ax, ay = (W - a.width) // 2, sy0 - 90 - a.height
    shadow(im, (ax, ay, ax + a.width, ay + a.height), 20, 140, (14, 18))
    im.paste(a, (ax, ay))
    # vase with dry stems
    # only where it clears the painting; wide works get no vase
    vx = max(760, ax + a.width + 50)
    if vx + 90 <= sx1 - 10:
        d.ellipse([vx, sy0 - 150, vx + 90, sy0 + 4], fill=(222, 214, 200))
        for a in (-40, -10, 20, 45):
            d.line([vx + 45, sy0 - 120, vx + 45 + a, sy0 - 330], fill=(120, 96, 64), width=3)
    return im

def boards():
    random.seed(7)
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); x = 0
    while x < W:
        w = random.randint(58, 74); c = random.randint(20, 30)
        d.rectangle([x, 0, x + w, H], fill=(c, c, c + 2))
        for _ in range(40):
            gx = x + random.randint(2, w - 2); gg = c + random.randint(-5, 5)
            d.line([gx, 0, gx + random.randint(-6, 6), H], fill=(gg, gg, gg + 2))
        d.line([x, 0, x, H], fill=(8, 8, 9), width=3); x += w
    im = im.filter(ImageFilter.GaussianBlur(0.8))
    light = Image.new('L', (W, H), 0)
    ImageDraw.Draw(light).ellipse([W * .08, -H * .15, W * .92, H * .78], fill=255)
    return Image.composite(Image.eval(im, lambda v: min(255, int(v * 2.3))), im, light.filter(ImageFilter.GaussianBlur(160)))

def label(im, text, y, size=40, color=CREAM, f='ms', v='Medium'):
    ImageDraw.Draw(im).text((W / 2, y), text, font=font(f, size, v), fill=color, anchor='mm')

def main():
    p = argparse.ArgumentParser()
    p.add_argument('photo'); p.add_argument('corner'); p.add_argument('out')
    for k in ('crop', 'title', 'artist', 'price', 'sizes', 'zoom'): p.add_argument('--' + k, required=True)
    p.add_argument('--ztitle', default='Акварель зблизька')
    p.add_argument('--zsub', default='прозорі переходи кольору в кожній деталі')
    o = p.parse_args()
    art = Image.open(o.photo).convert('RGB').crop(tuple(int(v) for v in o.crop.split(',')))
    # 1 interior
    s1 = interior(art)
    ImageDraw.Draw(s1).text((W / 2, 96), o.title, font=font('pf', 64, 'Regular'), fill=DARK, anchor='mm')
    s1.save(o.out + '-1.jpg', quality=92)
    # 2 texture close-up
    zx, zy, zw = (int(v) for v in o.zoom.split(','))
    z = art.crop((zx, zy, zx + zw, zy + int(zw * H / W))).resize((W, H), Image.LANCZOS)
    band = Image.new('L', (W, H), 0); ImageDraw.Draw(band).rectangle([0, H - 230, W, H], fill=190)
    z.paste((20, 18, 16), (0, 0), band.filter(ImageFilter.GaussianBlur(30)))
    label(z, o.ztitle, H - 140, 44, CREAM, 'ms', 'SemiBold')
    label(z, o.zsub, H - 84, 34, (220, 210, 192), 'ms', 'Regular')
    z.save(o.out + '-2.jpg', quality=92)
    # 3 whole work
    s3 = boards(); a = fit(art, 900, 900); ax, ay = (W - a.width) // 2, (H - a.height) // 2 - 60
    shadow(s3, (ax, ay, ax + a.width, ay + a.height)); s3.paste(a, (ax, ay))
    label(s3, o.title, ay + a.height + 110, 64, CREAM, 'pf', 'Regular')
    label(s3, o.artist, ay + a.height + 180, 32, (200, 192, 178), 'ms', 'Regular')
    s3.save(o.out + '-3.jpg', quality=92)
    # 4 price
    s4 = boards()
    c = Image.open(o.corner).convert('RGB'); c = fit(c, 760, 486)
    cx, cy = (W - c.width) // 2, 150
    shadow(s4, (cx, cy, cx + c.width, cy + c.height)); s4.paste(c, (cx, cy))
    y = cy + c.height + 110
    label(s4, o.price, y, 84, GOLD, 'ms', 'SemiBold')
    label(s4, o.sizes, y + 95, 36, CREAM, 'ms', 'Regular')
    label(s4, 'Полотно на дерев\'яному підрамнику', y + 155, 36, CREAM, 'ms', 'Regular')
    label(s4, 'Доставка Новою поштою по Україні', y + 215, 36, CREAM, 'ms', 'Regular')
    label(s4, 'A R T F O L K', H - 80, 26, (190, 160, 100), 'ms', 'Medium')
    s4.save(o.out + '-4.jpg', quality=92)

if __name__ == '__main__':
    main()
