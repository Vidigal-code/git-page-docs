const config = {
  "title": "Sum from 1 to n in TypeScript",
  "description": "Reads a number and adds every number from 1 up to it. Run it, change it, or follow it line by line.",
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
        "note": "The program reads the number n from its input."
      },
      {
        "line": 4,
        "variables": {
          "n": 3
        },
        "note": "The total starts at zero."
      },
      {
        "line": 5,
        "variables": {
          "n": 3,
          "total": 0,
          "i": 1
        },
        "note": "The loop takes i = 1."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 1
        },
        "note": "1 is added: the total is now 1."
      },
      {
        "line": 5,
        "variables": {
          "n": 3,
          "total": 1,
          "i": 2
        },
        "note": "The loop takes i = 2."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 2
        },
        "note": "2 is added: the total is now 3."
      },
      {
        "line": 5,
        "variables": {
          "n": 3,
          "total": 3,
          "i": 3
        },
        "note": "The loop takes i = 3."
      },
      {
        "line": 6,
        "variables": {
          "n": 3,
          "total": 6,
          "i": 3
        },
        "note": "3 is added: the total is now 6."
      },
      {
        "line": 8,
        "variables": {
          "n": 3,
          "total": 6
        },
        "note": "The loop is over. The total is printed.",
        "output": "6\n"
      }
    ]
  }
};

export default config;
