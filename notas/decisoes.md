# Decisões do Mec (valem para qualquer mudança futura no site)

Antes de mudar o site, leia este arquivo. Só mude o que está aqui se o Mec pedir de novo, com as próprias palavras.

## Versão oficial: 0.0.1026 (11/12/2026)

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

