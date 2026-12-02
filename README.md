# wedding-front

Criei este site para o meu casamento e compartilho o desenvolvimento como parte do meu aprendizado. A ideia é reunir a programação, a lista de presentes e a confirmação de presença em um só lugar, pensado primeiro para quem acessa pelo celular.

## O que já está implementado

- Site do casamento com localização, cardápio, cronograma, contagem regressiva e perguntas frequentes.
- Acesso por código de convite e confirmação de presença por pessoa, com revisão antes de enviar e opção de alterar as respostas.
- Catálogo de presentes por categoria, com galeria e detalhes de cada item. Presentear é opcional.
- Painel administrativo para gerenciar o evento, os convites, as respostas, os presentes e as categorias.

A próxima etapa do catálogo é integrar o pagamento por Pix e cartão. Os valores de parcelamento exibidos hoje são ilustrativos. A exibição dos presentes já escolhidos depende da confirmação do pagamento.

## Tecnologias

React 19, TypeScript, Vite, CSS Modules e Axios. O front consome uma API separada.

## Desenvolvimento local

Com o Node.js instalado, use uma instância local da API com dados fictícios. Crie um arquivo `.env` a partir de `.env.example` e ajuste a configuração para o seu ambiente local.

```bash
npm ci
npm run dev
```

Use `npm run lint` para verificar o código e `npm run build` para gerar a distribuição.

## Organização do código

- [`src/app/`](src/app) compõe a navegação e o fluxo do convidado.
- [`src/features/`](src/features) reúne páginas, lógica e estilos por funcionalidade. A home fica em `wedding-home/`, o catálogo em `gift-catalog/` e a confirmação em `invitation/rsvp/`.
- [`src/components/`](src/components) reúne controles reutilizáveis e a estrutura visual que as páginas do casamento compartilham.
- [`src/styles/tokens.css`](src/styles/tokens.css) define o azul empoeirado, as fontes e os tamanhos compartilhados. Os tokens `--action-font-scale-mobile` e `--action-font-scale-desktop` ajustam os rótulos dos botões compartilhados em cada faixa de tela.

## Licença

Projeto pessoal, sem licença de reuso definida.
