#!/usr/bin/env python3
"""คิวโพสต์แฟนเพจร้าน (social/fb-queue.json) — ระบบของร้านอ่านไฟล์นี้ทุก 10 นาที แล้วตั้งเวลาโพสต์ผ่าน Graph API ให้เอง

เพิ่ม/แก้โพสต์ (เลขเดิม = แก้โพสต์ที่ตั้งเวลาไว้):
    python3 tools/fb_queue.py add <เลข> "<วันเวลา เช่น 2026-12-25 07:00>" <ไฟล์รูป.jpg> <ไฟล์ข้อความ.txt>
ยกเลิกโพสต์ที่ตั้งเวลาไว้:
    python3 tools/fb_queue.py cancel <เลข>
ดูคิว:
    python3 tools/fb_queue.py list

กติกา: เวลาเป็นเวลาไทย ต้องล่วงหน้าอย่างน้อย 30 นาทีนับจากตอน push · ข้อความห้ามมีลิงก์หรือชื่อโดเมน (เพจโดนจำกัดลิงก์)
หลัง push ดูผลได้ที่ https://atchanai-front-desk.atchanaiair.workers.dev/fb-queue (เติม ?sync=1 เพื่อให้อ่านคิวทันที)
"""
import json, os, re, shutil, sys
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUEUE = os.path.join(ROOT, 'social', 'fb-queue.json')
IMG_DIR = os.path.join(ROOT, 'social', 'img')
TH = timezone(timedelta(hours=7))
README = ('คิวโพสต์แฟนเพจร้าน ระบบของร้านอ่านไฟล์นี้ทุก 10 นาทีแล้วตั้งเวลาโพสต์ให้ตรงกับไฟล์ '
          '(แก้ข้อความ/เวลา = แก้โพสต์, cancel:true = ยกเลิก) แก้ด้วย tools/fb_queue.py ห้ามใส่ลิงก์หรือชื่อโดเมนในข้อความ')


def load():
    if os.path.exists(QUEUE):
        return json.load(open(QUEUE, encoding='utf-8'))
    return {'_readme': README, 'posts': []}


def save(q):
    now = datetime.now(TH)
    keep, used = [], set()
    for p in q['posts']:                       # ล้างรายการที่ผ่านไปเกิน 3 วัน (ระบบจำผลไว้เองแล้ว)
        if datetime.fromisoformat(p['at']) >= now - timedelta(days=3):
            keep.append(p); used.add(os.path.basename(p['image']))
    q['posts'] = keep[-15:]
    q['_readme'] = README
    os.makedirs(os.path.dirname(QUEUE), exist_ok=True)
    json.dump(q, open(QUEUE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if os.path.isdir(IMG_DIR):                 # ลบรูปที่ไม่มีโพสต์ใช้แล้ว repo จะได้ไม่บวม
        for f in os.listdir(IMG_DIR):
            if f not in used:
                os.remove(os.path.join(IMG_DIR, f))


def add(num, when, image, caption_file):
    at = datetime.strptime(when, '%Y-%m-%d %H:%M').replace(tzinfo=TH)
    if at < datetime.now(TH) + timedelta(minutes=30):
        sys.exit('เวลาต้องล่วงหน้าอย่างน้อย 30 นาที')
    caption = open(caption_file, encoding='utf-8').read().strip()
    if re.search(r'https?://|www\.|\.com\b|\.co\.th\b|lin\.ee', caption, re.I):
        sys.exit('ข้อความมีลิงก์หรือชื่อโดเมน เพจโพสต์ไม่ได้ ให้ลบออกก่อน')
    if not caption:
        sys.exit('ข้อความว่าง')
    if not re.fullmatch(r'[\w\-.]+\.(jpe?g|png)', os.path.basename(image), re.I):
        sys.exit('ชื่อไฟล์รูปใช้ได้เฉพาะ a-z 0-9 - _ . และต้องเป็น .jpg/.png')
    os.makedirs(IMG_DIR, exist_ok=True)
    dest = os.path.join(IMG_DIR, os.path.basename(image))
    if os.path.abspath(image) != dest:
        shutil.copyfile(image, dest)
    q = load()
    q['posts'] = [p for p in q['posts'] if p['id'] != num]
    q['posts'].append({'id': num, 'at': at.isoformat(), 'image': 'social/img/' + os.path.basename(image), 'caption': caption})
    q['posts'].sort(key=lambda p: p['at'])
    save(q)
    print('เข้าคิวแล้ว', num, at.strftime('%d/%m %H:%M'), '—', caption.split('\n')[0][:50])


def cancel(num):
    q = load(); hit = False
    for p in q['posts']:
        if p['id'] == num:
            p['cancel'] = True; hit = True
    if not hit:
        sys.exit('ไม่เจอเลขนี้ในคิว')
    save(q); print('สั่งยกเลิกแล้ว', num)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 5 and a[0] == 'add': add(*a[1:])
    elif len(a) == 2 and a[0] == 'cancel': cancel(a[1])
    elif a == ['list']:
        for p in load()['posts']:
            print(p['id'], p['at'], '(ยกเลิก)' if p.get('cancel') else '', p['caption'].split('\n')[0][:50])
    else:
        sys.exit(__doc__)
