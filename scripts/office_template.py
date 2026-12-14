"""Render a data-driven research catalog in three physical office categories."""
import html
import json
import math
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
LEGACY_EVIDENCE_SLUGS=('karhutla-pulse','salifort-motors','rupiah-index')

def validate_drawer_catalog(catalog, project_slugs, physical_slugs=None):
    """Each real project belongs to exactly one drawer, with up to three files."""
    if not isinstance(catalog, dict) or catalog.get('version') != 1:
        raise ValueError('Versi content/office-drawers.json harus 1')
    drawers=catalog.get('drawers')
    if not isinstance(drawers, list) or not drawers:
        raise ValueError('Katalog laci harus memuat daftar drawers')
    if physical_slugs is None:
        scene=json.loads((ROOT/'studio/public/scene.json').read_text(encoding='utf-8'))
        physical_slugs=[project['slug'] for project in scene['projects']]
    physical=set(physical_slugs)
    if len(physical_slugs)!=3 or len(physical)!=3:
        raise ValueError('Geometri kantor harus memiliki tepat tiga ID kategori fisik unik')
    expected=set(project_slugs)
    if len(expected)!=len(project_slugs):
        raise ValueError('Slug proyek kantor harus unik')
    seen=set()
    drawer_slugs=set()
    for drawer in drawers:
        if not isinstance(drawer,dict):
            raise ValueError('Setiap kategori laci harus berupa objek')
        slug=drawer.get('slug')
        if not isinstance(slug,str) or not slug or slug in drawer_slugs:
            raise ValueError(f'Slug laci kosong atau duplikat: {slug}')
        drawer_slugs.add(slug)
        if not isinstance(drawer.get('title'),str) or not drawer['title'].strip():
            raise ValueError(f'Judul kategori laci kosong: {slug}')
        capacity=drawer.get('capacity')
        if type(capacity) is not int or not 1<=capacity<=3:
            raise ValueError(f'Kapasitas laci {slug} harus 1, 2, atau 3')
        members=drawer.get('projects')
        if not isinstance(members,list) or not 1<=len(members)<=capacity:
            raise ValueError(f'Laci {slug} harus berisi 1–{capacity} proyek nyata')
        for member in members:
            if not isinstance(member,str) or member not in expected:
                raise ValueError(f'Proyek tidak dikenal pada laci {slug}: {member}')
            if member in seen:
                raise ValueError(f'Proyek terdaftar pada lebih dari satu laci: {member}')
            seen.add(member)
    if drawer_slugs!=physical:
        raise ValueError(f'ID kategori harus cocok dengan tiga slot geometri: {sorted(physical)}; ditemukan {sorted(drawer_slugs)}')
    if seen!=expected:
        raise ValueError(f'Proyek belum memiliki laci: {sorted(expected-seen)}')
    return drawers

def render_office_index(rows, asset_base='studio/', study_base='studi/', site_css='static/site.css', catalog_href='./'):
    scene=json.loads((ROOT/'studio/public/scene.json').read_text(encoding='utf-8'))
    scene_projects={project['slug']:project for project in scene['projects']}
    projects=[]
    cards=[]
    objects=[]
    region_file=ROOT/'studio/public/room-regions.json'
    regions=json.loads(region_file.read_text(encoding='utf-8-sig'))
    catalog=json.loads((ROOT/'content/office-drawers.json').read_text(encoding='utf-8'))
    drawers=validate_drawer_catalog(catalog,[row['slug'] for row in rows]+['body-performance'],[project['slug'] for project in scene['projects']])
    memberships={slug:drawer for drawer in drawers for slug in drawer['projects']}
    for row in rows:
        slug=row['slug']
        project={
            'slug':slug,'title':row['title'],'question':row['question'],'topic':row['topic'],
            'accent':row['presentation']['accent'],
            'href':study_base+slug+'/'
        }
        # Figures live at site root, independent of the study directory.
        project['figure']=site_css.rsplit('/',1)[0]+'/'+row['presentation']['figureAsset'].removeprefix('static/')
        project['dashboard']=row['links']['dashboardUrl']
        for style in ('paper', 'ink', 'fileAccent'):
            if style in row['presentation']:
                project[style]=row['presentation'][style]
        projects.append(project)
    body_href=study_base+'body-performance/'
    projects.append({
        'slug':'body-performance','title':'BodyPerformance',
        'question':'Apa yang berubah ketika setiap peubah dipusatkan menurut gender?',
        'topic':'Analisis korelasi kanonik · karakteristik tubuh dan performa fisik',
        'accent':'#59354f','paper':'#2c1928','ink':'#f8f0e9','fileAccent':'#e7caa5',
        'href':body_href,'dashboard':body_href,'embedded':True,
        'figure':body_href+'charts_v2/c05_dumbbell_cv1.png',
    })
    for project in projects:
        slug=project['slug']
        group=memberships[slug]
        lead=group['slug']
        geometry=scene_projects[lead]
        for kind in ('drawer','print'):
            quad=regions[lead][kind]
            if len(quad)!=4 or any(len(point)!=2 or any(not math.isfinite(v) or not 0<=v<=1 for v in point) for point in quad):
                raise ValueError(f'Area klik {lead}/{kind} berada di luar render')
        project.update({
            'drawerSlug':lead,'drawerTitle':group['title'],
            'slotIndex':group['projects'].index(slug),
            'drawerAccent':group.get('accent',project['accent']),
            'drawerPaper':group.get('labelPaper','#ede9dc'),
            'drawer':geometry['drawer'],'body':geometry['body'],
            'cabinetX':geometry['cabinetX'],'regions':regions[lead],
        })
        e=lambda value:html.escape(str(value),quote=True)
        cards.append(f'<a class="research-link" id="lemari-{e(slug)}" data-project="{e(slug)}" data-drawer="{e(lead)}" href="{e(project["href"])}" style="--project-accent:{e(project["accent"])}">{e(project["title"])}</a>')
    by_slug={project['slug']:project for project in projects}
    for group in drawers:
        lead=group['slug']
        project=by_slug[group['projects'][0]]
        label=e('Buka kategori '+group['title'])
        for kind in ('drawer','print'):
            coords=' '.join(f'{u*3840:.3f},{v*2160:.3f}' for u,v in regions[lead][kind])
            objects.append(f'<a href="{e(project["href"])}" data-object="{kind}" data-slug="{e(lead)}" aria-label="{label}" style="--project-accent:{e(project["accent"])}"><polygon points="{coords}"/></a>')
    evidence_links=[]
    for slug in LEGACY_EVIDENCE_SLUGS:
        project=by_slug[slug]
        evidence_links.append(f'<a data-evidence="{e(slug)}" href="{e(project["href"])}#grafik">Data {e(project["title"])}</a>')
    room_objects=json.loads((ROOT/'studio/public/room-objects.json').read_text(encoding='utf-8'))
    for kind,label in [('monitor','Buka dashboard riset'),('methods','Buka buku metode')]:
        coords=' '.join(f'{u*3840:.3f},{v*2160:.3f}' for u,v in room_objects[kind]['region'])
        dest=projects[0]['dashboard'] if kind=='monitor' else projects[0]['href']
        objects.append(f'<a href="{html.escape(dest,quote=True)}" data-object="{kind}" aria-label="{label}"><polygon points="{coords}"/></a>')
    template=(ROOT/'studio/office.html').read_text(encoding='utf-8-sig')
    replacements={
        '{{ASSET_BASE}}':asset_base,'{{SITE_CSS}}':site_css,'{{CATALOG_HREF}}':catalog_href,
        '{{ROOM_OBJECTS_JSON}}':json.dumps(room_objects),'{{OBJECTS}}':'\n'.join(objects), '{{PROJECT_CARDS}}':'\n'.join(cards),
        '{{EVIDENCE_LINKS}}':'\n'.join(evidence_links),
        '{{PROJECTS_JSON}}':json.dumps(projects,ensure_ascii=False).replace('<','\\u003c')
    }
    for key,value in replacements.items():
        template=template.replace(key,value)
    return template
