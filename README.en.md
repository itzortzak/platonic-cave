# Plato’s Cave 3D

Development version 1.5.0-dev.9. Created by Ioannis K. Tzortzakakis. This is a schematic educational interpretation of Plato, Republic VII, 514a–521b, for upper-secondary learners and wider audiences.

Open [the English 3D application](en/index.html) or [the Greek application](index.html). The [English museum](en/museum.html) and [English worksheets](en/worksheets.html) retain the interactive catalogue, note-taking, worksheet exports and rubric. Switching language opens another page; export responses first.

The 3D application uses WebGL with a Canvas fallback; no runtime external libraries or accounts are required. The geometry is interpretative, not archaeological reconstruction. Shadows are geometric projections; echo, visual adjustment and water reflections are schematic. Read [Research and sources](RESEARCH.md).

Build the English pages with `node scripts/build-en.cjs`. Their sources are the Greek HTML files and three versioned translation maps in `locales/`. Review the translation map when changing Greek content. Run `node scripts/build-en.cjs --check` to check reproducibility. Browser tests use Playwright and axe-core. The language regression compares the ancient Greek passages, all 30 correct-answer indices, six viewpoints and geometry between the two editions.

## Citation

Tzortzakakis, I. K. (2026). *Plato’s Cave 3D* (version 1.5.0-dev.9, development) [Software]. GitHub. https://github.com/itzortzak/platonic-cave

The development version has no DOI. DOI 10.5281/zenodo.24794119 identifies archived v1.4, not the current development branch. Cite the appropriate archived version.
