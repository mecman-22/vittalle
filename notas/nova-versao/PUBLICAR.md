# Como publicar a nova versão

Situação em 22/12/2026: o pacote está pronto e testado. As fotos de referência foram liberadas pelo Mec (geradas por IA). Falta só a aprovação final para publicar.

## O pacote

`python3 notas/nova-versao/build.py` monta em `notas/nova-versao/dist/` exatamente o que vai para a raiz do site. A pasta dist/ fica fora do GitHub (.gitignore), porque tem as fotos de referência.

- **Páginas:** as 7 páginas e uma 404 nova, já com:
  - `index, follow` (a 404 fica com `noindex`);
  - a proteção de código (CSP) com o hash do script do `<head>`;
  - o ícone;
  - a versão no rodapé, número seguinte ao do site no ar;
  - a edição de festas (de 1º/12 a 6/01) no rodapé;
  - as fotos em img/nova/.
- **Tirado automaticamente:** os avisos de "Prévia" e a seção de avaliações vazia.
- **Painel:** vtsadm10.js adaptado, com a página Ocasiões e as listas novas, e vtsadm10.html carregando a versão nova do script.
- **sitemap.xml:** com ocasioes.html.
- **Testado em 22/12, numa cópia do site com o pacote por cima:**
  - as 8 páginas no computador e no celular, sem erros (inclusive da CSP), sem links quebrados, sem fotos faltando e sem rolagem lateral;
  - a mesma versão e a edição de festas em todas as páginas;
  - o painel nas 8 páginas: mapa do arquivo reconhecido, duplicar e desfazer, troca de foto e publicação com a versão subindo em todas as páginas.

## O que falta para publicar

1. **Fotos de referência.** São 16 (abertura, categorias, excelência, ocasiões e vitrine da inicial) e não são da Vittalle. Há dois caminhos:
   - trocar pelas fotos da loja. Depois de publicado, dá para trocar pelo painel, mas a primeira publicação não pode levar fotos sem direito de uso;
   - ou o Mec confirmar que tem o direito de usar essas fotos. Nesse caso, pôr `FOTOS_REFERENCIA_LIBERADAS = True` em build.py.
2. **Aprovação final do Mec** na prévia.

## No dia

1. `git pull` (o Mec pode ter publicado pelo painel).
2. `python3 notas/nova-versao/build.py --publicar`. Isso copia dist/ para a raiz.
3. Atualizar notas/decisoes.md:
   - paleta preto, dourado champagne e marfim;
   - título principal "Elegância não se compra pronta…";
   - slogan em "Nossa excelência";
   - o banner antigo saiu;
   - os novos nomes de arquivos (nova.css, nova.js, portfolio.js, catalogo.js);
   - a página Ocasiões.
   Também atualizar o backup em notas/backup-sessoes.md.
4. Registrar a versão em notas/versoes.md e fazer commit e push na main.
5. Conferir o site no ar e pedir nova leitura no Google Search Console.
6. **Para voltar atrás**, se precisar: `git revert` do commit da publicação. style.css e app.js antigos continuam no repositório.
