#!/usr/bin/env python3
"""Migra sesiones antiguas a IDs sin fecha y al HTA de 3 tareas.

- Renombra las sesiones a sesion-01, sesion-02, ...
- Elimina startedAt/endedAt; conserva duration.
- Migra tareas y referencias al HTA: IT-2 -> IT-2.1, IT-3 -> IT-2.2, IT-4 -> IT-3.
- Renombra snapshots, CSS y PNG para que coincidan con el nuevo ID.
"""
from pathlib import Path
import json
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
SESSIONS = ROOT / 'gaze-sessions'

NAME_MAP = {
    'IT-0': ('IT-0', 'Operar la interfaz'),
    'IT-1': ('IT-1', 'Explorar y filtrar papers'),
    'IT-2': ('IT-2.1', 'Analizar: consulta individual'),
    'IT-3': ('IT-2.2', 'Analizar: comparación'),
    'IT-4': ('IT-3', 'Guardar y organizar evidencia'),
}

def old_order(session):
    return session.get('order') or session.get('startedAt') or 0

files = sorted(SESSIONS.glob('*.json'), key=lambda p: old_order(json.loads(p.read_text())))
counter = 0
for path in files:
    data = json.loads(path.read_text())
    if data.get('taskVersion'):
        continue
    counter += 1
    old_id = data.get('id') or path.stem
    new_id = f'sesion-{counter:02d}'
    order = counter
    data['id'] = new_id
    data['order'] = order
    data['label'] = f'Sesión {counter:02d}'
    data['taskVersion'] = '3tareas-v1'
    data.pop('startedAt', None)
    data.pop('endedAt', None)

    for i, task in enumerate(data.get('tasks', [])):
        old = task.get('id')
        if old in NAME_MAP:
            task['id'], task['name'] = NAME_MAP[old]
        task['uid'] = f"{task.get('id', 'IT-0')}-legacy-{i + 1}"
        task['source'] = task.get('source') or ('auto' if task.get('auto') else 'manual')

    for ev in data.get('events', []):
        old = ev.get('taskId')
        if old in NAME_MAP:
            ev['taskId'], ev['taskName'] = NAME_MAP[old]
    for point in data.get('points', []):
        old = point.get('taskId')
        if old in NAME_MAP:
            point['taskId'] = NAME_MAP[old][0]
    for snap in data.get('snapshots', []):
        old = snap.get('taskId')
        if old in NAME_MAP:
            snap['taskId'], snap['taskName'] = NAME_MAP[old]
        if snap.get('html'):
            snap['html'] = re.sub(rf'gaze-sessions/{re.escape(old_id)}-snap-', f'gaze-sessions/{new_id}-snap-', snap['html'])
        if snap.get('file'):
            snap['file'] = re.sub(rf'gaze-sessions/{re.escape(old_id)}-snap-', f'gaze-sessions/{new_id}-snap-', snap['file'])
    if data.get('uiCss'):
        data['uiCss'] = re.sub(rf'gaze-sessions/{re.escape(old_id)}-ui\.css$', f'gaze-sessions/{new_id}-ui.css', data['uiCss'])

    for src in SESSIONS.glob(f'{old_id}-snap-*'):
        dst = SESSIONS / src.name.replace(f'{old_id}-snap-', f'{new_id}-snap-', 1)
        if dst.exists():
            dst.unlink()
        src.rename(dst)
    for src in SESSIONS.glob(f'{old_id}-ui.css'):
        dst = SESSIONS / f'{new_id}-ui.css'
        if dst.exists():
            dst.unlink()
        src.rename(dst)
    for src in SESSIONS.glob(f'{old_id}.png'):
        dst = SESSIONS / f'{new_id}.png'
        if dst.exists():
            dst.unlink()
        src.rename(dst)

    # Los HTML conservan el <link> al CSS; hay que apuntarlo al archivo renombrado.
    for html in SESSIONS.glob(f'{new_id}-snap-*.html'):
        text = html.read_text()
        text = text.replace(f'/gaze-sessions/{old_id}-ui.css', f'/gaze-sessions/{new_id}-ui.css')
        html.write_text(text)

    out = SESSIONS / f'{new_id}.json'
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    if path != out:
        path.unlink()
    print(f'{old_id} -> {new_id} · {data.get("duration")} ms')
