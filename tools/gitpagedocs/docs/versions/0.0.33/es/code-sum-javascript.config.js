export default {
  "title": "Suma de 1 a n en JavaScript",
  "description": "Lee un número y suma todos los números desde 1 hasta él. Ejecútalo, cámbialo o síguelo línea por línea.",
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
        "note": "El programa lee el número n de la entrada."
      },
      {
        "line": 2,
        "variables": {
          "n": 3
        },
        "note": "El total empieza en cero."
      },
      {
        "line": 3,
        "variables": {
          "n": 3,
          "total": 0,
          "i": 1
        },
        "note": "El bucle toma i = 1."
      },
      {
        "line": 4,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 1
        },
        "note": "Se suma 1: el total ahora es 1."
      },
      {
        "line": 3,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 2
        },
        "note": "El bucle toma i = 2."
      },
      {
        "line": 4,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 2
        },
        "note": "Se suma 2: el total ahora es 3."
      },
      {
        "line": 3,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 3
        },
        "note": "El bucle toma i = 3."
      },
      {
        "line": 4,
        "variables": {
          "n": 3,
          "total": 6,
          "i": 3
        },
        "note": "Se suma 3: el total ahora es 6."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 6
        },
        "note": "El bucle terminó. Se imprime el total.",
        "output": "6\n"
      }
    ]
  }
};
