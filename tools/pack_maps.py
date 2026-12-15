#!/usr/bin/env python3
"""Gom ảnh bản vẽ thành các file gói maps/pack_NN.bin (mỗi gói <= 24 MB).

Dùng khi có thêm bản vẽ mới (ảnh lẻ maps/map_XXX.jpg do khung Quản trị tạo ra):
    python3 tools/pack_maps.py          # gộp ảnh lẻ vào gói, cập nhật data/maps.json
    python3 tools/pack_maps.py --xoa    # như trên và xóa ảnh lẻ đã gộp

Giới hạn 24 MB mỗi gói để vừa Cloudflare Pages (25 MiB mỗi file).
"""
import json, os, sys, glob
LIM = 24_000_000
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
mj = os.path.join(root, 'data', 'maps.json')
maps = json.load(open(mj, encoding='utf8'))
maps.sort(key=lambda x: x['id'])

def read(m):
    pk = m.get('pk')
    if pk:
        p = os.path.join(root, 'maps', 'pack_%02d.bin' % pk[0])
        if os.path.exists(p):
            with open(p, 'rb') as f:
                f.seek(pk[1]); return f.read(pk[2])
    p = os.path.join(root, m['file'])
    if os.path.exists(p):
        return open(p, 'rb').read()
    sys.exit('Thiếu ảnh: ' + m['file'])

blobs = [read(m) for m in maps]
for p in glob.glob(os.path.join(root, 'maps', 'pack_*.bin')):
    os.remove(p)
cur = bytearray(); idx = 1; sizes = []
def flush():
    global cur, idx
    if cur:
        open(os.path.join(root, 'maps', 'pack_%02d.bin' % idx), 'wb').write(cur)
        sizes.append(len(cur)); idx += 1; cur = bytearray()
for m, b in zip(maps, blobs):
    if len(cur) + len(b) > LIM: flush()
    m['pk'] = [idx, len(cur), len(b)]; cur += b
flush()
json.dump(maps, open(mj, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
if '--xoa' in sys.argv:
    for m in maps:
        p = os.path.join(root, m['file'])
        if os.path.exists(p): os.remove(p)
print('Đã gom %d ảnh vào %d gói (lớn nhất %.1f MiB)' % (len(maps), len(sizes), max(sizes) / 1048576))
