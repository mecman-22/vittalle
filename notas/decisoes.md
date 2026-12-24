# Decisões do Mec (valem para qualquer mudança futura no site)

Antes de mudar o site, leia este arquivo. Só mude o que está aqui se o Mec pedir de novo, com as próprias palavras.

## Versão oficial atual: 0.0.1043 (22/12/2026), a nova versão

O Mec aprovou e mandou publicar a nova versão ("Publicar agora"). Ela **substitui** a versão 0.0.1026, descrita mais abaixo só como histórico. Os arquivos de trabalho e as notas dela estão em `notas/nova-versao/` (LEIAME.md, SEO.md, PUBLICAR.md e build.py).

- **Visual (desde a 0.0.1046, 24/12/2026): preto e dourado.** O Mec pediu "a versão atual, que está boa, só que em preto e dourado".
  - Cores: preto #0d0d0e, dourado champagne #c9a96b / #e3cc9b, dourado escuro #8a6c35 sobre fundo claro e marfim #f4efe6.
  - Títulos em Fraunces e textos em Inter, servidas pelo próprio site.
  - Histórico: dourado na 0.0.1043 e 0.0.1044, prata e preto só na 0.0.1045, dourado de novo desde a 0.0.1046.
- **"V" da Vittalle na abertura (0.0.1045, dourado desde a 0.0.1046):** "V" grande, em dourado, sozinho (o "VITTALLE SPECIALE" embaixo saiu na 0.0.1047, a pedido do Mec), no espaço escuro à direita da foto de abertura (`.hero-mark`). Aparece em telas a partir de 1100 px.
- **Régua no lado esquerdo (0.0.1045):** faixa preta de 46 px, com marcas douradas a cada 10, 50 e 100 px e números a cada 100 px, que acompanha a altura da página. Uma marca dourada mostra em que ponto a pessoa está, em "cm". Aparece só a partir de 901 px de largura e é criada pelo nova.js (`.ruler`, `.ruler-mark`).
- **Título principal (h1) da página inicial:** "Elegância não se compra pronta. Ela é feita para você." O slogan "A elegância na hora de vestir. Está na Vittalle" continua como citação em "Nossa excelência" e no JSON-LD.
- **Abertura:** foto em tela cheia (img/nova/hero-*). O banner antigo com o logo saiu da página inicial. O arquivo img/banner.jpg continua no repositório e na imagem de compartilhamento.
- **Páginas (7, mais a 404):** index, servicos, ocasioes (nova), tecidos (Catálogo, o endereço não muda), portfolio, processo e loja. O menu e o rodapé são iguais em todas, com o botão "Menu" no celular.
- **Arquivos:** nova.css, nova.js, portfolio.js e catalogo.js (cópia do app.js com o aviso de origem). Fotos novas em img/nova/. style.css e app.js antigos ficam no repositório, sem uso, para dar para voltar atrás.
- **Fotos geradas por IA:** o Mec confirmou em 22/12 que as fotos de abertura, categorias, excelência, ocasiões e inspirações foram geradas por IA e podem ser usadas. Como não são peças reais, a seção da inicial se chama "Inspirações" e o botão diz "Quero uma assim". O Portfólio usa só fotos reais da loja.
- **WhatsApp:** o botão flutuante abre o painel "Fale com um alfaiate", com assuntos, status de loja aberta ou fechada e mensagem pronta. Toda mensagem termina com "(Enviada pelo site, página X)", e isso fica, por decisão do Mec.
- **Portfólio:** as peças ficam no HTML, com Cor, Tecido e Acabamento. "—" quer dizer que ainda não foi informado e não aparece na foto ampliada. O Mec preenche pelo painel.
- **Avaliações:** a seção "Quem veste Vittalle" só volta com avaliações reais enviadas pelo Mec.
- **Edição de festas na nova versão (desde a 0.0.1044):**
  - faixa dourada `.festas-bar` fixa no topo das 8 páginas;
  - cartão `#festas` na página inicial, depois da abertura;
  - votos no rodapé;
  - assunto "Natal e Réveillon" no painel do WhatsApp.
  Tudo com `festas-only`, que aparece só de 1º/12 a 6/01, e o script do `<head>` continua o mesmo (o hash da CSP não muda).
- **Arquivos CSS e JS:** ao mudar nova.css ou nova.js, subir o `?v=` nas 8 páginas.
- **Depois da publicação, a raiz vale como versão oficial.** notas/nova-versao/ ficou como histórico do projeto. As mudanças são feitas direto na raiz.
- **Para mudar o site:** editar os arquivos da raiz direto. notas/nova-versao/ guarda a origem e o build.py, mas a raiz é a versão que vale. Se o Mec publicou pelo painel, a raiz já tem as mudanças dele.
- **Para voltar à versão anterior:** `git revert` do commit da publicação de 22/12/2026 (`308e2ec`).

## Versão anterior (histórico): 0.0.1026 (11/12/2026)

O Mec aprovou a versão 0.0.1026 como a versão oficial do site ("excelente, essa versão ficou boa como a oficial"). Commit `4aa77b9`. Para voltar a ela: `git checkout 4aa77b9 -- .`.

Como ela é, e deve continuar:

- **Slogan oficial da loja:** "A elegância na hora de vestir. Está na Vittalle".
  - É o título grande da página inicial (o `h1`), logo abaixo do banner, no estilo serifado, com "Vittalle" em itálico prata.
  - No computador fica em duas linhas: "A elegância na hora de vestir." e "Está na *Vittalle*".
  - Também está como `slogan` nos dados estruturados (JSON-LD) de index.html.
- **Frases retiradas, que não devem voltar:**
  - "O corte é seu. O resto é ofício." (saiu na versão 0.0.1025);
  - a faixa grafite abaixo do banner com "Qualidade. Sofisticação. Inovação." (saiu na versão 0.0.1026).
- **Banner:** a imagem img/banner.jpg mostra só o terno e o logo VITTALLE speciale, sem frases escritas (desde a versão 0.0.1024). O banner do celular (img/banner-m.jpg) também não tem frases.
- **Visual:** grafite e prata, com o banner no topo da página inicial.
- **Vitrine da página inicial:** loja-39, dsc7387, cintos e sandalia, nessa ordem.
- **Outras decisões que continuam valendo:**
  - imagem de compartilhamento img/og-vittalle-terno.jpg: o terno preto com o logo VITTALLE speciale, recortado do banner (desde a versão 0.0.1032, a pedido do Mec; antes era a foto do rapaz de óculos);
  - fotos do catálogo em 1100 px, com versões menores em img/catalogo-550 e img/catalogo-400;
  - aba "Catálogo" no menu;
  - botão "Separar" no catálogo.

## Edição de festas (Natal e Réveillon), desde a versão 0.0.1027 (11/12/2026)

- **O que é:** pedido do Mec, "uma versão de Natal elegante". Fica por cima da versão oficial, que não muda.
- **Quando aparece:** só de 1º de dezembro a 6 de janeiro. Quem decide é o script do `<head>` de cada página, que põe a classe `festas` no `<html>`. O hash desse script está na Content-Security-Policy das 7 páginas: se o script mudar, o hash tem de ser recalculado.
- **O que mostra:**
  - no topo das 7 páginas, a faixa prateada `.festas-bar` ("Especial de fim de ano"), com o link para `index.html#festas`;
  - na página inicial, o bloco `.festas-sec`, logo abaixo do slogan, com id `festas`, bolas de Natal e floco de neve;
  - no rodapé das 7 páginas, a frase `.foot-festas`, com os dizeres padrão escolhidos pelo Mec: "Um feliz Natal e um próspero Ano Novo!".
- **Regra:** os três elementos têm a classe `festas-only`. Fora do período, ficam escondidos.
- **Para tirar de vez:** apague os elementos com `festas-only`, o bloco "Edição de festas" do style.css e a parte do script depois de `add("js");`. Depois atualize o hash na Content-Security-Policy das 7 páginas.
- **Fatos:** promoção, vale-presente ou horário especial de fim de ano só entram se o Mec confirmar.

## Painel de edição (vtsadm10.html, desde a versão 0.0.1034; endereço trocado na 0.0.1035)

- **Arquivos:** vtsadm10.html e vtsadm10.js, na raiz do site. Até a 0.0.1034 eram admin.html e admin.js. O Mec trocou o endereço por segurança: **não citar o endereço do painel no robots.txt, no sitemap nem em links do site.** A página tem noindex.
- **Como funciona (desde a 0.0.1038):** cada pessoa entra com **usuário e senha**.
  - Na primeira configuração, o Mec cola uma única vez uma chave do GitHub (fine-grained token, só o repositório mecman-22/vittalle, permissão Contents: Read and write) e cria o usuário dele.
  - A chave do GitHub fica cifrada (AES-GCM) com uma chave-mestra aleatória.
  - Cada usuário guarda a chave-mestra cifrada com a própria senha (PBKDF2-SHA256, 600 mil iterações).
  - Tudo isso fica em **vtsadm10-contas.json**, na raiz. O arquivo é público, mas não serve sem a senha. **Não apagar nem editar à mão.**
  - Senha com no mínimo 8 caracteres (era 12 até a 0.0.1039; o Mec pediu 8 na 0.0.1040). Papéis: "admin" cuida dos usuários; "editor" só edita textos. Os papéis valem só dentro do painel, porque todos usam a mesma chave por trás.
  - Os administradores usam o botão "Usuários" para adicionar e remover pessoas, trocar a própria senha, renovar a chave do GitHub quando ela vencer e "Renovar a segurança". Esta última troca a chave-mestra e a chave do GitHub e deixa só o administrador, para depois de remover alguém de quem se desconfia.
  - Nunca colocar chave ou senha em texto puro em nenhum arquivo.
  - O quadro "Últimas publicações" e o botão "Usuários" aparecem só para administradores (desde a 0.0.1039).
- **O que edita (desde a 0.0.1042):**
  - textos;
  - fotos, que vão para img/painel/<id>-<largura>x<altura>.jpg, cortadas no formato da foto atual;
  - descrição das fotos (alt);
  - links e mensagens de WhatsApp;
  - itens de lista, com duplicar, mover e remover nos seletores de ITEMS em vtsadm10.js;
  - título e descrição da página.
  Cores, menu, cabeçalho, rodapé (fora textos) e estrutura das seções continuam sendo feitos pelo Claude.
- **Banner liberado para editores:** decisão do Mec em 20/12/2026. Editores também podem trocar o banner da página inicial pelo painel.
- **Fotos trocadas pelo painel:** podem substituir fotos escolhidas pelo Mec, como a vitrine e o banner. A troca feita pelo painel vale como nova decisão do Mec. Os arquivos antigos ficam no repositório.
- **Formato do HTML:** o painel mapeia o arquivo pela ordem das tags e exige que essa ordem bata com a da página montada pelo navegador. Ao editar HTML à mão, manter tags bem fechadas, com html, head e body explícitos e sem tbody implícito. Se o mapa falhar, o painel avisa e só deixa editar textos.
- **Ao publicar,** o painel faz um único commit na `main` com:
  - os textos novos;
  - a versão +1 no rodapé das 7 páginas;
  - uma entrada em notas/versoes.md marcada "(painel admin)", sem hash de commit, dizendo quem editou ("pelo Mec" ou o nome cadastrado de quem publicou);
  - os textos iguais nos dados JSON-LD, que também são atualizados.
- **Textos repetidos em todas as páginas** (faixa .announce, faixa de festas e rodapé) mudam nas 7 páginas de uma vez. Menu, régua lateral e número da versão não são editáveis no painel.
- **Sessões e rotinas que mexerem no site:** sempre `git pull` antes, porque o Mec pode ter publicado pelo painel. Uma mudança do painel que contrarie as regras acima (por exemplo, o slogan) vale como nova decisão do Mec.
- **Se mudar a estrutura das páginas** (header, footer, .announce, .festas-bar, rodapé com "Versão 0.0.NNNN (DD/MM/AAAA)"), conferir se o painel continua funcionando: as constantes ficam no topo de vtsadm10.js.
- **Outras pessoas:** desde a 0.0.1038, um administrador cadastra a pessoa no painel, em Usuários → Adicionar pessoa. A pessoa não precisa de conta no GitHub. O jeito antigo, de colaborador do GitHub com chave própria, foi abandonado.
- **Histórico:** as publicações dizem quem editou pelo nome cadastrado no painel. No GitHub, o autor técnico dos commits é sempre a conta dona da chave (mecman-22).

## Fontes no próprio site (desde a versão 0.0.1037)

- **Onde estão:** Fraunces, Inter e JetBrains Mono ficam na pasta fonts/, com as licenças em fonts/LICENCAS.txt. Os `@font-face` estão no topo de style.css.
- **Não voltar a usar o Google Fonts:** nada de links para fonts.googleapis.com ou fonts.gstatic.com.
- **CSP de todas as páginas:** `style-src 'self' 'unsafe-inline'` e `font-src 'self'`.
- **Para usar um peso ou estilo novo,** baixar o arquivo woff2 (subconjunto latin) para fonts/ e declarar no style.css.
