"""Vendor the games' existing art/audio and pinned engine for independent hosting."""
import concurrent.futures, hashlib, json, pathlib, subprocess, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'generated'
OUT.mkdir(parents=True, exist_ok=True)
jobs = {}
maps = []
for path in (ROOT / 'games').glob('*/asset_map.json'):
    data = json.loads(path.read_text())
    for asset in data.values():
        for key in ['url', 'opus_url']:
            url = asset.get(key)
            if not url or not url.startswith('https://'): continue
            suffix = pathlib.PurePosixPath(urllib.parse.urlparse(url).path).suffix or '.bin'
            name = hashlib.sha256(url.encode()).hexdigest()[:20] + suffix
            jobs[url] = OUT / name
            asset[key] = '../../assets/generated/' + name
    maps.append((path, data))

def download(item):
    url, dest = item
    if dest.exists() and dest.stat().st_size: return
    result = subprocess.run(['curl', '-fsS', '--retry', '2', '--max-time', '90', url, '-o', str(dest)], capture_output=True)
    if result.returncode: raise RuntimeError(dest.name + ': download failed')

with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    for i, _ in enumerate(pool.map(download, jobs.items()), 1):
        if i % 25 == 0: print(f'{i}/{len(jobs)} assets downloaded', flush=True)
for path, data in maps:
    path.write_text(json.dumps(data, indent=2) + '\n')
vendor = ROOT / 'assets' / 'vendor'
vendor.mkdir(exist_ok=True)
download(('https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js', vendor / 'phaser.min.js'))
download(('https://cdn.jsdelivr.net/npm/@fontsource/fredoka@5.2.8/files/fredoka-latin-600-normal.woff2', vendor / 'fredoka-600.woff2'))
download(('https://cdn.jsdelivr.net/npm/@fontsource/fredoka@5.2.8/files/fredoka-latin-700-normal.woff2', vendor / 'fredoka-700.woff2'))
print(f'All {len(jobs)} assets and the engine are local.', flush=True)
