// Diagram written inline (`source`) with three scenarios. The file is read as data: only the
// literal of `export default` is used, so it cannot run code in the reader's browser.
export default {
  "title": "Delivery pipeline",
  "description": "A change travels from the commit to production; a failed stage stops or reverts it.",
  "source": "flowchart LR\n  commit([\"Commit\"]) --> build[\"Build\"]\n  build --> test[\"Tests\"]\n  test --> staging[\"Deploy to staging\"]\n  test --> fix[\"Fix and commit again\"]\n  staging --> check{\"Health check\"}\n  check --> production([\"Deploy to production\"])\n  check --> rollback[\"Roll back\"]\n  fix --> commit",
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
      "title": "Everything passes",
      "description": "Every stage succeeds and the change reaches production.",
      "outcome": "success",
      "steps": [
        {
          "title": "Commit",
          "description": "A change is pushed to the main branch.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "The project compiles.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Tests",
          "description": "The whole suite passes.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "success"
        },
        {
          "title": "Staging",
          "description": "The build is deployed to staging.",
          "nodes": [
            "staging"
          ],
          "edges": [
            "test->staging"
          ],
          "status": "success"
        },
        {
          "title": "Health check",
          "description": "Staging answers correctly.",
          "nodes": [
            "check"
          ],
          "edges": [
            "staging->check"
          ],
          "status": "success"
        },
        {
          "title": "Production",
          "description": "The same build goes live.",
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
      "title": "Tests fail",
      "description": "The pipeline stops before any deploy.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Commit",
          "description": "A change is pushed to the main branch.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "The project compiles.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Tests",
          "description": "A test fails.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "failure"
        },
        {
          "title": "Fix",
          "description": "The author fixes the code and starts again.",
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
      "title": "Health check fails",
      "description": "Staging is unhealthy, so the release is rolled back.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Commit",
          "description": "A change is pushed to the main branch.",
          "nodes": [
            "commit"
          ],
          "status": "active"
        },
        {
          "title": "Build",
          "description": "The project compiles.",
          "nodes": [
            "build"
          ],
          "edges": [
            "commit->build"
          ],
          "status": "success"
        },
        {
          "title": "Tests",
          "description": "The whole suite passes.",
          "nodes": [
            "test"
          ],
          "edges": [
            "build->test"
          ],
          "status": "success"
        },
        {
          "title": "Staging",
          "description": "The build is deployed to staging.",
          "nodes": [
            "staging"
          ],
          "edges": [
            "test->staging"
          ],
          "status": "success"
        },
        {
          "title": "Health check",
          "description": "Staging returns errors.",
          "nodes": [
            "check"
          ],
          "edges": [
            "staging->check"
          ],
          "status": "failure"
        },
        {
          "title": "Rollback",
          "description": "Staging returns to the previous release.",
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
