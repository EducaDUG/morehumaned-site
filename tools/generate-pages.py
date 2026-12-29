"""Generates every page of the MoreHuman Ed site. Run: python tools/generate-pages.py
Content and layout live here. Edit this file, then regenerate; do not hand-edit the generated HTML."""
import os, json, html as H

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMAIN = "https://morehumaned.com"
DL = "https://morehumaned.com/discovery-lab/"
GAM = "https://morehumaned.com/gamification/"
YT = "https://www.youtube.com/@morehumaned"
LI = "https://www.linkedin.com/in/diego-urrutia-guevara-150bb641/"

def w(rel, content):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)

# ---------- Marks ----------
MARK = '<img class="mark-img" src="../assets/img/logo-mark-128.png" width="54" height="54" alt="">'

DL_MARK = ('<svg class="mark" viewBox="0 0 64 64" role="img" aria-label="Discovery Lab compass">'
           '<circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>'
           '<circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".18"/>'
           '<circle cx="32" cy="32" r="11" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".12"/>'
           '<g stroke="currentColor" stroke-width="1.5" opacity=".45"><path d="M32 2v7M32 55v7M2 32h7M55 32h7"/></g>'
           '<path d="M32 32 A27 27 0 0 1 53 21" fill="none" stroke="#40634C" stroke-width="2.5" stroke-linecap="round"/>'
           '<circle cx="45" cy="22" r="5" fill="#946A00"/><circle cx="32" cy="32" r="2.5" fill="currentColor"/></svg>')

def hero_visual(labels):
    t, a, j, c = labels
    students = "".join(
        f'<circle cx="{200+80*__import__("math").cos(__import__("math").radians(ang)):.1f}" '
        f'cy="{200+80*__import__("math").sin(__import__("math").radians(ang)):.1f}" r="3.2" fill="currentColor" opacity=".55"/>'
        for ang in range(0, 360, 30))
    return f'''<svg viewBox="-70 -10 540 420" role="img" aria-label="{H.escape(t)} / {H.escape(a)} / {H.escape(j)} / {H.escape(c)}">
<circle cx="200" cy="200" r="165" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>
<circle cx="200" cy="200" r="122" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".18"/>
<circle cx="200" cy="200" r="80" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".12"/>
<g stroke="currentColor" stroke-width="1.5" opacity=".45" fill="none"><path d="M200 18v26M200 356v26M18 200h26M356 200h26"/></g>
<g class="ring-spin">{students}</g>
<circle class="orbit2" cx="200" cy="200" r="190" fill="none" stroke="var(--signal)" stroke-width="2" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>
<g class="orbit"><path d="M256.4 44.9 A165 165 0 0 1 335 105" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
<path d="M200 200 L335 105" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/>
<circle class="pulse" cx="335" cy="105" r="9" fill="var(--signal)"/></g>
<circle cx="200" cy="200" r="5.5" fill="currentColor"/>
<text x="200" y="8" text-anchor="middle">{H.escape(t)}</text>
<text x="388" y="204" text-anchor="start">{H.escape(a)}</text>
<text x="200" y="402" text-anchor="middle">{H.escape(j)}</text>
<text x="12" y="204" text-anchor="end">{H.escape(c)}</text></svg>'''

WELCOME_ID = "pWLURit_sOc"
def video_block(title, label, vid=WELCOME_ID, poster="welcome-poster.jpg"):
    return (f'<a class="yt" href="https://youtu.be/{vid}" data-yt="{vid}" aria-label="{label}: {title}">'
            f'<img src="../assets/img/{poster}" width="960" height="540" alt="" loading="lazy">'
            f'<span class="yt__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></a>')

# Published tutorials, newest first. Add each new video here (after it is public on YouTube).
VIDEOS = []  # Tip videos removed 2026-12-07 at Diego's request. Only education videos go here.
def video_cards(lang, start=0):
    out = ""
    for i, v in enumerate([v for v in VIDEOS if v["id"] != "PENDING"]):
        t = v["title_" + lang]; d = v["desc_" + lang]; tag = ("New" if lang == "en" else "Nuevo") if i == 0 else ("Video" if lang == "en" else "Vídeo"); pl = "Play video" if lang == "en" else "Reproducir vídeo"
        out += (f'<article class="reveal" style="--d:{(start+i)*90}ms"><div class="card vcard">{video_block(t, pl, v["id"], v["poster"])}'
                f'<span class="pill tag">{tag}</span><h3 style="font-size:var(--step-1)">{t}</h3><p>{d}</p></div></article>')
    return out

def ba_visual(l_label, r_label, l_cap, r_cap, hint):
    cols = [90, 195, 300, 405, 510]; rows = [118, 218, 318]
    pal = ["#2F7F7C", "#E3B230", "#2B3036", "#7DB5B1", "#2F5871", "#EDC04F", "#2F7F7C", "#2B3036", "#E3B230", "#7DB5B1", "#2F5871", "#2F7F7C", "#EDC04F", "#2B3036", "#E3B230"]
    def person(x, y, fill, cls="", delay=0):
        return (f'<g class="{cls}" style="--dl:{delay}ms"><circle cx="{x}" cy="{y}" r="15" fill="{fill}"/>'
                f'<path d="M{x-25},{y+44} Q{x-25},{y+20} {x},{y+20} Q{x+25},{y+20} {x+25},{y+44} Z" fill="{fill}"/></g>')
    beams = "".join(f'<rect x="{x-44}" y="48" width="88" height="350" rx="10" fill="#2B3036" opacity=".05"/>' for x in cols)
    same = "".join(person(x, y, "#B8BEC0") for y in rows for x in cols)
    left = (f'<svg viewBox="0 0 600 410" role="img" aria-label="{H.escape(l_label)}"><rect x="40" y="18" width="520" height="16" rx="8" fill="#2B3036" opacity=".55"/>'
            f'{beams}{same}</svg>')
    d = 0; lines = ""; people = ""
    for r, y in enumerate(rows):
        for c, x in enumerate(cols):
            col = pal[r * 5 + c]
            lines += f'<path class="ba__flow" d="M300,40 Q{(300+x)//2},{(40+y)//2-18} {x},{y-18}" stroke="{col}"/>'
            people += person(x, y, col, "ba__p", d); d += 160
    path = "M90,118 L195,118 L300,118 L405,118 L510,118 L510,218 L405,218 L300,218 L195,218 L90,218 L90,318 L195,318 L300,318 L405,318 L510,318 L510,218 L405,118 L300,218 L195,118 Z"
    spot = f'<circle class="ba__spot" r="36" fill="none" stroke="#E3B230" stroke-width="4" style="offset-path:path(&quot;{path}&quot;)"/>'
    compass = ('<circle cx="300" cy="40" r="20" fill="#FFFFFF" stroke="#2B3036" stroke-width="2"/>'
               '<path d="M300 26v28M286 40h28" stroke="#2B3036" stroke-width="2"/><circle cx="300" cy="40" r="5" fill="#E3B230"/>')
    right = f'<svg viewBox="0 0 600 410" role="img" aria-label="{H.escape(r_label)}">{lines}{compass}{people}{spot}</svg>'
    return (f'<div class="ba reveal from-right" style="--d:120ms;--pos:50%">'
            f'<div class="ba__stage"><div class="ba__layer ba__a">{left}<span class="ba__tag">{l_label}</span></div>'
            f'<div class="ba__layer ba__b">{right}<span class="ba__tag ba__tag--r">{r_label}</span></div>'
            f'<span class="ba__handle" aria-hidden="true"><i></i></span>'
            f'<input class="ba__range" type="range" min="0" max="100" value="50" aria-label="{H.escape(hint)}"></div>'
            f'<div class="ba__caps"><p>{l_cap}</p><p>{r_cap}</p></div></div>')

def thumb_icon(kind):
    icons = {
        "chat": '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 10h32v20H22l-8 7v-7H8z"/><path d="M15 18h18M15 24h11"/></svg>',
        "grid": '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><rect x="26" y="8" width="14" height="14" rx="2"/><rect x="8" y="26" width="14" height="14" rx="2"/><circle cx="33" cy="33" r="7"/></svg>',
        "mail": '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="11" width="34" height="26" rx="3"/><path d="M8 14l16 12 16-12"/></svg>',
    }
    return f'<div class="thumb">{icons[kind]}</div>'

# ---------- Knowledge registry and Discovery Lab index ----------
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from knowledge import ITEMS, THEMES, TYPES, LABELS, ATLAS, THEME_PHOTO
BY = {it["slug"]: it for it in ITEMS}

def _dl_index():
    """Map sim id -> (url, name_en, name_es), read from Discovery Lab's own data. Never edits Discovery Lab."""
    names = {}
    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get("id"), str) and o["id"].startswith("sim-") and o.get("name"):
                names[o["id"]] = (o["name"], o.get("name_es") or o["name"])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    with open(os.path.join(ROOT, "discovery-lab", "data", "subjects.json"), encoding="utf-8") as fh:
        walk(json.load(fh))
    out = {}
    base = os.path.join(ROOT, "discovery-lab")
    for dp, dns, fns in os.walk(base):
        name = os.path.basename(dp)
        if name in names and name not in out:
            rel = os.path.relpath(dp, base).replace("\\", "/")
            page = "" if "index.html" in fns else ("activity.html" if "activity.html" in fns else None)
            if page is not None:
                out[name] = (f"{DL}{rel}/{page}",) + names[name]
    return out
DLX = _dl_index()
for it in ITEMS:
    for sid, _ in it["dl"]:
        assert sid in DLX, f"Discovery Lab activity not found: {sid}"

# ---------- Copy ----------
UI = {
"en": dict(home="Home", explore="Themes", ideas="Ideas", watch="Watch & Listen", about="About", dl="Discovery Lab",
  skip="Skip to content", menu="Menu",
  tag="Helping people learn, think, connect and grow.",
  foot_note="An independent educational project by Diego Urrutia Guevara.",
  how="How this site works", min="min", try_dl="Try it in Discovery Lab", refs="References", related="Keep exploring",
  open_dl="Open in Discovery Lab", theme="Theme", pubs="publications", other_themes="Other themes", dl_why="Discovery Lab offers practical experiences of these ideas: you predict, decide and investigate.", atlas="Atlas", atlas_link="See how this connects in the conceptual atlas", atlas_h1="A map of ideas.", atlas_lede="Human development at the centre, and the ideas this site explores around it. Select a concept to see its meaning, related ideas and where to explore it. This is a map of ideas, not a map of the brain.", atlas_center="Human development", atlas_center_info="<p>The centre of everything on this site: how we learn, think, communicate, develop and contribute throughout life.</p>", atlas_related="Related ideas", atlas_soon="Publications on this idea are in preparation.", atlas_aria="Conceptual atlas with human development at the centre and thirteen related concepts", atlas_hint="Select a concept. The lines show which ideas appear together in publications.", atlas_label="The atlas grows as new publications are added.", atlas_list="Every concept, as a list", search="Search everything", all="All", narr_script="Narration script",
  labels=("Learning", "Thinking", "Connection", "Growth"),
  np=dict(player="Narrated diagram player", play="Play", pause="Pause", back="Back 15 seconds", fwd="Forward 15 seconds", seek="Position", speed="Speed", volume="Volume", captions="Captions", explore="Explore freely", chapters="Chapters", transcript="Full transcript",
          disclosure="Narration generated using an authorised AI model of the author's voice.",
          readalong="Read-along mode: the narration audio is in production, so the captions and diagram advance at speaking pace. Use the controls exactly as you would with audio.")),
"es": dict(home="Inicio", explore="Temas", ideas="Ideas", watch="Ver y escuchar", about="Sobre MoreHuman Ed", dl="Discovery Lab",
  skip="Ir al contenido", menu="Menú",
  tag="Ayudar a las personas a aprender, pensar, conectar y crecer.",
  foot_note="Un proyecto educativo independiente de Diego Urrutia Guevara.",
  how="Cómo funciona este sitio (en inglés)", min="min", try_dl="Pruébalo en Discovery Lab", refs="Referencias", related="Sigue explorando",
  open_dl="Abrir en Discovery Lab", theme="Tema", pubs="publicaciones", other_themes="Otros temas", dl_why="Discovery Lab ofrece experiencias prácticas de estas ideas: predices, decides e investigas.", atlas="Atlas", atlas_link="Mira cómo se conecta en el atlas conceptual", atlas_h1="Un mapa de ideas.", atlas_lede="El desarrollo humano en el centro, y alrededor las ideas que explora este sitio. Selecciona un concepto para ver su significado, las ideas relacionadas y dónde explorarlo. Es un mapa de ideas, no un mapa del cerebro.", atlas_center="Desarrollo humano", atlas_center_info="<p>El centro de todo este sitio: cómo aprendemos, pensamos, nos comunicamos, nos desarrollamos y contribuimos a lo largo de la vida.</p>", atlas_related="Ideas relacionadas", atlas_soon="Las publicaciones sobre esta idea están en preparación.", atlas_aria="Atlas conceptual con el desarrollo humano en el centro y trece conceptos relacionados", atlas_hint="Selecciona un concepto. Las líneas muestran qué ideas aparecen juntas en las publicaciones.", atlas_label="El atlas crece a medida que se añaden publicaciones.", atlas_list="Todos los conceptos, en forma de lista", search="Buscar en todo", all="Todo", narr_script="Guion de la narración",
  labels=("Aprender", "Pensar", "Conexión", "Crecimiento"),
  np=dict(player="Reproductor del diagrama narrado", play="Reproducir", pause="Pausa", back="Retroceder 15 segundos", fwd="Avanzar 15 segundos", seek="Posición", speed="Velocidad", volume="Volumen", captions="Subtítulos", explore="Explorar libremente", chapters="Capítulos", transcript="Transcripción completa",
          disclosure="Narración generada mediante un modelo de inteligencia artificial autorizado de la voz del autor.",
          readalong="Modo de lectura: el audio de la narración está en producción, así que los subtítulos y el diagrama avanzan al ritmo del habla. Usa los controles igual que con audio.")),
}
def nav_for(lang):
    c = UI[lang]
    return [("explore.html", c["explore"]), ("atlas.html", c["atlas"]), ("tutorials.html", c["watch"]), (DL, c["dl"]), (GAM + ("" if lang == "en" else "es/"), "Gamification" if lang == "en" else "Gamificación"), ("about.html", c["about"])]
def foot_for(lang):
    c = UI[lang]
    how = "privacy.html" if lang == "en" else "../en/privacy.html"
    return [(c["explore"], [("explore.html", c["explore"])] + [(f"theme-{k}.html", THEMES[k][lang]) for k in THEMES if any(k in it["themes"] for it in ITEMS)] + [("atlas.html", c["atlas"]), ("tutorials.html", c["watch"]), ("about.html", c["about"]), (how, c["how"])]),
            ("Elsewhere" if lang == "en" else "En otros lugares", [(LI, "LinkedIn"), (YT, "YouTube"), (DL, "Discovery Lab"), (GAM + ("" if lang == "en" else "es/"), "Gamification" if lang == "en" else "Gamificación")])]

# every page that exists in both languages, by filename
PAIRED = {"index.html", "explore.html", "atlas.html", "tutorials.html", "about.html"} | {it["slug"] + ".html" for it in ITEMS} | {f"theme-{k}.html" for k in THEMES}

# ---------- Language flags (as on Discovery Lab) ----------
FLAG_UK = ('<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'
           '<clipPath id="fs"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="ft"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>'
           '<g clip-path="url(#fs)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/>'
           '<path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>'
           '<path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#ft)" stroke="#C8102E" stroke-width="4"/>'
           '<path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>')
FLAG_ES = ('<svg viewBox="0 0 60 40" aria-hidden="true" focusable="false"><rect width="60" height="40" fill="#AA151B"/>'
           '<rect y="10" width="60" height="20" fill="#F1BF00"/></svg>')

def lang_switch(lang, sw):
    en = (f'<span class="flag current" role="img" aria-label="English" lang="en" aria-current="true">{FLAG_UK}</span>' if lang == "en"
          else f'<a class="flag" href="{sw}" hreflang="en" lang="en" aria-label="English" title="English">{FLAG_UK}</a>')
    es = (f'<span class="flag current" role="img" aria-label="Español" lang="es" aria-current="true">{FLAG_ES}</span>' if lang == "es"
          else f'<a class="flag" href="{sw}" hreflang="es" lang="es" aria-label="Español" title="Español">{FLAG_ES}</a>')
    return f'<span class="lang-switch" role="group" aria-label="Language">{en}{es}</span>'

import hashlib
def AV(rel):
    return hashlib.sha1(open(os.path.join(ROOT, "assets", rel), "rb").read()).hexdigest()[:8]

COPYRIGHT = {"en": "© 2026 Diego Urrutia Guevara, More Human Ed. All rights reserved.",
             "es": "© 2026 Diego Urrutia Guevara, More Human Ed. Todos los derechos reservados."}

def head_and_shell(lang, fname, title, desc, body, scripts=""):
    c = UI[lang]
    other = "es" if lang == "en" else "en"
    canon = f"{DOMAIN}/{lang}/{fname}"
    if (lang, fname) == ("en", "index.html"):
        canon = f"{DOMAIN}/"
    alt = ""
    if fname in PAIRED:
        en_url = f"{DOMAIN}/" if fname == "index.html" else f"{DOMAIN}/en/{fname}"
        alt = (f'<link rel="alternate" hreflang="en" href="{en_url}"><link rel="alternate" hreflang="es" href="{DOMAIN}/es/{fname}">'
               f'<link rel="alternate" hreflang="x-default" href="{en_url}">')
    sw = f"../{other}/{fname}" if fname in PAIRED else f"../{other}/index.html"
    nav = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == fname else ""}>{t}</a>' for h, t in nav_for(lang))
    foot = ""
    for ttl, links in foot_for(lang):
        foot += f'<div><h4>{ttl}</h4><ul>' + "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in links) + '</ul></div>'
    org = {"@type": "Organization", "name": "MoreHuman Ed", "url": DOMAIN, "logo": DOMAIN + "/assets/img/logo-mark-512.png",
           "description": "An independent educational project exploring science, learning, technology and human development.",
           "founder": {"@type": "Person", "name": "Diego Urrutia Guevara"},
           "knowsLanguage": ["en", "es"], "sameAs": [YT, LI]}
    graph = [dict(org, **{"@context": "https://schema.org"}),
             {"@context": "https://schema.org", "@type": "WebSite", "name": "MoreHuman Ed", "url": DOMAIN, "inLanguage": lang},
             {"@context": "https://schema.org", "@type": "WebPage", "name": title, "description": desc, "url": canon,
              "inLanguage": lang, "isPartOf": {"@type": "WebSite", "url": DOMAIN},
              "accessibilityFeature": ["largePrint", "displayTransformability", "readingOrder", "highContrastDisplay", "transcript", "captions"]}]
    ld = "".join('<script type="application/ld+json">' + json.dumps(g, ensure_ascii=False) + '</script>' for g in graph)
    locale = "en_NZ" if lang == "en" else "es_ES"
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{H.escape(title)}</title>
<meta name="description" content="{H.escape(desc)}">
<meta name="author" content="Diego Urrutia Guevara">
<link rel="canonical" href="{canon}">
{alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="MoreHuman Ed">
<meta property="og:title" content="{H.escape(title)}">
<meta property="og:description" content="{H.escape(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:locale" content="{locale}">
<meta property="og:image" content="{DOMAIN}/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F3F4F2">
<link rel="alternate" type="text/plain" href="{DOMAIN}/llms.txt" title="llms.txt">
<link rel="icon" type="image/png" sizes="64x64" href="../assets/img/favicon-64.png">
<link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
<link rel="preload" href="../assets/fonts/atkinson-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../assets/fonts/public-sans-latin-3.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/tokens.css?v=3">
<link rel="stylesheet" href="../assets/site.css?v=3">
<link rel="stylesheet" href="../assets/motion.css?v=3">
<link rel="stylesheet" href="../assets/brandplus.css?v=3">
<link rel="stylesheet" href="../assets/a11y-site.css?v=1">
<link rel="stylesheet" href="../assets/viz/viz.css?v={AV("viz/viz.css")}">
<link rel="stylesheet" href="../assets/premium.css?v={AV("premium.css")}">
<link rel="preload" href="../assets/fonts/fraunces-latin-1.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js');try{{var d=document.documentElement,p=JSON.parse(localStorage.getItem('dl-a11y-v1')||'{{}}');localStorage.setItem('dl-lang',d.lang==='es'?'es':'en');if(p.textSize)d.setAttribute('data-text-size',p.textSize);if(p.tint)d.setAttribute('data-tint',p.tint);if(p.spacing)d.setAttribute('data-spacing',p.spacing);if(p.plain)d.setAttribute('data-plainfont','on');if(p.dyslexia)d.setAttribute('data-dyslexia','on');if(p.motion==='on'||p.motion==='off')d.setAttribute('data-reduced-motion',p.motion)}}catch(e){{}}</script>
<script data-goatcounter="https://morehumaned.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
{ld}
</head>
<body>
<a class="skip-link" href="#main">{c["skip"]}</a>
<header class="site-head"><div class="shell site-head__inner">
<a class="wordmark" href="index.html">{MARK}<span class="wordmark__text">MoreHuman&nbsp;Ed</span></a>
<button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="{c["menu"]}"><span></span></button>
<nav class="nav" id="site-nav" aria-label="Main">{nav}{lang_switch(lang, sw)}</nav>
</div></header>
<main id="main">
{body}
</main>
<footer class="site-foot"><div class="shell site-foot__inner">
<div><a class="wordmark" href="index.html">{MARK}<span class="wordmark__text">MoreHuman&nbsp;Ed</span></a>
<p style="margin-top:1rem">{c["tag"]}</p><p style="margin-top:.5rem;font-size:.85rem">{c["foot_note"]}</p></div>
{foot}
</div>
<p class="shell site-copy" style="margin-top:1.5rem;font-size:.8rem">{COPYRIGHT[lang]}</p></footer>
<script src="../assets/site.js?v=3" defer></script>
<script src="../assets/motion.js?v=3" defer></script>
<script src="../assets/brandplus.js?v=3" defer></script>
{scripts}
<script type="module" src="/discovery-lab/engine/accessibility.js"></script>
<script type="module" src="../assets/a11y-read.js?v=1"></script>
</body>
</html>
'''

def rv(i, extra=""):
    return f'class="reveal {extra}" style="--d:{i*90}ms"'.replace('  ', ' ')
E = H.escape
VIZ_JS = f'<script src="../assets/viz/explorers.js?v={AV("viz/explorers.js")}" defer></script><script src="../assets/viz/narrated.js?v={AV("viz/narrated.js")}" defer></script>'

# ---------- Duration: narrated items show real narration length in seconds ----------
def narr_secs(it, lang="en"):
    tj = os.path.join(ROOT, "media", "audio", it["slug"], f"{lang}.json")
    if os.path.exists(tj): return round(json.load(open(tj, encoding="utf-8"))["end"])
    wps = 2.5 if lang == "en" else 2.8
    return round(0.6 + sum(len(t.split()) / wps + 0.45 for t, _, _ in it["narr"][lang]))
def dur(it, lang):
    if it.get("narr"):
        sec = narr_secs(it, lang)
        return (f"{sec} s narrated" if lang == "en" else f"{sec} s de narración")
    return f'{it["minutes"]} min'

def short_dur(it):
    return f"{narr_secs(it)} s" if it.get("narr") else f'{it["minutes"]} min'

def photo_thumb(photo, play=False):
    pl = '<span class="thumb__play" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15"/><path d="M13 9v14l11-7z"/></svg></span>' if play else ""
    return f'<div class="thumb thumb--photo"><img src="../assets/photos/{photo}.jpg" alt="" loading="lazy" decoding="async">{pl}</div>'

def card_thumb(it):
    if it.get("figure"): return photo_thumb(it["figure"]["photo"], bool(it.get("narr")))
    """A small white-on-colour picture of the piece's own diagram (or a motif for its interactive)."""
    import math, random
    rnd = random.Random(it["slug"])
    W, Hh = 320, 132
    g = ""
    v = next((x for x in it.get("viz", []) if x.get("nodes")), None)
    if v:
        ns = v["nodes"]; xs = [n["x"] for n in ns]; ys = [n["y"] for n in ns]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        sc = min((W - 80) / max(x1 - x0, 1), (Hh - 40) / max(y1 - y0, 1))
        ox = (W - (x1 - x0) * sc) / 2; oy = (Hh - (y1 - y0) * sc) / 2
        P = {n["id"]: (ox + (n["x"] - x0) * sc, oy + (n["y"] - y0) * sc, n["r"]) for n in ns}
        for l in v.get("links", []):
            a, b = P.get(l[0]), P.get(l[1])
            if a and b: g += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
        for k, (x, y, r) in P.items():
            rr = 13 if r > 40 else 7.5
            g += f'<circle class="{"c" if r > 40 else "n"}" cx="{x:.0f}" cy="{y:.0f}" r="{rr}" style="--i:{rnd.random():.2f}"/>'
    else:
        k = next((x["kind"] for x in it.get("viz", [])), "")
        if k == "branch":
            def br(x, y, a, d, n):
                nonlocal g
                if n == 0: g += f'<circle class="n" cx="{x:.0f}" cy="{y:.0f}" r="5"/>'; return
                for s in (-1, 1):
                    a2 = a + s * (0.45 + rnd.random() * .2); x2, y2 = x + d * math.cos(a2), y + d * math.sin(a2)
                    g += f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x2:.0f}" y2="{y2:.0f}"/>'; br(x2, y2, a2, d * .72, n - 1)
            br(40, 66, 0, 62, 4); g += '<circle class="c" cx="40" cy="66" r="12"/>'
        elif k == "time":
            for i in range(5):
                r = 18 + i * 12; e = 1 - i * .16
                g += f'<path d="M{160 + r * math.cos(-1.57):.0f} {66 + r * math.sin(-1.57):.0f} A{r} {r} 0 {1 if e > .5 else 0} 1 {160 + r * math.cos(-1.57 + 6.28 * e):.0f} {66 + r * math.sin(-1.57 + 6.28 * e):.0f}" fill="none" stroke-width="5" stroke-linecap="round"/>'
            g += '<circle class="c" cx="160" cy="66" r="7"/>'
        elif k in ("coin", "probability"):
            for i in range(11):
                h = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1][i] / 252 * 90
                g += f'<rect class="bar" x="{58 + i * 19}" y="{112 - h:.0f}" width="13" height="{h:.0f}" rx="3"/>'
        elif k == "values":
            for i, w in enumerate([.9, .55, .75, .35]):
                g += f'<rect class="bar" x="70" y="{24 + i * 24}" width="{180 * w:.0f}" height="12" rx="6"/><circle class="n" cx="56" cy="{30 + i * 24}" r="5"/>'
        else:
            g += '<path class="bub" d="M70 30h110a12 12 0 0 1 12 12v26a12 12 0 0 1-12 12H100l-16 14V80H70a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12z"/><path class="bub" d="M150 64h100a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-12v14l-16-14h-72a12 12 0 0 1-12-12V76a12 12 0 0 1 12-12z" opacity=".65"/>'
    play = '<g class="play"><circle cx="26" cy="26" r="15"/><path d="M21 19v14l12-7z"/></g>' if it.get("narr") else ""
    return f'<svg class="thumb" viewBox="0 0 {W} {Hh}" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="{W}" height="{Hh}" class="bg"/><g class="art">{g}</g>{play}</svg>'

# ---------- Cards ----------
def item_card(it, lang, i=0):
    c = UI[lang]
    th = " · ".join(THEMES[t][lang] for t in it["themes"])
    return (f'<a class="rcard reveal" style="--d:{i*70}ms;--tc:var(--t-{it["themes"][0]})" href="{it["slug"]}.html" data-type="{it["type"]}" data-topics="{" ".join(it["themes"])}" '
            f'data-text="{E((it["title"][lang] + " " + it["sub"][lang] + " " + th).lower())}">'
            f'{card_thumb(it)}<small>{TYPES[it["type"]][lang]} · {short_dur(it)}</small><h3>{E(it["title"][lang])}</h3><p>{E(it["sub"][lang])}</p></a>')
DL_PHOTO = {"sim-detective-academy": "thinking-like-a-scientist", "sim-sun-seasons-tides": "sun", "sim-dew-point-chasers": "dew",
    "sim-seed-germination-lab": "plants", "sim-stellar-forge": "bd-night", "sim-ecosystem-ranger": "wolf", "sim-marisma-wetland": "bd-lake",
    "sim-escuela-ser-estar": "listening-to-understand", "sim-viaje-transatlantico": "bd-mountain"}
def dl_card(sid, action, lang):
    url, n_en, n_es = DLX[sid]
    name = n_en if lang == "en" else n_es
    return (f'<a class="rcard dl" href="{url}">{photo_thumb(DL_PHOTO.get(sid, "bd-orbit"))}<small>Discovery Lab</small><h3>{E(action[lang])}</h3>'
            f'<p>{E(name)} &rarr;</p></a>')

# ---------- Narration timing ----------
def narration(it, lang, target):
    """Segments are timed at speaking pace until real audio exists. When audio is produced, its aligned
    timings replace these (see the private production guide). The cues stay attached to the sentences."""
    wps = 2.5 if lang == "en" else 2.8
    t, segs, cues, chaps = 0.6, [], [], []
    for text, on, chap in it["narr"][lang]:
        if chap: chaps.append({"t": round(t, 2), "title": chap})
        segs.append({"t": round(t, 2), "text": text}); cues.append({"t": round(t, 2), "on": on})
        t += len(text.split()) / wps + 0.45
    cues.append({"t": round(t, 2), "on": []})
    tj = os.path.join(ROOT, "media", "audio", it["slug"], f"{lang}.json")
    if os.path.exists(tj):  # real recorded timings replace the estimate
        real = json.load(open(tj, encoding="utf-8")); st = real["starts"]
        if len(st) == len(segs):
            m = {segs[i]["t"]: st[i] for i in range(len(st))}; m[cues[-1]["t"]] = real["end"]
            for x in segs + cues + chaps: x["t"] = m.get(x["t"], x["t"])
            t = real["end"] - 1
    if not chaps: chaps = [{"t": 0, "title": "1"}]
    audio = f"../media/audio/{it['slug']}/{lang}.mp3"
    has_audio = os.path.exists(os.path.join(ROOT, "media", "audio", it["slug"], f"{lang}.mp3"))
    return {"target": target, "audio": audio if has_audio else None, "duration": round(t + 1, 1),
            "chapters": chaps, "segments": segs, "cues": cues, "L": UI[lang]["np"]}

def L2(d, lang):
    return d[lang] if isinstance(d, dict) and lang in d else d

def viz_block(it, lang, v, idx, with_narr):
    kind = v["kind"]; sid = f"viz-{it['slug']}-{idx}"
    cfg = {"lang": lang, "svgId": sid, "L": dict(v["L"][lang])}
    if v.get("label"):
        cfg["L"]["label"] = LABELS[v["label"]][lang]; cfg["L"]["model"] = LABELS[v["label"]][lang]
    if v.get("title"): cfg["title"] = v["title"][lang]
    if "nodes" in v:
        cfg["nodes"] = [{"id": n["id"], "x": n["x"], "y": n["y"], "r": n["r"], "label": n[lang][0], "info": n[lang][1]} for n in v["nodes"]]
        cfg["links"] = v.get("links", []); cfg["flow"] = v.get("flow", False)
        if v.get("viewBox"): cfg["viewBox"] = v["viewBox"]
    if "steps" in v: cfg["steps"] = [{"links": s["links"], "text": s[lang]} for s in v["steps"]]
    if "tree" in v: cfg["tree"] = v["tree"][lang]
    if "S" in v: cfg["S"] = v["S"][lang]
    if "lab" in v: cfg["lab"] = dict(v["lab"][lang], lang=lang)
    np = ""
    if with_narr:
        tgt = [f"viz-{it['slug']}-{i}" for i, w in enumerate(it["viz"]) if "nodes" in w] if it.get("narr_all") else sid
        np = '<script type="application/json" data-np>' + json.dumps(narration(it, lang, tgt), ensure_ascii=False).replace("</", "<\\/") + '</script>'
    js = json.dumps(cfg, ensure_ascii=False).replace("</", "<\\/")
    noscript = "<noscript><p>" + ("This interactive needs JavaScript. The explanation below works without it." if lang == "en" else "Este interactivo necesita JavaScript. La explicación de abajo funciona sin él.") + "</p></noscript>"
    h3 = f'<h3>{E(v["title"][lang])}</h3>' if v.get("title") and kind != "concept" else ""
    return f'<div class="viz" data-viz="{kind}">{h3}<script type="application/json">{js}</script>{np}{noscript}</div>'

PHOTO_IDS = {"glass": "glass", "dew": "dew", "breath": "breath", "air": "air", "cold": "cold", "sun": "sun", "plants": "plants", "herb": "herb", "pred": "wolf", "decomp": "decomp", "soil": "soil"}
def photo_credits(it, lang):
    cf = os.path.join(ROOT, "assets", "photos", "credits.json")
    if not os.path.exists(cf): return ""
    cr = json.load(open(cf, encoding="utf-8")); used = []
    for v in it["viz"]:
        for n in v.get("nodes", []):
            if n["id"] in PHOTO_IDS: used.append(PHOTO_IDS[n["id"]])
        if v.get("lab") and v["lab"]["en"].get("photo"): used.append(v["lab"]["en"]["photo"])
    if it.get("figure"): used.append(it["figure"]["photo"])
    used += [DL_PHOTO[s_] for s_, _ in it.get("dl", []) if s_ in DL_PHOTO]
    used = [u for i, u in enumerate(used) if u in cr and u not in used[:i]]
    if not used: return ""
    parts = [f'<a href="{E(cr[u]["source"])}" rel="noopener">{E(cr[u]["title"].rsplit(".", 1)[0][:48])}</a> by {E(cr[u]["artist"][:60])}, ' + (f'<a href="{E(cr[u]["license_url"])}" rel="noopener">{E(cr[u]["license"])}</a>' if cr[u]["license_url"] else E(cr[u]["license"])) for u in used]
    return '<p class="kn-credits">' + ("Photos from Wikimedia Commons: " if lang == "en" else "Fotos de Wikimedia Commons: ") + "; ".join(parts) + ".</p>"

def credit_line(slugs, lang, cls="kn-credits"):
    cf = os.path.join(ROOT, "assets", "photos", "credits.json"); cr = json.load(open(cf, encoding="utf-8")); parts = []
    for u in dict.fromkeys(slugs):
        if u not in cr: continue
        c_ = cr[u]; lic = (f'<a href="{E(c_["license_url"])}" rel="noopener">{E(c_["license"])}</a>' if c_["license_url"] else E(c_["license"]))
        parts.append(f'<a href="{E(c_["source"])}" rel="noopener">{E(c_["title"].rsplit(".", 1)[0][:48])}</a> by {E(c_["artist"][:60])}, {lic}')
    return f'<p class="{cls}">' + ("Photo: " if lang == "en" else "Foto: ") + "; ".join(parts) + ".</p>" if parts else ""

def theme_figure(k, lang):
    s = THEME_PHOTO.get(k)
    if not s: return ""
    alts = {"bd-mountain": ("Mountain lake at sunrise, reflected in still water", "Un lago de montaña al amanecer, reflejado en el agua en calma")}
    it = BY.get(s); alt = it["figure"]["alt"][lang] if it and it.get("figure") else alts[s][0 if lang == "en" else 1]
    return f'<figure class="kn-figure reveal"><img src="../assets/photos/{s}.jpg" alt="{E(alt)}" loading="lazy" decoding="async"></figure>'

def photo_band(slug, lang, h, p="", cls="", alt=""):
    return (f'<section class="pband {cls}" style="--bg:url(../assets/photos/{slug}.jpg)" role="img" aria-label="{E(alt)}"><div class="shell"><div class="pband__in reveal"><h2>{h}</h2>' + (f'<p>{p}</p>' if p else "") + '</div>'
            + credit_line([slug], lang, "pband__credit") + '</div></section>')

def item_page(it, lang):
    c = UI[lang]
    tops = "".join(f'<a class="kn-tag" href="theme-{t}.html">{THEMES[t][lang]}</a>' for t in it["themes"])
    intro = "".join(f"<p>{E(p)}</p>" for p in it["intro"][lang])
    body = '<div class="kn-deep">' + "".join(f'<details><summary>{E(h2)}</summary><p>{E(p)}</p></details>' for h2, p in it["body"][lang]) + '</div>'
    on = it.get("narr_on", 0)
    vz = "".join(viz_block(it, lang, v, i, bool(it.get("narr")) and i == on) for i, v in enumerate(it["viz"]))
    script = ""
    if it.get("narr"):
        script = (f'<details class="reveal"><summary><strong>{c["narr_script"]}</strong></summary><p>' +
                  E(" ".join(s[0] for s in it["narr"][lang])) + '</p></details>')
    dl = ""
    if it["dl"]:
        dl = (f'<section class="tint kn-more"><div class="shell"><div class="section-head"><span class="eyebrow">{c["try_dl"]}</span></div>'
              f'<div class="related">' + "".join(dl_card(s, a, lang) for s, a in it["dl"]) + '</div></div></section>')
    refs = ""
    if it["refs"]:
        refs = f'<h2>{c["refs"]}</h2><ol class="refs">' + "".join(f"<li>{E(r)}</li>" for r in it["refs"]) + "</ol>"
    rel = "".join(item_card(BY[s], lang, i) for i, s in enumerate(it["related"]) if s in BY)
    fig = ""
    if it.get("figure"):
        f_ = it["figure"]; fig = (f'<figure class="kn-figure reveal"><img src="../assets/photos/{f_["photo"]}.jpg" alt="{E(f_["alt"][lang])}" loading="lazy" decoding="async">'
                                 f'<figcaption>{E(f_["cap"][lang])}</figcaption></figure>')
    return f'''
<section class="page-hero kn-hero"><div class="shell"><span class="eyebrow">{TYPES[it["type"]][lang]}</span>
<h1 class="reveal">{E(it["title"][lang])}</h1><p class="hero__lede">{E(it["sub"][lang])}</p>
<div class="meta">{tops}<span class="kn-tag kn-dur">{dur(it, lang)}</span></div></div></section>
<section><div class="shell kn-body">{"" if it.get("lead_viz") else f'<div class="prose">{intro}</div>{chr(10)}{fig}{chr(10)}'}{vz}{f'<div class="prose">{intro}</div>{chr(10)}{fig}{chr(10)}' if it.get("lead_viz") else ""}
<div class="prose">{body}{script}{refs}{photo_credits(it, lang)}</div></div></section>
{dl}
<section class="kn-more"><div class="shell"><div class="section-head"><span class="eyebrow">{c["related"]}</span></div><div class="related">{rel}</div>
<p style="margin-top:1rem;font-size:.9rem"><a href="atlas.html">{c["atlas_link"]} &rarr;</a></p></div></section>
'''

# ---------- Explore (all items, search and filters) ----------
FILTER_JS = '''<script>(function(){var q=document.getElementById("kq"),cards=[].slice.call(document.querySelectorAll(".kn-grid .rcard")),t="",y="";
try{var u=new URLSearchParams(location.search);t=u.get("theme")||"";y=u.get("type")||""}catch(e){}
function run(){var s=(q.value||"").toLowerCase().trim();cards.forEach(function(c){c.hidden=!((!t||c.dataset.topics.split(" ").indexOf(t)>-1)&&(!y||c.dataset.type===y)&&(!s||c.dataset.text.indexOf(s)>-1))});
document.querySelectorAll("[data-f]").forEach(function(b){var k=b.dataset.f,v=b.dataset.v;b.setAttribute("aria-pressed",String(k==="theme"?v===t:v===y))})}
document.querySelectorAll("[data-f]").forEach(function(b){b.onclick=function(){if(b.dataset.f==="theme")t=(t===b.dataset.v?"":b.dataset.v);else y=(y===b.dataset.v?"":b.dataset.v);run()}});
q.addEventListener("input",run);run()})();</script>'''

def theme_cards(lang):
    out = ""
    for i, (k, th) in enumerate(THEMES.items()):
        n = sum(k in it["themes"] for it in ITEMS)
        if not n: continue
        out += (f'<a class="rcard reveal" style="--d:{i*60}ms;--tc:var(--t-{k})" href="theme-{k}.html">{photo_thumb(THEME_PHOTO[k]) if k in THEME_PHOTO else ""}<small>{n} {UI[lang]["pubs"]}</small>'
                f'<h3>{th[lang]}</h3><p>{E(th["intro"][lang][0])}</p></a>')
    return out


# ---------- Theme wheel: six themes as an interactive circle ----------
def theme_wheel(lang):
    import math
    ks = [k for k in THEMES if any(k in it["themes"] for it in ITEMS)]
    n = len(ks); segs = ""; panels = ""
    es = lang == "es"
    hub1, hub2 = ("Más", "humanos") if es else ("More", "human")
    for i, k in enumerate(ks):
        a0 = math.radians(-90 + 360 * i / n + 1.2); a1 = math.radians(-90 + 360 * (i + 1) / n - 1.2)
        R, r = 190, 82
        P = lambda rad, a: f"{200 + rad * math.cos(a):.1f} {200 + rad * math.sin(a):.1f}"
        d = f"M{P(R,a0)} A{R} {R} 0 0 1 {P(R,a1)} L{P(r,a1)} A{r} {r} 0 0 0 {P(r,a0)}Z"
        am = (a0 + a1) / 2; tx, ty = 200 + 134 * math.cos(am), 200 + 134 * math.sin(am)
        name = THEMES[k][lang].replace(" and ", " & ")
        words, cur = [], ""
        for wd in name.split(" "):
            if cur and len(cur) + 1 + len(wd) > 13: words.append(cur); cur = wd
            else: cur = (cur + " " + wd).strip()
        words.append(cur)
        its = [it for it in ITEMS if k in it["themes"]]
        tl = "".join(f'<tspan x="{tx:.0f}" dy="{0 if j == 0 else 14}">{E(wd)}</tspan>' for j, wd in enumerate(words))
        cnt = f'{len(its)} {"piezas" if es else "pieces"}' if len(its) != 1 else ("1 pieza" if es else "1 piece")
        segs += (f'<g class="seg" data-k="{k}" tabindex="0" role="button" aria-label="{E(THEMES[k][lang])}"><path d="{d}" fill="var(--t-{k})"/>'
                 f'<text y="{ty - 7 * (len(words) - 1) - 3:.0f}">{tl}</text><text class="n" x="{tx:.0f}" y="{ty + 7 * (len(words) - 1) + 14:.0f}">{cnt}</text></g>')
        lis = "".join(f'<li><a href="{it["slug"]}.html">{E(it["title"][lang])} <span>{short_dur(it)}</span></a></li>' for it in its)
        panels += (f'<div class="wp" data-k="{k}" style="--tc:var(--t-{k})" hidden><small>{"Tema" if es else "Theme"} {i + 1}/{n}</small><h3>{THEMES[k][lang]}</h3>'
                   f'<p>{E(THEMES[k]["intro"][lang][0])}</p><ul>{lis}</ul><a class="go" href="theme-{k}.html">{"Entrar en el tema" if es else "Enter this theme"} &rarr;</a></div>')
    hint = "Toca un color de la rueda para explorar." if es else "Tap a colour on the wheel to explore."
    lab = "Rueda de temas" if es else "Theme wheel"
    js = ('<script>(function(){var w=document.querySelector("[data-wheel]");if(!w)return;var S=w.querySelectorAll(".seg"),P=w.querySelectorAll(".wp"),h=w.querySelector(".hint"),pan=w.querySelector(".wpanel"),i=0,auto=1,t;'
          'function show(k){w.classList.add("has-on");S.forEach(function(s){s.classList.toggle("on",s.dataset.k===k);s.setAttribute("aria-pressed",s.dataset.k===k)});P.forEach(function(p){p.hidden=p.dataset.k!==k;if(!p.hidden)pan.style.setProperty("--tc","var(--t-"+k+")")});h.hidden=true}'
          'function stop(){auto=0;clearInterval(t)}'
          'S.forEach(function(s){s.addEventListener("click",function(){stop();show(s.dataset.k)});s.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();stop();show(s.dataset.k)}});s.addEventListener("mouseenter",function(){if(auto)show(s.dataset.k)})});'
          'pan.addEventListener("mouseenter",stop);show(S[0].dataset.k);if(!matchMedia("(prefers-reduced-motion: reduce)").matches)t=setInterval(function(){if(!auto)return;i=(i+1)%S.length;show(S[i].dataset.k)},4500)})();</script>')
    return (f'<div class="wheel" data-wheel><svg viewBox="-10 -10 420 420" role="group" aria-label="{lab}">'
            f'<circle class="spin" cx="200" cy="200" r="203" fill="none" stroke="#E3B230" stroke-width="1.5" stroke-dasharray="2 10"/>{segs}'
            f'<g class="hub"><circle cx="200" cy="200" r="72"/><text x="200" y="196" font-size="26">{hub1}</text><text x="200" y="224" font-size="26" font-style="italic" fill="#C9791B">{hub2}</text></g></svg>'
            f'<div class="wpanel" aria-live="polite"><p class="hint">{hint}</p>{panels}</div></div>' + js)

def mission(lang):
    if lang == "es":
        e, h, close = "Por qué MoreHuman Ed", "Educación más humana, en la era de los atajos.", "No hace falta más dinero para ofrecer lo mejor. Hace falta claridad, cuidado y buenas ideas compartidas."
        tiles = [("learning", "Atención de pocos segundos", "Ideas en 30 segundos", "Cada pieza se entiende en medio minuto. La profundidad está ahí si la quieres."),
          ("humanity", "IA por todas partes", "Más humanos, no solo más rápidos", "Deja a la tecnología lo que hace bien, y dedica tu energía a lo que hacen mejor las personas."),
          ("thinking", "Malas noticias sin parar", "Comprender en lugar de alarmarse", "Curiosidad, evidencia y conexiones. Entender el mundo calma más que el titular."),
          ("living", "Presupuestos y sueldos ajustados", "Lo mejor, gratis y abierto", "Sin anuncios, sin registro, sin muro de pago. Lo mejor no tiene que ser caro.")]
    else:
        e, h, close = "Why MoreHuman Ed", "More human education, in an age of shortcuts.", "You don't need more money to offer the best. You need clarity, care and good ideas, shared freely."
        tiles = [("learning", "Seconds-long attention spans", "Ideas in 30 seconds", "Every piece makes sense in half a minute. The depth is there when you want it."),
          ("humanity", "AI tools everywhere", "More human, not just faster", "Leave to technology what it does well, and spend your energy on what people do best."),
          ("thinking", "Bad news on repeat", "Understanding over alarm", "Curiosity, evidence and connections. Understanding the world calms more than the headline."),
          ("living", "Tight budgets and modest salaries", "The best, free and open", "No ads, no sign-up, no paywall. The best does not have to be expensive.")]
    t = "".join(f'<div class="mtile reveal" style="--tc:var(--t-{k});--d:{j*80}ms"><s>{a}</s><strong>{b}</strong><p>{c}</p></div>' for j, (k, a, b, c) in enumerate(tiles))
    return f'<section class="mission"><div class="shell"><span class="eyebrow">{e}</span><h2 class="reveal">{h}</h2><div class="mgrid">{t}</div><p class="mclose reveal">{close}</p></div></section>'


def explore(lang):
    c = UI[lang]
    tb = "".join(f'<button class="vbtn" data-f="theme" data-v="{k}" aria-pressed="false">{THEMES[k][lang]}</button>' for k in THEMES if any(k in it["themes"] for it in ITEMS))
    yb = "".join(f'<button class="vbtn" data-f="type" data-v="{k}" aria-pressed="false">{TYPES[k][lang]}</button>' for k in TYPES)
    cards = "".join(item_card(it, lang, i) for i, it in enumerate(ITEMS))
    h1, lede = (("Six themes, one question.", "How do we become better learners, thinkers, communicators and human beings in a rapidly changing world? Choose a theme, search, or browse every publication.")
                if lang == "en" else
                ("Seis temas, una pregunta.", "¿Cómo podemos ser mejores aprendices, pensadores, comunicadores y seres humanos en un mundo que cambia deprisa? Elige un tema, busca o recorre todas las publicaciones."))
    return f'''
<section class="phero"><div class="shell"><span class="eyebrow">{c["explore"]}</span><h1 class="reveal" style="max-width:none">{h1}</h1><p class="lede" style="max-width:60ch">{lede}</p>{theme_wheel(lang)}</div></section><div class="stripe"></div>
<section><div class="shell">
<div class="filters"><label class="visually-hidden" for="kq">{c["search"]}</label><input id="kq" type="search" placeholder="{c["search"]}"></div>
<div class="filters" role="group" aria-label="Themes">{tb}</div><div class="filters" role="group" aria-label="Types">{yb}</div>
<div class="related kn-grid">{cards}</div></div></section>
{FILTER_JS}
'''

def theme_page(k, lang):
    c = UI[lang]; th = THEMES[k]
    items = [it for it in ITEMS if k in it["themes"]]
    intro = "".join(f"<p>{E(p)}</p>" for p in th["intro"][lang][1:])
    cards = "".join(item_card(it, lang, i) for i, it in enumerate(items))
    dls = []
    for it in items:
        for s, a in it["dl"]:
            if s not in [x[0] for x in dls]: dls.append((s, a))
    dl = ""
    if dls:
        dl = (f'<section class="tint"><div class="shell"><div class="section-head reveal"><span class="eyebrow">{c["try_dl"]}</span><p>{c["dl_why"]}</p></div>'
              f'<div class="related">' + "".join(dl_card(s, a, lang) for s, a in dls[:6]) + '</div></div></section>')
    others = "".join(f'<a class="kn-tag" href="theme-{o}.html">{THEMES[o][lang]}</a> ' for o in THEMES if o != k and any(o in it["themes"] for it in ITEMS))
    return f'''
<section class="page-hero"><div class="shell"><span class="eyebrow">{c["theme"]}</span><h1 class="reveal">{th[lang]}</h1><p class="hero__lede">{E(th["intro"][lang][0])}</p></div></section>
<section><div class="shell">{theme_figure(k, lang)}<div class="prose">{intro}</div><div class="related" style="margin-top:2rem">{cards}</div>{credit_line([THEME_PHOTO.get(k)], lang)}</div></section>
{dl}
<section><div class="shell"><p><strong>{c["other_themes"]}</strong></p><div class="meta" style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem">{others}</div></div></section>
'''

# ---------- Conceptual atlas ----------
def atlas(lang):
    c = UI[lang]
    ids = [a[0] for a in ATLAS]
    related = {}
    for it in ITEMS:
        for x in it["concepts"]:
            related.setdefault(x, set()).update(y for y in it["concepts"] if y != x)
    def links_html(cid):
        its = [it for it in ITEMS if cid in it["concepts"]]
        h = "".join(f'<li><a href="{it["slug"]}.html">{E(it["title"][lang])}</a> <small>({TYPES[it["type"]][lang]})</small></li>' for it in its)
        dls = []
        for it in its:
            for s, a in it["dl"]:
                if s not in dls: dls.append(s)
        d = "".join(f'<li><a href="{DLX[s][0]}">{E(DLX[s][1] if lang == "en" else DLX[s][2])}</a> <small>(Discovery Lab)</small></li>' for s in dls[:3])
        return h, d
    import math
    nodes = [{"id": "human", "x": 320, "y": 250, "r": 50, "label": c["atlas_center"], "info": c["atlas_center_info"]}]
    links = []
    lab = dict((a[0], a[1][lang]) for a in ATLAS)
    for i, (cid, d) in enumerate(ATLAS):
        ang = -math.pi / 2 + 2 * math.pi * i / len(ATLAS)
        h, dl = links_html(cid)
        rel = ", ".join(f'{lab[r][0]}' for r in ids if r in related.get(cid, set()))
        info = (f'<p>{E(d[lang][1])}</p>' + (f'<p><b>{c["atlas_related"]}:</b> {E(rel)}</p>' if rel else "") +
                (f'<ul class="refs" style="list-style:none">{h}{dl}</ul>' if h else f'<p class="note">{c["atlas_soon"]}</p>'))
        nodes.append({"id": cid, "x": round(320 + 230 * math.cos(ang)), "y": round(250 + 200 * math.sin(ang)), "r": 28, "label": d[lang][0], "info": info})
        links.append(["human", cid])
    seen = set()
    for x, ys in related.items():
        for y in ys:
            if (y, x) not in seen and x in ids and y in ids: links.append([x, y]); seen.add((x, y))
    cfg = {"lang": lang, "svgId": "viz-atlas", "viewBox": "0 0 640 510", "nodes": nodes, "links": links, "flow": False,
           "L": {"aria": c["atlas_aria"], "hint": c["atlas_hint"], "label": c["atlas_label"]}}
    js = json.dumps(cfg, ensure_ascii=False).replace("</", "<\\/")
    lst = ""
    for cid, d in ATLAS:
        h, dl = links_html(cid)
        lst += f'<div class="card"><h3>{E(d[lang][0])}</h3><p>{E(d[lang][1])}</p>' + (f'<ul class="refs" style="list-style:none;margin-top:.5rem">{h}{dl}</ul>' if h else "") + '</div>'
    return f'''
<section class="page-hero"><div class="shell"><span class="eyebrow">{c["atlas"]}</span><h1 class="reveal">{c["atlas_h1"]}</h1><p class="hero__lede">{c["atlas_lede"]}</p></div></section>
<section><div class="shell"><div class="viz" data-viz="concept"><script type="application/json">{js}</script></div></div></section>
<section class="tint"><div class="shell"><div class="section-head"><span class="eyebrow">{c["atlas_list"]}</span></div><div class="grid-3 bento">{lst}</div></div></section>
'''

def watch(lang):
    c = UI[lang]
    narrated = "".join(item_card(it, lang, i) for i, it in enumerate([it for it in ITEMS if it.get("narr")]))
    if lang == "en":
        h1, lede = "Watch and listen.", "Narrated diagrams you can listen to, pause and explore. Each has chapters, captions and a full transcript."
        w_h, w_p, w_n = "Welcome to MoreHuman Ed", "A short hello from Diego about why this site exists.", "Plays from YouTube only when you press play."
        n_h = "Narrated experiences"
        y_p = f'Short films introducing these ideas will be published on the <a href="{YT}">MoreHuman Ed YouTube channel</a>. Each will link back to its full interactive page here.'
    else:
        h1, lede = "Ver y escuchar.", "Diagramas narrados que puedes escuchar, pausar y explorar. Cada uno tiene capítulos, subtítulos y transcripción completa."
        w_h, w_p, w_n = "Te damos la bienvenida a MoreHuman Ed", "Un breve saludo de Diego sobre por qué existe este sitio. El vídeo está en inglés.", "Se reproduce desde YouTube solo cuando pulsas el botón."
        n_h = "Experiencias narradas"
        y_p = f'Los vídeos breves que presentan estas ideas se publicarán en el <a href="{YT}">canal de YouTube de MoreHuman Ed</a>. Cada uno enlazará con su página interactiva completa aquí.'
    return f'''
<section class="page-hero"><div class="shell"><span class="eyebrow">{c["watch"]}</span><h1 class="reveal">{h1}</h1><p class="hero__lede">{lede}</p></div></section>
<section><div class="shell"><div class="section-head reveal"><span class="eyebrow">{n_h}</span><span class="rule"></span></div><div class="related">{narrated}</div></div></section>
<section class="welcome tint"><div class="shell welcome__grid">
<div class="reveal from-left">{video_block(w_h, "Play video" if lang == "en" else "Reproducir vídeo")}</div>
<div class="reveal from-right"><h2>{w_h}</h2><p>{w_p}</p><p class="welcome__note">{w_n}</p><p style="margin-top:1rem">{y_p}</p></div>
</div></section>
'''

# ---------- HOME ----------
def home(lang):
    c = UI[lang]
    if lang == "en":
        X = dict(eyebrow="MoreHuman Ed", h1="More human <span style=\"white-space:nowrap\">education,</span> <em>for humans</em>.",
          lede="Exploring how we learn, think, connect and grow throughout life. MoreHuman Ed brings together interactive experiences, visual explanations, educational reflections and multimedia content to explore human development in a rapidly changing world.",
          ctas=[("explore.html", "Explore an idea", True), ("theme-learning.html", "Understand how we learn", False), ("tutorials.html", "Watch and listen", False), ("values-and-decisions.html", "Reflect on what matters", False)],
          ex=["Education does not end when we leave school.", "Throughout our lives, we develop new knowledge, question assumptions, encounter different perspectives and learn to understand ourselves and the world around us.", "Technology is changing the opportunities available to us. Yet curiosity, judgement, creativity, relationships and meaningful human experiences remain essential.", "MoreHuman Ed explores the connections between learning, technology and what makes us human."],
          ph_e="Philosophy", ph_h="Technology should help us become more human, not simply more efficient.", ph_p="Leave to technology what technology does well, so humans have more time and energy to do what humans do best. And remember that education is about developing people, not simply transmitting knowledge.",
          th_e="Six themes", th_h="One central question", th_p="How do we become better learners, thinkers, communicators and human beings in a rapidly changing world?",
          f_e="Start here", f_h="Three ways in",
          at_e="Conceptual atlas", at_h="Explore through connections between ideas", at_p="A map of the ideas on this site, with human development at the centre. Select a concept to see what connects to it.", at_b="Open the atlas",
          dl_e="Interactive experiences", dl_p="Discovery Lab puts these ideas into practice. Its interactive experiences ask visitors to predict, decide, investigate and explain, rather than simply press buttons.", dl_b="Visit Discovery Lab",
          cl_h="There is always something new to understand.", cl_p="Follow your curiosity, explore an unfamiliar idea and make connections between things you already know.", cl_b="Explore an idea")
    else:
        X = dict(eyebrow="MoreHuman Ed", h1="Educación más <span style=\"white-space:nowrap\">humana,</span> <em>para humanos</em>.",
          lede="Exploramos cómo aprendemos, pensamos, nos relacionamos y crecemos a lo largo de la vida. MoreHuman Ed reúne experiencias interactivas, explicaciones visuales y reflexiones educativas para explorar el desarrollo humano en un mundo en constante transformación.",
          ctas=[("explore.html", "Explora una idea", True), ("theme-learning.html", "Entiende cómo aprendemos", False), ("tutorials.html", "Ver y escuchar", False), ("values-and-decisions.html", "Reflexiona sobre lo que importa", False)],
          ex=["La educación no termina cuando salimos de la escuela.", "A lo largo de la vida desarrollamos conocimientos, cuestionamos suposiciones, encontramos otras perspectivas y aprendemos a comprendernos a nosotros mismos y al mundo que nos rodea.", "La tecnología está cambiando las oportunidades a nuestro alcance. Pero la curiosidad, el criterio, la creatividad, las relaciones y las experiencias humanas con sentido siguen siendo esenciales.", "MoreHuman Ed explora las conexiones entre el aprendizaje, la tecnología y lo que nos hace humanos."],
          ph_e="Filosofía", ph_h="La tecnología debería ayudarnos a ser más humanos, no solo más eficientes.", ph_p="Dejar a la tecnología lo que la tecnología hace bien, para que las personas tengan más tiempo y energía para lo que mejor hacen las personas. Y recordar que educar es desarrollar personas, no solo transmitir conocimientos.",
          th_e="Seis temas", th_h="Una pregunta central", th_p="¿Cómo podemos ser mejores aprendices, pensadores, comunicadores y seres humanos en un mundo que cambia deprisa?",
          f_e="Empieza aquí", f_h="Tres puertas de entrada",
          at_e="Atlas conceptual", at_h="Explora a través de las conexiones entre ideas", at_p="Un mapa de las ideas de este sitio, con el desarrollo humano en el centro. Selecciona un concepto para ver qué se conecta con él.", at_b="Abrir el atlas",
          dl_e="Experiencias interactivas", dl_p="Discovery Lab pone estas ideas en práctica. Sus experiencias interactivas piden predecir, decidir, investigar y explicar, no solo pulsar botones.", dl_b="Visitar Discovery Lab",
          cl_h="Siempre hay algo nuevo que comprender.", cl_p="Sigue tu curiosidad, explora una idea desconocida y conecta cosas que ya sabes.", cl_b="Explora una idea")
    featured = "".join(item_card(BY[s], lang, i) for i, s in enumerate(["developing-people", "everything-is-connected", "value-of-time"]))
    btns = "".join(f'<a class="btn{"" if p else " ghost"}" href="{h}"{" data-random" if p else ""}>{t}{" <span class=\"arrow\" aria-hidden=\"true\">&rarr;</span>" if p else ""}</a>' for h, t, p in X["ctas"])
    slugs = json.dumps([it["slug"] for it in ITEMS])
    rnd = f'<script>(function(){{var s={slugs};document.querySelectorAll("[data-random]").forEach(function(a){{a.addEventListener("click",function(e){{e.preventDefault();location.href=s[Math.floor(Math.random()*s.length)]+".html"}})}})}})();</script>'
    ex = "".join(f"<p>{p}</p>" for p in X["ex"])
    return f'''
<section class="phero"><div class="shell phero__grid">
<div><span class="eyebrow">{X["eyebrow"]}</span>
<h1>{X["h1"]}</h1>
<p class="lede">{X["ph_h"]}</p>
<div class="btns" style="margin-top:1.5rem"><a class="btn on-dark" href="explore.html" data-random>{X["cl_b"]} <span class="arrow" aria-hidden="true">&rarr;</span></a></div></div>
{theme_wheel(lang)}
</div></section><div class="stripe"></div>
{mission(lang)}
{photo_band("bd-lake", lang, X["ph_p"], "", "pband--quote", "Calm lake at dusk with a wooden boardwalk")}

<section class="tint"><div class="shell"><div class="section-head reveal"><span class="eyebrow">{X["f_e"]}</span><span class="rule"></span><h2>{X["f_h"]}</h2></div><div class="related">{featured}</div></div></section>

<section><div class="shell"><div class="section-head reveal"><span class="eyebrow">{X["at_e"]}</span><span class="rule"></span><h2>{X["at_h"]}</h2><p>{X["at_p"]}</p>
<p style="margin-top:1.25rem"><a class="btn" href="atlas.html">{X["at_b"]} <span class="arrow" aria-hidden="true">&rarr;</span></a></p></div></div></section>

<section id="discovery-lab"><div class="shell"><div class="dl-feature reveal zoom">
<div><span class="eyebrow">{X["dl_e"]}</span><h2>Discovery Lab</h2><p>{X["dl_p"]}</p>
<a class="btn" href="{DL}">{X["dl_b"]} <span class="arrow" aria-hidden="true">&rarr;</span></a></div>{DL_MARK}</div></div></section>

<section class="pband pband--final" style="--bg:url(../assets/photos/bd-night.jpg)" role="img" aria-label="Starry night sky over mountains"><div class="shell"><div class="pband__in reveal"><h2>{X["cl_h"]}</h2><p>{X["cl_p"]}</p>
<div class="btns"><a class="btn on-dark" href="explore.html" data-random>{X["cl_b"]} <span class="arrow" aria-hidden="true">&rarr;</span></a></div></div>{credit_line(["bd-night"], lang, "pband__credit")}</div></section>
{rnd}
'''

# ---------- ABOUT (biography verified by Diego before deploy, qualifications pending his exact titles) ----------
def about(lang):
    if lang == "en":
        h1, lede = "An independent educational project.", "A space for curious minds of all ages."
        ps = ["MoreHuman Ed is an independent educational project that I develop in my personal time, bringing together interests, knowledge and experiences accumulated throughout my life.",
              "My name is Diego Urrutia Guevara. I'm an educator, a father and a lifelong learner with a multidisciplinary background in science, ecology, scientific research, international consultancy, education and learning design.",
              "My professional journey has taken me across different countries, industries, educational institutions and cultures. Working with children, adults and multidisciplinary teams has shaped my understanding of learning, complexity, communication and human development.",
              "Science has taught me to examine evidence, recognise relationships and remain open to changing my understanding.",
              "Consultancy has taught me to listen, understand complex problems, connect different perspectives and develop practical solutions.",
              "Education has taught me that knowledge becomes meaningful when people connect it to their own experiences and develop the confidence to use it independently.",
              "Technology offers extraordinary opportunities to learn, create and communicate. I believe we should leave to technology what technology does well, so people have more time and energy to do what people do best: think, create, listen, exercise judgement and connect with one another.",
              "MoreHuman Ed is where I bring these interests together through educational research, visual explanations, interactive experiences, educational films and personal reflections.",
              f'Through <a href="{DL}">Discovery Lab</a>, I also explore how these ideas translate into practical learning experiences, scientific investigations, simulations and educational games.',
              "My purpose is to help people of all ages understand the world around them, connect ideas, develop their potential and enjoy the process of learning.",
              "MoreHuman Ed is a space for curious minds. It is also part of my own journey as a lifelong learner, where I continue to explore, experiment and share what I learn along the way.",
              "I work in English and Spanish.",
              f'You can find me on <a href="{LI}">LinkedIn</a> and on the <a href="{YT}">MoreHuman Ed YouTube channel</a>.']
        v_h = "Values"
        vals = [("Curiosity", "Asking questions and remaining interested in the world."), ("Understanding", "Going beyond memorising information."), ("Connection", "Recognising relationships between ideas, people and systems."), ("Responsibility", "Using knowledge and technology thoughtfully."), ("Growth", "Remaining open to learning throughout life."), ("Contribution", "Sharing useful knowledge and experiences with others."), ("Humanity", "Preserving empathy, relationships, judgement and meaning in a changing world.")]
    else:
        h1, lede = "Un proyecto educativo independiente.", "Un espacio para mentes curiosas de todas las edades."
        ps = ["MoreHuman Ed es un proyecto educativo independiente que desarrollo en mi tiempo personal y que reúne intereses, conocimientos y experiencias acumulados a lo largo de mi vida.",
              "Me llamo Diego Urrutia Guevara. Soy educador, padre y aprendiz de por vida, con una formación multidisciplinar en ciencia, ecología, investigación científica, consultoría internacional, educación y diseño del aprendizaje.",
              "Mi trayectoria profesional me ha llevado por distintos países, sectores, instituciones educativas y culturas. Trabajar con niños, adultos y equipos multidisciplinares ha dado forma a cómo entiendo el aprendizaje, la complejidad, la comunicación y el desarrollo humano.",
              "La ciencia me ha enseñado a examinar la evidencia, reconocer relaciones y estar dispuesto a cambiar lo que entiendo.",
              "La consultoría me ha enseñado a escuchar, comprender problemas complejos, conectar perspectivas distintas y desarrollar soluciones prácticas.",
              "La educación me ha enseñado que el conocimiento cobra sentido cuando las personas lo conectan con su propia experiencia y desarrollan la confianza para usarlo con independencia.",
              "La tecnología ofrece oportunidades extraordinarias para aprender, crear y comunicarse. Creo que deberíamos dejar a la tecnología lo que la tecnología hace bien, para que las personas tengan más tiempo y energía para hacer lo que mejor hacen las personas: pensar, crear, escuchar, ejercer su criterio y conectar unas con otras.",
              "MoreHuman Ed es donde reúno estos intereses mediante investigación educativa, explicaciones visuales, experiencias interactivas, vídeos educativos y reflexiones personales.",
              f'A través de <a href="{DL}">Discovery Lab</a>, también exploro cómo estas ideas se convierten en experiencias de aprendizaje prácticas, investigaciones científicas, simulaciones y juegos educativos.',
              "Mi propósito es ayudar a personas de todas las edades a comprender el mundo que las rodea, conectar ideas, desarrollar su potencial y disfrutar del proceso de aprender.",
              "MoreHuman Ed es un espacio para mentes curiosas. También forma parte de mi propio camino como aprendiz de por vida, donde sigo explorando, experimentando y compartiendo lo que aprendo por el camino.",
              "Trabajo en inglés y en español.",
              f'Puedes encontrarme en <a href="{LI}">LinkedIn</a> y en el <a href="{YT}">canal de YouTube de MoreHuman Ed</a>.']
        v_h = "Valores"
        vals = [("Curiosidad", "Hacer preguntas y mantener el interés por el mundo."), ("Comprensión", "Ir más allá de memorizar información."), ("Conexión", "Reconocer las relaciones entre ideas, personas y sistemas."), ("Responsabilidad", "Usar el conocimiento y la tecnología con cuidado."), ("Crecimiento", "Seguir abiertos a aprender toda la vida."), ("Contribución", "Compartir con otros conocimientos y experiencias útiles."), ("Humanidad", "Preservar la empatía, las relaciones, el criterio y el sentido en un mundo que cambia.")]
    body = "".join(f"<p>{p}</p>" for p in ps)
    v = "".join(f'<article {rv(i)}><div class="card"><h3>{t}</h3><p>{d}</p></div></article>' for i, (t, d) in enumerate(vals))
    return f'''
<section class="page-hero"><div class="shell"><span class="eyebrow">{UI[lang]["about"]}</span><h1 class="reveal">{h1}</h1><p class="hero__lede">{lede}</p></div></section>
<section><div class="shell about-grid">
<img class="portrait reveal from-left" src="../assets/img/diego-portrait.jpg" width="340" height="340" alt="Diego Urrutia Guevara" loading="lazy">
<div class="prose reveal from-right" style="--d:100ms">{body}</div></div></section>
<section class="tint"><div class="shell"><div class="section-head reveal"><span class="eyebrow">{v_h}</span><span class="rule"></span></div><div class="grid-3 bento">{v}</div></div></section>
'''

def privacy():
    return '''
<section class="page-hero"><div class="shell"><span class="eyebrow">How this site works</span><h1 class="reveal">A few notes on how I work.</h1></div></section>
<section><div class="shell prose">
<ul class="tick reveal"><li>Examples are invented or public, and I say so. No learner, family or colleague information appears.</li><li>I use AI to help draft and organise, and I read, check and edit everything myself.</li><li>Models and simulations are labelled as illustrative where they simplify reality. References are listed on each page.</li><li>Where narration uses an AI model of my voice, the page says so.</li><li>The views here are my own. MoreHuman Ed is independent and is not endorsed by any employer or organisation.</li></ul>
<h2 class="reveal">Privacy</h2>
<p>This site uses no cookies and no forms. It counts visits with GoatCounter, a privacy-friendly service that sets no cookies and keeps no personal profiles. I see only totals such as which pages are read and roughly which country visitors come from. The video player loads from YouTube, in its privacy-enhanced mode, only if you press play. Nothing is loaded from YouTube before that.</p>
<p>The interactive explorers and calculators run entirely in your browser. Nothing you type or choose in them is stored or sent anywhere.</p>
<h2 class="reveal">Reading and listening settings</h2>
<p>The round settings button at the bottom right lets you change text size, background colour, spacing, the typeface, a reading ruler and motion, and have text read aloud in English or Spanish, with a choice of accent and a female or male voice. These are reasonable adjustments to make reading more comfortable. They are not a treatment for anything.</p>
<p>Your choices are saved on your own device only. Nothing about them is sent anywhere.</p>
<p>The natural voices run entirely on your device. The first time you use one, its voice file (60 to 80 MB) is downloaded once from Hugging Face and kept on your device, and your text never leaves it. That is the one time this site fetches anything from another service, and only if you switch read-aloud on and ask for a voice. If a natural voice can't load, your browser's own voices are used instead.</p>
</div></section>
'''

# ---------- Build ----------
pages = []
for lang in ("en", "es"):
    es = lang == "es"
    pages += [
     (lang, "index.html", "MoreHuman Ed | " + ("Más humanos en un mundo cambiante" if es else "More human in a changing world"),
      "Exploramos cómo aprendemos, pensamos, nos relacionamos y crecemos a lo largo de la vida." if es else
      "Exploring how we learn, think, connect and grow throughout life, in a rapidly changing world.", home(lang), ""),
     (lang, "explore.html", ("Temas" if es else "Themes") + " | MoreHuman Ed",
      "Seis temas sobre aprender, pensar, comunicarse y crecer." if es else "Six themes on how we learn, think, communicate and grow.", explore(lang), ""),
     (lang, "atlas.html", ("Atlas conceptual" if es else "Conceptual atlas") + " | MoreHuman Ed",
      "Un mapa de las ideas de MoreHuman Ed." if es else "A map of the ideas explored on MoreHuman Ed.", atlas(lang), VIZ_JS),
     (lang, "tutorials.html", ("Ver y escuchar" if es else "Watch & Listen") + " | MoreHuman Ed",
      "Vídeos y diagramas narrados." if es else "Educational films and narrated diagrams with captions and transcripts.", watch(lang), ""),
     (lang, "about.html", ("Sobre MoreHuman Ed" if es else "About") + " | MoreHuman Ed",
      "Un proyecto educativo independiente de Diego Urrutia Guevara." if es else "MoreHuman Ed is an independent educational project by Diego Urrutia Guevara.", about(lang), ""),
    ]
    for k in THEMES:
        if any(k in it["themes"] for it in ITEMS):
            pages.append((lang, f"theme-{k}.html", THEMES[k][lang] + " | MoreHuman Ed", THEMES[k]["intro"][lang][0] + " " + THEMES[k]["intro"][lang][1], theme_page(k, lang), ""))
    for it in ITEMS:
        pages.append((lang, it["slug"] + ".html", it["title"][lang] + " | MoreHuman Ed", it["sub"][lang] + " " + it["intro"][lang][0], item_page(it, lang), VIZ_JS))
pages.append(("en", "privacy.html", "How this site works | MoreHuman Ed", "How I use AI, how I handle examples and sources, and how this site treats your privacy.", privacy(), ""))

for lang, fname, title, desc, body, scripts in pages:
    w(f"{lang}/{fname}", head_and_shell(lang, fname, title, desc, body, scripts))

# root page: the English home, served at / (Spanish browsers are sent to /es/)
import re as _re
_en = next(pg for pg in pages if pg[0] == "en" and pg[1] == "index.html")
_html = head_and_shell("en", "index.html", _en[2], _en[3], _en[4])
_html = _html.replace('../assets/', 'assets/').replace('../es/', 'es/')
_html = _re.sub(r'href="([a-z0-9-]+)\.html', lambda m: m.group(0) if m.group(1) == "index" else f'href="en/{m.group(1)}.html', _html)
_html = _html.replace('location.href=s[', 'location.href="en/"+s[')
_redirect = ('<script>try{if(/^es\\b/i.test(navigator.language||"")&&!/[?&]lang=en/.test(location.search))'
             '{location.replace("es/index.html")}}catch(e){}</script>\n</head>')
_html = _html.replace('</head>', _redirect, 1)
w("index.html", _html)
w("404.html", '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | MoreHuman Ed</title><meta name="robots" content="noindex">
<link rel="icon" type="image/png" sizes="64x64" href="/assets/img/favicon-64.png">
<link rel="stylesheet" href="/assets/tokens.css?v=3"><link rel="stylesheet" href="/assets/site.css?v=3"></head>
<body><main id="main"><section class="hero"><div class="shell"><span class="eyebrow">404</span>
<h1 style="margin-top:1rem">That page wandered off.</h1>
<p class="hero__lede">Try the <a href="/">home page</a>, <a href="/en/explore.html">explore something new</a>, or la <a href="/es/index.html">página en español</a>.</p><p style="margin-top:2rem;font-size:.8rem">© 2026 Diego Urrutia Guevara, More Human Ed. All rights reserved.</p></div></section></main></body></html>
''')

urls = [f"{DOMAIN}/"] + [f"{DOMAIN}/{l}/{f}" for l, f, *_ in pages if (l, f) != ("en", "index.html")] + [DL]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
sm += [f"<url><loc>{u}</loc></url>" for u in urls] + ["</urlset>"]
w("sitemap.xml", "\n".join(sm) + "\n")

# llms.txt is generated too, so it always matches what is published
_ll = ["# MoreHuman Ed", "",
       "> An independent educational project by Diego Urrutia Guevara exploring how we learn, think, communicate, develop and contribute throughout life in a rapidly changing world. Interactive experiences, narrated diagrams and reflections. Bilingual (English and Spanish). No cookies.", "",
       "## Pages", f"- [Home]({DOMAIN}/): mission and featured explorations", f"- [Themes]({DOMAIN}/en/explore.html): six themes and every publication",
       f"- [Conceptual atlas]({DOMAIN}/en/atlas.html): a map of the ideas on the site", f"- [Watch & Listen]({DOMAIN}/en/tutorials.html): narrated diagrams and videos",
       f"- [About]({DOMAIN}/en/about.html): about the project and its author", f"- [How this site works]({DOMAIN}/en/privacy.html): AI use, sources, privacy",
       f"- [Inicio (Spanish)]({DOMAIN}/es/index.html): the site in Spanish", "", "## Explorations"]
_ll += [f"- [{it['title']['en']}]({DOMAIN}/en/{it['slug']}.html): {it['sub']['en']}" for it in ITEMS]
_ll += ["", "## Elsewhere", f"- [Discovery Lab]({DL}): Discovery Lab is a collection of interactive educational experiences designed to encourage curiosity, scientific investigation, problem-solving and understanding.",
        f"- [YouTube]({YT}): MoreHuman Ed videos", f"- [LinkedIn]({LI}): Diego Urrutia Guevara"]
w("llms.txt", "\n".join(_ll) + "\n")
print("ok", len(pages), "pages")
