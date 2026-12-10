export default {
  "title": "Soma de 1 a n em JavaScript",
  "description": "Lê um número e soma todos os números de 1 até ele. Execute, altere ou acompanhe linha por linha.",
  "file": "code-sum.js",
  "input": "3\n",
  "output": "6\n",
  "debug": {
    "breakpoints": [
      6
    ],
    "steps": [
      {
        "line": 1,
        "variables": {},
        "note": "O programa lê o número n da entrada."
      },
      {
        "line": 2,
        "variables": {
          "n": 3
        },
        "note": "O total começa em zero."
      },
      {
        "line": 3,
        "variables": {
          "n": 3,
          "total": 0,
          "i": 1
        },
        "note": "O laço assume i = 1."
      },
      {
        "line": 4,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 1
        },
        "note": "1 é somado: o total agora é 1."
      },
      {
        "line": 3,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 2
        },
        "note": "O laço assume i = 2."
      },
      {
        "line": 4,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 2
        },
        "note": "2 é somado: o total agora é 3."
      },
      {
        "line": 3,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 3
        },
        "note": "O laço assume i = 3."
      },
      {
        "line": 4,
        "variables": {
          "n": 3,
          "total": 6,
          "i": 3
        },
        "note": "3 é somado: o total agora é 6."
      },
      {
        "line": 6,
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
