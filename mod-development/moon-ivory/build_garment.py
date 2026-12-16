"""Generate the original Moon Ivory garment in meters, Y up, +Z forward."""
from pathlib import Path
from math import cos, sin, pi, sqrt
import json
import struct

OUT = Path(__file__).resolve().parent
BLOB = bytearray()
VIEWS = []
ACCESSORS = []
MESHES = []
MATERIALS = [
    {"name": "Ivory satin", "pbrMetallicRoughness": {"baseColorFactor": [.93,.87,.76,1], "metallicFactor": 0, "roughnessFactor": .43}, "doubleSided": True},
    {"name": "Ivory stretch knit", "pbrMetallicRoughness": {"baseColorFactor": [.87,.83,.75,1], "metallicFactor": 0, "roughnessFactor": .8}, "doubleSided": True},
    {"name": "Shoe upper", "pbrMetallicRoughness": {"baseColorFactor": [.9,.86,.78,1], "metallicFactor": 0, "roughnessFactor": .52}},
    {"name": "Shoe outsole", "pbrMetallicRoughness": {"baseColorFactor": [.59,.55,.47,1], "metallicFactor": 0, "roughnessFactor": .86}},
]

def accessor(values, code, kind, target):
    width = len(values[0])
    raw = struct.pack('<' + code * (len(values)*width), *(n for row in values for n in row))
    BLOB.extend(bytes((-len(BLOB)) % 4))
    view = len(VIEWS)
    VIEWS.append({"buffer": 0, "byteOffset": len(BLOB), "byteLength": len(raw), "target": target})
    BLOB.extend(raw)
    idx = len(ACCESSORS)
    entry = {"bufferView":view,"componentType":5126 if code == 'f' else 5125,"count":len(values),"type":kind}
    if kind == "VEC3" and target == 34962:
        entry["min"] = list(map(min, zip(*values)))
        entry["max"] = list(map(max, zip(*values)))
    ACCESSORS.append(entry)
    return idx

def normal(a,b,c):
    x,y,z = (b[i]-a[i] for i in range(3))
    u,v,w = (c[i]-a[i] for i in range(3))
    return y*w-z*v, z*u-x*w, x*v-y*u

def unit(v):
    length = sqrt(sum(n*n for n in v))
    return tuple(n/length for n in v) if length else (0,0,1)

def shell(name, section, material, rings=40, sides=64, closed=False, reverse=False):
    points, uv, faces = [], [], []
    for row in range(rings+1):
        for col in range(sides+1):
            u, v = col/sides, row/rings
            points.append(section(v, u*2*pi))
            uv.append((u,1-v))
            if row and col:
                d = len(points)-1
                c,b,a = d-1,d-(sides+1),d-(sides+2)
                faces.append((a,c,b))
                faces.append((b,c,d))
    if closed:
        for row in (0,rings):
            edge = [row*(sides+1)+i for i in range(sides)]
            center = len(points)
            points.append(tuple(sum(points[i][axis] for i in edge)/sides for axis in range(3)))
            uv.append((.5,.5))
            for i in range(sides):
                a,b = edge[i],edge[(i+1)%sides]
                faces.append((center,a,b) if row==0 else (center,b,a))
    if reverse:
        faces = [(a,c,b) for a,b,c in faces]
    normals = [[0.,0.,0.] for _ in points]
    for face in faces:
        n = normal(*(points[i] for i in face))
        for i in face:
            for axis in range(3):
                normals[i][axis] += n[axis]
    for row in range(rings+1):
        a,b = row*(sides+1),row*(sides+1)+sides
        avg = [normals[a][i]+normals[b][i] for i in range(3)]
        normals[a] = normals[b] = avg
    MESHES.append({"name":name,"primitives":[{"attributes":{
        "POSITION":accessor(points,'f','VEC3',34962),
        "NORMAL":accessor([unit(n) for n in normals],'f','VEC3',34962),
        "TEXCOORD_0":accessor(uv,'f','VEC2',34962)},
        "indices":accessor([(i,) for face in faces for i in face],'I','SCALAR',34963),
        "material":material}]})

def profile(table, v):
    for (a,*start),(b,*end) in zip(table,table[1:]):
        if v <= b:
            q = (v-a)/(b-a)
            return tuple(s+(e-s)*q for s,e in zip(start,end))
    return table[-1][1:]

def dress(v, a):
    y, rx, rz, z = profile([(0,.745,.277,.155,0),(.22,.87,.214,.13,0),
                            (.43,.965,.177,.119,0),(.58,1.065,.132,.096,0),
                            (.76,1.19,.144,.104,.012),(1,1.352,.161,.115,.014)], v)
    hem = max(0,1-v/.39)
    y += hem**2 * (.037*sin(a+.48) - .017*cos(3*a))
    gathered = .006*sin(18*a + v*7)*hem + .005*sin(76*v+2*cos(a))*sin(pi*v)**4
    y -= .047*max(0,sin(a))**6 * v**9
    y -= .035*max(0,-sin(a))**6 * v**9
    return (rx+gathered)*cos(a),y,z+(rz+gathered)*sin(a)

shell("Draped satin bodice and asymmetric skirt", dress, 0, rings=86, sides=96)

def lining(v,a):
    return (.207-.067*v)*cos(a),.79+.279*v,(.126-.031*v)*sin(a)

shell("Opaque skirt lining",lining,1,rings=24,sides=64)

for side in (-1,1):
    suffix = "L" if side<0 else "R"

    def strap(v,a):
        x = side*(.116+.017*sin(pi*v))
        y = 1.321+.112*sin(pi*v)
        z = .100-.196*v
        return x+.007*cos(a),y+.0025*sin(a),z

    def sleeve(v,a):
        x=side*(.197+.267*v)
        y=1.32-.42*v
        r=.034+.015*(1-v)**3+.035*v**6
        r+=.003*sin(5*a+4*v)+.004*sin(62*v+2*a)*(1-v)**2
        return x+side*.845*r*cos(a),y+.536*r*cos(a),r*sin(a)+.015*v

    def sock(v,a):
        rx=.033+.018*v+.006*sin(pi*v)
        rz=.038+.017*v+.006*sin(pi*v)
        cuff=.003*max(0,(v-.925)/.075)
        return side*.084+(rx+cuff)*cos(a),.085+.438*v,(rz+cuff)*sin(a)-.014*v

    def shoe(v,a):
        rx,rz,y,center=profile([(0,.047,.107,.014,.054),(.2,.052,.113,.027,.057),(.45,.051,.111,.049,.055),
                               (.77,.043,.081,.086,.025),(1,.032,.054,.105,.004)],v)
        return side*.084+rx*cos(a),y,center+rz*sin(a)

    def sole(v,a):
        return side*.084+(.048+.004*v)*cos(a),.008+.019*v,.057+(.106+.007*v)*sin(a)

    shell("Fine satin shoulder strap "+suffix,strap,0,rings=32,sides=12)
    shell("Gathered flare sleeve "+suffix,sleeve,0,rings=53,sides=48,reverse=side>0)
    shell("Ivory knee sock "+suffix,sock,1,rings=34,sides=48)
    shell("Ivory low shoe "+suffix,shoe,2,rings=25,sides=48,closed=True)
    shell("Shoe outsole "+suffix,sole,3,rings=6,sides=48,closed=True)

gltf = {
    "asset":{"version":"2.0","generator":"Moon Ivory garment"},
    "scene":0,"scenes":[{"nodes":list(range(len(MESHES)))}],
    "nodes":[{"name":m["name"],"mesh":i} for i,m in enumerate(MESHES)],
    "meshes":MESHES,"materials":MATERIALS,"buffers":[{"byteLength":len(BLOB)}],
    "bufferViews":VIEWS,"accessors":ACCESSORS,
}
data=json.dumps(gltf,separators=(',',':')).encode()
data+=b' '*((-len(data))%4)
BLOB.extend(bytes((-len(BLOB))%4))
header=struct.pack('<4sII',b'glTF',2,28+len(data)+len(BLOB))
(OUT/'MoonIvory_Garment.glb').write_bytes(header+struct.pack('<I4s',len(data),b'JSON')+data+
                                        struct.pack('<I4s',len(BLOB),b'BIN\0')+BLOB)
