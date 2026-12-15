# 교재 PDF를 쪽마다 WebP 그림으로 바꿉니다.  python3 tools/book-render.py 교재.pdf <그림 폴더> [가로 픽셀=1600]
import sys, os, pymupdf
from PIL import Image
pdf, out = sys.argv[1], sys.argv[2]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
os.makedirs(out, exist_ok=True)
d = pymupdf.open(pdf)
for i, p in enumerate(d):
    z = W / p.rect.width; pm = p.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False)
    Image.frombytes('RGB', (pm.width, pm.height), pm.samples).save(os.path.join(out, 'p%03d.webp' % (i + 1)), 'WEBP', quality=80, method=6)
print(d.page_count, 'pages', pm.width, 'x', pm.height)
