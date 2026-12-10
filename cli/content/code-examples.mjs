/**
 * Example programs of the generated documentation: the same small program in
 * nine languages, each with its input, its output and the steps the debugger
 * of the code container follows. One source file and one `.json` configuration
 * per programming language, in every language of the site.
 */

const INPUT = "3\n";
const OUTPUT = "6\n";

/**
 * The program in each language, and the line of each moment of it: reading the
 * number, starting the total, testing the loop, adding and printing.
 */
const PROGRAMS = {
  java: {
    extension: "java",
    main: "main",
    lines: { read: 6, start: 7, loop: 8, add: 9, print: 11 },
    source: `import java.util.Scanner;

class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int total = 0;
        for (int i = 1; i <= n; i++) {
            total += i;
        }
        System.out.println(total);
    }
}
`,
  },
  rust: {
    extension: "rs",
    main: "main",
    lines: { read: 6, start: 7, loop: 8, add: 9, print: 11 },
    source: `use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).expect("a number");
    let n: u32 = line.trim().parse().expect("a number");
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    println!("{total}");
}
`,
  },
  python: {
    extension: "py",
    lines: { read: 1, start: 2, loop: 3, add: 4, print: 5 },
    source: `n = int(input())
total = 0
for i in range(1, n + 1):
    total += i
print(total)
`,
  },
  csharp: {
    extension: "cs",
    main: "Main",
    lines: { read: 7, start: 8, loop: 9, add: 11, print: 13 },
    source: `using System;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()!);
        int total = 0;
        for (int i = 1; i <= n; i++)
        {
            total += i;
        }
        Console.WriteLine(total);
    }
}
`,
  },
  cpp: {
    extension: "cpp",
    main: "main",
    lines: { read: 5, start: 6, loop: 7, add: 8, print: 10 },
    source: `#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    std::cout << total << std::endl;
    return 0;
}
`,
  },
  typescript: {
    extension: "ts",
    lines: { read: 3, start: 4, loop: 5, add: 6, print: 8 },
    source: `import { readFileSync } from "node:fs";

const n: number = Number(readFileSync(0, "utf8").trim());
let total = 0;
for (let i = 1; i <= n; i++) {
  total += i;
}
console.log(total);
`,
  },
  javascript: {
    extension: "js",
    lines: { read: 1, start: 2, loop: 3, add: 4, print: 6 },
    source: `const n = Number(readLine());
let total = 0;
for (let i = 1; i <= n; i++) {
  total += i;
}
console.log(total);
`,
  },
  go: {
    extension: "go",
    main: "main",
    lines: { read: 7, start: 8, loop: 9, add: 10, print: 12 },
    source: `package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	total := 0
	for i := 1; i <= n; i++ {
		total += i
	}
	fmt.Println(total)
}
`,
  },
  c: {
    extension: "c",
    main: "main",
    lines: { read: 5, start: 6, loop: 7, add: 8, print: 10 },
    source: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    printf("%d\n", total);
    return 0;
}
`,
  },
};

/** Programming languages of the examples, in the order of their routes. */
export const CODE_EXAMPLE_LANGUAGES = Object.keys(PROGRAMS);

/** The examples show every format a configuration can be written in; the ones not listed are `.json`. */
const CONFIG_FORMATS = { java: "xml", javascript: "config.js", typescript: "config.ts" };

function escapeXml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("\n", "&#10;");
}

function xmlStep(step) {
  const lines = [
    ...Object.entries(step.variables).map(([name, value]) => `      <variable name="${escapeXml(name)}">${escapeXml(JSON.stringify(value))}</variable>`),
    ...(step.stack ?? []).map((frame) => `      <frame>${escapeXml(frame)}</frame>`),
    ...(step.output ? [`      <output>${escapeXml(step.output)}</output>`] : []),
    `      <note>${escapeXml(step.note)}</note>`,
  ];
  return [`    <step line="${step.line}">`, ...lines, "    </step>"];
}

/** Writers of a configuration, by the format of its file. */
const CONFIG_WRITERS = {
  json: (config) => `${JSON.stringify(config, null, 2)}\n`,
  "config.js": (config) => `export default ${JSON.stringify(config, null, 2)};\n`,
  "config.ts": (config) => `const config = ${JSON.stringify(config, null, 2)};\n\nexport default config;\n`,
  xml: (config) => [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<code>",
    ...["title", "description", "file", "input", "output"].map((key) => `  <${key}>${escapeXml(config[key])}</${key}>`),
    "  <debug>",
    ...config.debug.breakpoints.map((line) => `    <breakpoint line="${line}"/>`),
    ...config.debug.steps.flatMap(xmlStep),
    "  </debug>",
    "</code>",
    "",
  ].join("\n"),
};

const NAMES = { java: "Java", rust: "Rust", python: "Python", csharp: "C#", cpp: "C++", typescript: "TypeScript", javascript: "JavaScript", go: "Go", c: "C" };

const TEXT = {
  en: {
    title: (name) => `Sum from 1 to n in ${name}`,
    description: "Reads a number and adds every number from 1 up to it. Run it, change it, or follow it line by line.",
    read: "The program reads the number n from its input.",
    start: "The total starts at zero.",
    loop: (i) => `The loop takes i = ${i}.`,
    add: (i, total) => `${i} is added: the total is now ${total}.`,
    print: "The loop is over. The total is printed.",
  },
  pt: {
    title: (name) => `Soma de 1 a n em ${name}`,
    description: "Lê um número e soma todos os números de 1 até ele. Execute, altere ou acompanhe linha por linha.",
    read: "O programa lê o número n da entrada.",
    start: "O total começa em zero.",
    loop: (i) => `O laço assume i = ${i}.`,
    add: (i, total) => `${i} é somado: o total agora é ${total}.`,
    print: "O laço terminou. O total é impresso.",
  },
  es: {
    title: (name) => `Suma de 1 a n en ${name}`,
    description: "Lee un número y suma todos los números desde 1 hasta él. Ejecútalo, cámbialo o síguelo línea por línea.",
    read: "El programa lee el número n de la entrada.",
    start: "El total empieza en cero.",
    loop: (i) => `El bucle toma i = ${i}.`,
    add: (i, total) => `Se suma ${i}: el total ahora es ${total}.`,
    print: "El bucle terminó. Se imprime el total.",
  },
};

/** Name of the source file of one programming language. */
export function codeSourceFileName(language) {
  return `code-sum.${PROGRAMS[language].extension}`;
}

/** Name of the configuration file of one programming language. */
export function codeConfigFileName(language) {
  return `code-sum-${language}.${CONFIG_FORMATS[language] ?? "json"}`;
}

/** Title and description of the example of one programming language, in one language of the site. */
export function codeExampleText(language, siteLanguage) {
  const text = TEXT[siteLanguage];
  return { title: text.title(NAMES[language]), description: text.description };
}

/** The steps of the program for the input 3: one per line it runs, with the variables it holds there. */
function buildSteps(program, text) {
  const { lines, main } = program;
  const n = Number(INPUT);
  const at = (line, variables, note, output) => ({ line, variables, ...(main ? { stack: [main] } : {}), note, ...(output ? { output } : {}) });
  const steps = [at(lines.read, {}, text.read), at(lines.start, { n }, text.start)];
  let total = 0;
  for (let i = 1; i <= n; i += 1) {
    steps.push(at(lines.loop, { n, total, i }, text.loop(i)));
    total += i;
    steps.push(at(lines.add, { n, total, i }, text.add(i, total)));
  }
  steps.push(at(lines.print, { n, total }, text.print, OUTPUT));
  return steps;
}

function buildConfig(language, siteLanguage) {
  const program = PROGRAMS[language];
  const config = {
    ...codeExampleText(language, siteLanguage),
    file: codeSourceFileName(language),
    input: INPUT,
    output: OUTPUT,
    debug: { breakpoints: [program.lines.print], steps: buildSteps(program, TEXT[siteLanguage]) },
  };
  return CONFIG_WRITERS[CONFIG_FORMATS[language] ?? "json"](config);
}

function buildLanguageFiles(siteLanguage) {
  return Object.fromEntries(CODE_EXAMPLE_LANGUAGES.flatMap((language) => [
    [codeSourceFileName(language), PROGRAMS[language].source],
    [codeConfigFileName(language), buildConfig(language, siteLanguage)],
  ]));
}

/** Example files per language of the site: `{ en: { "code-sum.py": "...", "code-sum-python.json": "..." } }`. */
export const CODE_EXAMPLES = Object.fromEntries(Object.keys(TEXT).map((siteLanguage) => [siteLanguage, buildLanguageFiles(siteLanguage)]));
