# Contêiner de código

Código é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF e Mermaid. Uma rota de código abre um pequeno ambiente de desenvolvimento na página: o programa com cores e números de linha, a entrada, a saída, um botão Executar e um depurador que acompanha o programa linha por linha. Foi feito para ensinar e para documentar: o leitor vê o que o programa faz, altera e tenta de novo.

Nove linguagens são conhecidas: Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go e C. O contêiner segue o layout ativo e seu modo claro ou escuro, e se ajusta à largura que recebe: em uma página larga o programa fica ao lado dos painéis; em uma estreita, e no celular, tudo se empilha em uma coluna e os botões crescem para o tamanho de um dedo.

## Rotas

Uma rota lista um arquivo por idioma do site em `routesCode`, e `menusHeaderCode` a coloca no menu. `code` tem seu lugar em `hierarchyPage` e `hierarchyMenu`, e `?only=code` abre o contêiner sozinho.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7 },
  "routesCode": [
    {
      "id": 82,
      "path": { "en": "docs/en/code-sum-python.json", "pt": "docs/pt/code-sum-python.json" },
      "title": { "en": "Sum from 1 to n in Python", "pt": "Soma de 1 a n em Python" },
      "titleIsVisible": true,
      "editable": true,
      "runner": { "url": "https://run.example.com/api/v2/execute", "timeoutMs": 10000 }
    }
  ],
  "menusHeaderCode": [
    { "id": 82, "en": { "title": "Sum in Python", "pathClick": "page:82" }, "pt": { "title": "Soma em Python", "pathClick": "page:82" } }
  ]
}
```

| Chave | O que faz |
| --- | --- |
| `path` | Um arquivo-fonte (`.java`, `.rs`, `.py`, `.cs`, `.cpp`, `.ts`, `.js`, `.go`, `.c`) ou uma configuração (`.json`, `.xml`, `.config.js`, `.config.ts`, `.txt`, `.ini`) |
| `editable` | `true` permite ao leitor alterar o programa na página; nada é salvo no site |
| `runner.url` | Endereço do serviço que executa os programas (HTTPS, ou HTTP em `localhost`) |
| `runner.timeoutMs` | Maior tempo de uma execução, de 1000 a 60000 (padrão 10000) |

As chaves de título, descrição, estilo do contêiner, autorização, paginação e tela cheia das outras rotas também valem aqui.

## O arquivo de configuração

Um arquivo de configuração indica o programa e acrescenta o que o arquivo-fonte sozinho não diz: a entrada, a saída esperada e os passos do depurador.

```json
{
  "title": "Sum from 1 to n in Python",
  "description": "Reads a number and adds every number from 1 up to it.",
  "file": "code-sum.py",
  "input": "3\n",
  "output": "6\n",
  "debug": {
    "breakpoints": [5],
    "stepDurationMs": 1200,
    "steps": [
      { "line": 1, "variables": {}, "note": "The program reads the number n from its input." },
      { "line": 2, "variables": { "n": 3 }, "note": "The total starts at zero." },
      { "line": 3, "variables": { "n": 3, "total": 0, "i": 1 }, "stack": ["main"] },
      { "line": 5, "variables": { "n": 3, "total": 6 }, "output": "6\n", "note": "The total is printed." }
    ]
  }
}
```

| Chave | O que faz |
| --- | --- |
| `file` | Arquivo-fonte na pasta da configuração; a extensão indica a linguagem |
| `source` e `language` | O programa escrito dentro do arquivo, em vez de `file` |
| `input` | O que o programa lê da entrada padrão |
| `output` | O que o programa deve imprimir; depois de executar, o contêiner diz se a saída confere |
| `debug.steps` | Uma entrada por parada do programa: `line`, `variables`, `stack`, `output` (o que aquele passo imprime) e `note` |
| `debug.breakpoints` | Linhas em que o depurador para desde o início |
| `debug.stepDurationMs` | Tempo de cada passo na tela durante a reprodução, de 100 a 60000 |

Todo problema de um arquivo é mostrado ao leitor acima do contêiner, e o que é válido é mantido.

## Formatos de configuração

As mesmas chaves, em camelCase, podem ser escritas em seis formatos. Os exemplos desta documentação usam os quatro primeiros.

| Arquivo | Formato |
| --- | --- |
| `nome.json` | JSON |
| `nome.xml` | XML: as chaves de texto são elementos ou atributos da raiz; `<debug>` contém elementos `<breakpoint line="5"/>` e `<step line="5">`, cada passo com `<variable name="n">`, `<frame>`, `<output>` e `<note>` |
| `nome.config.js` | Módulo JavaScript com `export default` |
| `nome.config.ts` | Módulo TypeScript com `export default` |
| `nome.txt` | Linhas de `chave = valor` |
| `nome.ini` | As mesmas linhas, sob linhas `[seção]` |

A parte `.config` do nome distingue uma configuração de um programa escrito em JavaScript ou TypeScript. Uma configuração em script é lida como dados e nunca executada: só o objeto exportado é usado.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<code>
  <title>Sum from 1 to n in Java</title>
  <file>code-sum.java</file>
  <input>3&#10;</input>
  <output>6&#10;</output>
  <debug stepDurationMs="1200">
    <breakpoint line="11"/>
    <step line="5">
      <note>The program reads the number n from its input.</note>
    </step>
    <step line="11">
      <variable name="n">3</variable>
      <variable name="total">6</variable>
      <frame>main</frame>
      <output>6&#10;</output>
    </step>
  </debug>
</code>
```

```ts
const config = {
  title: "Sum from 1 to n in TypeScript",
  file: "code-sum.ts",
  input: "3\n",
  output: "6\n",
  debug: { breakpoints: [9], steps: [{ line: 4, variables: {}, note: "The program reads the number n from its input." }] },
};

export default config;
```

## Arquivos de texto e vários arquivos

Um arquivo `.txt` tem um `chave = valor` em cada linha. Um ponto no nome coloca uma chave dentro de outra, `#` e `;` começam um comentário, e uma lista ou um objeto é um valor JSON escrito em uma linha:

`code.txt`

```txt
# The program, what it reads and the steps of the debugger.
title = Sum
file = sum.py
input = "3\n"
output = "6\n"
debug.stepDurationMs = 800
debug.breakpoints = [3]
debug.steps = [{"line":1,"note":"Reads n."},{"line":3,"variables":{"n":3},"output":"6\n"}]
```

Um arquivo `.ini` é igual, com seções: as chaves depois de uma linha `[nome]` ficam dentro de `nome`.

`code.ini`

```ini
title = Sum
file = sum.py
input = "3\n"
output = "6\n"

[debug]
stepDurationMs = 800
breakpoints = [3]
steps = [{"line":1,"note":"Reads n."},{"line":3,"variables":{"n":3},"output":"6\n"}]
```

Qualquer um desses arquivos pode indicar outros em `extends`, para manter em um só lugar o que várias configurações repetem. Os arquivos são unidos na ordem em que são indicados, as listas uma depois da outra, e as chaves da própria configuração são aplicadas por último. Um caminho escrito dentro de um arquivo unido começa na pasta da configuração que a rota indica. Os arquivos abaixo dão o mesmo resultado que os de cima:

`code.json`

```json
{
  "extends": "debug/steps.ini",
  "title": "Sum",
  "file": "sum.py",
  "input": "3\n",
  "output": "6\n"
}
```

`debug/steps.ini`

```ini
[debug]
stepDurationMs = 800
breakpoints = [3]
steps = [{"line":1,"note":"Reads n."},{"line":3,"variables":{"n":3},"output":"6\n"}]
```

Os formatos que um arquivo indicado pode ter, os limites e o que acontece quando um arquivo não pode ser usado estão em [Uma configuração em vários arquivos](configuration.md).

## Executar um programa

JavaScript roda no navegador do leitor, em um worker separado da página que é encerrado depois do tempo permitido. O programa recebe `input` (todo o texto), `readLine()` (uma linha por vez) e um `console` que imprime no painel Saída.

As outras linguagens precisam de compilador, então rodam em um serviço que você escolhe com `runner.url`. O contêiner envia o programa e a entrada e mostra o que volta:

```json
{ "language": "python", "version": "*", "files": [{ "name": "code-sum.py", "content": "print(6)" }], "stdin": "3\n" }
```

```json
{ "run": { "stdout": "6\n", "stderr": "", "code": 0 }, "compile": { "stdout": "", "stderr": "", "code": 0 } }
```

Esse é o pedido e a resposta do motor de execução Piston, que você pode hospedar. Sem um serviço, essas linguagens ainda mostram o programa, a saída esperada e os passos. O botão de play ao lado de Editar leva então os passos direto ao último, para o leitor ver como o programa termina: a saída e as variáveis finais. Um programa sem passos, ou alterado pelo leitor, fica com esse botão desligado, e o alterado avisa que precisa de um serviço para executar.

Com `editable`, o botão de editar abre o programa, a entrada e a saída esperada para escrita, em qualquer linguagem. Depois de uma execução, ou no último passo, o que foi impresso é comparado com a saída esperada e uma diferença é mostrada como erro. Restaurar traz os três de volta como o autor escreveu.

## Depurar

Um programa com `debug.steps` ganha a barra do depurador: recomeçar, voltar um passo, reproduzir ou pausar, avançar, continuar até o próximo ponto de parada, encerrar e a velocidade. A linha em execução fica marcada, e os painéis mostram as variáveis (o valor que acabou de mudar é destacado), a pilha de chamadas, o que foi impresso até ali e a nota do passo. Um clique no número de uma linha marca ou remove um ponto de parada.

Os passos descrevem o programa como o autor escreveu. Quando o leitor altera o código, o depurador espera até o original ser restaurado.
## Estúdio de código

O visualizador público tem uma página para escrever um exemplo do zero: `/code-studio`, ao lado de `/introduction-guide`. Escolha uma das nove linguagens, escreva o programa, a entrada e a saída esperada, e adicione os passos do depurador: a linha, as variáveis (um `nome = valor` por linha), a pilha de chamadas, o que foi impresso ali e uma nota. O contêiner ao lado do formulário mostra o resultado enquanto você escreve, com o botão de play, o depurador e, para JavaScript, uma execução real no navegador.

Dois botões baixam o resultado: a configuração (`code-<linguagem>.json`, com o programa dentro) e o programa sozinho. A página também mostra a rota e a entrada de menu para adicionar à configuração de uma versão. Salve a configuração em `gitpagedocs/docs/versions/<versão>/<idioma>/code/` e o programa vira uma página da sua documentação.

> Versão: 0.0.43
