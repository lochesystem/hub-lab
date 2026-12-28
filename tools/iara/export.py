"""Rebuild sprites in scratch directories, then publish the two distinct atlases."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess,sys,shutil
base=Path(__file__).resolve().parent
art=base.parents[1]/'experiments/iara/art'
for group,script,name in [('passos','sprite.cjs','Passada'),('saltos','poses.cjs','Iara')]:
 with TemporaryDirectory() as root:
  out=Path(root)/'art'; out.mkdir()
  def run(*args):
   subprocess.run(args,cwd=root,check=True)
  run('node',base/group/script)
  run(sys.executable,base/group/'build.py')
  if group=='saltos':
   for n in ['Cais.aseprite','Temporal.aseprite','Passada.png','Passada.json']:
    shutil.copyfile(art/n,out/n)
   run(sys.executable,base/group/'check.py')
   sys.path.insert(0,str(base/group))
   run(sys.executable,'-c',f"import sys;sys.path.insert(0,{str(base/group)!r});import movie;movie.export()")
   for n in ['trajectory.json','motion.json']:shutil.copyfile(out/n,art/n)
  for ext in ['png','aseprite','json']:shutil.copyfile(out/f'Iara.{ext}',art/f'{name}.{ext}')
# Assemble seven scenery layers for each climate.
import os
os.chdir(art.parent)
from scene import land,Image
atlas=Image.new('RGBA',(480,180*14))
for i,layer in enumerate(land[0]+land[1]):atlas.paste(layer,(0,180*i))
atlas.save(art/'Cenario.png',optimize=True)
