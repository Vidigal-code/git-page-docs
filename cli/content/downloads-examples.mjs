/**
 * Example downloads of the generated documentation: four files of different
 * formats (text, JSON, picture and archive) and the configuration that lists
 * them, written once in every format a configuration can have. One set per
 * language of the site.
 */

/** A 64 by 64 picture of a download arrow. */
const ICON_PNG = "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA2UlEQVR42u3bQQ7CIBBAUS7jyTy+h6g7N0YrqQwD80hcm/+ihYROa53rdn8cmT/t3yt78DCQ1cMvQewW34Wwa/xPCLvHf0WoEv8RoTRAtfg3BAAACgNUjX8hAAj+wrMFAAAAAAAAAAAAAAAAAAAAAFgLIGql/gWsFD/sL7BK/NBnwArxwx+C2eNDdoHM8WHbYNb40HNAxvjwg1C2eCfBWVdjWeKn3g1miJ9+OTo73u0wAADXAWYvAAAAALALeFfQm6IAAJgZMDFibsjkmNlB06NmiMtPk/f2PAHmTzPFSGPb4wAAAABJRU5ErkJggg==";
/** An archive with a README, a first configuration and a first page. */
const STARTER_ZIP = "UEsDBBQAAAAIAAAAIVzeyXO4RQAAAFgAAAAKAAAAUkVBRE1FLnR4dAsuSSwqSS1SyM4s4bJFAC6u5Py8tMx0vazi/DwFhUSFtMyi4hIFiGBpUWJJZn4eV0p+crF+Zl5KaoVebgpCUUFieioXAFBLAwQUAAAACAAAACFc6hrnHiwAAAAtAAAACwAAAGNvbmZpZy5qc29uq+ZSUFAqzixJVbJSqFZQykvMBbGUfCsVUvKTS3NT80oSSzLz85QUarlquQBQSwMEFAAAAAgAAAAhXJO4xRA1AAAAOAAAAA0AAABkb2NzL2luZGV4Lm1kU1YIT81Jzs9N5eIKycgsVgCikoxUhbTMouIShYLE9FSF/DSwSEp+cmlual5JYklmfp4eFwBQSwECFAAUAAAACAAAACFc3slzuEUAAABYAAAACgAAAAAAAAAAAAAApAEAAAAAUkVBRE1FLnR4dFBLAQIUABQAAAAIAAAAIVzqGuceLAAAAC0AAAALAAAAAAAAAAAAAACkAW0AAABjb25maWcuanNvblBLAQIUABQAAAAIAAAAIVyTuMUQNQAAADgAAAANAAAAAAAAAAAAAACkAcIAAABkb2NzL2luZGV4Lm1kUEsFBgAAAAADAAMArAAAACIBAAAAAA==";

const STARTER_CONFIG = `${JSON.stringify({ site: { name: "My documentation", defaultLanguage: "en" } }, null, 2)}\n`;

const FILE_NAMES = { notes: "getting-started.txt", config: "starter-config.json", picture: "download-icon.png", archive: "starter-kit.zip" };

const TEXT = {
  en: {
    title: "Files to download",
    description: "Four files of different formats. Each button saves its file with the name shown above it.",
    notes: {
      title: "First steps",
      description: "A short text with the three commands that start a documentation site.",
      content: "First steps\n===========\n\n1. npx @gitpagedocs/cli       creates the gitpagedocs folder\n2. Edit gitpagedocs/config.json  name the site and its languages\n3. Publish the repository      the site reads the files from it\n",
    },
    config: { title: "First configuration", description: "A small JSON file to start a configuration from." },
    picture: { title: "Download icon", description: "A 64 by 64 picture, to show that an image is saved and not opened." },
    archive: { title: "Starter kit", description: "A compressed folder with a README, a configuration and a first page.", label: "Download the kit" },
  },
  pt: {
    title: "Arquivos para baixar",
    description: "Quatro arquivos de formatos diferentes. Cada botão salva o seu arquivo com o nome mostrado acima dele.",
    notes: {
      title: "Primeiros passos",
      description: "Um texto curto com os três comandos que iniciam um site de documentação.",
      content: "Primeiros passos\n================\n\n1. npx @gitpagedocs/cli          cria a pasta gitpagedocs\n2. Edite gitpagedocs/config.json  dê nome ao site e aos idiomas\n3. Publique o repositório         o site lê os arquivos dele\n",
    },
    config: { title: "Primeira configuração", description: "Um pequeno arquivo JSON para começar uma configuração." },
    picture: { title: "Ícone de download", description: "Uma imagem de 64 por 64, para mostrar que uma imagem é salva e não aberta." },
    archive: { title: "Kit inicial", description: "Uma pasta compactada com um README, uma configuração e uma primeira página.", label: "Baixar o kit" },
  },
  es: {
    title: "Archivos para descargar",
    description: "Cuatro archivos de formatos diferentes. Cada botón guarda su archivo con el nombre que aparece encima.",
    notes: {
      title: "Primeros pasos",
      description: "Un texto corto con los tres comandos que inician un sitio de documentación.",
      content: "Primeros pasos\n==============\n\n1. npx @gitpagedocs/cli          crea la carpeta gitpagedocs\n2. Edita gitpagedocs/config.json  da nombre al sitio y a los idiomas\n3. Publica el repositorio         el sitio lee los archivos de él\n",
    },
    config: { title: "Primera configuración", description: "Un pequeño archivo JSON para empezar una configuración." },
    picture: { title: "Icono de descarga", description: "Una imagen de 64 por 64, para mostrar que una imagen se guarda y no se abre." },
    archive: { title: "Kit inicial", description: "Una carpeta comprimida con un README, una configuración y una primera página.", label: "Descargar el kit" },
  },
};

const BYTES_PER_KILOBYTE = 1024;

/** Size of a file as a reader expects it: bytes below one kilobyte, kilobytes with one decimal above. */
function sizeOf(content) {
  const bytes = Buffer.byteLength(content);
  return bytes < BYTES_PER_KILOBYTE ? `${bytes} B` : `${(bytes / BYTES_PER_KILOBYTE).toFixed(1)} KB`;
}

/** The files to download in one language of the site, by the part each plays in the example. */
function buildFiles(siteLanguage) {
  return {
    notes: TEXT[siteLanguage].notes.content,
    config: STARTER_CONFIG,
    picture: Buffer.from(ICON_PNG, "base64"),
    archive: Buffer.from(STARTER_ZIP, "base64"),
  };
}

function buildConfig(siteLanguage, files) {
  const text = TEXT[siteLanguage];
  const item = (part, extras = {}) => ({
    title: text[part].title, description: text[part].description, size: sizeOf(files[part]), file: FILE_NAMES[part], ...extras,
  });
  return {
    title: text.title,
    description: text.description,
    columns: 2,
    button: { icon: "FiDownload", iconVisible: true, width: "full" },
    items: [item("notes"), item("config"), item("picture"), item("archive", { button: { label: text.archive.label, icon: "FiPackage" } })],
  };
}

function escapeXml(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function xmlAttributes(values) {
  return Object.entries(values).map(([name, value]) => ` ${name}="${escapeXml(value)}"`).join("");
}

function xmlItem(item) {
  return [
    `  <item file="${escapeXml(item.file)}" size="${escapeXml(item.size)}">`,
    `    <title>${escapeXml(item.title)}</title>`,
    `    <description>${escapeXml(item.description)}</description>`,
    ...(item.button ? [`    <button${xmlAttributes(item.button)}/>`] : []),
    "  </item>",
  ];
}

/** Writers of a configuration, by the format of its file. */
const CONFIG_WRITERS = {
  json: (config) => `${JSON.stringify(config, null, 2)}\n`,
  "config.js": (config) => `export default ${JSON.stringify(config, null, 2)};\n`,
  "config.ts": (config) => `const config = ${JSON.stringify(config, null, 2)};\n\nexport default config;\n`,
  xml: (config) => [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<downloads columns="${config.columns}">`,
    `  <title>${escapeXml(config.title)}</title>`,
    `  <description>${escapeXml(config.description)}</description>`,
    `  <button${xmlAttributes(config.button)}/>`,
    ...config.items.flatMap(xmlItem),
    "</downloads>",
    "",
  ].join("\n"),
};

/** Formats a downloads configuration can be written in, in the order of the example routes. */
export const DOWNLOADS_CONFIG_FORMATS = Object.keys(CONFIG_WRITERS);

/** Name of the example configuration of one format. */
export function downloadsConfigFileName(format) {
  return `downloads.${format}`;
}

/** Title and description of the example, in one language of the site. */
export function downloadsExampleText(siteLanguage) {
  const { title, description } = TEXT[siteLanguage];
  return { title, description };
}

function buildLanguageFiles(siteLanguage) {
  const files = buildFiles(siteLanguage);
  const config = buildConfig(siteLanguage, files);
  return Object.fromEntries([
    ...Object.entries(files).map(([part, content]) => [FILE_NAMES[part], content]),
    ...DOWNLOADS_CONFIG_FORMATS.map((format) => [downloadsConfigFileName(format), CONFIG_WRITERS[format](config)]),
  ]);
}

/** Example files per language of the site: `{ en: { "downloads.json": "...", "starter-kit.zip": <bytes> } }`. */
export const DOWNLOADS_EXAMPLES = Object.fromEntries(Object.keys(TEXT).map((siteLanguage) => [siteLanguage, buildLanguageFiles(siteLanguage)]));
