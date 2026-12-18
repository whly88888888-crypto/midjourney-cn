"""Create an unpacked Chrome extension ZIP from the allow-listed runtime files."""
from pathlib import Path
import argparse
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
EXTENSION = ROOT / 'Enhanced'
FILES = {
    'manifest.json', 'content.js', 'dictionary.js', 'NOTICE.txt', 'popup.js', 'popup.html',
    'icon16.png', 'icon32.png', 'icon48.png', 'icon128.png',
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=ROOT / 'dist')
    args = parser.parse_args()
    manifest = json.loads((EXTENSION / 'manifest.json').read_text(encoding='utf8'))
    version = manifest['version']
    if manifest['permissions'] != ['storage'] or manifest.get('host_permissions'):
        raise ValueError('Review permissions before packaging')
    if set(manifest['content_scripts'][0]['matches']) != {'https://midjourney.com/*', 'https://www.midjourney.com/*'}:
        raise ValueError('Unexpected website scope')
    if version != json.loads((ROOT / 'package.json').read_text(encoding='utf8'))['version']:
        raise ValueError('Version does not match package.json')
    if not all(version in (EXTENSION / f).read_text(encoding='utf8') for f in ['content.js', 'popup.html', 'NOTICE.txt']):
        raise ValueError('Check the version in the panel, popup and notice')
    if not all((EXTENSION / f).is_file() and not (EXTENSION / f).is_symlink() for f in FILES):
        raise ValueError('Missing file or symbolic link')
    args.out.mkdir(parents=True, exist_ok=True)
    output = args.out / f'Midjourney—中文增强版—{version}.zip'
    if not output.exists():
        with zipfile.ZipFile(output, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for f in sorted(FILES):
                entry = zipfile.ZipInfo(f, date_time=(2025, 1, 1, 0, 0, 0))
                entry.external_attr = 0o100644 << 16
                z.writestr(entry, (EXTENSION / f).read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(output) as z:
        if z.testzip() or len(z.namelist()) != len(FILES) or set(z.namelist()) != FILES or any(z.read(f) != (EXTENSION / f).read_bytes() for f in FILES):
            raise ValueError('A different ZIP exists at this path. Check it or choose another output directory.')
    print(output)
    print('SHA-256', hashlib.sha256(output.read_bytes()).hexdigest())


if __name__ == '__main__':
    main()
