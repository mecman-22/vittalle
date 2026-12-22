# Nova versão do site (em construção, não publicada)

Proposta do Mec em 20/12/2026: posicionar a Vittalle como alfaiataria premium, moderna e acessível.
- Visual: preto como cor principal, dourado champagne nos detalhes e marfim para equilibrar. Títulos em Fraunces e textos em Inter.
- Prioridades: (1) página inicial, (2) fotos profissionais, (3) portfólio, (4) WhatsApp, (5) ocasiões, (6) avaliações, (7) SEO e parte técnica.

## Onde ver
Prévia privada do Mec, no Claude: https://claude.ai/artifact/KfDexaST77HRpbuJu7XWu9 (slug 971a8ec6-ee1e-4d6d-b4c4-a393491ec0b4).
Esta pasta fica em notas/, que o _config.yml exclui do site publicado. Nada daqui vai ao ar sozinho.

## Arquivos
- index.html, nova.css e nova.js: a página inicial nova.
- portfolio.html e portfolio.js: o portfólio novo, com as 12 fotos reais do portfólio atual. Tem filtros (Todos, Ternos, Blazers, Esporte Fino, Acessórios, Calçados) e foto ampliada com categoria, cor, tecido e acabamento (só aparece o que estiver preenchido), anterior e próxima e o botão "Consultar disponibilidade". Para preencher tecido e acabamento, editar a lista items em portfolio.js.
- ocasioes.html: página de ocasiões especiais, com Casamentos, Formaturas e Executivo, guia de trajes do convite, grupos e "Quanto antes, melhor". Os cartões de ocasião da página inicial levam para cá (ocasioes.html#casamento, #formatura, #executivo). Os textos vêm do que já está confirmado nas perguntas frequentes do site. As fotos são de referência.
- WhatsApp (nova.js, desde 22/12/2026):
  - o botão flutuante abre o painel "Fale com um alfaiate", com 7 assuntos, nome e data do evento opcionais e a mensagem pronta e editável;
  - o painel mostra se a loja está aberta agora, pelo horário de Brasília, com seg. a sáb. das 10h às 22h e domingo das 13h às 21h. Feriados não são detectados, por isso o painel mostra a linha de horários;
  - o assunto inicial depende do que a pessoa está vendo: o Portfólio abre em "Consultar uma peça", Ocasiões em "Casamento", a Vitrine em "Consultar uma peça";
  - toda mensagem do site termina com "(Enviada pelo site, página X)", com X vindo de body[data-page], para o Mec saber de onde veio o contato.
- fonts/: cópia das fontes do site.
- img/: fotos em WebP (800 e 1600 px). **Não vão para o GitHub** (estão no .gitignore). As fotos de referência foram enviadas pelo Mec no chat e não são fotos da Vittalle; o repositório é público. As de acessórios, calçados e sandália saíram de img/fotos/ do site. Cópia de todas na prévia do Claude.

## Antes de publicar
- Pedir ao Mec o tecido e o acabamento de cada peça do portfólio e mais fotos de ternos, que hoje são só 1.
- Trocar as fotos de referência por fotos próprias das peças da Vittalle, ou por fotos com licença para uso comercial.
- Avaliações: entram só as verdadeiras, enviadas pelo Mec.
- Conflitos com notas/decisoes.md, que precisam de decisão do Mec:
  - banner com o logo, que na prévia foi trocado pela foto de abertura.
- Integrar com o resto do site (menu para as páginas reais, edição de festas, painel de edição, CSP, versão no rodapé).

## Decisões do Mec para a nova versão
- 20/12/2026: o título principal (h1) da página inicial nova é a frase da proposta, "Elegância não se compra pronta. Ela é feita para você." O slogan "A elegância na hora de vestir. Está na Vittalle" continua como citação em "Nossa excelência". Quando a nova versão for publicada, atualizar notas/decisoes.md (que hoje diz que o slogan é o h1) e o JSON-LD.
- 20/12/2026: a nova versão usa a paleta da proposta: preto, dourado champagne (#c9a96b) e marfim. Isso substitui, para a nova versão, a recusa do dourado de 07/11 e a regra de grafite e prata. Quando ela for publicada, atualizar notas/decisoes.md e as instruções da rotina Vittalle+.
- 22/12/2026: fica o aviso "(Enviada pelo site, página X)" no fim de toda mensagem de WhatsApp que sai do site.
