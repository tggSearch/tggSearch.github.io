#!/usr/bin/env python3
"""Optimize published static images in place without changing URLs.
Already-small and animated assets are left intact. Use --check for an inventory.
Requires Pillow. Default threshold: 80 KiB; screenshot width limit: 1440 px.
"""
import argparse
import hashlib
import json
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    ledger_path = Path("_data/image_compression.json")
    ledger = json.loads(ledger_path.read_text()) if ledger_path.exists() else {}
    total_before = total_after = changed = 0
    for path in sorted(Path('assets').rglob('*')):
        if path.suffix.lower() not in {'.png', '.jpg', '.jpeg', '.webp'}:
            continue
        original = path.read_bytes()
        total_before += len(original)
        result = original
        with Image.open(BytesIO(original)) as image:
            if ledger.get(str(path)) != hashlib.sha256(original).hexdigest() and not getattr(image, 'is_animated', False) and len(original) > 80 * 1024:
                image = ImageOps.exif_transpose(image)
                if path.suffix.lower() == '.png':
                    # Keep logos, transparency, and fine text lossless.
                    out = BytesIO()
                    image.save(out, format='PNG', optimize=True)
                    candidate = out.getvalue()
                else:
                    if image.width > 1440:
                        image = image.resize((1440, round(image.height * 1440 / image.width)), Image.Resampling.LANCZOS)
                    out = BytesIO()
                    if path.suffix.lower() == '.webp':
                        image.save(out, format='WEBP', quality=78, method=6)
                    else:
                        image.convert('RGB').save(out, format='JPEG', quality=80, optimize=True, progressive=True)
                    candidate = out.getvalue()
                if len(candidate) < len(original) * .95:
                    result = candidate
        total_after += len(result)
        if not args.check:
            ledger[str(path)] = hashlib.sha256(result).hexdigest()
        if result != original:
            changed += 1
            if not args.check:
                path.write_bytes(result)
            print(f'{path}: {len(original)//1024} -> {len(result)//1024} KiB')
    if not args.check:
        ledger_path.write_text(json.dumps(ledger, indent=2, sort_keys=True) + "\n")
    print(f'{"Potential" if args.check else "Applied"}: {changed} images; {total_before:,} -> {total_after:,} bytes; saved {100*(total_before-total_after)/max(total_before,1):.1f}%')


if __name__ == '__main__':
    main()
