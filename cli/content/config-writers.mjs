/** Writers shared by the example configurations a container reads in four formats: `.json`, `.config.js`, `.config.ts` and `.xml`. */

export function escapeXml(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function xmlAttributes(values) {
  return Object.entries(values).map(([name, value]) => ` ${name}="${escapeXml(value)}"`).join("");
}

/**
 * Writers of a configuration, by the format of its file. `toXmlLines` gives the
 * lines of the XML document that says the same as the object.
 */
export function createConfigWriters(toXmlLines) {
  return {
    json: (config) => `${JSON.stringify(config, null, 2)}\n`,
    "config.js": (config) => `export default ${JSON.stringify(config, null, 2)};\n`,
    "config.ts": (config) => `const config = ${JSON.stringify(config, null, 2)};\n\nexport default config;\n`,
    xml: (config) => ['<?xml version="1.0" encoding="UTF-8"?>', ...toXmlLines(config), ""].join("\n"),
  };
}
