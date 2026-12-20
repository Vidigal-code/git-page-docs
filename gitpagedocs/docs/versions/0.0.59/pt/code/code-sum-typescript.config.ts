const config = {
  "title": "Soma de 1 a n em TypeScript",
  "description": "Lê um número e soma todos os números de 1 até ele. Execute, altere ou acompanhe linha por linha.",
  "file": "code-sum.ts",
  "input": "3\n",
  "output": "6\n",
  "debug": {
    "breakpoints": [
      8
    ],
    "steps": [
      {
        "line": 3,
        "variables": {},
        "note": "O programa lê o número n da entrada."
      },
      {
        "line": 4,
        "variables": {
          "n": 3
        },
        "note": "O total começa em zero."
      },
      {
        "line": 5,
        "variables": {
          "n": 3,
          "total": 0,
          "i": 1
        },
        "note": "O laço assume i = 1."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 1
        },
        "note": "1 é somado: o total agora é 1."
      },
      {
        "line": 5,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 2
        },
        "note": "O laço assume i = 2."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 2
        },
        "note": "2 é somado: o total agora é 3."
      },
      {
        "line": 5,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 3
        },
        "note": "O laço assume i = 3."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 6,
          "i": 3
        },
        "note": "3 é somado: o total agora é 6."
      },
      {
        "line": 8,
        "variables": {
          "n": 3,
          "total": 6
        },
        "note": "O laço terminou. O total é impresso.",
        "output": "6\n"
      }
    ]
  }
};

export default config;
