#!/usr/bin/env python3
from pathlib import Path
import sys,re,shutil
if len(sys.argv)!=2: sys.exit('Usage : python appliquer_a15.py <dossier PREPROD>')
root=Path(sys.argv[1]).resolve(); source=Path(__file__).with_name('a15-a3.js')
for f in ('index.html','pairing.js','pairing.css','sw.js'):
    if not (root/f).is_file():sys.exit('Arrêt : fichier manquant '+f)
idx=(root/'index.html').read_text(encoding='utf-8'); pairing=(root/'pairing.js').read_text(encoding='utf-8'); sw=(root/'sw.js').read_text(encoding='utf-8')
if not all(x in pairing for x in ('p-strategies','p-strategy-art','p-strategy-emblem','global','balanced','high')):sys.exit('Arrêt : structure des boutons incompatible.')
if 'PREPROD' not in sw or 'preprod' not in sw.lower():sys.exit('Arrêt : service worker PREPROD non reconnu.')
if 'a15-a3.js' in idx or 'a15-a3.js' in sw:sys.exit('A15 déjà présent ou installation partielle : aucun fichier modifié.')
if idx.lower().count('</body>')!=1:sys.exit('Arrêt : index incompatible.')
if len(re.findall(r'\bconst\s+FILES\s*=\s*\[',sw))!=1:sys.exit('Arrêt : liste des ressources du SW non reconnue.')
cache_pat=r'(\bCACHE\s*=\s*)([\'\"])([^\'\"\n]+)\2'
m=re.search(cache_pat,sw)
if not m or 'preprod' not in m[3].lower():sys.exit('Arrêt : nom de cache non reconnu.')
url='a15-a3.js?v=a15-a3r1'
idx2=re.sub(r'</body>',f'<script defer src="{url}"></script></body>',idx,count=1,flags=re.I)
sw2=re.sub(r'\bconst\s+FILES\s*=\s*\[',"const FILES=['./"+url+"',",sw,count=1)
sw2=re.sub(cache_pat,lambda x:x[1]+x[2]+x[3]+'-a15-a3r1'+x[2],sw2,count=1)
if (root/'a15-a3.js').exists():sys.exit('Arrêt : fichier a15-a3.js déjà présent.')
backup=root.parent/(root.name+'-backup-A15')
if backup.exists():sys.exit('Arrêt : dossier de sauvegarde existant '+str(backup))
backup.mkdir();shutil.copy2(root/'index.html',backup/'index.html');shutil.copy2(root/'sw.js',backup/'sw.js')
shutil.copy2(source,root/'a15-a3.js');(root/'index.html').write_text(idx2,encoding='utf-8');(root/'sw.js').write_text(sw2,encoding='utf-8')
print('A15 intégré localement. Fichiers à publier : index.html, sw.js, a15-a3.js. Sauvegarde :',backup)
