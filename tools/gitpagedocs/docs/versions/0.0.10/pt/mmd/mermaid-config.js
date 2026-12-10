// Diagram written inline (`source`) with three scenarios. The file is read as data: only the
// literal of `export default` is used, so it cannot run code in the reader's browser.
export default {
  "title": "Pipeline de entrega",
  "description": "Uma alteração vai do commit à produção; uma etapa com falha a interrompe ou reverte.",
  "source": "flowchart LR\n  commit([\"Commit\"]) --> build[\"Build\"]\n  build --> test[\"Testes\"]\n  test --> staging[\"Publicar em homologação\"]\n  test --> fix[\"Corrigir e enviar de novo\"]\n  staging --> check{\"Verificação de saúde\"}\n  check --> production([\"Publicar em produção\"])\n  check --> rollback[\"Reverter\"]\n  fix --> commit",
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
      "title": "Tudo passa",
      "description": "Todas as etapas têm sucesso e a alteração chega à produção.",
      "outcome": "success",
      "steps": [
        {
          "title": "Commit",
          "description": "Uma alteração é enviada ao branch principal.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "O projeto compila.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Testes",
          "description": "Toda a suíte passa.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "success"
        },
        {
          "title": "Homologação",
          "description": "O build é publicado em homologação.",
          "nodes": [
            "staging"
          ],
          "edges": [
            "test->staging"
          ],
          "status": "success"
        },
        {
          "title": "Verificação de saúde",
          "description": "A homologação responde corretamente.",
          "nodes": [
            "check"
          ],
          "edges": [
            "staging->check"
          ],
          "status": "success"
        },
        {
          "title": "Produção",
          "description": "O mesmo build entra em produção.",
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
      "title": "Testes falham",
      "description": "O pipeline para antes de qualquer publicação.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Commit",
          "description": "Uma alteração é enviada ao branch principal.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "O projeto compila.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Testes",
          "description": "Um teste falha.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "failure"
        },
        {
          "title": "Correção",
          "description": "O autor corrige o código e recomeça.",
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
      "title": "Verificação de saúde falha",
      "description": "A homologação está instável, então a versão é revertida.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Commit",
          "description": "Uma alteração é enviada ao branch principal.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "O projeto compila.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Testes",
          "description": "Toda a suíte passa.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "success"
        },
        {
          "title": "Homologação",
          "description": "O build é publicado em homologação.",
          "nodes": [
            "staging"
          ],
          "edges": [
            "test->staging"
          ],
          "status": "success"
        },
        {
          "title": "Verificação de saúde",
          "description": "A homologação retorna erros.",
          "nodes": [
            "check"
          ],
          "edges": [
            "staging->check"
          ],
          "status": "failure"
        },
        {
          "title": "Reversão",
          "description": "A homologação volta à versão anterior.",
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
