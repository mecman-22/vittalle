# Backup das sessões do site Vittalle Speciale

Este arquivo é o backup das conversas do Mec com o Claude sobre o site. Se uma sessão for apagada ou perdida, a próxima começa por aqui.

**Como atualizar:** sempre que o Mec pedir ("atualize o backup", "faça o backup da sessão" ou algo parecido):
1. Atualizar o bloco "Situação atual".
2. Acrescentar o que mudou na sessão em andamento, em "Histórico das sessões".
3. Revisar as "Pendências", tirando o que foi resolvido.
4. Mudar a data de "Última atualização".
5. Commit e push na `main`.

Esse trabalho só mexe em `notas/`, então não muda a versão do site.

Arquivos que andam junto com este:
- `notas/decisoes.md`: o que é oficial e não pode ser desfeito.
- `notas/versoes.md`: cada versão publicada.
- `notas/pesquisa.md`: as pesquisas nos sites de referência.
- `notas/fontes.md`: a lista de sites de referência do Mec.

**Última atualização:** 22/12/2026

---

## Situação atual

- **Site:** https://vittallespeciale.com.br, na versão **0.0.1043** (22/12/2026): a nova versão em preto, dourado e marfim. Ver notas/decisoes.md.
- **Repositório:** `mecman-22/vittalle`, publicado pelo GitHub Pages a partir da branch `main`. O GitHub é a cópia oficial; nada depende do PC do Mec.
- **Sessão em uso:** "Vittalle+" na nuvem, https://claude.ai/code/session_015Y43w5e6mdQXUFRfC9L1yZ
- **Backup do banner original** (alta resolução): Google Drive, pasta "Vittalle Speciale - arquivos do site (backup)".
- **Visual oficial:** versão 0.0.1026, com as regras em `notas/decisoes.md`.
  - Paleta grafite e prata.
  - Banner preto com terno e logo, sem frases.
  - Slogan "A elegância na hora de vestir. Está na Vittalle" como título da página inicial.
- **Edição de fim de ano:** liga sozinha de 1º/12 a 6/01, com faixa prateada no topo, cartão de festas na página inicial e votos "Um feliz Natal e um próspero Ano Novo!" no rodapé. Em 7/01 o site volta sozinho ao visual oficial.
- **Imagem do link no WhatsApp e nas redes:** o terno com o logo VITTALLE (img/og-vittalle-terno.jpg).
- **Rotina diária "Vittalle+"** (às 10h de Brasília, ambiente "Vittalle"):
  - está **pausada** desde 13/11/2026;
  - as instruções estão desatualizadas: citam a versão 0.0.1016, mandam manter img/og-vittalle.jpg (que já foi apagada) e não conhecem o slogan nem a edição de festas;
  - atualizar antes de religar.
- **Rodízio de referências:** a próxima rodada é eluiz-simas e ricardoalmeida. A Di Franchesco bloqueou o acesso automático em 13/12.

## Pendências

**Dependem do Mec**
- Foto do pai costurando.
- Fotos do forro com a etiqueta Vittalle.
- Dados reais para ofertas de fim de ano, como vale-presente ou horário de festas no shopping. Nunca inventar.
- Verificação em duas etapas no GitHub e no Registro.br, renovação automática do domínio e conferir se "Enforce HTTPS" está marcado no GitHub Pages.

**Perguntas em aberto**
- Pôr o slogan também no título da aba e na descrição do Google?
- Trazer de volta "Qualidade. Sofisticação. Inovação." em algum lugar?

**Ideias opcionais**
- Planilha para acompanhar de qual página vêm os contatos do WhatsApp.

**Arquivos**
- 28 fotos `lining-*` e 5 `costume-malha-*` estão no repositório sem uso. Nada foi apagado.

---

## Histórico das sessões

### Sessão 1 — "Vittalle+" no PC do Mec (05/11 a 07/12/2026, apagada em 16/12/2026)

Versões 0.0.1000 a 0.0.1020.

- **Menu:** corrigida a sobreposição em telas médias e organizado o menu do celular.
- **Vitrine da página inicial,** nesta ordem: Ternos e Blazer, Esporte Fino, Cinto e Acessórios, Chinelo e Sandália.
- **Rodapé:** saiu "Cada assunto em sua página…" e entrou o número da versão. O histórico de versões foi criado em `notas/versoes.md`.
- **Imagem do link:** a foto do blazer azul (0.0.1002), trocada depois na sessão 2.
- **Auditoria de fluidez (0.0.1017):**
  - régua lateral clicável;
  - miniaturas mais leves no catálogo;
  - animação de entrada mais rápida;
  - toque mais rápido no celular.
- **Cartões de ocasião em Serviços:** ganharam fotos (0.0.1019) e ficaram mais altos no celular (0.0.1020).
- **Segurança:** HTTPS obrigatório e nenhuma senha ou e-mail nos arquivos.
- **Rotina diária "Vittalle+":** criada e depois pausada a pedido do Mec.
- **Observação técnica:** no PC, o Windows Defender (Acesso Controlado a Pastas) bloqueia gravações na pasta Documentos. Por isso o trabalho passou para a nuvem.
- **Pedido deixado em aberto:** voltar ao banner antigo. Foi superado na sessão 2, quando o Mec escolheu a versão 0.0.1026 como oficial.

### Sessão 2 — "Vittalle+" na nuvem (desde 07/12/2026, em uso)

Versões 0.0.1021 a 0.0.1033.

- **0.0.1021 e 0.0.1022, auditoria e leveza:**
  - fotos menores em img/fotos-500 e img/catalogo-400 (Portfólio caiu de 2,2 MB para 0,8 MB, Serviços de 1,5 MB para 0,6 MB, Catálogo de 1,2 MB para 0,7 MB);
  - notas internas fora do site publicado;
  - área de clique maior no menu.
- **0.0.1023:** botão "Separar" no Catálogo. O cliente junta tecidos e envia a lista pelo WhatsApp.
- **0.0.1024 a 0.0.1026, slogan e banner:**
  - as frases saíram da imagem do banner;
  - "O corte é seu. O resto é ofício." foi removida;
  - a faixa "Qualidade. Sofisticação. Inovação." foi removida;
  - o slogan "A elegância na hora de vestir. Está na Vittalle" virou o título da página inicial;
  - o Mec aprovou a **0.0.1026 como versão oficial**, com as regras em `notas/decisoes.md`.
- **0.0.1027 a 0.0.1029, edição de Natal e Réveillon:**
  - cartão de festas na página inicial, com 3 botões de WhatsApp (Natal, Réveillon, Confraternização);
  - faixa prateada no topo das páginas e votos padrão no rodapé;
  - bolas de Natal e floco de neve;
  - liga e desliga sozinha pelas datas.
- **0.0.1030, auditoria de código e segurança:**
  - o "Separar" resiste a dados corrompidos;
  - a tecla Tab fica presa na foto ampliada;
  - a ordem dos títulos foi corrigida;
  - o sitemap foi atualizado.
- **0.0.1031:** faixa final "Pronto para a sua prova?" em Serviços, Processo, Catálogo e Portfólio, com WhatsApp que diz de qual página o cliente veio, e o botão "Como chegar". Também ficaram legíveis os nomes das cores Camelo e Caramelo.
- **0.0.1032:** a imagem do link no WhatsApp e nas redes passou a ser o terno com o logo VITTALLE, no lugar do rapaz de óculos.
- **0.0.1033:** perguntas frequentes do Processo em 3 grupos, com link direto para cada pergunta (ex.: processo.html#tamanhos, #horario, #pagamento, #traje-do-convite, #cuidados). A descrição do Google também foi corrigida.
- **Fora do site:**
  - pedido sobre NFT cancelado pelo Mec ("chat errado"); nada foi criado;
  - a memória da conta do Claude está desligada para o Claude Code, por isso as decisões e este backup ficam em `notas/`;
  - em 16/12 o Mec apagou a sessão 1, e este arquivo passou a ser o backup das sessões.
- **De 16/12 a 22/12/2026, ainda na sessão 2:**
  - painel de edição com usuário e senha, editores, histórico com o nome de quem editou e troca de fotos, links e listas (0.0.1034 a 0.0.1042);
  - fontes servidas pelo próprio site (0.0.1037);
  - domínio vtspeciale.com.br comprado pelo Mec; o redirecionamento espera o repositório vtspeciale-redirect;
  - nova versão do site, feita em notas/nova-versao a partir da proposta do Mec e publicada na 0.0.1043.
