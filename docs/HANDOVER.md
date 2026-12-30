# Before a real school uses this

1. Change every sample in `src/data/school.js` (fees, timings, routes) and `src/data/words.json` (names, address, results, staff).
2. Put signed documents behind each row of the disclosure page. CBSE checks these.
3. In `src/config.js` set the real phone and WhatsApp numbers and turn `IS_DEMO` off.
4. Slips are only kept in the visitor's browser. Connect `send` in `src/data/enquiry.js` to a server or a form service, and put the office board behind a sign-in. It shows parents' phone numbers.
5. Add a privacy page: what is kept, for how long, who sees it. India's data protection law (DPDP Act 2023) has extra rules for children's data, so ask a lawyer.
6. Take out `noindex` in `pages/parts/head.html` and the concept labels.
7. Have a Hindi teacher at the school read the Hindi pages.

After changing Hindi words run `python3 tools/fonts.py`, because the font file only holds the letters in use.

To change a scene, edit `tools/paper/world.py`, run `bake.py` in Blender, then `light.py`.
