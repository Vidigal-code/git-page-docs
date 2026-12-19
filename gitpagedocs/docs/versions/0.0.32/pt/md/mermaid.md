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
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid.mmd" }
    },
    {
      "id": 71,
      "title": { "en": "Checkout scenarios" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid-config.json" }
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
| `.txt` ou `.ini` | A mesma configuração como linhas de `chave = valor`. |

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
  ],
  "details": {
    "payment": "The card goes to the payment provider.",
    "stock": { "title": "Stock check", "text": "Every item is reserved for ten minutes." }
  }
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
| `details.<id do nó>` | Informações de um nó: um texto, ou `title` e `text`. O nó ganha uma interrogação que as abre. |

Os passos já exibidos mantêm a marcação, de modo que o caminho percorrido continua visível. A correspondência de nós e conexões foi feita para fluxogramas; em um diagrama de sequência, `nodes` recebe os nomes dos participantes, e qualquer tipo de diagrama aceita `selectors`.

## Informações de um nó

Um nó citado em `details` ganha uma interrogação no canto. Um clique, um toque ou Enter na marca abre uma caixa de diálogo no centro da janela
com o título e o texto daquele nó; o X, Esc ou um clique fora a fecham. Sem `title`, ela usa o texto desenhado no nó. Uma quebra
de linha em `text` é mantida, até 5000 caracteres por nó. As marcas ficam ocultas enquanto o diagrama é editado e não entram no SVG
baixado.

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

## Arquivos de texto e vários arquivos

Um arquivo `.txt` tem um `chave = valor` em cada linha. Um ponto no nome coloca uma chave dentro de outra, `#` e `;` começam um comentário, e uma lista ou um objeto é um valor JSON escrito em uma linha:

`mermaid-config.txt`

```txt
# The diagram and the scenarios that walk through it.
title = Publishing flow
diagram = flow.mmd
playback.stepDurationMs = 900
scenarios = [{"id":"publish","title":"Publish","outcome":"success","steps":[{"nodes":["build"],"edges":["write->build"]},{"nodes":["publish"],"edges":["build->publish"],"status":"success"}]}]
```

Um arquivo `.ini` é igual, com seções: as chaves depois de uma linha `[nome]` ficam dentro de `nome`.

`mermaid-config.ini`

```ini
title = Publishing flow
diagram = flow.mmd
scenarios = [{"id":"publish","title":"Publish","outcome":"success","steps":[{"nodes":["build"],"edges":["write->build"]},{"nodes":["publish"],"edges":["build->publish"],"status":"success"}]}]

[playback]
stepDurationMs = 900
```

Qualquer um desses arquivos pode indicar outros em `extends`, para manter em um só lugar o que várias configurações repetem. Os arquivos são unidos na ordem em que são indicados, as listas uma depois da outra, e as chaves da própria configuração são aplicadas por último. Um caminho escrito dentro de um arquivo unido começa na pasta da configuração que a rota indica. Os arquivos abaixo dão o mesmo resultado que os de cima:

`mermaid-config.json`

```json
{
  "extends": [
    "shared/playback.ini",
    "scenarios/publish.json"
  ],
  "title": "Publishing flow",
  "diagram": "flow.mmd"
}
```

`shared/playback.ini`

```ini
[playback]
stepDurationMs = 900
```

`scenarios/publish.json`

```json
{
  "scenarios": [
    {
      "id": "publish",
      "title": "Publish",
      "outcome": "success",
      "steps": [
        {
          "nodes": [
            "build"
          ],
          "edges": [
            "write->build"
          ]
        },
        {
          "nodes": [
            "publish"
          ],
          "edges": [
            "build->publish"
          ],
          "status": "success"
        }
      ]
    }
  ]
}
```

Os formatos que um arquivo indicado pode ter, os limites e o que acontece quando um arquivo não pode ser usado estão em [Uma configuração em vários arquivos](configuration.md).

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

## Editar um diagrama na página

Defina `editable` como `true` em uma rota de `routesMmd` para permitir que o leitor edite o diagrama. O container passa a mostrar um botão de edição, que abre o editor acima do diagrama:

```json
{ "id": 70, "path": { "pt": "docs/fluxo.mmd" }, "editable": true }
```

- **Direção**: de cima para baixo, da esquerda para a direita, de baixo para cima ou da direita para a esquerda.
- **Blocos**: adicione, renomeie e remova blocos e escolha a forma: retângulo, retângulo arredondado, início ou fim, decisão, círculo, círculo duplo, banco de dados, subprocesso, preparação, entrada ou saída, trapézio e operação manual. Um bloco mantém as cores do tema ou recebe uma de seis cores, e **Duplicar** adiciona uma cópia dele.
- **Conexões**: ligue dois blocos com seta, linha sem seta, seta pontilhada, seta grossa ou seta nas duas pontas, com um texto opcional; **Inverter a direção** troca as pontas.
- **Grupos**: crie grupos com nome e coloque blocos neles.
- **Código-fonte**: o texto Mermaid é sempre editável, em qualquer tipo de diagrama. O editor visual cobre fluxogramas feitos de blocos, conexões e grupos; para o restante, edite o código-fonte.
- **Novo diagrama** começa um fluxograma com um bloco, e **Restaurar o original** volta ao diagrama publicado.
- **Desfazer** e **Refazer** voltam e avançam pelas alterações; um texto digitado sem pausa é um único passo.

Um fluxograma é editado em dois modos, escolhidos no topo do editor. **Formulário** lista os blocos, as conexões e os grupos em campos. **Arrastar e criar** edita o próprio diagrama: arraste uma forma para o diagrama para adicionar um bloco, arraste um bloco sobre outro para conectá-los, ou para uma área vazia para criar um bloco conectado. Um clique seleciona um bloco, um grupo ou uma conexão, cujos campos aparecem no editor, e um clique duplo vai para o texto. Com o diagrama em foco, Delete remove a seleção, Ctrl + D duplica o bloco selecionado, Ctrl + Z desfaz, Ctrl + Y refaz (⌘ no macOS) e Esc limpa a seleção. Os blocos são posicionados pelo layout do diagrama, por isso não são movidos à mão.

O diagrama é redesenhado a cada alteração, e os botões de copiar e baixar usam a versão editada: um diagrama criado na página é salvo como um arquivo `.mmd` pronto para uma rota. Nada é gravado no site: a edição existe na página até ela ser recarregada. Sem `editable`, o diagrama é somente leitura.

## Teclado e ponteiro

O diagrama abre inteiro e centralizado, com uma margem em volta, e continua assim quando a janela muda, até você ampliar ou reduzir. Arraste para movê-lo, ou use os botões de seta sobre o diagrama. Amplie com os botões, com Ctrl + rolagem (⌘ no macOS) ou digitando uma porcentagem de 25% a 800% no campo de zoom. Com o diagrama em foco, as setas movem, `+` e `-` ampliam e reduzem, e `0` mostra o diagrama inteiro de novo.

> Versão: 0.0.32
