"""Makes a small invented COMET slide, so that you can try every step before your own slide is ready."""
import json
from pathlib import Path
import numpy as np
import tifffile
from scipy import ndimage as ndi

rng = np.random.default_rng(3)
side, um = 1024, 0.5                                        # pixels, and µm for one pixel
yy, xx = np.mgrid[:side, :side]
tissue = ((xx - 520) / 440) ** 2 + ((yy - 500) / 400) ** 2 < 1

centers = []                                                # cells that do not lie on each other
while len(centers) < 620:
    p = rng.uniform(20, side - 20, 2)
    if tissue[int(p[1]), int(p[0])] and all(np.hypot(*(p - q)) > 24 for q in centers):
        centers.append(p)
centers = np.array(centers)
nest = np.array([[360, 420], [690, 600]])                   # B cells fill two nests, A cells stand around them
far = np.min(np.linalg.norm(centers[:, None] - nest, axis=2), axis=1)
is_b = rng.random(len(centers)) < np.where(far < 90, 0.75, 0.03)
is_a = ~is_b & (rng.random(len(centers)) < np.where(far < 150, 0.35, 0.08))

owner = np.zeros((side, side), int)                         # which cell owns each pixel, 0 is nobody
nearest = np.full((side, side), 13.0)
for i, (x, y) in enumerate(centers, 1):
    d = np.hypot(xx - x, yy - y)
    owner[d < nearest] = i
    nearest = np.minimum(nearest, d)
edge = (owner > 0) & (ndi.maximum_filter(owner, 3) != ndi.minimum_filter(owner, 3))

def stain(shape, bright, blur, background):
    image = ndi.gaussian_filter(shape * bright, blur) + background * tissue + 40
    return rng.poisson(image).astype(np.uint16)

nucleus = nearest < 6
a, b = np.append(False, is_a)[owner], np.append(False, is_b)[owner]
channels = {"Nuclear stain": stain(nucleus, 2400, 1.2, 60),
            "Boundary stain": stain(edge, 2600, 1.0, 120),
            "Marker A": stain(a & ~nucleus, 1500, 1.5, 150),
            "Marker B": stain(b & ~nucleus, 1700, 1.5, 90),
            "Nuclear stain, last round": np.roll(stain(nucleus, 1700, 1.2, 80), (2, 6), axis=(0, 1))}
tifffile.imwrite("practice.ome.tif", np.stack(list(channels.values())), tile=(256, 256), photometric="minisblack",
                 metadata={"axes": "CYX", "Channel": {"Name": list(channels)}, "PhysicalSizeX": um, "PhysicalSizeXUnit": "µm",
                           "PhysicalSizeY": um, "PhysicalSizeYUnit": "µm"})
turn = np.linspace(0, 2 * np.pi, 61)                         # the outline that you would draw in QuPath
outline = np.column_stack([520 + 436 * np.cos(turn), 500 + 396 * np.sin(turn)]).round(1).tolist()
Path("practice-tissue.geojson").write_text(json.dumps({"type": "FeatureCollection", "features": [
    {"type": "Feature", "properties": {}, "geometry": {"type": "Polygon", "coordinates": [outline[:-1] + outline[:1]]}}]}))
Path("practice-settings.json").write_text(json.dumps({
    "image": "practice.ome.tif", "series": 0, "output_dir": "output/practice", "roi_xywh_px": [128, 128, 768, 768],
    "read_channels": list(channels)[:4], "nuclear_channel": "Nuclear stain", "tissue_geojson": "practice-tissue.geojson",
    "segmentation_planes": [["Nuclear stain"], ["Boundary stain"]], "cellpose_model": "cpsam_v2",
    "nuclear_expansion_um": 0, "use_gpu": False, "batch_size": 4,
    "reference_gate": {"positive": {"Marker A": 700}, "negative": {"Marker B": 600}},
    "target_gate": {"positive": {"Marker B": 600}, "negative": {"Marker A": 700}},
    "radii_um": [10, 20, 30], "anatomy_geojson": "",
    "regional_channels": ["Marker A", "Marker B"], "bin_sizes_um": [8, 16, 32]}, indent=2) + "\n")
print(f"practice.ome.tif: {len(channels)} channels, {len(centers)} cells, {is_a.sum()} with marker A, {is_b.sum()} with marker B")
