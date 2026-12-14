"""Catalog fixtures only: never invoke the production build or change content."""

from copy import deepcopy
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import build
import office_template


class _Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.links.append(dict(attrs))


class CategoryCatalogTests(unittest.TestCase):
    def setUp(self):
        self.rows = json.loads(build.DATA_PATH.read_text(encoding='utf-8-sig'))
        self.catalog = json.loads((build.ROOT / 'content/office-drawers.json').read_text(encoding='utf-8'))
        self.temporary = TemporaryDirectory(prefix='arich-category-fixture-')
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        (self.root / 'content').mkdir()
        (self.root / 'studio/public').mkdir(parents=True)
        for name in ('scene.json', 'room-regions.json', 'room-objects.json'):
            shutil.copy2(build.ROOT / 'studio/public' / name, self.root / 'studio/public' / name)
        # Exercise all replacements without racing edits to the production HTML.
        (self.root / 'studio/office.html').write_text(
            '<svg>{{OBJECTS}}</svg><nav>{{PROJECT_CARDS}}</nav>'
            '<nav>{{EVIDENCE_LINKS}}</nav>'
            '<script id="projects-data" type="application/json">{{PROJECTS_JSON}}</script>',
            encoding='utf-8',
        )
        self.addCleanup(patch.stopall)
        patch.object(office_template, 'ROOT', self.root).start()

    def render(self, rows, catalog):
        (self.root / 'content/office-drawers.json').write_text(json.dumps(catalog), encoding='utf-8')
        markup = office_template.render_office_index(rows)
        links = _Anchors()
        links.feed(markup)
        data = json.loads(re.search(r'<script id="projects-data"[^>]*>(.*?)</script>', markup).group(1))
        return markup, links.links, {project['slug']: project for project in data}

    def fifth_project_fixture(self):
        row = deepcopy(next(row for row in self.rows if row['slug'] == 'karhutla-pulse'))
        row.update(slug='fixture-study', title='Fixture Study')
        # Order is intentionally different from the three legacy source exports.
        rows = build.validate_studies([row, *reversed(deepcopy(self.rows))])
        catalog = deepcopy(self.catalog)
        groups = {group['slug']: group for group in catalog['drawers']}
        groups['karhutla-pulse']['projects'].append('fixture-study')
        groups['salifort-motors']['projects'] = ['body-performance']
        groups['rupiah-index']['projects'] = ['salifort-motors', 'rupiah-index']
        return rows, catalog

    def test_current_catalog_retains_all_projects(self):
        rows = build.validate_studies(self.rows)
        _, links, projects = self.render(rows, self.catalog)
        self.assertEqual(set(projects), {row['slug'] for row in rows} | {'body-performance'})
        self.assertEqual(len([link for link in links if 'data-project' in link]), len(rows) + 1)

    def test_fifth_project_and_membership_are_independent_of_physical_ids(self):
        rows, catalog = self.fifth_project_fixture()
        _, links, projects = self.render(rows, catalog)
        self.assertEqual(len(projects), len(rows) + 1)
        self.assertEqual(projects['body-performance']['drawerSlug'], 'salifort-motors')
        self.assertEqual(projects['salifort-motors']['drawerSlug'], 'rupiah-index')
        self.assertEqual(projects['fixture-study']['drawerSlug'], 'karhutla-pulse')
        self.assertEqual(projects['body-performance']['drawer'], 'DrawerSalifort')
        self.assertEqual(projects['salifort-motors']['drawer'], 'DrawerRupiah')
        self.assertIn('<title>Fixture Study', build.render_study_page(rows[0]))
        self.assertEqual(len([link for link in links if 'data-project' in link]), len(rows) + 1)
        for kind in ('drawer', 'print'):
            anchors = [link for link in links if link.get('data-object') == kind]
            self.assertEqual(len(anchors), 3)
            self.assertEqual({link['data-slug'] for link in anchors}, {group['slug'] for group in catalog['drawers']})
            for group in catalog['drawers']:
                anchor = next(link for link in anchors if link['data-slug'] == group['slug'])
                self.assertEqual(anchor['href'], projects[group['projects'][0]]['href'])
                self.assertEqual(anchor['aria-label'], 'Buka kategori ' + group['title'])
        evidence = [link for link in links if 'data-evidence' in link]
        self.assertEqual({link['data-evidence'] for link in evidence}, build.REQUIRED_LEGACY_SLUGS)
        for link in evidence:
            self.assertEqual(link['href'], projects[link['data-evidence']]['href'] + '#grafik')

    def test_invalid_category_assignments_are_rejected(self):
        rows, catalog = self.fifth_project_fixture()
        slugs = [row['slug'] for row in rows] + ['body-performance']
        cases = {}
        empty = deepcopy(catalog)
        empty['drawers'][0]['projects'] = []
        cases['empty'] = empty
        overfull = deepcopy(catalog)
        overfull['drawers'][0]['projects'] = slugs[:4]
        cases['over capacity three'] = overfull
        duplicate = deepcopy(catalog)
        duplicate['drawers'][1]['projects'].append('fixture-study')
        cases['duplicate membership'] = duplicate
        missing = deepcopy(catalog)
        missing['drawers'][0]['projects'].remove('fixture-study')
        cases['missing membership'] = missing
        unknown = deepcopy(catalog)
        unknown['drawers'][0]['projects'][0] = 'unknown-study'
        cases['unknown project'] = unknown
        physical = deepcopy(catalog)
        physical['drawers'][0]['slug'] = 'fourth-physical-slot'
        cases['wrong physical id'] = physical
        for name, invalid in cases.items():
            with self.subTest(name=name), self.assertRaises(ValueError):
                office_template.validate_drawer_catalog(invalid, slugs)

    def test_published_slug_safety_and_legacy_sources(self):
        fixture = deepcopy(self.rows[0])
        for slug in ('../escape', 'unsafe/route', 'Bad Slug', 'body-performance'):
            fixture['slug'] = slug
            with self.subTest(slug=slug), self.assertRaises(ValueError):
                build.validate_studies([*deepcopy(self.rows), deepcopy(fixture)])
        with self.assertRaises(ValueError):
            build.validate_studies([*deepcopy(self.rows), deepcopy(self.rows[0])])
        with self.assertRaises(ValueError):
            build.validate_studies([row for row in self.rows if row['slug'] != 'karhutla-pulse'])


if __name__ == '__main__':
    unittest.main()
