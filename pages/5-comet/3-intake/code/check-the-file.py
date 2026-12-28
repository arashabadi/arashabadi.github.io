import xml.etree.ElementTree as ET
import numpy as np
import tifffile
from skimage.registration import phase_cross_correlation

with tifffile.TiffFile("practice.ome.tif") as tiff:
    pixels = ET.fromstring(tiff.ome_metadata).find(".//{*}Pixels")
    names = [c.get("Name") for c in pixels.findall("{*}Channel")]
    um = float(pixels.get("PhysicalSizeX"))
    first = tiff.series[0].pages[names.index("Nuclear stain")].asarray()
    last = tiff.series[0].pages[names.index("Nuclear stain, last round")].asarray()

print("channels:", names)
print("pixel size:", um, pixels.get("PhysicalSizeXUnit"))

shift = phase_cross_correlation(first, last)[0]              # rows, columns
print("the last round is off by", np.abs(shift * um).tolist(), "µm (down, across)")

glass = first[:80, :80]
print("on empty glass:", int(np.median(glass)), "  brightest 1%:", int(np.percentile(first, 99)))
print("saturated pixels:", int((first == np.iinfo(first.dtype).max).sum()))
