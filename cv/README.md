# CV automation

One data file in, every CV out.

```
cv/
  data/cv.yaml        <- THE source. Edit this daily. Nothing else needs touching.
  variants.yaml       <- layout rules per CV: sections, page limit, bullets per entry
  tailored/*.yaml     <- one small file per job application
  templates/          <- the page template (his serif, rule-under-heading style)
  build.py            <- the one command
  out/                <- generated PDFs
```

## One command

```powershell
python cv/build.py
```

Rebuilds `cv/out/Hamza_Sultan_CV_Jobs.pdf` (1 page), `..._Personal.pdf` (2), `..._Scholarship.pdf` (2)
and every file in `cv/tailored/` into `cv/out/tailored/`. Each run prints the page count; the build
shrinks the font a little to fit the page limit and stops with an error if it still cannot.

Only some: `python cv/build.py jobs` or `python cv/build.py tailored/acme.yaml`.

Needs Python 3.10+, `pip install pyyaml jinja2 pymupdf`, and Edge or Chrome installed (used headless as the PDF
engine; set `CV_BROWSER` to its path if it is not found). Open the PDFs after a build: that is the real check.

## Daily update = edit `cv/data/cv.yaml`

- New role/project: copy an existing block, change it, add `tags` (words a job ad might use) and a `priority`.
- Keep about 2 bullets per entry. Extra bullets are fine: they are kept in a spare pool and only the best ones print.
- `variants: [personal, scholarship]` on an entry or bullet means it only appears in those CVs.
- Status words matter. Say "release candidate", "in progress", "demo, not piloted" where that is the truth.

## Tailored CV for one application

1. Copy `cv/tailored/example-voice-ai-engineer.yaml` to `cv/tailored/<company>-<role>.yaml`.
2. Set `base:` (jobs / personal / scholarship) and `keywords:` from the job ad.
3. `python cv/build.py tailored/<company>-<role>.yaml`

Matching entries and bullets (by tag or wording) rise to the top, projects are re-ranked and the weakest drop first,
skills that match the ad are listed first. Optional `summary:` overrides the summary for that application only.

## Rules this setup keeps

- Projects, links and claims live in one place, so a fix propagates to every CV.
- Links only to live sites (hamzicodes.me and its subdomains, GitHub, LinkedIn). No Vertex links.
- No "open to internships" line. No claims the repos do not back up.
