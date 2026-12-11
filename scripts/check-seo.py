#!/usr/bin/env python3
"""Validate a production Jekyll build without requesting external services."""
import argparse
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals, self.graphs, self.links = [], [], []
        self.meta = {}
        self.h1 = 0
        self.in_json = False
        self.buffer = ''
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonicals.append(a.get('href'))
        if tag == 'meta':
            key = a.get('name') or a.get('property')
            if key:
                self.meta.setdefault(key, []).append(a.get('content', ''))
        if tag == 'h1':
            self.h1 += 1
        if tag == 'a':
            self.links.append(a.get('href', ''))
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_json, self.buffer = True, ''
    def handle_data(self, data):
        if self.in_json:
            self.buffer += data
    def handle_endtag(self, tag):
        if tag == 'script' and self.in_json:
            parsed = json.loads(self.buffer)
            if '@graph' in parsed:
                self.graphs.append(parsed)
            self.in_json = False

def parse(path):
    page = Page()
    page.feed(path.read_text())
    return page

parser = argparse.ArgumentParser()
parser.add_argument('build', type=Path)
parser.add_argument('--baseline', type=Path)
args = parser.parse_args()
root = args.build
if args.baseline:
    baseline = json.loads(args.baseline.read_text())
    for path, digest in baseline['posts'].items():
        assert hashlib.sha256(Path(path).read_bytes()).hexdigest() == digest, path
    assert hashlib.sha256(Path('robots.txt').read_bytes()).hexdigest() == baseline['robots']
    assert all((root / path).exists() for path in baseline['routes']), 'Existing route removed'
    print('Existing article files, robots.txt and HTML routes preserved.')
checked = 0
for path in root.rglob('*.html'):
    page = parse(path)
    if not page.graphs:
        continue
    assert len(page.canonicals) == 1, (path, page.canonicals)
    graph = page.graphs[0]['@graph']
    assert all(node.get('@type') and node.get('@id') for node in graph), path
    content = next(n for n in graph if n['@type'] in ('WebPage', 'CollectionPage', 'BlogPosting'))
    # Preserve headings inside legacy articles; new directory pages have one H1.
    assert page.h1 >= 1 if content['@type'] == 'BlogPosting' else page.h1 == 1, (path, page.h1)
    assert content['url'] == page.canonicals[0], path
    checked += 1
for slug in ('twitter-delete-account', 'telegram-no-search-gorup'):
    legacy_page = parse(root / ('docs/' + slug + '.html'))
    assert legacy_page.canonicals == ['https://tggsearch.github.io/docs/' + slug + '.html'], slug
archive = parse(root / 'docs/page2/index.html')
assert archive.canonicals == ['https://tggsearch.github.io/docs/page2/']
assert any('#tutorial-list' in href for href in archive.links)
urls = [el.text for el in ET.parse(root / 'sitemap.xml').findall('.//{*}loc')]
assert len(urls) == len(set(urls)), 'Duplicate sitemap canonical'
assert not any('/docs/page' in urlsplit(url).path for url in urls), 'Noindex archive in sitemap'
home = parse(root / 'index.html')
assert len(home.meta.get('description', [])) == 1
assert 'QQ' not in home.meta['description'][0]
assert not any('noindex' in rule for rule in home.meta.get('robots', []))
descriptions = {home.meta['description'][0]}
archives = list(root.glob('docs/page*/index.html'))
for path in archives:
    archive_page = parse(path)
    assert any('noindex' in rule and 'follow' in rule for rule in archive_page.meta.get('robots', [])), path
    assert len(archive_page.meta.get('description', [])) == 1, path
    description = archive_page.meta['description'][0]
    assert description not in descriptions, path
    descriptions.add(description)
    assert archive_page.meta.get('og:description') == [description], path
    graph = archive_page.graphs[0]['@graph']
    assert next(n for n in graph if n['@type'] == 'WebPage')['description'] == description, path
for name in ('telegram', 'twitter', 'youtube', 'exchange', 'account', 'line', 'gmail'):
    category = parse(root / (name + '.html'))
    assert not any('noindex' in rule for rule in category.meta.get('robots', [])), name
print(f'Validated unique descriptions and noindex/follow on {len(archives)} archives; home and categories remain indexable.')
for url in urls:
    assert urlsplit(url).netloc == 'tggsearch.github.io', url
    path = unquote(urlsplit(url).path).lstrip('/')
    target = root / path
    if target.is_dir():
        target /= 'index.html'
    if not target.exists() and not path.endswith('.html'):
        target = root / (path + '.html')
    assert target.exists(), url
    assert not path.endswith(('.css', '.json')), url
knowledge = json.loads((root / 'knowledge.json').read_text())
resources = json.loads((root / 'ai-resources.json').read_text())
assert len(resources['resources']) == len({r['id'] for r in resources['resources']})
assert all(r['url'].startswith('https://') and r['verified'] for r in resources['resources'])
blocked = ('/docs/91.html', '/docs/chigua.html', '/docs/youtube-download.html', '/docs/302.html')
assert not any(urlsplit(a['url']).path in blocked for a in knowledge['articles'])
assert not any(urlsplit(url).path in blocked for url in urls)
print(f'Validated {checked} HTML metadata graphs, {len(urls)} sitemap entries, '
      f'{len(knowledge["articles"])} public article records and {len(resources["resources"])} AI resources.')
