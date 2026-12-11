from __future__ import annotations
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parent
STUDIES = json.loads((ROOT / 'content/studies.json').read_text(encoding='utf-8'))

# Raw Karhutla records are available locally and are recounted on every export.
rows = json.loads((WORKSPACE / 'karhutla_sentiment/data/static_bundle/tweets_all.json').read_text(encoding='utf-8'))
labels = ['Netral', 'Negatif', 'Positif']
matrix = [[sum(1 for row in rows if row.get('ns') == start and row.get('fs') == end) for end in labels] for start in labels]
assert [sum(row) for row in matrix] == [14126, 11566, 2593]
assert [sum(matrix[r][c] for r in range(3)) for c in range(3)] == [15593, 10464, 2228]

by_slug = {study['slug']: study for study in STUDIES}
salifort = by_slug['salifort-motors']
rupiah = by_slug['rupiah-index']
raw_path = WORKSPACE.parent / 'Data Science/data/raw/HR_comma_sep.csv'
with raw_path.open(encoding='utf-8-sig', newline='') as source:
    employees = list(csv.DictReader(source))
unique_employees = [dict(row) for row in {tuple(row.items()) for row in employees}]
raw_exits = sum(int(row['left']) for row in employees)
unique_exits = sum(int(row['left']) for row in unique_employees)
period = json.loads((WORKSPACE.parent / 'rupiah-under-pressure/public/data/analysis.json').read_text(encoding='utf-8'))['periods']['3m']
out = {
  'snapshot': '2026-12-10',
  'karhutla': {
    'labels': labels, 'matrix': matrix, 'initial': [sum(row) for row in matrix],
    'final': [sum(matrix[r][c] for r in range(3)) for c in range(3)],
    'sarcasmMarkers': 561, 'denominator': len(rows),
    'source': 'mysterious-borg/karhutla_sentiment/data/static_bundle/tweets_all.json'
  },
  'salifort': {
    'rows': {'raw': len(employees), 'unique': len(unique_employees), 'removed': len(employees)-len(unique_employees)},
    'exits': {'raw': raw_exits, 'unique': unique_exits, 'removed': raw_exits-unique_exits},
    'nonExitsRemoved': len(employees)-len(unique_employees)-(raw_exits-unique_exits),
    'source': 'Data Science/data/raw/HR_comma_sep.csv · deduplikasi seluruh kolom'
  },
  'rupiah': {
    'date': period['end'], 'idr': period['summary']['idr_change_pct'],
    'groups': {
      key: {'name': name, 'median': period['sensitivity'][group]['peer_median_change_pct'], 'spread': period['sensitivity'][group]['relative_gap_pp']}
      for key, name, group in [('4', '4 mata uang ASEAN', 'asean'), ('6', '6 mata uang Asia', 'broader_asia')]
    },
    'history': {'start': period['start'], 'end': period['end'], 'observations': period['observations'], 'available': True},
    'source': 'rupiah-under-pressure/public/data/analysis.json · periode 3m'
  }
}
(ROOT / 'studio/public/evidence-aggregates.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
