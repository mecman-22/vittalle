# Histórico de versões do site (controle do Mec)

Cada atualização publicada no site ganha uma versão nova, mostrada no rodapé de todas as páginas.
Formato: `0.0.NNNN`. A cada atualização, o último número sobe 1 (0.0.1000 → 0.0.1001 → 0.0.1002…).

Como registrar: a entrada mais nova fica no topo, com versão, data (horário de Brasília), quem fez, o que mudou e o commit.

---

## 0.0.1047 — 24/12/2026
- **Início:** saiu a linha e o texto "VITTALLE SPECIALE" embaixo do "V" dourado da abertura. Fica só o "V". (pedido do Mec · `a564fd4`)

## 0.0.1046 — 24/12/2026
- **Preto e dourado de novo (pedido do Mec):** o site mantém tudo da 0.0.1045, mas volta ao dourado champagne no lugar do prata. Mudaram para dourado:
  - os botões e os detalhes;
  - a faixa de Natal;
  - o ícone da aba;
  - o "V" da abertura;
  - a régua da esquerda.
- nova.css e nova.js passaram para ?v=5. (pedido do Mec · `33f1d66`)

## 0.0.1045 — 23/12/2026
- **Prata e preto (pedido do Mec):** o dourado saiu do site inteiro. Botões, detalhes, faixa de Natal, molduras e o ícone da aba agora são prata, sobre preto e cinza-claro.
- **Logo "V" na abertura:** "V" prata grande, com "VITTALLE SPECIALE" embaixo, no espaço escuro à direita da foto, no computador.
- **Régua do lado esquerdo:** no computador, uma régua preta com marcas prata mede a página de cima a baixo, com números a cada 100 px. Uma marca mostra em que "cm" do site a pessoa está enquanto rola.
- nova.css e nova.js passaram para ?v=4. (pedido do Mec · `c87b9d4`)

## 0.0.1044 — 22/12/2026
- **Edição de Natal de volta (o Mec lembrou: "estás esquecendo do Natal"):**
  - faixa dourada fixa no topo das 8 páginas: "✦ Especial de fim de ano · Um feliz Natal e um próspero Ano Novo!", com o botão "Ideias para as festas →". No celular, fica só a etiqueta e o botão;
  - na página inicial, logo depois da abertura, o cartão "Natal e Réveillon, sob medida", com moldura dourada, estrelas que brilham devagar, os 3 botões de WhatsApp (Natal, Réveillon e Confraternização), o link para a linha Tropical e os votos;
  - o painel "Fale com um alfaiate" ganhou o assunto "Natal e Réveillon" só nesse período;
  - tudo isso some sozinho em 7/01, como antes.
- nova.css e nova.js passaram a ter número de versão no endereço (?v=2), para quem já visitou o site receber os arquivos novos. (pedido do Mec · `8bb1d88`)

## 0.0.1043 — 22/12/2026
- **Nova versão do site no ar (pedido do Mec: "Publicar agora"):**
  - visual em preto, dourado champagne e marfim, com abertura em tela cheia e o título "Elegância não se compra pronta. Ela é feita para você.";
  - página inicial nova: coleção, nossa excelência, ocasiões, inspirações com filtros, processo, dúvidas e a loja;
  - páginas novas ou refeitas: Serviços, Ocasiões especiais (nova), Catálogo (com o "Separar"), Portfólio (com filtros e detalhes de cada peça), Processo (20 perguntas com link direto) e Loja (mapa, rota, Waze e avaliar no Google), além da 404;
  - WhatsApp com o painel "Fale com um alfaiate", status da loja e aviso de origem nas mensagens;
  - menu do celular e rodapé com endereço, telefone e redes, iguais em todas as páginas;
  - SEO local: títulos e descrições com Nova Iguaçu, dados da loja para o Google (ClothingStore, FAQPage e BreadcrumbList) e Ocasiões no mapa do site;
  - painel de edição adaptado às páginas novas.
- Publicado pelo build.py de notas/nova-versao. Para voltar atrás: `git revert` deste commit. (pedido do Mec · `308e2ec`)

## 0.0.1042 — 20/12/2026
- **Painel de edição com muito mais recursos para os editores (pedido do Mec).** Além dos textos, agora dá para:
  - **trocar fotos:** clique na foto, depois em "Trocar foto…". A foto nova é cortada no formato da atual, reduzida e limpa de dados (como localização) no próprio navegador, e vai para img/painel/. Dá para mudar a descrição da foto;
  - **editar links e botões de WhatsApp:** muda o destino do link ou a mensagem que já vem escrita para o cliente;
  - **mexer nas listas:** duplicar, subir, descer e remover itens (perguntas frequentes, tecidos, linhas de tecido, fotos do portfólio, vitrine, atalhos, etapas, ocasiões, serviços, linhas de horário). Para criar um item novo, duplica-se um parecido e edita-se;
  - **título e descrição da página no Google**, com os dados de compartilhamento junto;
  - **Desfazer** a última ação e **Descartar** tudo antes de publicar.
- **Ao publicar:** se as perguntas frequentes mudaram, a lista que o Google lê (JSON-LD) é refeita sozinha. Fotos, textos e versão vão num único commit.
- **Por dentro:** o painel agora localiza cada elemento pela posição exata no arquivo e troca só aquele trecho. Menu, cabeçalho, rodapé e faixas do topo continuam travados para fotos, links e listas. (pedido do Mec · `f6776d1`)

## 0.0.1041 — 20/12/2026
- **Painel de edição, quadro "Últimas publicações"** (só administradores): cada item agora mostra quem fez a mudança. Aparece o nome cadastrado no painel, "Claude (assistente)" para as mudanças do Claude, ou o nome da conta do GitHub nas mudanças antigas. O quadro passou a mostrar as 10 últimas.
- As ações de usuários (adicionar, remover, trocar senha, renovar chave) também passaram a registrar quem fez. (pedido do Mec · `14ba439`)

## 0.0.1040 — 20/12/2026
- **Painel de edição:** a senha mínima dos logins caiu de 12 para 8 caracteres, a pedido do Mec. Vale para a primeira configuração, para adicionar pessoa e para trocar a senha. As senhas já cadastradas continuam valendo. (pedido do Mec · `78adea7`)

## 0.0.1039 — 20/12/2026
- **Painel de edição:** o quadro "Últimas publicações" agora aparece só para administradores (hoje, só o Mec). Editores, como o ajudante, não veem o histórico. (pedido do Mec · `f146656`)

## 0.0.1038 — 19/12/2026
- **Painel de edição com usuário e senha (pedido do Mec):** cada pessoa entra com usuário e senha, sem precisar de chave nem de conta no GitHub.
  - **Primeira configuração:** o Mec cola uma única vez a chave do GitHub e cria o usuário dele. A chave fica guardada embaralhada pelas senhas no arquivo vtsadm10-contas.json.
  - **Botão "Usuários"** (só administradores): adicionar pessoa (editor ou administrador, com botão para gerar senha), remover, trocar a própria senha, renovar a chave do GitHub quando ela vencer e "Renovar a segurança".
  - **Proteção:** senha com no mínimo 12 caracteres, mensagem igual para usuário ou senha errados, cada tentativa leva cerca de um segundo, e quem for removido perde o acesso na próxima vez que abrir o painel.
  - **Histórico:** cada publicação registra o nome de quem editou.
- **Correção:** se a página falhasse ao carregar logo depois de um login correto, o painel desconectava a pessoa. Agora só mostra o aviso. (pedido do Mec · `e6d65ac`)

## 0.0.1037 — 19/12/2026
- **Fontes do site (todas as páginas):** as letras (Fraunces, Inter e JetBrains Mono) deixaram de vir do Google Fonts e agora ficam no próprio site, na pasta fonts/. O visual é o mesmo, mas:
  - as páginas não dependem mais de um servidor de fora para mostrar as letras;
  - o texto aparece mais cedo, porque as duas fontes principais são baixadas logo no início;
  - os visitantes deixam de ser enviados ao Google só para carregar fontes, o que é melhor para a privacidade.
- **Segurança:** a proteção de código (CSP) de todas as páginas e do painel ficou mais restrita: fontes e estilos só do próprio site.
- **Auditoria:** as 7 páginas e o painel, no computador e no celular, estão sem erros, sem links quebrados, sem fotos faltando, sem rolagem lateral, com os títulos em ordem e com os dados para o Google válidos. O painel continua publicando certo. (style.css v=34 · auditoria a pedido do Mec · `b4365dd`)

## 0.0.1036 — 16/12/2026
- **Painel de edição:** cada publicação agora registra quem editou. Aparece "pelo Mec" quando é a conta mecman-22, ou o nome e o usuário do GitHub da outra pessoa. O nome também vai na mensagem do commit.
- **Tela de entrada do painel:** ganhou o passo a passo para colaboradores (convite do Mec e chave clássica com a permissão public_repo) e mostra no topo quem está conectado. Também foi corrigido um defeito: o painel vazio aparecia embaixo da tela de entrada. (pedido do Mec · `ed1257c`)

## 0.0.1035 — 16/12/2026
- **Painel de edição:** por segurança, a pedido do Mec, o endereço mudou de admin.html para **vtsadm10.html**. O endereço antigo deixou de existir. Ele também saiu do robots.txt, para não ficar listado lá; o painel continua fora do Google pela marcação noindex. (pedido do Mec · `f728641`)

## 0.0.1034 — 16/12/2026
- **Painel de edição (novo):** o endereço vittallespeciale.com.br/admin.html abre um painel para o Mec editar os textos do site direto no navegador, no computador ou no celular:
  - escolhe a página, clica no texto e escreve; o que mudou fica marcado em amarelo, com botão para desfazer;
  - textos que se repetem em todas as páginas (faixa do topo e rodapé) ficam com contorno roxo, e a mudança vale para as 7 páginas;
  - ao publicar, o painel salva no GitHub, sobe a versão do rodapé, registra a mudança aqui neste arquivo e atualiza os dados para o Google (JSON-LD) quando o texto aparece lá também.
- **Entrada:** só com uma chave de acesso do GitHub, criada pelo Mec e restrita ao repositório do site. A chave fica só no navegador dele e não está em nenhum arquivo. O painel não aparece no Google (robots.txt e noindex). (pedido do Mec · `85f6931`)

## 0.0.1033 — 13/12/2026
- **Perguntas frequentes (Processo):** as 20 perguntas agora estão em 3 grupos: Loja e agendamento · Peças e ocasiões · Tecidos, tamanhos e cuidados. Cada pergunta tem um link direto que abre a resposta sozinho. Exemplos: processo.html#tamanhos, #horario, #pagamento, #traje-do-convite, #cuidados, #fim-de-ano. Assim o Mec pode responder um cliente no WhatsApp mandando o link da pergunta.
- **Descrição do Processo no Google:** dizia "perguntas sobre prazos", mas não existe pergunta sobre prazo. Agora diz "sobre trajes, tecidos, tamanhos e pagamento".
- **Auditoria:** as 7 páginas, no computador e no celular, estão sem erros, sem links quebrados, sem ids repetidos, com os títulos em ordem e com a proteção de código conferida. A imagem de compartilhamento nova (o terno) aparece em todas as páginas. (style.css v=33 · app.js v=5 · pesquisa a pedido do Mec · `45ece15`)

## 0.0.1032 — 12/12/2026
- **Imagem de compartilhamento:** quando o link do site é enviado no WhatsApp ou em redes sociais, a miniatura agora mostra o terno preto com o logo VITTALLE speciale (o banner do site), no lugar da foto do rapaz de óculos. Arquivo novo img/og-vittalle-terno.jpg (1200×630, recortado do banner, com o logo centralizado para caber também na miniatura quadrada). O arquivo antigo img/og-vittalle.jpg foi apagado. (a pedido do Mec · `a5fbbeb`)

## 0.0.1031 — 12/12/2026
- **Convite final (Serviços, Processo, Catálogo e Portfólio):** essas páginas terminavam sem um próximo passo. Agora cada uma fecha com uma faixa grafite: "Próximo passo · Pronto para a sua prova?", um texto curto com o endereço da loja e os botões "Agendar prova no WhatsApp" (mensagem já escrita, citando a página de onde o cliente veio) e "Como chegar" (vai para a página Loja).
- **Catálogo:** os nomes das cores Camelo e Caramelo, nas amostras do topo, estavam difíceis de ler. Agora estão legíveis.
- **Auditoria:** as 7 páginas, no computador e no celular, estão sem erros, sem links quebrados e sem tags abertas. A proteção de código cobre os scripts, a foto ampliada funciona pelo teclado e a edição de festas liga e desliga nas datas certas. (style.css v=32 · pesquisa a pedido do Mec · `be42bad`)

## 0.0.1030 — 11/12/2026
- **Auditoria de código e segurança (pedido do Mec):**
  - **Catálogo, botão "Separar":** se a lista guardada no navegador estivesse corrompida, os botões paravam de funcionar. Agora uma lista inválida é descartada e tudo segue normal.
  - **Foto ampliada (Catálogo e Portfólio):** com a foto aberta, a tecla Tab andava pela página escondida atrás dela. Agora fica no botão "Fechar".
  - **Foto ampliada:** a imagem vazia deixou de ter `src=""`, que alguns navegadores tratavam como um pedido à própria página.
  - **Títulos (Processo, Serviços e Catálogo):** a ordem dos títulos pulava do título principal direto para subtítulos, o que atrapalha leitores de tela e o Google. Entrou um título invisível em cada página para organizar, sem mudar nada no visual.
  - **Sitemap:** atualizado com a data de hoje.
- (app.js v=4, style.css v=31 · `80d5a22`)

## 0.0.1029 — 11/12/2026
- **Edição de festas mais fácil de reconhecer (pedido do Mec):**
  - **Faixa prateada no topo das 7 páginas:** "✦ Especial de fim de ano · *Um feliz Natal e um próspero Ano Novo!*", com o botão "Ideias para as festas →", que leva ao cartão de festas da página inicial.
  - **Cartão da página inicial:** ganhou bolas de Natal prateadas penduradas, que balançam devagar. A estrela que parecia uma bússola virou um floco de neve, e a etiqueta agora diz "Especial de fim de ano".
  - **Rodapé:** os votos ficaram maiores e ganharam a estrela ✦.
  - Tudo continua aparecendo só de 1º de dezembro a 6 de janeiro. (style.css v=30 · `041e9eb`)

## 0.0.1028 — 11/12/2026
- **Rodapé de festas (7 páginas):** a mensagem agora usa os dizeres padrão pedidos pelo Mec, "Um feliz Natal e um próspero Ano Novo!", no lugar de "Boas festas! Que o seu Natal seja elegante e 2027 chegue sob medida." Continua aparecendo só de 1º de dezembro a 6 de janeiro. (pedido do Mec · `72efcca`)

## 0.0.1027 — 11/12/2026
- **Edição de festas (Início):** logo abaixo do slogan entrou o bloco "Natal e Réveillon, *sob medida*". É um cartão grafite com moldura e estrela prateadas e um brilho discreto ao fundo. Ele tem três botões de WhatsApp com a mensagem já escrita (Natal, Réveillon e confraternização), lembra de chamar cedo por causa das provas e leva à linha Tropical do catálogo, leve para o calor.
- **Rodapé (7 páginas):** "Boas festas! Que o seu Natal seja elegante e 2027 chegue sob medida."
- **Automático:** tudo isso só aparece de 1º de dezembro a 6 de janeiro. Em 7 de janeiro o site volta sozinho a ser a versão oficial (0.0.1026), sem precisar publicar nada, e no próximo dezembro a edição de festas volta sozinha. Não foram anunciados promoções, preços, vale-presente nem horários especiais (nada disso foi confirmado). (style.css v=29 · pedido do Mec · `bfcafe5`)

## 0.0.1026 — 11/12/2026
- **Início:** saiu a faixa grafite abaixo do banner (com "Qualidade. Sofisticação. Inovação."). O slogan oficial "A elegância na hora de vestir. Está na Vittalle" agora é o título grande do bloco abaixo do banner, no lugar e no estilo em que ficava "O corte é seu. O resto é ofício.", com "Vittalle" em itálico prata. No computador a frase fica em duas linhas. (style.css v=28 · pedido do Mec · `4aa77b9`)

## 0.0.1025 — 11/12/2026
- **Slogan oficial da loja:** "A elegância na hora de vestir. Está na Vittalle" passou a ser a frase oficial. Ela virou o título principal da página inicial (é a frase que o Google lê como título da página) e foi registrada como slogan da loja nos dados que o Google usa para entender o site. O visual da faixa abaixo do banner não mudou.
- **Início:** saiu a frase "O corte é seu. O resto é ofício." O bloco logo abaixo da faixa agora começa direto em "Alfaiataria sob medida — Rio de Janeiro", seguido do texto e dos botões. (style.css v=27 · pedido do Mec · `1680fc5`)

## 0.0.1024 — 10/12/2026
- **Início (banner):** as frases "A elegância na hora de vestir. Está na Vittalle" e "Qualidade. Sofisticação. Inovação." saíram da imagem do banner do computador, que agora mostra só o terno e o logo VITTALLE speciale. O fundo foi recomposto no lugar das letras, e o banner do celular já não tinha as frases.
- **Início (nova faixa):** as duas frases foram para uma faixa grafite logo abaixo do banner, como texto de verdade e com a mesma composição (frase à esquerda e valores à direita, com as linhas prateadas). Agora elas aparecem também no celular e podem ser lidas pelo Google. (style.css v=26 · pedido do Mec · `5ec3c7e`)

## 0.0.1023 — 10/12/2026
- **Catálogo:** cada tecido ganhou o botão "Separar". O cliente marca os tecidos de que gostou e aparece uma barra no rodapé da tela ("3 tecidos separados · Enviar no WhatsApp · Limpar"). O botão abre o WhatsApp com a lista pronta (referência e nome de cada tecido). A seleção fica guardada só no navegador do cliente, mesmo se ele sair e voltar. Uma frase abaixo dos atalhos das linhas explica como usar. Enquanto a barra aparece, o botão flutuante do WhatsApp sai da tela para não ficar um por cima do outro. (style.css v=25, app.js v=3 · pesquisa a pedido do Mec · `ce056aa`)

## 0.0.1022 — 09/12/2026
- **Catálogo:** as fotos dos tecidos ganharam mais um tamanho (400 px, pasta img/catalogo-400), usado nas telas comuns de computador e nos celulares de tela menos nítida. Nessas telas a página caiu de 1,2 MB para 0,7 MB. Telas muito nítidas continuam com a foto de 550 px, e a foto ampliada continua com 1100 px. As fotos originais não mudaram.
- **Menu (todas as páginas):** a área de clique de cada link do menu ficou maior, sem mudar o visual, para ficar mais fácil acertar no computador e no celular. (style.css v=24 · pedido do Mec · `52ccacf`)

## 0.0.1021 — 09/12/2026
- **Fotos (Início, Serviços e Portfólio):** cada foto ganhou uma versão menor (500 px, pasta img/fotos-500), usada quando a foto aparece pequena na tela. As páginas ficaram bem mais leves no computador (Portfólio: de 2,2 MB para 0,8 MB; Serviços: de 1,5 MB para 0,6 MB; Início: de 0,8 MB para 0,35 MB). Celulares de tela nítida e a foto ampliada continuam usando a foto grande, então nada perde qualidade.
- **Segurança:** as notas internas (pesquisa, fontes, histórico) deixaram de ser publicadas no endereço do site. Elas continuam guardadas no GitHub.
- **Google:** o mapa do site (sitemap) foi atualizado com a data de hoje. (auditoria a pedido do Mec · `8852e17`)

## 0.0.1020 — 07/12/2026
- **Serviços (por ocasião), celular:** os cartões ficaram mais altos, para a foto de cada ocasião aparecer inteira atrás do título em vez de uma faixa fina. (pedido do Mec · `566fdc6`)

## 0.0.1019 — 07/12/2026
- **Serviços (por ocasião):** os 6 cartões (Casamento, Formatura, Padrinhos e pais dos noivos, Trabalho e dia a dia, Peças leves para o calor, Ajuste da sua peça) estavam só com fundo escuro e agora mostram uma foto cada, usando fotos que já estavam no site. (pedido do Mec · `916a15a`)

## 0.0.1018 — 13/11/2026
- **Loja:** no bloco de horários e pagamento, novo convite "Já fez uma peça com a gente? Conte como foi no Google", com o botão "Avaliar no Google" que abre a página da loja no Google Maps. (rotina Vittalle+ · `b1383cc`)

## 0.0.1017 — 12/11/2026
- **Navegação (computador):** a régua lateral com as marcas 0 a 50 voltou a levar a cada página também em Início, Serviços, Processo e Loja. Antes ela só funcionava no Catálogo e no Portfólio.
- **Catálogo mais rápido:** os cartões carregam uma versão menor das fotos (550 px). Ao clicar, a foto ampliada continua a original em alta resolução. A página baixa cerca de 1,2 MB de fotos em vez de 3,1 MB.
- **Mais suave em todas as páginas:** as seções aparecem com animação mais curta. No celular, os efeitos de passar o mouse não ficam presos depois do toque e o toque responde sem atraso. Links para um trecho da página não param mais escondidos atrás do menu. (sessão manual · `947aee6`)

## 0.0.1016 — 12/11/2026
- **Processo (perguntas frequentes):** nova pergunta "Mais ajustado ou tradicional: qual caimento escolher?", explicando a diferença entre os dois caimentos e que no sob medida ele é definido na prova. (rotina Vittalle+ · `df2baca`)

## 0.0.1015 — 11/11/2026
- **Rodapé (Início, Serviços, Processo, Catálogo, Portfólio e Loja):** novo link "Voltar ao topo ↑" no fim de cada página, para voltar ao menu sem precisar rolar tudo de novo no celular. (rotina Vittalle+ · `cf654bf`)

## 0.0.1014 — 10/11/2026
- **Catálogo de tecidos:** cada linha (Fio Tinto, Elastano Liso, Oxford, Tropical e Lã) agora termina com um link para o WhatsApp com a mensagem já escrita, dizendo a linha escolhida e pedindo para mandar a referência e a cor. (rotina Vittalle+ · `91e9712`)

## 0.0.1013 — 09/11/2026
- **Página de erro (404):** quem abre um endereço que não existe agora vê uma lista de atalhos para o catálogo de tecidos, o portfólio, roupa para casamento e eventos, as perguntas frequentes e o endereço da loja. (rotina Vittalle+ · `23a3651`)

## 0.0.1012 — 08/11/2026
- **Processo (perguntas frequentes):** nova pergunta "O convite pede traje passeio completo ou esporte fino. O que vestir?", explicando a diferença entre os trajes (e o black tie) e convidando a mandar a foto do convite no WhatsApp. (rotina Vittalle+ · `e59e5ab`)

## 0.0.1011 — 07/11/2026
- **Visual:** o site voltou ao layout preto (grafite e prata) e a página inicial voltou a abrir com o banner. As melhorias feitas depois continuam: aba "Catálogo", fotos de tecido em alta resolução, foto ampliada sem sobreposição no celular e rodapé sem a linha de pagamento. (pedido do Mec · `f2e5b5f`)

## 0.0.1010 — 07/11/2026
- **Menu e rodapé (todas as páginas):** a aba "Tecidos" agora se chama "Catálogo". O título da página passou a ser "Catálogo de tecidos e cores". O endereço da página não mudou. (pedido do Mec · `efc5ab7`)

## 0.0.1009 — 07/11/2026
- **Foto ampliada (Tecidos e Portfólio):** no celular, o botão "Fechar" e a legenda ficavam por cima da foto. Agora a foto tem espaço próprio no topo e embaixo, e nada se sobrepõe. (pedido do Mec · `74ad1f2`)

## 0.0.1008 — 07/11/2026
- **Tecidos:** as 28 fotos do catálogo foram reprocessadas com melhoria de resolução (de 681 para 1100 px de largura), com menos serrilhado e sem as bordas e o texto que vinham do PDF do fornecedor. A foto ampliada ao clicar também ficou mais nítida. (pedido do Mec · `b79fc82`)

## 0.0.1007 — 07/11/2026
- **Tecidos:** as fotos do catálogo estavam esticadas e ampliadas demais (e por isso borradas). Agora cada cartão mostra a peça inteira, do rosto aos joelhos, com a foto nítida. (pedido do Mec · `5076726`)

## 0.0.1006 — 07/11/2026
- **Visual:** o site voltou às cores antigas (dourado, azul-marinho e bordo) e a página inicial voltou a abrir com a foto ao lado do título, no lugar do banner cinza.
- **Rodapé:** removida a linha com as formas de pagamento (elas continuam no bloco de horários e nas perguntas frequentes). (pedido do Mec · `2a156f6`)

## 0.0.1005 — 07/11/2026
- **Serviços (por ocasião):** dois cartões novos com WhatsApp já escrito: "Padrinhos e pais dos noivos" e "Ajuste da sua peça". A grade passou a ter 3 colunas (6 cartões).
- **Serviços:** o texto da seção agora lembra de chamar cedo quando o evento tem data, porque o sob medida pede tempo para as provas. (rotina Vittalle+ · `1910174`)

## 0.0.1004 — 06/11/2026
- **Rodapé:** todas as páginas agora mostram as formas de pagamento aceitas na loja: crédito, débito, dinheiro e Pix. (rotina Vittalle+ · `4242c18`)

## 0.0.1003 — 05/11/2026
- **Rodapé:** todas as páginas agora mostram no rodapé o endereço (Shopping Nova Iguaçu · Piso 1 · Loja 3034) e o telefone (21) 97267-2477, que no celular liga com um toque. (rotina Vittalle+ · `6fd1fbf`)

## 0.0.1002 — 05/11/2026
- **Compartilhamento:** ao mandar o link do site no WhatsApp, Discord, Facebook etc., a prévia agora mostra a foto do look de blazer azul e óculos escuros (imagem nova img/og-vittalle.jpg, 1200x630), no lugar da foto de catálogo de tecido. Vale para as 6 páginas. (sessão manual · `d131f43` e ajuste do texto alternativo no commit seguinte)

## 0.0.1001 — 05/11/2026
- **Vitrine da página inicial:** fotos escolhidas pelo Mec, em nova ordem: Ternos e Blazer, Esporte Fino, Cinto e Acessórios, Chinelo e Sandália. A foto de sapatos saiu e entrou a do chinelo. (sessão manual · `bc4e020`)

## 0.0.1000 — 05/11/2026
Primeira versão numerada. Junta tudo o que foi publicado até aqui:

- **Versão no rodapé:** as 7 páginas mostram a versão do site. Removida a frase ao lado de "Tudo sobre a Vittalle" na página inicial. (sessão manual · `96c5829`, `96eecf5`)
- **Menu:** em telas médias (981 a 1280px), o menu não encosta mais no botão "Agendar prova". No celular, os 6 itens aparecem em 2 linhas de 3. (sessão manual · `9651e56`)
- **Vitrine:** nova seção "Peças que já saíram daqui" na página inicial, com 4 fotos do portfólio. (sessão manual · `9651e56`)
- **WhatsApp:** o botão do bloco "Evento chegando" passa a avisar que o contato veio do site. (`4543dd5`)
- **Perguntas frequentes:** nova pergunta sobre como cuidar do terno, em processo.html. (rotina Vittalle+ · `99fa2f6`)
- **Acessibilidade:** contorno de foco prata nos blocos escuros. (rotina Vittalle+ · `bff7e05`)
- **Waze:** botão "Abrir no Waze" no bloco de localização. (Mec · `c0431cb`)
- **Domínio:** o site passa a usar vittallespeciale.com.br em todos os endereços. (`7f277f5`, `1118194`)
