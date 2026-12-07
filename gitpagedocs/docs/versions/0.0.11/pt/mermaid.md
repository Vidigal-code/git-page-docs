# Diagramas Mermaid

Mermaid é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio e PDF. Uma rota de diagrama abre em um container no qual o leitor move e amplia o diagrama, lê o código-fonte, copia e baixa como `.mmd` ou SVG. Uma rota também pode ter **cenários**: percursos nomeados pelo diagrama, reproduzidos passo a passo com controles de reproduzir, pausar, avançar, reiniciar e velocidade.

Os diagramas acompanham o layout ativo: as cores de superfície, texto, borda e destaque do tema são aplicadas ao diagrama, que é desenhado novamente quando o leitor troca o tema ou o modo claro ou escuro.

## Rotas

Adicione `routesMmd`, `menusHeaderMmd` e a posição `mmd` à configuração de uma versão:

```json
{
  "routesMmd": [
    {
      "id": 70,
      "title": { "en": "Publishing flow" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mermaid.mmd" }
    },
    {
      "id": 71,
      "title": { "en": "Checkout scenarios" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mermaid-config.json" }
    }
  ],
  "menusHeaderMmd": [
    { "id": 70, "en": { "title": "Publishing flow", "pathClick": "page:70" } },
    { "id": 71, "en": { "title": "Checkout scenarios", "pathClick": "page:71" } }
  ],
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 },
  "hierarchyMenu": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 }
}
```

`path` tem um arquivo por idioma e define o que a rota exibe:

| Arquivo | Resultado |
| --- | --- |
| `.mmd` ou `.mermaid` | Apenas o diagrama, com qualquer tipo de diagrama Mermaid. |
| `.json` | Uma configuração de cenários. |
| `.js`, `.mjs` ou `.ts` | A mesma configuração como o literal de `export default`. |

O menu abre uma rota de diagrama com `page:<id>`. Título, descrição, margens, tela cheia, autorização e paginação funcionam como nos demais containers.

## Configuração de cenários

```json
{
  "title": "Checkout flow",
  "diagram": "mermaid-checkout.mmd",
  "playback": { "stepDurationMs": 1600, "speeds": [0.5, 1, 1.5, 2], "defaultSpeed": 1, "autoPlay": false, "loop": false },
  "scenarios": [
    {
      "id": "declined",
      "title": "Payment declined",
      "outcome": "failure",
      "steps": [
        { "title": "Cart", "nodes": ["cart"], "status": "active" },
        { "title": "Payment", "nodes": ["payment"], "edges": ["stock->payment"], "status": "active" },
        { "title": "Declined", "nodes": ["declined"], "edges": ["approved->declined"], "status": "failure", "durationMs": 2400 }
      ]
    }
  ]
}
```

| Chave | Significado |
| --- | --- |
| `diagram` | Um arquivo `.mmd` na pasta da configuração ou em uma subpasta dela. |
| `source` | O texto do diagrama escrito na configuração. Use no lugar de `diagram`. |
| `title`, `description` | Exibidos quando a rota não tem título ou descrição próprios. |
| `playback.stepDurationMs` | Tempo de cada passo na velocidade 1 (100 a 60000). Padrão 1600. |
| `playback.speeds`, `playback.defaultSpeed` | Velocidades oferecidas ao leitor (0,1 a 8) e a selecionada inicialmente. |
| `playback.autoPlay`, `playback.loop` | Iniciar a reprodução ao abrir o diagrama; recomeçar após o último passo. |
| `scenarios[].outcome` | `success`, `failure` ou `neutral`. Sucesso e falha exibem um selo. |
| `steps[].nodes` | Ids dos nós como escritos no código do diagrama. |
| `steps[].edges` | Conexões escritas como `origem->destino` com esses ids. |
| `steps[].selectors` | Seletores CSS dentro do diagrama desenhado, para tipos de diagrama sem ids de nó. |
| `steps[].status` | `active`, `success`, `failure` ou `warning`: a cor da marcação. Padrão `active`. |
| `steps[].title`, `steps[].description`, `steps[].durationMs` | O texto do passo e a duração própria dele. |

Os passos já exibidos mantêm a marcação, de modo que o caminho percorrido continua visível. A correspondência de nós e conexões foi feita para fluxogramas; em um diagrama de sequência, `nodes` recebe os nomes dos participantes, e qualquer tipo de diagrama aceita `selectors`.

## Arquivos JavaScript e TypeScript

```ts
const config = {
  source: `flowchart LR
    commit --> build --> test`,
  scenarios: [
    { id: "green", title: "Everything passes", outcome: "success", steps: [{ nodes: ["build"], edges: ["commit->build"], status: "success" }] },
  ],
};

export default config;
```

Um arquivo de script é lido como dado e nunca é executado. O visualizador aceita o literal de objeto de `export default`, diretamente, por meio de uma constante ou dentro de uma chamada auxiliar, com textos, números, booleanos, `null`, listas e objetos. Tipos, importações e comentários são ignorados. Chamadas de função, variáveis e expressões de template (`${...}`) são informadas como problema.

## Diagramas dentro de uma página Markdown

Um bloco de código marcado como `mermaid` ou `mmd` em qualquer página Markdown é desenhado como diagrama, com as cores do layout ativo e sem ultrapassar a largura da página. O código-fonte continua disponível abaixo do diagrama. Use uma rota `routesMmd` quando o leitor precisar de zoom, movimento, downloads ou cenários.

```mermaid
flowchart LR
  A[Escrever a página] --> B{Precisa de diagrama?}
  B -- sim --> C[Adicionar um bloco mermaid]
  B -- não --> D[Publicar]
  C --> D
```

## Problemas em um arquivo

Um arquivo que não pode ser lido, uma configuração inválida e cada valor inválido são listados acima do diagrama, com o nome do arquivo e o motivo. As partes válidas continuam sendo exibidas. Quando o Mermaid não consegue desenhar o diagrama, o container exibe o código-fonte.

## Exemplos nesta documentação

Abra **Diagramas** no menu:

- `mermaid.mmd`: um fluxograma simples.
- `mermaid-config.json`: um fluxo de compra com um cenário de sucesso e dois de falha, usando `mermaid-checkout.mmd`.
- `mermaid-config.js`: um pipeline de entrega escrito na própria configuração, reproduzido em repetição.
- `mermaid-config.ts`: um fluxo de acesso tipado com subgrafos, usando `mermaid-login.mmd`.

## Teclado e ponteiro

Arraste para mover o diagrama. Amplie com os botões ou com Ctrl + rolagem (⌘ no macOS). Com o diagrama em foco, as setas movem, `+` e `-` ampliam e reduzem, e `0` restaura a visualização.

> Versão: 0.0.11
