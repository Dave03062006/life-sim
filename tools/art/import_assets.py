"""Copies Dave's ChatGPT images from assets/ (A1_Flat.png, A3_Boy_Pixel.png, B_01_Flat.png ...) into
design/art-source/ under the names build.py reads. Missing files are skipped. Run from the repo root, then run build.py."""
import os, shutil

SRC, DST = 'assets', 'design/art-source'
STAGE = {'A3': 'child', 'A4': 'early-teen', 'A5': 'late-teen', 'A6': 'young-adult', 'A7': 'adult', 'A8': 'senior'}

def copy(src, dst):
    if os.path.exists(f'{SRC}/{src}.png'):
        shutil.copy(f'{SRC}/{src}.png', f'{DST}/{dst}.png'); print(src, '->', dst)

for skin in ('Flat', 'Pixel'):
    s = skin.lower()
    # baby and small child are shared: store under both genders so the lookup never prefers an older same-gender scene
    for a, k in (('A1', 'baby'), ('A2', 'small-child')):
        for g in ('male', 'female'): copy(f'{a}_{skin}', f'scene-{k}-{g}-{s}')
    for a, k in STAGE.items():
        for who, g in (('Boy', 'male'), ('Girl', 'female')): copy(f'{a}_{who}_{skin}', f'scene-{k}-{g}-{s}')
    for n in range(1, 10): copy(f'B_{n:02}_{skin}', f'icons-{n:02}-{s}')
    for a, k in (('E_Start', 'ui-start'), ('E_StartTall', 'ui-start-tall'), ('E_Desk', 'ui-desk'), ('E_Kit', 'kit')):
        copy(f'{a}_{skin}', f'{k}-{s}')
