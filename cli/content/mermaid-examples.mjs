/**
 * Example diagrams of the generated documentation: one plain `.mmd` file and
 * three scenario configurations (`.json`, `.js` and `.ts`) per language.
 */

export const MERMAID_DIAGRAM_FILENAME = "mermaid.mmd";
export const MERMAID_CONFIG_FILENAMES = { json: "mermaid-config.json", js: "mermaid-config.js", ts: "mermaid-config.ts" };
const CHECKOUT_DIAGRAM_FILENAME = "mermaid-checkout.mmd";
const LOGIN_DIAGRAM_FILENAME = "mermaid-login.mmd";

const TEXT = {
  en: {
    publish: {
      write: "Write Markdown, HTML and diagrams", generate: "Run gitpagedocs", config: "config.json and version folders",
      push: "Push to GitHub", action: "GitHub Actions builds the site", pages: "GitHub Pages serves the documentation",
      reader: "Readers browse, search and switch themes", changed: "Content changed?", yes: "yes", no: "no",
    },
    checkout: {
      title: "Checkout flow", description: "Follow an order from the cart to the confirmation, including the paths that fail.",
      cart: "Cart", stock: "Stock available?", payment: "Charge the card", approved: "Payment approved?",
      order: "Create the order", email: "Send the confirmation", done: "Order confirmed",
      declined: "Show the declined message", unavailable: "Show the unavailable message", yes: "yes", no: "no",
      details: {
        stock: { title: "Stock check", text: "Every item of the cart is reserved for ten minutes.\n\nWhen one of them is gone, the customer returns to the cart and nothing is charged." },
        payment: "The card goes to the payment provider. Its number is never stored by the shop.",
        approved: { title: "Answer of the provider", text: "Approved: the order is created.\nRefused: the customer is asked for another card." },
      },
      scenarios: {
        success: { title: "Order paid", description: "Stock and payment are fine: the order is confirmed." },
        declined: { title: "Payment declined", description: "The card is refused and no order is created." },
        stock: { title: "Out of stock", description: "The item sold out before the payment starts." },
      },
      steps: {
        cart: ["Cart review", "The customer confirms the items."],
        stockOk: ["Stock check", "Every item is available."],
        stockOut: ["Stock check", "One item is no longer available."],
        payment: ["Payment", "The card is sent to the payment provider."],
        approved: ["Approved", "The provider authorizes the charge."],
        refused: ["Refused", "The provider declines the card."],
        order: ["Order created", "The order is stored with its number."],
        email: ["Confirmation", "The customer receives the receipt."],
        done: ["Done", "The purchase ends successfully."],
        declined: ["Declined", "The customer is asked for another card. Nothing was charged."],
        unavailable: ["Unavailable", "The customer returns to the cart. Nothing was charged."],
      },
    },
    pipeline: {
      title: "Delivery pipeline", description: "A change travels from the commit to production; a failed stage stops or reverts it.",
      commit: "Commit", build: "Build", test: "Tests", staging: "Deploy to staging", check: "Health check",
      production: "Deploy to production", fix: "Fix and commit again", rollback: "Roll back",
      scenarios: {
        green: { title: "Everything passes", description: "Every stage succeeds and the change reaches production." },
        tests: { title: "Tests fail", description: "The pipeline stops before any deploy." },
        rollback: { title: "Health check fails", description: "Staging is unhealthy, so the release is rolled back." },
      },
      steps: {
        commit: ["Commit", "A change is pushed to the main branch."],
        build: ["Build", "The project compiles."],
        testOk: ["Tests", "The whole suite passes."],
        testFail: ["Tests", "A test fails."],
        staging: ["Staging", "The build is deployed to staging."],
        checkOk: ["Health check", "Staging answers correctly."],
        checkFail: ["Health check", "Staging returns errors."],
        production: ["Production", "The same build goes live."],
        fix: ["Fix", "The author fixes the code and starts again."],
        rollback: ["Rollback", "Staging returns to the previous release."],
      },
    },
    login: {
      title: "Sign-in flow", description: "Credentials, account state and session, with the outcomes a user can reach.",
      form: "Sign-in form", validate: "Check the credentials", valid: "Valid?", locked: "Account locked?",
      session: "Create the session", home: "Open the home page", attempts: "Count the failed attempt",
      limit: "Limit reached?", error: "Show the error", lock: "Lock the account", notice: "Explain how to unlock",
      area: "Browser", service: "Authentication service", yes: "yes", no: "no",
      scenarios: {
        success: { title: "Valid sign-in", description: "Correct credentials on an active account." },
        wrong: { title: "Wrong password", description: "The attempt is counted and the form is shown again." },
        locked: { title: "Account locked", description: "Too many failed attempts lock the account." },
      },
      steps: {
        form: ["Form", "The user sends e-mail and password."],
        validate: ["Validation", "The service compares the credentials."],
        ok: ["Valid", "The credentials match."],
        bad: ["Invalid", "The password does not match."],
        active: ["Account state", "The account is active."],
        session: ["Session", "A session is created."],
        home: ["Home", "The user reaches the home page."],
        attempts: ["Attempts", "The failed attempt is counted."],
        below: ["Below the limit", "The user may try again."],
        error: ["Error", "The form shows the error message."],
        reached: ["Limit reached", "This was the last allowed attempt."],
        lock: ["Lock", "The account is locked."],
        notice: ["Notice", "The user is told how to unlock the account."],
      },
    },
  },
  pt: {
    publish: {
      write: "Escreva Markdown, HTML e diagramas", generate: "Execute gitpagedocs", config: "config.json e pastas de versão",
      push: "Envie ao GitHub", action: "O GitHub Actions gera o site", pages: "O GitHub Pages publica a documentação",
      reader: "Leitores navegam, pesquisam e trocam o tema", changed: "O conteúdo mudou?", yes: "sim", no: "não",
    },
    checkout: {
      title: "Fluxo de compra", description: "Acompanhe um pedido do carrinho à confirmação, incluindo os caminhos que falham.",
      cart: "Carrinho", stock: "Há estoque?", payment: "Cobrar o cartão", approved: "Pagamento aprovado?",
      order: "Criar o pedido", email: "Enviar a confirmação", done: "Pedido confirmado",
      declined: "Exibir a mensagem de recusa", unavailable: "Exibir a mensagem de indisponibilidade", yes: "sim", no: "não",
      details: {
        stock: { title: "Verificação de estoque", text: "Cada item do carrinho fica reservado por dez minutos.\n\nQuando um deles acaba, o cliente volta ao carrinho e nada é cobrado." },
        payment: "O cartão é enviado ao provedor de pagamento. O número nunca é guardado pela loja.",
        approved: { title: "Resposta do provedor", text: "Aprovado: o pedido é criado.\nRecusado: o cliente é convidado a usar outro cartão." },
      },
      scenarios: {
        success: { title: "Pedido pago", description: "Estoque e pagamento corretos: o pedido é confirmado." },
        declined: { title: "Pagamento recusado", description: "O cartão é recusado e nenhum pedido é criado." },
        stock: { title: "Sem estoque", description: "O item esgota antes de o pagamento começar." },
      },
      steps: {
        cart: ["Revisão do carrinho", "O cliente confirma os itens."],
        stockOk: ["Verificação de estoque", "Todos os itens estão disponíveis."],
        stockOut: ["Verificação de estoque", "Um item não está mais disponível."],
        payment: ["Pagamento", "O cartão é enviado ao provedor de pagamento."],
        approved: ["Aprovado", "O provedor autoriza a cobrança."],
        refused: ["Recusado", "O provedor recusa o cartão."],
        order: ["Pedido criado", "O pedido é gravado com seu número."],
        email: ["Confirmação", "O cliente recebe o comprovante."],
        done: ["Concluído", "A compra termina com sucesso."],
        declined: ["Recusa", "O cliente é convidado a usar outro cartão. Nada foi cobrado."],
        unavailable: ["Indisponível", "O cliente volta ao carrinho. Nada foi cobrado."],
      },
    },
    pipeline: {
      title: "Pipeline de entrega", description: "Uma alteração vai do commit à produção; uma etapa com falha a interrompe ou reverte.",
      commit: "Commit", build: "Build", test: "Testes", staging: "Publicar em homologação", check: "Verificação de saúde",
      production: "Publicar em produção", fix: "Corrigir e enviar de novo", rollback: "Reverter",
      scenarios: {
        green: { title: "Tudo passa", description: "Todas as etapas têm sucesso e a alteração chega à produção." },
        tests: { title: "Testes falham", description: "O pipeline para antes de qualquer publicação." },
        rollback: { title: "Verificação de saúde falha", description: "A homologação está instável, então a versão é revertida." },
      },
      steps: {
        commit: ["Commit", "Uma alteração é enviada ao branch principal."],
        build: ["Build", "O projeto compila."],
        testOk: ["Testes", "Toda a suíte passa."],
        testFail: ["Testes", "Um teste falha."],
        staging: ["Homologação", "O build é publicado em homologação."],
        checkOk: ["Verificação de saúde", "A homologação responde corretamente."],
        checkFail: ["Verificação de saúde", "A homologação retorna erros."],
        production: ["Produção", "O mesmo build entra em produção."],
        fix: ["Correção", "O autor corrige o código e recomeça."],
        rollback: ["Reversão", "A homologação volta à versão anterior."],
      },
    },
    login: {
      title: "Fluxo de acesso", description: "Credenciais, estado da conta e sessão, com os resultados que o usuário pode alcançar.",
      form: "Formulário de acesso", validate: "Verificar as credenciais", valid: "Válidas?", locked: "Conta bloqueada?",
      session: "Criar a sessão", home: "Abrir a página inicial", attempts: "Contar a tentativa com falha",
      limit: "Limite atingido?", error: "Exibir o erro", lock: "Bloquear a conta", notice: "Explicar como desbloquear",
      area: "Navegador", service: "Serviço de autenticação", yes: "sim", no: "não",
      scenarios: {
        success: { title: "Acesso válido", description: "Credenciais corretas em uma conta ativa." },
        wrong: { title: "Senha incorreta", description: "A tentativa é contada e o formulário é exibido novamente." },
        locked: { title: "Conta bloqueada", description: "Tentativas com falha em excesso bloqueiam a conta." },
      },
      steps: {
        form: ["Formulário", "O usuário envia e-mail e senha."],
        validate: ["Validação", "O serviço compara as credenciais."],
        ok: ["Válidas", "As credenciais conferem."],
        bad: ["Inválidas", "A senha não confere."],
        active: ["Estado da conta", "A conta está ativa."],
        session: ["Sessão", "Uma sessão é criada."],
        home: ["Início", "O usuário chega à página inicial."],
        attempts: ["Tentativas", "A tentativa com falha é contada."],
        below: ["Abaixo do limite", "O usuário pode tentar novamente."],
        error: ["Erro", "O formulário exibe a mensagem de erro."],
        reached: ["Limite atingido", "Esta era a última tentativa permitida."],
        lock: ["Bloqueio", "A conta é bloqueada."],
        notice: ["Aviso", "O usuário é informado de como desbloquear a conta."],
      },
    },
  },
  es: {
    publish: {
      write: "Escribe Markdown, HTML y diagramas", generate: "Ejecuta gitpagedocs", config: "config.json y carpetas de versión",
      push: "Envía a GitHub", action: "GitHub Actions genera el sitio", pages: "GitHub Pages publica la documentación",
      reader: "Los lectores navegan, buscan y cambian el tema", changed: "¿Cambió el contenido?", yes: "sí", no: "no",
    },
    checkout: {
      title: "Flujo de compra", description: "Sigue un pedido desde el carrito hasta la confirmación, incluidos los caminos que fallan.",
      cart: "Carrito", stock: "¿Hay existencias?", payment: "Cobrar la tarjeta", approved: "¿Pago aprobado?",
      order: "Crear el pedido", email: "Enviar la confirmación", done: "Pedido confirmado",
      declined: "Mostrar el mensaje de rechazo", unavailable: "Mostrar el mensaje de no disponible", yes: "sí", no: "no",
      details: {
        stock: { title: "Comprobación de existencias", text: "Cada artículo del carrito queda reservado durante diez minutos.\n\nCuando uno se agota, el cliente vuelve al carrito y no se cobra nada." },
        payment: "La tarjeta se envía al proveedor de pagos. La tienda nunca guarda su número.",
        approved: { title: "Respuesta del proveedor", text: "Aprobado: se crea el pedido.\nRechazado: se pide otra tarjeta al cliente." },
      },
      scenarios: {
        success: { title: "Pedido pagado", description: "Existencias y pago correctos: el pedido se confirma." },
        declined: { title: "Pago rechazado", description: "La tarjeta es rechazada y no se crea ningún pedido." },
        stock: { title: "Sin existencias", description: "El artículo se agota antes de iniciar el pago." },
      },
      steps: {
        cart: ["Revisión del carrito", "El cliente confirma los artículos."],
        stockOk: ["Comprobación de existencias", "Todos los artículos están disponibles."],
        stockOut: ["Comprobación de existencias", "Un artículo ya no está disponible."],
        payment: ["Pago", "La tarjeta se envía al proveedor de pagos."],
        approved: ["Aprobado", "El proveedor autoriza el cobro."],
        refused: ["Rechazado", "El proveedor rechaza la tarjeta."],
        order: ["Pedido creado", "El pedido se guarda con su número."],
        email: ["Confirmación", "El cliente recibe el comprobante."],
        done: ["Completado", "La compra termina con éxito."],
        declined: ["Rechazo", "Se pide al cliente otra tarjeta. No se cobró nada."],
        unavailable: ["No disponible", "El cliente vuelve al carrito. No se cobró nada."],
      },
    },
    pipeline: {
      title: "Pipeline de entrega", description: "Un cambio va del commit a producción; una etapa fallida lo detiene o lo revierte.",
      commit: "Commit", build: "Build", test: "Pruebas", staging: "Desplegar en preproducción", check: "Comprobación de salud",
      production: "Desplegar en producción", fix: "Corregir y enviar de nuevo", rollback: "Revertir",
      scenarios: {
        green: { title: "Todo pasa", description: "Todas las etapas tienen éxito y el cambio llega a producción." },
        tests: { title: "Las pruebas fallan", description: "El pipeline se detiene antes de cualquier despliegue." },
        rollback: { title: "La comprobación de salud falla", description: "Preproducción está inestable, así que la versión se revierte." },
      },
      steps: {
        commit: ["Commit", "Se envía un cambio a la rama principal."],
        build: ["Build", "El proyecto compila."],
        testOk: ["Pruebas", "Toda la suite pasa."],
        testFail: ["Pruebas", "Una prueba falla."],
        staging: ["Preproducción", "El build se despliega en preproducción."],
        checkOk: ["Comprobación de salud", "Preproducción responde correctamente."],
        checkFail: ["Comprobación de salud", "Preproducción devuelve errores."],
        production: ["Producción", "El mismo build pasa a producción."],
        fix: ["Corrección", "El autor corrige el código y vuelve a empezar."],
        rollback: ["Reversión", "Preproducción vuelve a la versión anterior."],
      },
    },
    login: {
      title: "Flujo de acceso", description: "Credenciales, estado de la cuenta y sesión, con los resultados que puede alcanzar un usuario.",
      form: "Formulario de acceso", validate: "Comprobar las credenciales", valid: "¿Válidas?", locked: "¿Cuenta bloqueada?",
      session: "Crear la sesión", home: "Abrir la página de inicio", attempts: "Contar el intento fallido",
      limit: "¿Límite alcanzado?", error: "Mostrar el error", lock: "Bloquear la cuenta", notice: "Explicar cómo desbloquear",
      area: "Navegador", service: "Servicio de autenticación", yes: "sí", no: "no",
      scenarios: {
        success: { title: "Acceso válido", description: "Credenciales correctas en una cuenta activa." },
        wrong: { title: "Contraseña incorrecta", description: "El intento se cuenta y el formulario se muestra de nuevo." },
        locked: { title: "Cuenta bloqueada", description: "Demasiados intentos fallidos bloquean la cuenta." },
      },
      steps: {
        form: ["Formulario", "El usuario envía correo y contraseña."],
        validate: ["Validación", "El servicio compara las credenciales."],
        ok: ["Válidas", "Las credenciales coinciden."],
        bad: ["Inválidas", "La contraseña no coincide."],
        active: ["Estado de la cuenta", "La cuenta está activa."],
        session: ["Sesión", "Se crea una sesión."],
        home: ["Inicio", "El usuario llega a la página de inicio."],
        attempts: ["Intentos", "Se cuenta el intento fallido."],
        below: ["Bajo el límite", "El usuario puede intentarlo de nuevo."],
        error: ["Error", "El formulario muestra el mensaje de error."],
        reached: ["Límite alcanzado", "Era el último intento permitido."],
        lock: ["Bloqueo", "La cuenta se bloquea."],
        notice: ["Aviso", "Se informa al usuario de cómo desbloquear la cuenta."],
      },
    },
  },
};

/** One scenario step: `[title, description]` plus what it marks in the diagram. */
function step([title, description], marks) {
  return { title, description, ...marks };
}

function publishDiagram(t) {
  return [
    "flowchart TD",
    `  write["${t.write}"] --> generate["${t.generate}"]`,
    `  generate --> config["${t.config}"]`,
    `  config --> push["${t.push}"]`,
    `  push --> action["${t.action}"]`,
    `  action --> pages["${t.pages}"]`,
    `  pages --> reader["${t.reader}"]`,
    `  reader --> changed{"${t.changed}"}`,
    `  changed -- ${t.yes} --> write`,
    `  changed -- ${t.no} --> reader`,
    "",
  ].join("\n");
}

function checkoutDiagram(t) {
  return [
    "flowchart LR",
    `  cart["${t.cart}"] --> stock{"${t.stock}"}`,
    `  stock -- ${t.yes} --> payment["${t.payment}"]`,
    `  stock -- ${t.no} --> unavailable["${t.unavailable}"]`,
    `  payment --> approved{"${t.approved}"}`,
    `  approved -- ${t.yes} --> order["${t.order}"]`,
    `  approved -- ${t.no} --> declined["${t.declined}"]`,
    `  order --> email["${t.email}"]`,
    `  email --> done(["${t.done}"])`,
    "",
  ].join("\n");
}

function checkoutConfig(t) {
  const s = t.steps;
  const start = [
    step(s.cart, { nodes: ["cart"], status: "active" }),
  ];
  const toPayment = [
    ...start,
    step(s.stockOk, { nodes: ["stock"], edges: ["cart->stock"], status: "success" }),
    step(s.payment, { nodes: ["payment"], edges: ["stock->payment"], status: "active" }),
  ];
  return {
    title: t.title,
    description: t.description,
    diagram: CHECKOUT_DIAGRAM_FILENAME,
    playback: { stepDurationMs: 1600, speeds: [0.5, 1, 1.5, 2], defaultSpeed: 1, autoPlay: false, loop: false },
    details: t.details,
    scenarios: [
      {
        id: "success", ...t.scenarios.success, outcome: "success",
        steps: [
          ...toPayment,
          step(s.approved, { nodes: ["approved"], edges: ["payment->approved"], status: "success" }),
          step(s.order, { nodes: ["order"], edges: ["approved->order"], status: "success" }),
          step(s.email, { nodes: ["email"], edges: ["order->email"], status: "success" }),
          step(s.done, { nodes: ["done"], edges: ["email->done"], status: "success", durationMs: 2400 }),
        ],
      },
      {
        id: "declined", ...t.scenarios.declined, outcome: "failure",
        steps: [
          ...toPayment,
          step(s.refused, { nodes: ["approved"], edges: ["payment->approved"], status: "warning" }),
          step(s.declined, { nodes: ["declined"], edges: ["approved->declined"], status: "failure", durationMs: 2400 }),
        ],
      },
      {
        id: "stock", ...t.scenarios.stock, outcome: "failure",
        steps: [
          ...start,
          step(s.stockOut, { nodes: ["stock"], edges: ["cart->stock"], status: "warning" }),
          step(s.unavailable, { nodes: ["unavailable"], edges: ["stock->unavailable"], status: "failure", durationMs: 2400 }),
        ],
      },
    ],
  };
}

function pipelineDiagram(t) {
  return [
    "flowchart LR",
    `  commit(["${t.commit}"]) --> build["${t.build}"]`,
    `  build --> test["${t.test}"]`,
    `  test --> staging["${t.staging}"]`,
    `  test --> fix["${t.fix}"]`,
    `  staging --> check{"${t.check}"}`,
    `  check --> production(["${t.production}"])`,
    `  check --> rollback["${t.rollback}"]`,
    `  fix --> commit`,
  ].join("\n");
}

function pipelineConfig(t) {
  const s = t.steps;
  const toTest = [
    step(s.commit, { nodes: ["commit"], status: "active" }),
    step(s.build, { nodes: ["build"], edges: ["commit->build"], status: "success" }),
  ];
  const toCheck = [
    ...toTest,
    step(s.testOk, { nodes: ["test"], edges: ["build->test"], status: "success" }),
    step(s.staging, { nodes: ["staging"], edges: ["test->staging"], status: "success" }),
  ];
  return {
    title: t.title,
    description: t.description,
    source: pipelineDiagram(t),
    playback: { stepDurationMs: 1200, speeds: [0.5, 1, 2, 4], defaultSpeed: 1, autoPlay: false, loop: true },
    scenarios: [
      {
        id: "green", ...t.scenarios.green, outcome: "success",
        steps: [
          ...toCheck,
          step(s.checkOk, { nodes: ["check"], edges: ["staging->check"], status: "success" }),
          step(s.production, { nodes: ["production"], edges: ["check->production"], status: "success", durationMs: 2400 }),
        ],
      },
      {
        id: "tests", ...t.scenarios.tests, outcome: "failure",
        steps: [
          ...toTest,
          step(s.testFail, { nodes: ["test"], edges: ["build->test"], status: "failure" }),
          step(s.fix, { nodes: ["fix"], edges: ["test->fix", "fix->commit"], status: "warning", durationMs: 2400 }),
        ],
      },
      {
        id: "rollback", ...t.scenarios.rollback, outcome: "failure",
        steps: [
          ...toCheck,
          step(s.checkFail, { nodes: ["check"], edges: ["staging->check"], status: "failure" }),
          step(s.rollback, { nodes: ["rollback"], edges: ["check->rollback"], status: "warning", durationMs: 2400 }),
        ],
      },
    ],
  };
}

function loginDiagram(t) {
  return [
    "flowchart TD",
    `  subgraph browser["${t.area}"]`,
    `    form["${t.form}"]`,
    `    home(["${t.home}"])`,
    `    error["${t.error}"]`,
    `    notice["${t.notice}"]`,
    "  end",
    `  subgraph service["${t.service}"]`,
    `    validate["${t.validate}"]`,
    `    valid{"${t.valid}"}`,
    `    locked{"${t.locked}"}`,
    `    session["${t.session}"]`,
    `    attempts["${t.attempts}"]`,
    `    limit{"${t.limit}"}`,
    `    lock["${t.lock}"]`,
    "  end",
    "  form --> validate",
    "  validate --> valid",
    `  valid -- ${t.yes} --> locked`,
    `  valid -- ${t.no} --> attempts`,
    `  locked -- ${t.no} --> session`,
    `  locked -- ${t.yes} --> notice`,
    "  session --> home",
    "  attempts --> limit",
    `  limit -- ${t.no} --> error`,
    `  limit -- ${t.yes} --> lock`,
    "  lock --> notice",
    "  error --> form",
    "",
  ].join("\n");
}

function loginConfig(t) {
  const s = t.steps;
  const toValidation = [
    step(s.form, { nodes: ["form"], status: "active" }),
    step(s.validate, { nodes: ["validate"], edges: ["form->validate"], status: "active" }),
  ];
  const toAttempts = [
    ...toValidation,
    step(s.bad, { nodes: ["valid"], edges: ["validate->valid"], status: "warning" }),
    step(s.attempts, { nodes: ["attempts"], edges: ["valid->attempts"], status: "warning" }),
  ];
  return {
    title: t.title,
    description: t.description,
    diagram: LOGIN_DIAGRAM_FILENAME,
    playback: { stepDurationMs: 1500, speeds: [0.5, 1, 1.5, 2], defaultSpeed: 1, autoPlay: false, loop: false },
    scenarios: [
      {
        id: "success", ...t.scenarios.success, outcome: "success",
        steps: [
          ...toValidation,
          step(s.ok, { nodes: ["valid"], edges: ["validate->valid"], status: "success" }),
          step(s.active, { nodes: ["locked"], edges: ["valid->locked"], status: "success" }),
          step(s.session, { nodes: ["session"], edges: ["locked->session"], status: "success" }),
          step(s.home, { nodes: ["home"], edges: ["session->home"], status: "success", durationMs: 2400 }),
        ],
      },
      {
        id: "wrong", ...t.scenarios.wrong, outcome: "failure",
        steps: [
          ...toAttempts,
          step(s.below, { nodes: ["limit"], edges: ["attempts->limit"], status: "active" }),
          step(s.error, { nodes: ["error"], edges: ["limit->error", "error->form"], status: "failure", durationMs: 2400 }),
        ],
      },
      {
        id: "locked", ...t.scenarios.locked, outcome: "failure",
        steps: [
          ...toAttempts,
          step(s.reached, { nodes: ["limit"], edges: ["attempts->limit"], status: "failure" }),
          step(s.lock, { nodes: ["lock"], edges: ["limit->lock"], status: "failure" }),
          step(s.notice, { nodes: ["notice"], edges: ["lock->notice"], status: "failure", durationMs: 2400 }),
        ],
      },
    ],
  };
}

const json = (value) => JSON.stringify(value, null, 2);

function javascriptModule(config) {
  return [
    "// Diagram written inline (`source`) with three scenarios. The file is read as data: only the",
    "// literal of `export default` is used, so it cannot run code in the reader's browser.",
    `export default ${json(config)};`,
    "",
  ].join("\n");
}

function typescriptModule(config) {
  return [
    'type StepStatus = "active" | "success" | "failure" | "warning";',
    "",
    "interface ScenarioStep {",
    "  title?: string;",
    "  description?: string;",
    "  /** Node ids as written in the diagram. */",
    "  nodes?: string[];",
    '  /** Connections written as "from->to". */',
    "  edges?: string[];",
    "  /** CSS selectors inside the rendered diagram, for diagram types without node ids. */",
    "  selectors?: string[];",
    "  status?: StepStatus;",
    "  durationMs?: number;",
    "}",
    "",
    "interface Scenario {",
    "  id: string;",
    "  title: string;",
    "  description?: string;",
    '  outcome?: "success" | "failure" | "neutral";',
    "  steps: ScenarioStep[];",
    "}",
    "",
    "interface MermaidScenarioConfig {",
    "  title?: string;",
    "  description?: string;",
    "  /** A .mmd file beside this one, or `source` with the diagram text. */",
    "  diagram?: string;",
    "  source?: string;",
    "  playback?: { stepDurationMs?: number; speeds?: number[]; defaultSpeed?: number; autoPlay?: boolean; loop?: boolean };",
    "  scenarios?: Scenario[];",
    "  /** Information of a node, by its id: its mark in the diagram opens a panel with it. */",
    "  details?: Record<string, string | { title?: string; text: string }>;",
    "}",
    "",
    `const config: MermaidScenarioConfig = ${json(config)};`,
    "",
    "export default config;",
    "",
  ].join("\n");
}

function buildLanguageFiles(t) {
  return {
    [MERMAID_DIAGRAM_FILENAME]: publishDiagram(t.publish),
    [CHECKOUT_DIAGRAM_FILENAME]: checkoutDiagram(t.checkout),
    [MERMAID_CONFIG_FILENAMES.json]: `${json(checkoutConfig(t.checkout))}\n`,
    [MERMAID_CONFIG_FILENAMES.js]: javascriptModule(pipelineConfig(t.pipeline)),
    [LOGIN_DIAGRAM_FILENAME]: loginDiagram(t.login),
    [MERMAID_CONFIG_FILENAMES.ts]: typescriptModule(loginConfig(t.login)),
  };
}

/** Example files per language: `{ en: { "mermaid.mmd": "...", ... }, pt: { ... }, es: { ... } }`. */
export const MERMAID_EXAMPLES = Object.fromEntries(Object.entries(TEXT).map(([language, t]) => [language, buildLanguageFiles(t)]));
