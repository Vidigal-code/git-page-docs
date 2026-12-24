# Estúdio da documentação

Um visualizador que busca repositórios, como o público, tem um estúdio em `/create-docs`. Ele abre com a documentação oficial, desenhada como o site a desenha, e cada mudança é desenhada na hora. O que é escrito fica guardado no navegador entre as visitas. **Exportar** entrega o projeto inteiro, para ser colocado na raiz de um repositório.

| Na barra no fim da janela | O que faz |
| --- | --- |
| **Editar ao clicar** | O modo em que o estúdio abre: cada coisa é alterada onde está desenhada. Apertado de novo, a página é usada como o leitor a usa. |
| **Conteúdo** | Abre o que a página mostra em um editor com um formulário, o JSON só daquela parte e uma folha para o arquivo de cada idioma. A partir daí, um toque na página abre esse editor. |
| **Desfazer**, **Refazer** | Um passo por vez, para toda mudança. |
| **Adicionar** | Um container de qualquer tipo, uma página feita de containers, um idioma ou uma versão. |
| **Cabeçalho**, **Rodapé**, **Navegação**, **Menu**, **Aparência**, **Configurações** | Tudo o que se pode dizer ao site: o que ele desenha, com uma chave e um ícone para cada controle, a árvore do menu, os textos e as opções. |
| **Temas** | Cria, importa, edita e escolhe os temas do site, e dá nome às pastas do projeto. |
| **Importar**, **Exportar** | Recebe arquivos, uma pasta ou um ZIP; entrega um ZIP, um RAR, um 7z ou uma pasta. |
| **Resetar**, **Apagar tudo** | Volta a como tudo era na primeira visita, ou remove tudo para começar do zero. Desfazer traz a documentação de volta. |

Em uma tela pequena, a barra mantém os botões mais usados e lista os outros no centro da página. A visão **Pesquisar** encontra qualquer página, menu, configuração ou arquivo.

## Altere as coisas na página

- **Um texto** é escrito por cima, onde é lido. A barra dele muda o tipo de texto, negrito, itálico, código, links e o alinhamento, adiciona depois dele um parágrafo, uma imagem, uma tabela ou um botão, move e remove. Enter começa outro parágrafo e Shift+Enter quebra a linha. O resto do arquivo fica como foi escrito.
- **Um programa, um desenho ou um trecho de HTML** é escrito pelo código, ali mesmo, e desenhado de novo enquanto é escrito. Uma linha que cruza a página é apertada para ser movida ou removida.
- **Uma parte da página**, como o título, o guia, os botões de um container, Anterior e Próximo ou o rodapé, abre as opções ao lado: o lugar, o alinhamento, os ícones, os textos e se aparece, nesta página ou em todas.
- **Um container** recebe botões seus e mostra ou esconde cada parte. A barra acima dele edita o conteúdo e as opções, copia, move, dá outra página a ele e remove.
- **Um cartão** de links ou downloads e **uma linha do menu** têm os próprios controles: o lápis edita e a lixeira remove.

## Crie um tema

**Novo tema** começa de uma cópia do tema que está na página, sozinho ou como um par claro e escuro. O site o mostra a partir daquele momento e desenha cada mudança nas cores, nos textos, nos componentes e no movimento. Um toque adiciona um movimento ao fundo ou uma entrada aos containers, e **Quadro a quadro** escreve um seu. Veja Temas e layouts para todas as opções.

## O que o estúdio recusa

Uma mudança que quebraria o layout ou tiraria um texto das margens não é desenhada nem salva, e o campo diz os limites que aceita. Todo o resto é livre, e o que uma documentação já dizia quando foi importada fica como está.

## Teclas

| Teclas | O que fazem |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Desfazer / refazer |
| Ctrl+S | Salvar a parte que está aberta |
| Ctrl+O / Ctrl+E | Importar / exportar |
| / | Pesquisar |
| F2 / Shift+F2 | Escrever o próximo texto da página / o anterior |
| Tab / Shift+Tab | Em uma tabela, a próxima célula / a anterior; depois da última, uma nova linha |
| Esc | Terminar o que está sendo escrito |

> Versão: 0.0.16
