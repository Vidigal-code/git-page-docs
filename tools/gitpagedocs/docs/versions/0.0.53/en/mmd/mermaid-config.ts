type StepStatus = "active" | "success" | "failure" | "warning";

interface ScenarioStep {
  title?: string;
  description?: string;
  /** Node ids as written in the diagram. */
  nodes?: string[];
  /** Connections written as "from->to". */
  edges?: string[];
  /** CSS selectors inside the rendered diagram, for diagram types without node ids. */
  selectors?: string[];
  status?: StepStatus;
  durationMs?: number;
}

interface Scenario {
  id: string;
  title: string;
  description?: string;
  outcome?: "success" | "failure" | "neutral";
  steps: ScenarioStep[];
}

interface MermaidScenarioConfig {
  title?: string;
  description?: string;
  /** A .mmd file beside this one, or `source` with the diagram text. */
  diagram?: string;
  source?: string;
  playback?: { stepDurationMs?: number; speeds?: number[]; defaultSpeed?: number; autoPlay?: boolean; loop?: boolean };
  scenarios?: Scenario[];
  /** Information of a node, by its id: its mark in the diagram opens a panel with it. */
  details?: Record<string, string | { title?: string; text: string }>;
}

const config: MermaidScenarioConfig = {
  "title": "Sign-in flow",
  "description": "Credentials, account state and session, with the outcomes a user can reach.",
  "diagram": "mermaid-login.mmd",
  "playback": {
    "stepDurationMs": 1500,
    "speeds": [
      0.5,
      1,
      1.5,
      2
    ],
    "defaultSpeed": 1,
    "autoPlay": false,
    "loop": false
  },
  "scenarios": [
    {
      "id": "success",
      "title": "Valid sign-in",
      "description": "Correct credentials on an active account.",
      "outcome": "success",
      "steps": [
        {
          "title": "Form",
          "description": "The user sends e-mail and password.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validation",
          "description": "The service compares the credentials.",
          "nodes": [
            "validate"
          ],
          "edges": [
            "form->validate"
          ],
          "status": "active"
        },
        {
          "title": "Valid",
          "description": "The credentials match.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "success"
        },
        {
          "title": "Account state",
          "description": "The account is active.",
          "nodes": [
            "locked"
          ],
          "edges": [
            "valid->locked"
          ],
          "status": "success"
        },
        {
          "title": "Session",
          "description": "A session is created.",
          "nodes": [
            "session"
          ],
          "edges": [
            "locked->session"
          ],
          "status": "success"
        },
        {
          "title": "Home",
          "description": "The user reaches the home page.",
          "nodes": [
            "home"
          ],
          "edges": [
            "session->home"
          ],
          "status": "success",
          "durationMs": 2400
        }
      ]
    },
    {
      "id": "wrong",
      "title": "Wrong password",
      "description": "The attempt is counted and the form is shown again.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Form",
          "description": "The user sends e-mail and password.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validation",
          "description": "The service compares the credentials.",
          "nodes": [
            "validate"
          ],
          "edges": [
            "form->validate"
          ],
          "status": "active"
        },
        {
          "title": "Invalid",
          "description": "The password does not match.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "warning"
        },
        {
          "title": "Attempts",
          "description": "The failed attempt is counted.",
          "nodes": [
            "attempts"
          ],
          "edges": [
            "valid->attempts"
          ],
          "status": "warning"
        },
        {
          "title": "Below the limit",
          "description": "The user may try again.",
          "nodes": [
            "limit"
          ],
          "edges": [
            "attempts->limit"
          ],
          "status": "active"
        },
        {
          "title": "Error",
          "description": "The form shows the error message.",
          "nodes": [
            "error"
          ],
          "edges": [
            "limit->error",
            "error->form"
          ],
          "status": "failure",
          "durationMs": 2400
        }
      ]
    },
    {
      "id": "locked",
      "title": "Account locked",
      "description": "Too many failed attempts lock the account.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Form",
          "description": "The user sends e-mail and password.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validation",
          "description": "The service compares the credentials.",
          "nodes": [
            "validate"
          ],
          "edges": [
            "form->validate"
          ],
          "status": "active"
        },
        {
          "title": "Invalid",
          "description": "The password does not match.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "warning"
        },
        {
          "title": "Attempts",
          "description": "The failed attempt is counted.",
          "nodes": [
            "attempts"
          ],
          "edges": [
            "valid->attempts"
          ],
          "status": "warning"
        },
        {
          "title": "Limit reached",
          "description": "This was the last allowed attempt.",
          "nodes": [
            "limit"
          ],
          "edges": [
            "attempts->limit"
          ],
          "status": "failure"
        },
        {
          "title": "Lock",
          "description": "The account is locked.",
          "nodes": [
            "lock"
          ],
          "edges": [
            "limit->lock"
          ],
          "status": "failure"
        },
        {
          "title": "Notice",
          "description": "The user is told how to unlock the account.",
          "nodes": [
            "notice"
          ],
          "edges": [
            "lock->notice"
          ],
          "status": "failure",
          "durationMs": 2400
        }
      ]
    }
  ]
};

export default config;
