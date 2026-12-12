"""Prepare the reviewed render and publish only this prototype to local dist."""
from pathlib import Path
import io
import json
import shutil
import struct
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / 'public'
sys.path.insert(0,str(ROOT.parent / 'scripts'))
from office_template import render_office_index
required = ['office-corner-4k.png', 'office-corner.glb', 'index.html', 'studio.js', 'office-scene.js', 'document-flight.js', 'studio.css']
for name in required:
    if not (PUBLIC / name).is_file():
        raise FileNotFoundError(f'Prototype is incomplete: {name}')

# Replace embedded color PNGs without changing geometry or camera transforms.
for model_path in [PUBLIC / 'office-corner.glb', PUBLIC / 'office-corner-night.glb']:
    if not model_path.is_file():
        continue
    raw = model_path.read_bytes()
    json_length = struct.unpack_from('<I', raw, 12)[0]
    document = json.loads(raw[20:20 + json_length])
    binary_start = 28 + json_length
    old_binary = raw[binary_start:]
    images = {image['bufferView']: image for image in document.get('images', []) if image.get('mimeType') == 'image/png'}
    if images:
        binary = bytearray()
        for index, view in enumerate(document['bufferViews']):
            offset = view.get('byteOffset', 0)
            data = old_binary[offset:offset + view['byteLength']]
            if index in images:
                with Image.open(io.BytesIO(data)) as texture:
                    encoded = io.BytesIO()
                    texture.convert('RGB').save(encoded, format='JPEG', quality=98, subsampling=0)
                    data = encoded.getvalue()
                images[index]['mimeType'] = 'image/jpeg'
            while len(binary) % 4:
                binary.append(0)
            view['byteOffset'] = len(binary)
            view['byteLength'] = len(data)
            binary.extend(data)
        document['buffers'][0]['byteLength'] = len(binary)
        while len(binary) % 4:
            binary.append(0)
        encoded_json = json.dumps(document, separators=(',', ':')).encode()
        encoded_json += b' ' * (-len(encoded_json) % 4)
        total = 12 + 8 + len(encoded_json) + 8 + len(binary)
        model_path.write_bytes(struct.pack('<4sII', b'glTF', 2, total) + struct.pack('<I4s', len(encoded_json), b'JSON') + encoded_json + struct.pack('<I4s', len(binary), b'BIN\x00') + binary)
with Image.open(PUBLIC / 'office-corner-4k.png') as render:
    if render.size != (3840, 2160):
        raise ValueError(f'Expected a 4K source render, got {render.size}')
    preview = render.copy()
    preview.thumbnail((1920, 1080))
    preview.save(PUBLIC / 'office-corner-preview.webp', quality=90)
    render.save(PUBLIC / 'office-corner-display.webp', quality=95)
    render.crop((960, 1260, 2320, 1880)).save(PUBLIC / 'cabinet-detail.png')
night_render = PUBLIC / 'office-corner-night-4k.png'
if night_render.is_file():
    with Image.open(night_render) as render:
        if render.size != (3840, 2160):
            raise ValueError('Night source must be exactly 3840 x 2160')
        preview = render.copy()
        preview.thumbnail((1920, 1080))
        preview.save(PUBLIC / 'office-corner-night-preview.webp', quality=90)
        render.save(PUBLIC / 'office-corner-night-display.webp', quality=95)
rows=json.loads((ROOT.parent/'content/studies.json').read_text(encoding='utf-8-sig'))
(PUBLIC/'index.html').write_text(render_office_index(rows,'','../studi/','../static/site.css','../'),encoding='utf-8')
destination = ROOT.parent / 'dist' / 'studio'
destination.mkdir(exist_ok=True)
for source in PUBLIC.rglob('*'):
    if source.is_file():
        relative = source.relative_to(PUBLIC)
        if source.name in {'office-corner-draft.png', 'office-lightmap.png'}:
            continue
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
print('Published prototype to', destination)
for name in required + ['office-corner-preview.webp']:
    print(name, (destination / name).stat().st_size)
