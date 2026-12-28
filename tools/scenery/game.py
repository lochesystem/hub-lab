from village import *

for i, name in enumerate(("sky", "hills", "mid", "path")):
    bases[i].save("../../experiments/junco/art/" + name + ".png", optimize=True)
