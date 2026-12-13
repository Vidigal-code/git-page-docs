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
  "title": "Flujo de acceso",
  "description": "Credenciales, estado de la cuenta y sesión, con los resultados que puede alcanzar un usuario.",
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
      "title": "Acceso válido",
      "description": "Credenciales correctas en una cuenta activa.",
      "outcome": "success",
      "steps": [
        {
          "title": "Formulario",
          "description": "El usuario envía correo y contraseña.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validación",
          "description": "El servicio compara las credenciales.",
          "nodes": [
            "validate"
          ],
          "edges": [
            "form->validate"
          ],
          "status": "active"
        },
        {
          "title": "Válidas",
          "description": "Las credenciales coinciden.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "success"
        },
        {
          "title": "Estado de la cuenta",
          "description": "La cuenta está activa.",
          "nodes": [
            "locked"
          ],
          "edges": [
            "valid->locked"
          ],
          "status": "success"
        },
        {
          "title": "Sesión",
          "description": "Se crea una sesión.",
          "nodes": [
            "session"
          ],
          "edges": [
            "locked->session"
          ],
          "status": "success"
        },
        {
          "title": "Inicio",
          "description": "El usuario llega a la página de inicio.",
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
      "title": "Contraseña incorrecta",
      "description": "El intento se cuenta y el formulario se muestra de nuevo.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Formulario",
          "description": "El usuario envía correo y contraseña.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validación",
          "description": "El servicio compara las credenciales.",
          "nodes": [
            "validate"
          ],
          "edges": [
            "form->validate"
          ],
          "status": "active"
        },
        {
          "title": "Inválidas",
          "description": "La contraseña no coincide.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "warning"
        },
        {
          "title": "Intentos",
          "description": "Se cuenta el intento fallido.",
          "nodes": [
            "attempts"
          ],
          "edges": [
            "valid->attempts"
          ],
          "status": "warning"
        },
        {
          "title": "Bajo el límite",
          "description": "El usuario puede intentarlo de nuevo.",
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
          "description": "El formulario muestra el mensaje de error.",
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
      "title": "Cuenta bloqueada",
      "description": "Demasiados intentos fallidos bloquean la cuenta.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Formulario",
          "description": "El usuario envía correo y contraseña.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validación",
          "description": "El servicio compara las credenciales.",
          "nodes": [
            "validate"
          ],
          "edges": [
            "form->validate"
          ],
          "status": "active"
        },
        {
          "title": "Inválidas",
          "description": "La contraseña no coincide.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "warning"
        },
        {
          "title": "Intentos",
          "description": "Se cuenta el intento fallido.",
          "nodes": [
            "attempts"
          ],
          "edges": [
            "valid->attempts"
          ],
          "status": "warning"
        },
        {
          "title": "Límite alcanzado",
          "description": "Era el último intento permitido.",
          "nodes": [
            "limit"
          ],
          "edges": [
            "attempts->limit"
          ],
          "status": "failure"
        },
        {
          "title": "Bloqueo",
          "description": "La cuenta se bloquea.",
          "nodes": [
            "lock"
          ],
          "edges": [
            "limit->lock"
          ],
          "status": "failure"
        },
        {
          "title": "Aviso",
          "description": "Se informa al usuario de cómo desbloquear la cuenta.",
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
