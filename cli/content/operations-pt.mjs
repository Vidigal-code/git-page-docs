export const operationsPt = {
  migration: `# Migrar uma documentação existente

O GitPageDocs oferece compatibilidade com configurações e dados desde a versão oficial 0.0.1. Os formatos experimentais anteriores, numerados 1.1.x, estão fora desse contrato. Atualizar o pacote e reescrever a documentação são operações diferentes: o gerador não combina automaticamente suas páginas, rotas, traduções ou temas personalizados.

## Salve um ponto de recuperação

Anote o commit publicado, a versão da CLI e a revisão do workflow. Execute \`git status --short\`, revise alterações pendentes e salve os arquivos de origem desejados em um commit específico. Guarde também uma cópia dos documentos e recursos personalizados ainda não rastreados; não adicione credenciais apenas para completar o backup. Crie uma branch com \`git switch -c docs/upgrade-0.0.10\`.

Para uma comparação reproduzível, invoque explicitamente o pacote desejado:

\`\`\`sh
npx --yes @gitpagedocs/cli@0.0.11 version
npx --yes @gitpagedocs/cli@0.0.11 --no-interactive --owner SEU_USUARIO --repo SEU_REPOSITORIO --output gitpagedocs-candidate
git diff --no-index -- gitpagedocs gitpagedocs-candidate
\`\`\`

O último comando retorna código 1 quando existem diferenças; isso é esperado. A pasta candidata serve para revisão e não se torna o site ativo automaticamente. As configurações geradas ainda descrevem caminhos canônicos em \`gitpagedocs/\`. Alterar a pasta de saída não significa reescrever todos os caminhos usados pelo visualizador.

## Combine as configurações com cuidado

Preserve a identidade do site, as opções de publicação e as entradas de \`versionControl.versions\` em \`gitpagedocs/config.json\`. Cada versão aponta para seu próprio \`docs/versions/<version>/config.json\`; mantenha os arquivos, IDs de documentos, caminhos de rotas e destinos de menus consistentes. Conserve as versões históricas necessárias aos links existentes. Arrays de rotas são conteúdo e não padrões reconstruídos pelo visualizador.

Copie somente as novas opções desejadas. O \`routeDefaults\` da versão fornece configurações comuns; um campo explícito na rota prevalece sobre esse padrão. Preserve Markdown, PDFs e os pacotes \`gitpagedocs/langs/<idioma>.json\` de cada idioma. A opção \`site.languages\` habilita idiomas na interface, mas não cria traduções dos documentos.

Desde a versão 0.0.38, uma rota em \`routesMmd\` exibe um diagrama Mermaid em um container próprio; com um arquivo de cenários (\`.json\`, \`.js\`, \`.mjs\` ou \`.ts\`, lido como dados) ele oferece reproduzir, pausar, avançar, reiniciar e velocidade, com caminhos de sucesso e de falha. Adicione \`mmd: 6\` a \`hierarchyPage\` e \`hierarchyMenu\` e liste as entradas em \`menusHeaderMmd\`.

Cada container (Markdown, visualizador de código, HTML, vídeo, áudio, PDF, Mermaid, código, downloads, capa e links) tem, ao lado do botão de tela cheia, um link que abre somente aquele conteúdo em uma nova aba, sem cabeçalho, menu ou rodapé. O endereço é o da página acrescido de \`only=<tipo>\` (\`md\`, \`source-viewer\`, \`html\`, \`video\`, \`audio\`, \`pdf\`, \`mmd\`, \`code\`, \`downloads\`, \`home\`, \`links\`) e pode ser compartilhado; as regras de acesso continuam valendo.

\`site.languages\` é o cadastro de idiomas: cada entrada tem um nome livre, \`enabled\` e o \`path\` do seu arquivo (qualquer pasta; \`.json\`, \`.js\`, \`.mjs\`, \`.ts\`, \`.xml\`, \`.txt\` ou \`.ini\`). Os textos traduzidos ficam nesses arquivos, e cada um nomeia todos os idiomas cadastrados; o \`config.json\` guarda apenas configurações globais. Uma entrada simples \`true\`/\`false\` continua lendo \`gitpagedocs/langs/<idioma>.json\`.

\`versionControl.updateDateFormat\` define como \`updateDate\` (uma data ISO) é exibida em cada idioma, por exemplo \`{ "pt": "dd/MM/yyyy", "en": "MM/dd/yyyy" }\`; uma versão pode definir o seu próprio formato.

\`gitpagedocs config\` edita as configurações da CLI (\`.gitpagedocsconfig\`: o ponto de partida de todos os projetos, o que cada projeto altera e como a CLI se comporta; nunca uma chave de API) e os idiomas do site; \`gitpagedocs info\` descreve cada funcionalidade e como o projeto está configurado, também em JSON.

O site oficial renderiza um repositório que tem \`gitpagedocs/\`. Para outros nomes de pasta, adicione \`gitpagedocsconfig.json\` na raiz do repositório, com \`{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }\`; \`gitpagedocsconfig.xml\`, \`gitpagedocsconfig.js\` e \`gitpagedocsconfig.ts\` também funcionam, e os arquivos de script são lidos como dados. Os caminhos dentro da documentação continuam começando com \`gitpagedocs/\`. Cada pasta pode ser renomeada sozinha. Os layouts do projeto, em \`gitpagelayouts/\` ou na pasta que você informar, são exibidos antes dos oficiais; quando um arquivo deles está faltando ou quebrado, os layouts oficiais são exibidos e uma mensagem informa o arquivo. A CLI grava o arquivo quando você define outras pastas. Um repositório sem a pasta e sem o arquivo aparece como não instalado.

Desde a versão 0.0.37, todas as chaves de configuração usam camelCase: \`versionControl\`, \`routesMd\`, \`menusHeaderMd\`, \`pathClick\`, \`site.defaultTheme\`, \`site.focusMode.enabled\`, \`routeGuideBrand\` e \`site.icons.<controle>\`. As chaves de versões anteriores (\`VersionControl\`, \`routes-md\`, \`path-click\`, \`ThemeDefault\`) não são mais lidas. Um site que ainda as utiliza exibe uma página de erro que informa o arquivo e cada chave desatualizada com o nome atual. Gere a documentação novamente com a CLI atual, ou renomeie as chaves, e publique-a.

O formato compacto \`site.icons.defaults\` compartilha valores entre ícones, e cada entrada pode sobrescrevê-los. Campos planos \`Icon*ReactIcones\` de versões anteriores não são mais lidos; mova seus valores para as entradas compactas. Na versão 0.0.10, languageSelector, themeSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious e documentNext usam ícones por padrão; defina \`reactIcon: false\` na entrada para manter texto.

A abertura de PDF agora busca bytes validados e abre um Blob \`application/pdf\` em nova guia. Servidores externos precisam permitir CORS mesmo com a prévia desativada. Revise separadamente as três ações de PDF, teste a permissão de popups e preserve as mensagens traduzidas. As preferências do navegador para PDFs continuam valendo.

## Valide e publique o resultado revisado

Neste repositório de runtime, altere as fontes de geração e execute \`pnpm run baseline:create\`: ele escreve a documentação de novo a partir delas, o que o build não faz. Execute \`pnpm run typecheck\`, \`pnpm run lint\`, \`pnpm exec vitest run\`, \`pnpm run smoke:all\` e \`pnpm run build\`. Execute \`pnpm run test:e2e\` com \`PORT=3100\` definido no shell. Um repositório consumidor precisa de verificações equivalentes próprias.

Teste todas as versões e idiomas preservados, links diretos, menus aninhados, ícones/texto, ações de PDF e autorização. Confira a exportação no subcaminho real do Pages. Faça commit dos arquivos revisados e envie pelo workflow existente. O \`pages deploy\` cria o commit e faz push da documentação como ela está, e só escreve o site inicial onde não existe nenhum. Ele também escreve o workflow do Pages de novo: confira um que você tenha alterado.

Registre o commit publicado após o sucesso no Actions. Se a verificação falhar, reverta o commit específico com \`git revert COMMIT_DA_ATUALIZACAO\`, restaure a versão anterior do runtime quando aplicável, envie e execute a publicação novamente. Confirme o conteúdo restaurado na URL pública; o revert sozinho não publica o site.
`,
  troubleshooting: `# Diagnosticar problemas na documentação

Comece com uma URL que falha, a versão e o idioma selecionados, o resultado esperado e o observado. Registre o commit publicado e a saída de \`gitpagedocs version\`. Execute \`gitpagedocs doctor\` na raiz do repositório para verificar ferramentas e descoberta da configuração. O doctor não valida cada documento nem comprova o funcionamento da publicação.

## Identifique o ambiente afetado

- **Somente local:** confirme que o diretório atual contém \`gitpagedocs/config.json\`. Confira a saída do servidor e a porta utilizada. Reinicie após mudar configurações usadas no build. Um arquivo presente em outra pasta do computador não se torna um recurso web público.
- **Somente Pages:** confira a execução mais recente de Deploy GitPageDocs no Actions e o commit publicado. Compare requisições que falham com o subcaminho esperado do repositório. Se o HTML abre, mas CSS ou JavaScript retornam 404, verifique o caminho do build antes de alterar o conteúdo.
- **Somente repositório remoto:** confirme o acesso ao repositório, a pasta de documentação na branch consultada e os arquivos enviados ao Git. Localmente, a busca de repositórios exige \`GITPAGEDOCS_REPOSITORY_SEARCH=true\`. Teste o mesmo repositório diretamente antes de investigar outro visualizador.

Para publicação em subpasta, confira \`GITPAGEDOCS_PATH\`, \`GITPAGEDOCS_BASE_PATH\` e o workflow gerado em conjunto. O Next.js incorpora o caminho base durante o build; mudar uma variável depois da exportação não reescreve os bundles. Após publicar novamente, faça uma recarga completa ou use uma janela privada para distinguir cache antigo de um 404 do servidor.

## Siga a configuração até o arquivo

Siga \`versionControl.versions[*].path\` até a configuração da versão e depois o caminho da rota no idioma escolhido. Compare a grafia e as letras maiúsculas com o arquivo rastreado; o servidor pode diferenciar maiúsculas mesmo quando sua máquina não diferencia. Um título de menu não cria uma rota. Verifique o destino e se a autorização permite acesso ao leitor atual.

Confira separadamente \`site.languages\`, o pacote da interface em \`langs/\` e o mapa de idiomas do documento. PDFs não têm fallback automático de idioma. Preserve UTF-8 no JSON e no Markdown, incluindo \`site.name\` e títulos acentuados. Compare o texto salvo com o navegador e o terminal antes de diagnosticar um defeito de codificação; fontes e contextos de exibição também podem diferir. Nomes de arquivos em inglês são convenção, não uma restrição aos acentos no conteúdo. Não remova acentos para esconder bytes corrompidos.

## Investigue PDFs e controles de leitura

Confira o status da requisição e o corpo retornado pelo PDF. O arquivo deve começar com \`%PDF-\`; uma tela HTML de login ou prévia do repositório não é PDF, mesmo com status 200. Prévia, download e nova guia exigem permissão CORS para origens externas. Baixar fora do navegador não comprova que o navegador tenha acesso.

Permita popups para o site e tente novamente o botão de abertura. O visualizador abre bytes validados em Blob; os cabeçalhos de download da hospedagem original não controlam diretamente essa nova URL. O suporte nativo e as preferências de download variam. Confira as opções do site e da rota antes de tratar um controle desativado como erro de carga.

Para narração silenciosa, confira suporte de fala, vozes disponíveis, idioma, volume e saída de áudio. As vozes podem chegar depois da carga ou depender de um serviço remoto. Outra mídia audível interrompe a narração quando \`mediaExclusivePlayback\` está habilitado. Trocar documento ou idioma cancela a fala anterior.

## Separe acesso e processos

Menus ocultos e autorização no navegador não protegem arquivos públicos em hospedagem estática. Verifique as permissões reais da hospedagem confidencial; alterar perfis na interface não protege uma URL de PDF exposta.

O processo \`gitpagedocs mcp start\` aguardando é normal: ele conversa por stdio com um cliente, não com um terminal interativo. Confira diretório, executável e ambiente herdado. As credenciais devem existir nesse processo; o cofre da CLI e o \`.env\` não são carregados automaticamente. Reserve stdout ao protocolo, consulte stderr e resultados \`isError\`, compartilhando diagnósticos sem segredos.
`,
};
