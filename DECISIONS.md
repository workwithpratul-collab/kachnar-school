# Decisions

**A school day, not a brochure.** The ten Indian school sites looked at on 30 December 2026 mostly open with a banner slider, a notice ticker and a long menu. This one is a walk, and every fact has a place where a child would meet it.

**Live paper, not a film.** The scenes are real 3D shapes drawn in the browser. The light was worked out once in Blender and saved as small pictures, so a phone only has to fold paper. All ten scenes weigh about 3 MB, and one stop loads at a time.

**Our own small WebGL2 drawing code.** It does one job (hinged paper, saved light, soft focus) in about 15 KB. A general 3D library would be ten times that.

**Words are HTML.** Labels sit on the paper with a CSS transform. They can be read aloud, selected by a keyboard and translated.

**Nothing needs a drag.** Swipe, scroll and arrow keys work, and every action also has something to tap.

**No accordion, no pinned phone bar, no closing slogan.** These were on the earlier concept sites.

**Two languages from one template.** `tools/pages.mjs` writes both, and a test fails if a line lacks its pair.

**Three ways down.** A slow device draws fewer dots and drops the soft focus. A browser without WebGL2 gets the same day as pictures. A browser without scripts goes to the plain text page.

**Demo mode.** `IS_DEMO` in `src/config.js` keeps every enquiry in the visitor's own browser, and no number is dialled.
