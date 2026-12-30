"""Cuts the fonts down to the letters this site uses. Run it again after changing Hindi words.
python3 tools/fonts.py   (needs: pip install fonttools brotli)"""
import json, os, subprocess
F = "node_modules/@fontsource-variable/anek-devanagari/files/anek-devanagari-"
K = "node_modules/@fontsource/kalam/files/kalam-"
words = "".join(v["hi"] for v in json.load(open("src/data/words.json", encoding="utf8")).values()) + open("src/data/school.js", encoding="utf8").read() + "कखगघङ"
hindi = ",".join(f"U+{ord(c):04X}" for c in sorted(set(words)) if 0x900 <= ord(c) <= 0x97F or ord(c) in (0x200C, 0x200D))
latin = "U+0020-007E,U+00A0,U+00B7,U+00D7,U+2013,U+2014,U+2018-201D,U+2026"
for src, out, codes in [
    (F + "devanagari-wght-normal", "anek-hi", hindi), (F + "latin-wght-normal", "anek-latin", latin), (F + "latin-ext-wght-normal", "rupee", "U+20B9"),
    (F + "devanagari-wght-normal", "word", ",".join(f"U+{ord(c):04X}" for c in "हिन्दी")), (K + "devanagari-700-normal", "kalam-hi", hindi), (K + "latin-700-normal", "kalam-latin", latin),
]:
    subprocess.run(["pyftsubset", src + ".woff2", f"--unicodes={codes}", "--flavor=woff2", "--layout-features=*", "--no-hinting", f"--output-file=src/fonts/{out}.woff2"], check=True)
    print(out, os.path.getsize(f"src/fonts/{out}.woff2") // 1024, "KB")
