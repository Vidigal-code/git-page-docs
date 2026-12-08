// Diagram written inline (`source`) with three scenarios. The file is read as data: only the
// literal of `export default` is used, so it cannot run code in the reader's browser.
export default {
  "title": "Pipeline de entrega",
  "description": "Un cambio va del commit a producción; una etapa fallida lo detiene o lo revierte.",
  "source": "flowchart LR\n  commit([\"Commit\"]) --> build[\"Build\"]\n  build --> test[\"Pruebas\"]\n  test --> staging[\"Desplegar en preproducción\"]\n  test --> fix[\"Corregir y enviar de nuevo\"]\n  staging --> check{\"Comprobación de salud\"}\n  check --> production([\"Desplegar en producción\"])\n  check --> rollback[\"Revertir\"]\n  fix --> commit",
  "playback": {
    "stepDurationMs": 1200,
    "speeds": [
      0.5,
      1,
      2,
      4
    ],
    "defaultSpeed": 1,
    "autoPlay": false,
    "loop": true
  },
  "scenarios": [
    {
      "id": "green",
      "title": "Todo pasa",
      "description": "Todas las etapas tienen éxito y el cambio llega a producción.",
      "outcome": "success",
      "steps": [
        {
          "title": "Commit",
          "description": "Se envía un cambio a la rama principal.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "El proyecto compila.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Pruebas",
          "description": "Toda la suite pasa.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "success"
        },
        {
          "title": "Preproducción",
          "description": "El build se despliega en preproducción.",
          "nodes": [
            "staging"
          ],
          "edges": [
            "test->staging"
          ],
          "status": "success"
        },
        {
          "title": "Comprobación de salud",
          "description": "Preproducción responde correctamente.",
          "nodes": [
            "check"
          ],
          "edges": [
            "staging->check"
          ],
          "status": "success"
        },
        {
          "title": "Producción",
          "description": "El mismo build pasa a producción.",
          "nodes": [
            "production"
          ],
          "edges": [
            "check->production"
          ],
          "status": "success",
          "durationMs": 2400
        }
      ]
    },
    {
      "id": "tests",
      "title": "Las pruebas fallan",
      "description": "El pipeline se detiene antes de cualquier despliegue.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Commit",
          "description": "Se envía un cambio a la rama principal.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "El proyecto compila.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Pruebas",
          "description": "Una prueba falla.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "failure"
        },
        {
          "title": "Corrección",
          "description": "El autor corrige el código y vuelve a empezar.",
          "nodes": [
            "fix"
          ],
          "edges": [
            "test->fix",
            "fix->commit"
          ],
          "status": "warning",
          "durationMs": 2400
        }
      ]
    },
    {
      "id": "rollback",
      "title": "La comprobación de salud falla",
      "description": "Preproducción está inestable, así que la versión se revierte.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Commit",
          "description": "Se envía un cambio a la rama principal.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "El proyecto compila.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Pruebas",
          "description": "Toda la suite pasa.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "success"
        },
        {
          "title": "Preproducción",
          "description": "El build se despliega en preproducción.",
          "nodes": [
            "staging"
          ],
          "edges": [
            "test->staging"
          ],
          "status": "success"
        },
        {
          "title": "Comprobación de salud",
          "description": "Preproducción devuelve errores.",
          "nodes": [
            "check"
          ],
          "edges": [
            "staging->check"
          ],
          "status": "failure"
        },
        {
          "title": "Reversión",
          "description": "Preproducción vuelve a la versión anterior.",
          "nodes": [
            "rollback"
          ],
          "edges": [
            "check->rollback"
          ],
          "status": "warning",
          "durationMs": 2400
        }
      ]
    }
  ]
};
