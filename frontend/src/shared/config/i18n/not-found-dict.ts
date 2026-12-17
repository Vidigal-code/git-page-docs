export const NOT_INSTALLED = {
    en: "GitPageDocs is not installed.",
    pt: "GitPageDocs Não instalado.",
    es: "GitPageDocs no está instalado.",
} as const;

/** What the site looks for in a repository, so its author can put it right. */
export const NOT_INSTALLED_HINT = {
    en: "The repository needs a gitpagedocs/ folder with config.json, or a gitpagedocsconfig file (.json, .xml, .js or .ts) at its root that points to another folder.",
    pt: "O repositório precisa da pasta gitpagedocs/ com config.json, ou de um arquivo gitpagedocsconfig (.json, .xml, .js ou .ts) na raiz que aponte para outra pasta.",
    es: "El repositorio necesita la carpeta gitpagedocs/ con config.json, o un archivo gitpagedocsconfig (.json, .xml, .js o .ts) en la raíz que apunte a otra carpeta.",
} as const;

export const PROJECT_FILE_PROBLEM = {
    en: "The project file could not be used:",
    pt: "O arquivo do projeto não pôde ser usado:",
    es: "El archivo del proyecto no se pudo usar:",
} as const;

export const INSTALLED_NOT_PRERENDERED = {
    en: "GitPageDocs is installed in this repository.",
    pt: "GitPageDocs esta instalado neste repositorio.",
    es: "GitPageDocs esta instalado en este repositorio.",
} as const;

export const SEARCH_PROMPT = {
    en: "Enter owner and repository to open remote documentation.",
    pt: "Informe usuário e repositório para abrir a documentação remota.",
    es: "Ingresa usuario y repositorio para abrir la documentación remota.",
} as const;

export const INSTALLED_PROMPT = {
    en: "This direct URL was not pre-rendered on GitHub Pages. Use the search form below with the same owner and repository.",
    pt: "Esta URL direta nao foi pre-renderizada no GitHub Pages. Use o formulario de busca abaixo com o mesmo usuario e repositorio.",
    es: "Esta URL directa no fue pre-renderizada en GitHub Pages. Usa el formulario de busqueda abajo con el mismo usuario y repositorio.",
} as const;

export const RETURN_HOME = {
    en: "Return Home",
    pt: "Voltar ao início",
    es: "Volver al inicio",
} as const;

export const LOADING_DOCUMENTATION = {
    en: "Loading documentation",
    pt: "Carregando documentação",
    es: "Cargando documentación",
} as const;

export const REPOSITORY_DETECTED = {
    en: "Repository detected. Opening the app...",
    pt: "Repositório detectado. Abrindo o app...",
    es: "Repositorio detectado. Abriendo la app...",
} as const;

export const COULD_NOT_LOAD = {
    en: "Could not load right now",
    pt: "Não foi possível carregar agora",
    es: "No se pudo cargar ahora",
} as const;

export const NETWORK_FAILURE_RETRY = {
    en: "This repository has gitpagedocs, but there was a temporary network failure. Try again.",
    pt: "O repositório possui gitpagedocs, mas houve falha temporária de rede. Tente novamente.",
    es: "El repositorio tiene gitpagedocs, pero hubo un fallo temporal de red. Intenta de nuevo.",
} as const;

export const TRY_AGAIN = {
    en: "Try again",
    pt: "Tentar novamente",
    es: "Intentar de nuevo",
} as const;

export const SEARCH_OWNER_PLACEHOLDER = {
    en: "Owner (ex: Vidigal-code)",
    pt: "Usuário (ex: Vidigal-code)",
    es: "Usuario (ej: Vidigal-code)",
} as const;

export const SEARCH_REPO_PLACEHOLDER = {
    en: "Repository (ex: git-page-link-create)",
    pt: "Repositório (ex: git-page-link-create)",
    es: "Repositorio (ej: git-page-link-create)",
} as const;

export const SEARCH_BUTTON = {
    en: "Search",
    pt: "Buscar",
    es: "Buscar",
} as const;

export const LOADING_FALLBACK = {
    en: "Loading...",
    pt: "Carregando...",
    es: "Cargando...",
} as const;
