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
  "title": "Fluxo de acesso",
  "description": "Credenciais, estado da conta e sessão, com os resultados que o usuário pode alcançar.",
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
      "title": "Acesso válido",
      "description": "Credenciais corretas em uma conta ativa.",
      "outcome": "success",
      "steps": [
        {
          "title": "Formulário",
          "description": "O usuário envia e-mail e senha.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validação",
          "description": "O serviço compara as credenciais.",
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
          "description": "As credenciais conferem.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "success"
        },
        {
          "title": "Estado da conta",
          "description": "A conta está ativa.",
          "nodes": [
            "locked"
          ],
          "edges": [
            "valid->locked"
          ],
          "status": "success"
        },
        {
          "title": "Sessão",
          "description": "Uma sessão é criada.",
          "nodes": [
            "session"
          ],
          "edges": [
            "locked->session"
          ],
          "status": "success"
        },
        {
          "title": "Início",
          "description": "O usuário chega à página inicial.",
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
      "title": "Senha incorreta",
      "description": "A tentativa é contada e o formulário é exibido novamente.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Formulário",
          "description": "O usuário envia e-mail e senha.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validação",
          "description": "O serviço compara as credenciais.",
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
          "description": "A senha não confere.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "warning"
        },
        {
          "title": "Tentativas",
          "description": "A tentativa com falha é contada.",
          "nodes": [
            "attempts"
          ],
          "edges": [
            "valid->attempts"
          ],
          "status": "warning"
        },
        {
          "title": "Abaixo do limite",
          "description": "O usuário pode tentar novamente.",
          "nodes": [
            "limit"
          ],
          "edges": [
            "attempts->limit"
          ],
          "status": "active"
        },
        {
          "title": "Erro",
          "description": "O formulário exibe a mensagem de erro.",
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
      "title": "Conta bloqueada",
      "description": "Tentativas com falha em excesso bloqueiam a conta.",
      "outcome": "failure",
      "steps": [
        {
          "title": "Formulário",
          "description": "O usuário envia e-mail e senha.",
          "nodes": [
            "form"
          ],
          "status": "active"
        },
        {
          "title": "Validação",
          "description": "O serviço compara as credenciais.",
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
          "description": "A senha não confere.",
          "nodes": [
            "valid"
          ],
          "edges": [
            "validate->valid"
          ],
          "status": "warning"
        },
        {
          "title": "Tentativas",
          "description": "A tentativa com falha é contada.",
          "nodes": [
            "attempts"
          ],
          "edges": [
            "valid->attempts"
          ],
          "status": "warning"
        },
        {
          "title": "Limite atingido",
          "description": "Esta era a última tentativa permitida.",
          "nodes": [
            "limit"
          ],
          "edges": [
            "attempts->limit"
          ],
          "status": "failure"
        },
        {
          "title": "Bloqueio",
          "description": "A conta é bloqueada.",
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
          "description": "O usuário é informado de como desbloquear a conta.",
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
