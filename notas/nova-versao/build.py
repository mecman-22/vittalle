#!/usr/bin/env python3
"""Monta o pacote de publicação da nova versão em notas/nova-versao/dist/.

O que está em dist/ é exatamente o que vai para a raiz do site no dia da publicação:
    python3 notas/nova-versao/build.py            # gera o pacote e confere
    python3 notas/nova-versao/build.py --publicar # copia o pacote para a raiz (só com as fotos liberadas)

Nada aqui vai ao ar sozinho: notas/ fica fora do site (_config.yml).
"""
import os, re, sys, shutil, json, datetime, hashlib, base64
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
DIST = os.path.join(HERE, 'dist')

# Fotos de referência (enviadas pelo Mec, não são da Vittalle). Só vão ao ar se o Mec confirmar que pode usar.
FOTOS_REFERENCIA_LIBERADAS = True  # 22/12/2026: o Mec confirmou que todas foram geradas por IA e podem ser usadas
REFERENCIA = ['hero', 'cat-ternos', 'cat-esporte', 'excelencia', 'oc-casamento', 'oc-formatura', 'oc-executivo',
              'v-terno-marinho', 'v-terno-preto', 'v-terno-grafite', 'v-terno-azul', 'v-blazer-xadrez', 'v-blazer-principe',
              'v-blazer-azul', 'v-esporte-bege', 'v-esporte-risca']

PAGES = ['index.html', 'servicos.html', 'ocasioes.html', 'tecidos.html', 'portfolio.html', 'processo.html', 'loja.html']
ASSETS = ['nova.css', 'nova.js', 'portfolio.js', 'catalogo.js']

HEAD_SCRIPT = '<script>document.documentElement.classList.add("js");var d=new Date(),m=d.getMonth(),n=d.getDate();if(m===11||(m===0&&n<=6))document.documentElement.classList.add("festas");</script>'
HASH = "'sha256-" + base64.b64encode(hashlib.sha256(HEAD_SCRIPT[8:-9].encode()).digest()).decode() + "'"
CSP = ("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self' " + HASH +
       "; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'\">")
REFERRER = '<meta name="referrer" content="strict-origin-when-cross-origin">'
ICON = ("<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%230d0d0e'/%3E"
        "%3Ctext x='32' y='45' font-family='Georgia,serif' font-size='40' font-weight='700' text-anchor='middle' fill='%23c9a96b'%3EV%3C/text%3E%3C/svg%3E\">")


def next_version():
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    m = re.search(r'Versão 0\.0\.(\d{4})', s)
    n = int(m.group(1)) + 1
    d = datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).strftime('%d/%m/%Y')
    return f'0.0.{n}', d


def transform(html, version, date, is404=False):
    html = re.sub(r'<meta name="claude:search" content="[^"]*">\n', '', html)
    html = html.replace('<!-- Prévia: trocar para "index, follow" quando a nova versão for publicada -->\n<meta name="robots" content="noindex, nofollow">',
                        '<meta name="robots" content="noindex">' if is404 else '<meta name="robots" content="index, follow">')
    html = html.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n' + CSP + '\n' + REFERRER + '\n' + HEAD_SCRIPT + ('\n<base href="/">' if is404 else ''), 1)
    html = html.replace('<meta name="theme-color" content="#0d0d0e">', '<meta name="theme-color" content="#0d0d0e">\n' + ICON, 1)
    html = re.sub(r'img/([\w-]+-(?:800|1600)\.webp)', r'img/nova/\1', html)
    html = re.sub(r'\s*<p class="note">Prévia[^<]*</p>', '', html)
    html = re.sub(r'\n  <section class="band ivory" id="depoimentos">[\s\S]*?</section>\n', '\n', html)
    html = html.replace('<p class="small">Prévia da nova versão do site. Ainda não publicada. Algumas fotos são de referência.</p>',
                        '<div class="festas-only foot-festas"><span aria-hidden="true">✦ </span>Um feliz Natal e um próspero Ano Novo!</div>\n'
                        f'    <p class="small">© {date[-4:]} Vittalle Speciale — Alfaiataria sob medida <span class="site-version">· Versão {version} ({date})</span></p>')
    html = html.replace(' (prévia)', '')
    return html


def page_404(version, date):
    src = open(os.path.join(HERE, 'servicos.html'), encoding='utf-8').read()
    head = src[:src.index('<body')]
    head = re.sub(r'<title>[^<]*</title>', '<title>Página não encontrada — Vittalle Speciale</title>', head)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Esta página não foi encontrada. Volte ao início da Vittalle Speciale ou chame no WhatsApp.">', head)
    head = re.sub(r'<link rel="canonical"[^>]*>\n', '', head)
    head = re.sub(r'<meta (property|name)="(og|twitter):[^"]*" content="[^"]*">\n', '', head)
    head = re.sub(r'<script type="application/ld\+json">[\s\S]*?</script>\n', '', head)
    header = re.search(r'<header[\s\S]*?</header>', src).group(0).replace(' aria-current="page"', '')
    footer = re.search(r'<footer>[\s\S]*?</footer>', src).group(0)
    waf = re.search(r'<a class="wa-float"[\s\S]*?</a>', src).group(0)
    links = [('tecidos.html', 'Catálogo de tecidos e cores'), ('portfolio.html', 'Peças que já saíram daqui'), ('ocasioes.html', 'Roupa para casamento e eventos'),
             ('processo.html#duvidas', 'Perguntas frequentes'), ('loja.html', 'Endereço, horários e como chegar')]
    body = f'''<body data-page="Página não encontrada" data-topic="prova">

{header}

<main>
  <section class="page-head">
    <div class="wrap">
      <p class="brand">Erro 404</p>
      <h1>Esta página saiu da medida.</h1>
      <p class="lead">O endereço que você abriu não existe ou mudou de lugar. Volte ao início ou fale com a gente pelo WhatsApp.</p>
      <div class="actions" style="margin-top:28px">
        <a class="btn gold" href="index.html">Voltar ao início</a>
        <a class="btn line" data-wa="Olá! Conheci a Vittalle pelo site e gostaria de falar com um alfaiate.">Chamar no WhatsApp</a>
      </div>
    </div>
  </section>
  <section class="band ivory">
    <div class="wrap narrow">
      <h2>Atalhos</h2>
      <ul class="who">
{chr(10).join(f'        <li><a class="more-link" href="{h}">{t} →</a></li>' for h, t in links)}
      </ul>
    </div>
  </section>
</main>

{footer}

{waf}

<script src="nova.js"></script>
</body>
</html>
'''
    return transform(head + body, version, date, is404=True)


def patch_panel(js):
    """Painel de edição: inclui a página de Ocasiões e as listas do visual novo."""
    js = js.replace("['index.html', 'Início'], ['servicos.html', 'Serviços'],", "['index.html', 'Início'], ['servicos.html', 'Serviços'], ['ocasioes.html', 'Ocasiões'],")
    old = js[js.index('  const ITEMS = ['):js.index('  ];', js.index('  const ITEMS = [')) + 4]
    new = """  const ITEMS = [
    ['.faq details', 'Pergunta frequente'], ['.cat', 'Categoria'], ['.oc', 'Ocasião'], ['#grid .item', 'Peça da vitrine'],
    ['.pf-item', 'Peça do portfólio'], ['.perks li', 'Diferencial'], ['.steps li', 'Etapa do processo'], ['.svc', 'Serviço'],
    ['.moment', 'Momento'], ['.who li', 'Item da lista'], ['.dress article', 'Tipo de traje'], ['.malha-item', 'Tecido do catálogo'],
    ['.malha-sub', 'Linha de tecidos'], ['.hours div', 'Linha de horário'], ['.store-pics figure', 'Foto da loja']
  ];"""
    js = js.replace(old, new)
    js = js.replace("const LOCKED = 'header, nav, footer, .announce, .festas-bar, .tape-rail, .lightbox, .pick-bar, .skip-link, .wa-float';",
                    "const LOCKED = 'header, nav, footer, .announce, .festas-bar, .tape-rail, .lightbox, .lb, .pick-bar, .skip-link, .wa-float, .wa-panel, .menu-btn';")
    js = js.replace("const EXCL = 'header, nav, .foot-nav, .site-version,", "const EXCL = 'header, nav, .foot-nav, .site-version, .menu-btn, .wa-panel, .lb,")
    return js


def build():
    version, date = next_version()
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(os.path.join(DIST, 'img', 'nova'))
    for p in PAGES:
        html = open(os.path.join(HERE, p), encoding='utf-8').read()
        open(os.path.join(DIST, p), 'w', encoding='utf-8').write(transform(html, version, date))
    open(os.path.join(DIST, '404.html'), 'w', encoding='utf-8').write(page_404(version, date))
    for a in ASSETS:
        s = open(os.path.join(HERE, a), encoding='utf-8').read().replace(' (prévia)', '')
        if a == 'nova.css':
            s += """
/* edição de festas: aparece de 1º/12 a 6/01 (o script do <head> põe a classe "festas" no <html>) */
.festas-only{ display:none; }
html.festas div.festas-only{ display:block; }
.foot-festas{ width:100%; color:var(--gold-2); font-family:var(--serif); font-style:italic; font-size:17px; }
"""
        open(os.path.join(DIST, a), 'w', encoding='utf-8').write(s)
    used = set()
    for p in PAGES + ['404.html']:
        used |= set(re.findall(r'img/nova/([\w-]+\.webp)', open(os.path.join(DIST, p), encoding='utf-8').read()))
    for f in sorted(used):
        shutil.copy(os.path.join(HERE, 'img', f), os.path.join(DIST, 'img', 'nova', f))
    panel = open(os.path.join(ROOT, 'vtsadm10.js'), encoding='utf-8').read()
    open(os.path.join(DIST, 'vtsadm10.js'), 'w', encoding='utf-8').write(patch_panel(panel))
    ph = open(os.path.join(ROOT, 'vtsadm10.html'), encoding='utf-8').read()
    ph = re.sub(r'vtsadm10\.js\?v=(\d+)', lambda m: 'vtsadm10.js?v=' + str(int(m.group(1)) + 1), ph)
    open(os.path.join(DIST, 'vtsadm10.html'), 'w', encoding='utf-8').write(ph)
    sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()
    if 'ocasioes.html' not in sm:
        sm = sm.replace('  <url>\n    <loc>https://vittallespeciale.com.br/tecidos.html</loc>',
                        '  <url>\n    <loc>https://vittallespeciale.com.br/ocasioes.html</loc>\n    <lastmod>X</lastmod>\n  </url>\n  <url>\n    <loc>https://vittallespeciale.com.br/tecidos.html</loc>')
    iso = datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).strftime('%Y-%m-%d')
    sm = re.sub(r'<lastmod>[^<]*</lastmod>', f'<lastmod>{iso}</lastmod>', sm)
    open(os.path.join(DIST, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
    refs = sorted({r for f in used for r in REFERENCIA if f.startswith(r + '-')})
    print(f'Pacote pronto em {DIST} (versão {version}, {date}).')
    print(f'{len(PAGES) + 1} páginas, {len(used)} fotos novas.')
    if refs:
        print('Fotos de referência no pacote: ' + ', '.join(refs))
    return version, refs


def publish(refs):
    if refs and not FOTOS_REFERENCIA_LIBERADAS:
        sys.exit('Publicação bloqueada: o pacote ainda usa fotos de referência. Troque por fotos da loja ou confirme os direitos de uso.')
    for f in os.listdir(DIST):
        src = os.path.join(DIST, f)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(ROOT, f), dirs_exist_ok=True)
        else:
            shutil.copy(src, os.path.join(ROOT, f))
    print('Pacote copiado para a raiz. Falta registrar em notas/versoes.md e notas/decisoes.md, fazer o commit e o push.')


if __name__ == '__main__':
    v, refs = build()
    if '--publicar' in sys.argv:
        publish(refs)
