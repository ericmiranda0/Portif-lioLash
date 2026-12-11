# SKILL: Refatoração Premium (Visual & Lógica) — Kaylana Martins Beauty

## 1. Missão & Contexto

Você vai analisar, refatorar e elevar o nível técnico e estético da landing page existente do estúdio **Kaylana Martins Beauty** (Lash Design em Ipu - CE). O código atual já é funcional; seu objetivo é transformá-lo em uma experiência digital de luxo, limpa, rápida e altamente persuasiva, sem quebrar os links e funcionalidades existentes.

## 2. Upgrades Lógicos & Arquitetura React (O que corrigir/melhorar no código)

- **Separação de Dados e UI (Single Source of Truth):**
  - Extraia textos, técnicas, regras de cuidados, formas de pagamento e links para um arquivo dedicado (ex: `src/data/studioData.ts` ou `.js`). Nunca deixe textos longos e URLs hardcoded espalhados dentro do JSX.
- **Gerador Dinâmico de Links do WhatsApp:**
  - Crie uma função utilitária (`generateWhatsAppUrl(techniqueName?: string)`) que usa `encodeURIComponent`.
  - Se a cliente clicar no CTA geral, envia: *"Olá! Gostaria de agendar minha sessão de extensão de cílios."*
  - Se clicar em uma técnica específica no portfólio (ex: *Cílios Egípcio - 4D W*), envia: *"Olá! Gostaria de agendar uma sessão para a técnica Cílios Egípcio - 4D W."*
- **Filtro de Portfólio & Modal/Lightbox Otimizado:**
  - Garanta que a filtragem das categorias (*Todos*, *Brasileiro 2D YY*, *Princesa 3D W*, *Egípcio 4D W*) use estados limpos, transições suaves (`AnimatePresence`) e permita abrir a foto em tela cheia (Lightbox) com descrição da técnica e botão de agendamento imediato dentro do modal.
- **Otimização de Performance & SEO Local:**
  - Adicione `loading="lazy"` e `decoding="async"` em todas as imagens abaixo da dobra (*fold*).
  - Garanta atributos `alt` descritivos e semânticos (ex: *"Extensão de cílios técnica Brasileiro 2D YY - Kaylana Martins Beauty Ipu"*).
  - Estruture tags semânticas (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`) e hierarquia rigorosa de `<h1>` (apenas um na Hero) e `<h2>`/`<h3>`.

## 3. Upgrades Visuais (Refinamento Estético Luxury Beauty)

- **Sistema de Cores Editorial:**
  - Substitua fundos brancos puros (`#FFFFFF`) ou cinzas genéricos por **Alabaster/Cream (`#FAF8F5`)** e superfícies **Champagne suave (`#F3ECE4`)**.
  - Textos em **Carvão (`#1C1917`)** e **Stone (`#57534E`)** para leitura elegante.
  - Detalhes, ícones e bordas ativas em **Dourado Champanhe (`#B8926A`)** com bordas finas (`border-stone-200/80`).
- **Tipografia & Respiro:**
  - Aplique fonte *Serif* editorial (`Cormorant Garamond` ou `Playfair Display`) nos títulos (`<h1>`, `<h2>`) com `tracking-tight` e `text-balance`.
  - Use fonte *Sans-serif* limpa (`Plus Jakarta Sans` ou `DM Sans`) nos parágrafos, botões e etiquetas.
  - Aumente o espaçamento vertical entre seções (`py-20 md:py-28`) para dar sensação de exclusividade e "respiro" visual.
- **Micro-interações e Acabamento:**
  - Substitua sombras pesadas (`shadow-lg`) por sombras difusas e bordas delicadas (`border border-[#B8926A]/20`).
  - Adicione transições suaves (`transition-all duration-300`) em botões, abas de filtro e cards.
  - Refine o botão flutuante do WhatsApp (`fixed bottom-5 right-5 z-50`) para que tenha aparência sofisticada, área de toque confortável no mobile (`min-h-[48px]`) e não cubra informações importantes do rodapé.

## 4. Protocolo de Execução

Ao receber arquivos ou trechos do código atual:

1. **Diagnóstico Rápido:** Liste 3 a 5 pontos específicos onde o código atual perde impacto visual ou pode ser mais inteligente na lógica.
2. **Refatoração Completa:** Entregue o código atualizado, limpo, modular e pronto para substituir o atual sem perda de funcionalidades.
3. **Mobile-First:** Verifique mentalmente como cada componente se comporta em telas de `375px` (iPhone/Android) antes de finalizar a resposta.
