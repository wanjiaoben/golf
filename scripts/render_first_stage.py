# -*- coding: utf-8 -*-
"""Render the six existing golf pages from the Chinese original and overlays."""
from pathlib import Path
import html, json, sys
root = Path(__file__).resolve().parents[1]
data = json.loads((root/'content/first-stage.json').read_text())
langs = data['locales']
rows = {key: [value[lang] for lang in langs] for key, value in data['strings'].items()}
attrs = {'zh-tw': 'zhtw'}
def text(k,tag='span',extra=''):
 v=rows[k]; a=' '.join('data-'+attrs.get(l,l)+'="'+html.escape(v[i],quote=True)+'"' for i,l in enumerate(langs))
 return f'<{tag} {a} {extra}>{html.escape(v[2])}</{tag}>'
def link(k,url,cl=''):
 return text(k,'a',f'href="{url}" class="{cl}"')
for route,headline,intro in [('', 'headline','intro'),('courses','courses','courseIntro'),('short-course','short-course','shortIntro'),('practice','practice','practiceIntro'),('shops','shops','shopsIntro'),('lessons','lessons','lessonsIntro')]:
 pre='../' if route else ''
 nav=''.join(link(k,pre+(k+'/index.html' if k!='home' else 'index.html')) for k in ['home','courses','short-course','practice','shops','lessons'])
 cards=''
 for name,jname,location,url in [('Palm Hills Golf Resort Club','パームヒルズゴルフリゾートクラブ','south','https://reserve.accordiagolf.com/golfCourse/okinawa/palmhills/detail'),('Belle Beach Golf Club','ベルビーチゴルフクラブ','north','https://www.belle-co.com/belbeach/')]:
  cards+=f'<article class="course-card"><div class="content">{text(location,"p","class=eyebrow")}<h3>{name}</h3><p lang="ja">{jname}</p>{text("official","a",f"href={url} target=_blank rel=noopener class=btn")}</div></article>'
 checks=''.join(f'<article class="feature-card"><div class="content">{text(k,"h3")}{text(k+"Text","p")}</div></article>' for k in ['dates','gear','confirm'])
 services='' if route else f'''<section class="section" id="services"><div class="container"><div class="section-head">{text('servicesTitle','h2')}</div><div class="card-grid">{''.join(f'<article class="feature-card"><div class="content">{text(k,"p")}</div></article>' for k in ['serviceBooking','servicePlayAlong','serviceCoach'])}</div>{text('servicesContact','p','class="services-note"')}</div></section>
'''
 guide='' if route else f'''<section class="section" id="guide"><div class="container"><div class="section-head"><h2>{link('tpTitle','through-play/index.html')}</h2><p>{link('newsDaikin2027','https://nice.okinawa/en/news/daikin-orchid-ladies-okinawa-2027/')}</p></div></div></section>
'''
 languages=''.join(f'<option value="{l}">{name}</option>' for l,name in zip(['en','zh','zh-tw','ja','ko','th','de','fr','es','it','pt','nl','da'],['English','简体中文','繁體中文','日本語','한국어','ภาษาไทย','Deutsch','Français','Español','Italiano','Português','Nederlands','Dansk']))
 htmlout=f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><style>html{{background:#fff}} [data-en]{{overflow-wrap:break-word}}</style>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{rows[headline][2]} | Okinawa Golf Guide</title>
<meta name="description" content="{html.escape(rows[intro][2],quote=True)}">
<meta property="og:title" content="Okinawa Golf Guide"><meta property="og:description" content="Official course information and golf trip enquiries in Okinawa."><meta property="og:type" content="website">
<link rel="canonical" href="https://golf.nice.okinawa/{route+'/' if route else ''}">
<meta property="og:url" content="https://golf.nice.okinawa/{route+'/' if route else ''}">
<link rel="stylesheet" href="{pre}assets/styles.css">
</head><body>
<header class="site-header"><nav class="nav" aria-label="Main navigation"><a class="brand" href="{pre}index.html">golf.nice.okinawa{text('brand','small')}</a>
<button class="menu-toggle" type="button" aria-expanded="false">{text('menu','span','class=visually-hidden')}</button><div class="nav-links">{nav}</div></nav></header>
<main><section class="hero compact"><div class="hero-content"><div class="language-control">{text('language','label','for=language')}<select id="language">{languages}</select></div>{text('brand','div','class=eyebrow')}{text(headline,'h1')}{text(intro,'p','id=intro')}<div class="hero-actions">{link('explore','#courses','btn btn-light')}{link('contact','#contact','btn btn-outline')}</div></div></section>
<section class="section" id="courses"><div class="container"><div class="section-head">{text('featured','h2')}{text('sourceNote','p')}</div><div class="purchase-grid">{cards}</div></div></section>
<section class="section alt"><div class="container"><div class="section-head">{text('prepare','h2')}</div><div class="card-grid">{checks}</div></div></section>
{services}{guide}<section class="section" id="contact"><div class="container contact-band"><div>{text('contactTitle','h2')}{text('contactText','p')}</div><div class="contact-actions"><a class="btn btn-light" href="https://wa.me/817089523968" target="_blank" rel="noopener">WhatsApp<br>+81 70-8952-3968</a><a class="btn btn-outline" href="mailto:info@nice.okinawa">info@nice.okinawa</a></div></div><div class="container travel-note">{text('insurance','p')}</div></section>
<section class="section alt"><div class="container"><div class="section-head">{text('more','h2')}</div><div class="card-grid">{''.join(text(k,'a',f'href=https://{k}.nice.okinawa/ target=_blank rel=noopener class="feature-card cross-link"') for k in ['fishing','snorkel','kiso'])}</div></div></section>
</main><footer class="site-footer"><div class="footer-inner"><div><strong>golf.nice.okinawa</strong><br>CATALINA JAPAN K.K.</div><div class="footer-links">{link('home',pre+'index.html')}{link('contact','#contact')}</div></div></footer>
<div class="nice-screenshot-mark">golf.nice.okinawa/{route+'/' if route else ''} · v2026.12.23</div>
<script type="module" src="{pre}assets/site.js"></script>
<script src="https://analytics.nice.okinawa/beacon.js" data-site="golf" defer></script>
</body></html>'''
 target = root/route/'index.html'
 if '--check' in sys.argv:
  assert target.read_text() == htmlout+'\n', str(target) + ' is out of sync'
 else:
  target.write_text(htmlout+'\n')

# Muse-1224-GOLF2: one article page, same header, language switcher and contact band.
tp_sources=['https://www.accordiagolf.com/special/throughplay/','https://hoshinoresorts.com/en/hotels/risonarekohamajima/sp/golf/','https://shigira.com/en/golf','https://www.accordiagolf.com/en/grand/southernlinks/information.php']
route='through-play'; pre='../'
nav=''.join(link(k,pre+(k+'/index.html' if k!='home' else 'index.html')) for k in ['home','courses','short-course','practice','shops','lessons'])
body=text('tp1','p','id=intro')+''.join(text(f'tp{n}','p') for n in range(2,11))
srcs=''.join(f'<li>{text(f"tpSource{n}")} <a href="{u}" target="_blank" rel="noopener">{html.escape(u)}</a></li>' for n,u in enumerate(tp_sources,1))
htmlout=f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><style>html{{background:#fff}} [data-en]{{overflow-wrap:break-word}}</style>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(rows['tpTitle'][2])} | Okinawa Golf Guide</title>
<meta name="description" content="{html.escape(rows['tp1'][2]+' '+rows['tp2'][2],quote=True)}">
<meta property="og:title" content="{html.escape(rows['tpTitle'][2],quote=True)}"><meta property="og:description" content="{html.escape(rows['tp1'][2],quote=True)}"><meta property="og:type" content="article">
<link rel="canonical" href="https://golf.nice.okinawa/{route}/">
<meta property="og:url" content="https://golf.nice.okinawa/{route}/">
<link rel="stylesheet" href="{pre}assets/styles.css">
</head><body>
<header class="site-header"><nav class="nav" aria-label="Main navigation"><a class="brand" href="{pre}index.html">golf.nice.okinawa{text('brand','small')}</a>
<button class="menu-toggle" type="button" aria-expanded="false">{text('menu','span','class=visually-hidden')}</button><div class="nav-links">{nav}</div></nav></header>
<main><section class="hero compact"><div class="hero-content"><div class="language-control">{text('language','label','for=language')}<select id="language">{languages}</select></div>{text('brand','div','class=eyebrow')}{text('tpTitle','h1')}</div></section>
<section class="section"><div class="container article">{body}</div></section>
<section class="section alt"><div class="container article">{text('tpSourcesHead','p')}<ul class="sources">{srcs}</ul>{text('tpNote','p')}</div></section>
<section class="section" id="contact"><div class="container contact-band"><div>{text('contactTitle','h2')}{text('contactText','p')}</div><div class="contact-actions"><a class="btn btn-light" href="https://wa.me/817089523968" target="_blank" rel="noopener">WhatsApp<br>+81 70-8952-3968</a><a class="btn btn-outline" href="mailto:info@nice.okinawa">info@nice.okinawa</a></div></div></section>
</main><footer class="site-footer"><div class="footer-inner"><div><strong>golf.nice.okinawa</strong><br>CATALINA JAPAN K.K.</div><div class="footer-links">{link('home',pre+'index.html')}{link('contact','#contact')}</div></div></footer>
<div class="nice-screenshot-mark">golf.nice.okinawa/{route}/ · v2026.12.24</div>
<script type="module" src="{pre}assets/site.js"></script>
<script src="https://analytics.nice.okinawa/beacon.js" data-site="golf" defer></script>
</body></html>'''
target=root/route/'index.html'
if '--check' in sys.argv:
 assert target.read_text() == htmlout+'\n', str(target) + ' is out of sync'
else:
 target.parent.mkdir(exist_ok=True); target.write_text(htmlout+'\n')
