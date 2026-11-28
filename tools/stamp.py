"""Add ?v=<content hash> to every local stylesheet and script in index.html, so browsers never mix a new page with cached old files."""
import hashlib,pathlib,re
root=pathlib.Path(__file__).resolve().parent.parent
p=root/'index.html';h=p.read_text(encoding='utf-8')
def v(m):
    f=m.group(2);d=hashlib.sha1((root/f).read_bytes()).hexdigest()[:8]
    return f'{m.group(1)}{f}?v={d}"'
h=re.sub(r'((?:href|src)=")((?:base|town|page)\.css|(?:engine|kit|content|page|town)\.js)(?:\?v=\w+)?"',v,h)
p.write_text(h,encoding='utf-8')
print('stamped index.html')
