#!/usr/bin/env python3
"""Rebuild every CV PDF from cv/data/cv.yaml.   Usage:  python cv/build.py

  python cv/build.py                    all standard variants + every file in cv/tailored/
  python cv/build.py jobs personal      only these standard variants
  python cv/build.py tailored/acme.yaml only this tailored CV
  python cv/build.py --html             also keep the intermediate HTML (debugging)

Needs: Python 3.10+, PyYAML, Jinja2, PyMuPDF (page count), and Microsoft Edge or Chrome
(used headless as the PDF engine). See cv/README.md.
"""
import sys, os, re, time, shutil, subprocess, tempfile, pathlib
import yaml, jinja2, pymupdf

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"

def find_browser():
    cands = [os.environ.get("CV_BROWSER", ""),
             r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
             r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
             r"C:\Program Files\Google\Chrome\Application\chrome.exe",
             r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
             "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    for c in cands:
        if c and os.path.exists(c): return c
    for n in ("msedge", "chrome", "google-chrome", "chromium"):
        if shutil.which(n): return shutil.which(n)
    sys.exit("No Edge/Chrome found. Set CV_BROWSER to its path.")

def norm(s): return re.sub(r"[\s_\-/]+", " ", str(s).lower()).strip()

def score(item_tags, text, kws, priority=5):
    """priority plus 3 per keyword hit (in tags or text). With no keywords, priority only."""
    hay = [norm(t) for t in item_tags or []]
    txt = norm(text or "")
    hits = sum(1 for k in kws if any(k in t or t in k for t in hay) or k in txt)
    return priority + 3 * hits, hits

def allowed(item, variant):
    v = item.get("variants") if isinstance(item, dict) else None
    return not v or variant in v

def pick_bullets(entry, variant, n, kws):
    bs = [b for b in entry.get("bullets", []) if allowed(b, variant)]
    ranked = sorted(enumerate(bs), key=lambda ib: (-score(ib[1].get("tags"), ib[1]["text"], kws, ib[1].get("priority", 5))[0], ib[0]))
    return [b for _, b in ranked[:n]] if kws else bs[:n]

def assemble(data, cfg, variant, kws, summary_override=None):
    d = {"b": data["basics"], "page": "Letter", "show_phone": cfg.get("show_phone", True)}
    lim = cfg.get("limits", {})
    def entries(key):
        es = [e for e in data[key] if allowed(e, variant)]
        out = []
        for i, e in enumerate(es):
            e = dict(e); e["bullets"] = pick_bullets(e, variant, cfg["bullets"], kws)
            e["_score"] = score(e.get("tags"), e.get("name", "") + " " + e.get("org", ""), kws, e.get("priority", 5))[0]
            e["_i"] = i; out.append(e)
        return out
    edu = entries("education")
    for e in edu: e["bullets"] = e["bullets"][:cfg["bullets"]]
    exp = entries("experience")
    if len(exp) > lim.get("experience", 99):  # drop weakest, keep chronological order
        keep = {e["_i"] for e in sorted(exp, key=lambda e: -e["_score"])[:lim["experience"]]}
        exp = [e for e in exp if e["_i"] in keep]
    proj = [e for e in entries("projects") if e["id"] not in cfg.get("skip_projects", [])]
    if kws: proj.sort(key=lambda e: (-e["_score"], e["_i"]))
    proj = proj[:lim.get("projects", 99)]
    skills = []
    for g in data["skills"]:
        items = list(g["items"])
        if kws:
            items.sort(key=lambda s: (0 if any(k in norm(s) for k in kws) else 1))
        skills.append({"group": g["group"], "items": items})
    d.update(cert_inline=cfg.get("cert_inline", False), education=edu, experience=exp, projects=proj, skills=skills,
             leadership=[x for x in data["leadership"] if allowed(x, variant)],
             certifications=data["certifications"], languages=data["languages"], interests=data["interests"],
             sections=cfg["sections"],
             summary=summary_override or data["summary"].get(variant) or data["summary"]["jobs"])
    return d

def render_pdf(html, pdf, browser):
    pathlib.Path(pdf).unlink(missing_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as td:
        h = pathlib.Path(td) / "cv.html"; h.write_text(html, encoding="utf-8")
        prof = pathlib.Path(td) / "profile"
        r = subprocess.run([browser, "--headless=new", "--disable-gpu", f"--user-data-dir={prof}", "--no-pdf-header-footer",
                            f"--print-to-pdf={pdf}", h.as_uri()], capture_output=True, text=True, timeout=120)
        # Edge's launcher can return before the PDF is flushed: wait for a stable file.
        last = -1
        for _ in range(100):
            time.sleep(0.3)
            sz = pathlib.Path(pdf).stat().st_size if pathlib.Path(pdf).exists() else -1
            if sz > 0 and sz == last: return
            last = sz
    sys.exit(f"PDF engine produced no file:\n{r.stderr[-800:]}")

def build_one(data, cfg, variant, kws, outpath, browser, env, keep_html, summary_override=None):
    ctx = assemble(data, cfg, variant, kws, summary_override)
    ctx["margin"] = 0.5
    pt = cfg["base_pt"]; min_pt = 8.5
    while True:
        ctx["pt"] = pt
        html = env.get_template("cv.html.j2").render(**ctx)
        outpath.parent.mkdir(parents=True, exist_ok=True)
        render_pdf(html, outpath, browser)
        pages = len(pymupdf.open(outpath))
        if pages <= cfg["max_pages"]: break
        if pt - 0.25 < min_pt:
            sys.exit(f"{outpath.name}: {pages} pages at {pt}pt, limit {cfg['max_pages']}. Cut bullets/projects in data or lower 'limits' in variants.yaml.")
        pt = round(pt - 0.25, 2)
    if keep_html: outpath.with_suffix(".html").write_text(html, encoding="utf-8")
    print(f"  ok  {outpath.relative_to(HERE.parent)}  {pages}p @ {pt}pt")

def main():
    args = sys.argv[1:]; keep_html = "--html" in args; args = [a for a in args if a != "--html"]
    data = yaml.safe_load((HERE / "data" / "cv.yaml").read_text(encoding="utf-8"))
    vcfg = yaml.safe_load((HERE / "variants.yaml").read_text(encoding="utf-8"))["variants"]
    env = jinja2.Environment(loader=jinja2.FileSystemLoader(HERE / "templates"), autoescape=True)
    browser = find_browser()
    std = [a for a in args if a in vcfg]; tail = [a for a in args if a not in vcfg]
    everything = not args
    print("Building CVs...")
    for v in (vcfg if everything else std):
        build_one(data, vcfg[v], v, [], OUT / vcfg[v]["filename"], browser, env, keep_html)
    tfiles = sorted((HERE / "tailored").glob("*.yaml")) if everything else [HERE / t if not os.path.isabs(t) else pathlib.Path(t) for t in tail]
    for tf in tfiles:
        t = yaml.safe_load(tf.read_text(encoding="utf-8")); base = t.get("base", "jobs")
        kws = [norm(k) for k in t.get("keywords", [])]
        build_one(data, vcfg[base], base, kws, OUT / "tailored" / (tf.stem + ".pdf"), browser, env, keep_html, t.get("summary"))

if __name__ == "__main__": main()
