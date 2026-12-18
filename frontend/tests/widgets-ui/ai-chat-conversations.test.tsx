// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AiChatSettings, ReadyAiChatServer } from "@/entities/docs";
import { ARCHIVE_ENTRY } from "@/features/ask-ai/api/conversation-archive";
import { AiSecureStorage } from "@/shared/lib/ai-secure-storage";
import { AiChatDrawer } from "@/widgets/ai-chat-drawer/ui/ai-chat-drawer";

const LABELS = { aiChatPlaceholder: "Ask", aiChatSendBtn: "Send", aiChatConfigTitle: "Settings", aiChatLockBtn: "Lock" };
const ERASE: AiChatSettings = { eraseOnLock: true, autoLockSeconds: 10 };
const LOCK_ONLY: AiChatSettings = { eraseOnLock: false, autoLockSeconds: 0 };
const COOKIE_SERVER: ReadyAiChatServer = { kind: "ready", url: "https://ai.example.com/v1", model: "docs" };
const SERVER: AiChatSettings = { eraseOnLock: true, autoLockSeconds: 0, server: COOKIE_SERVER };

const PASSWORD = "pw-long";
/** The password goes through 210,000 iterations, which takes seconds on a busy machine. */
const KEY_DERIVATION = { timeout: 8_000 };

const request = vi.fn<typeof fetch>();

function answer(content: string): Response {
  return new Response(`data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\ndata: [DONE]\n\n`);
}

function openDrawer(settings: AiChatSettings) {
  return render(<AiChatDrawer isOpen onClose={() => {}} icons={{}} labels={LABELS} language="en" settings={settings} />);
}

async function enterPassword(password: string) {
  fireEvent.change(await screen.findByTestId("drawer-password-input"), { target: { value: password } });
  fireEvent.click(screen.getByTestId("drawer-unlock-button"));
}

async function saveKey(key: string) {
  fireEvent.change(await screen.findByTestId("drawer-apikey-input", {}, KEY_DERIVATION), { target: { value: key } });
  fireEvent.click(screen.getByTestId("drawer-save-key"));
  await screen.findByPlaceholderText("Ask", {}, KEY_DERIVATION);
}

async function configureKey() {
  await enterPassword(PASSWORD);
  await saveKey("sk-secret");
}

async function ask(question: string) {
  fireEvent.change(await screen.findByPlaceholderText("Ask"), { target: { value: question } });
  fireEvent.click(screen.getByTitle("Send"));
  await transcript().findByText(question);
}

const transcript = () => within(screen.getByTestId("ai-chat-messages"));
const tabs = () => within(screen.getByTestId("ai-chat-tabs"));
const history = () => within(screen.getByTestId("ai-chat-history"));
const openHistory = () => fireEvent.click(screen.getByTestId("ai-chat-history-button"));
const newChat = () => fireEvent.click(tabs().getByRole("button", { name: "New conversation" }));

function sentBody(call: number): { model: string; messages: { role: string; content: string }[] } {
  return JSON.parse(String(request.mock.calls[call][1]?.body));
}

async function stayIdle(seconds: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(new Date(2026, 4, 20, 15, 0));
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  request.mockReset();
  request.mockImplementation(async () => answer("The answer"));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe("padlock", () => {
  it("hides the chat until the right password brings everything back", async () => {
    openDrawer(ERASE);
    await configureKey();
    await ask("What is this?");
    await screen.findByText("The answer");

    fireEvent.click(screen.getByLabelText("Lock"));
    expect(await screen.findByText(/Enter your local password/)).toBeTruthy();
    expect(screen.queryByText("The answer")).toBeNull();
    expect(screen.queryByTestId("ai-chat-erased")).toBeNull();

    await enterPassword("wrong");
    expect((await screen.findByTestId("drawer-gate-error", {}, KEY_DERIVATION)).textContent).toMatch(/Incorrect/);

    await enterPassword(PASSWORD);
    expect(await screen.findByText("The answer", {}, KEY_DERIVATION)).toBeTruthy();
    expect(screen.getByPlaceholderText("Ask")).toBeTruthy();
  });

  it("keeps the locked chat for as long as the reader is away", async () => {
    openDrawer(ERASE);
    await configureKey();
    await ask("What is this?");
    await screen.findByText("The answer");
    fireEvent.click(screen.getByLabelText("Lock"));
    await screen.findByText(/Enter your local password/);
    await stayIdle(60);
    expect(screen.queryByTestId("ai-lock-dialog")).toBeNull();
    await enterPassword(PASSWORD);
    expect(await screen.findByText("The answer", {}, KEY_DERIVATION)).toBeTruthy();
  });

  it("stops an answer that was arriving", async () => {
    let signal: AbortSignal | null | undefined;
    request.mockImplementation((_, init) => {
      signal = init?.signal;
      return new Promise(() => {});
    });
    openDrawer(ERASE);
    await configureKey();
    await ask("What is this?");
    await vi.waitFor(() => expect(signal).toBeTruthy(), KEY_DERIVATION);
    fireEvent.click(screen.getByLabelText("Lock"));
    expect(signal?.aborted).toBe(true);
  });
});

describe("password reset", () => {
  it("is offered under the button that creates the password and under the one that unlocks", async () => {
    openDrawer(ERASE);
    await screen.findByTestId("drawer-password-input");
    const actions = screen.getByTestId("drawer-unlock-button").parentElement as HTMLElement;
    expect(within(actions).getAllByRole("button").map((button) => button.textContent)).toEqual(["Create password", "Reset password"]);

    await configureKey();
    fireEvent.click(screen.getByLabelText("Lock"));
    await screen.findByText(/Enter your local password/);
    expect(screen.getByTestId("drawer-reset-password")).toBeTruthy();
  });

  it("erases the locked conversations and asks for a new password", async () => {
    openDrawer(ERASE);
    await configureKey();
    await ask("What is this?");
    await screen.findByText("The answer");
    fireEvent.click(screen.getByLabelText("Lock"));
    fireEvent.click(await screen.findByTestId("drawer-reset-password"));
    fireEvent.click(screen.getByRole("button", { name: "Reset and erase" }));
    expect(await screen.findByText(/Create a local password/)).toBeTruthy();

    await enterPassword("another");
    await saveKey("sk-other");
    expect(screen.queryByText("What is this?")).toBeNull();
    openHistory();
    expect(history().getByText("No conversation found.")).toBeTruthy();
  });
});

describe("way back to the chat", () => {
  it("leaves the guide and the settings", async () => {
    openDrawer(ERASE);
    await configureKey();
    const back = screen.getByRole("button", { name: "Back to chat" });
    expect(back.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByLabelText("Settings"));
    expect(screen.getByTestId("drawer-apikey-input")).toBeTruthy();
    expect(back.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(back);
    expect(screen.getByPlaceholderText("Ask")).toBeTruthy();

    fireEvent.click(screen.getByTestId("ai-chat-info"));
    expect(screen.getByTestId("ai-chat-info-panel")).toBeTruthy();
    fireEvent.click(back);
    expect(screen.queryByTestId("ai-chat-info-panel")).toBeNull();
    expect(screen.getByPlaceholderText("Ask")).toBeTruthy();
  });
});

describe("several conversations", () => {
  it("keeps each one apart, with its own draft", async () => {
    openDrawer(SERVER);
    await ask("First question");
    await screen.findByText("The answer");
    fireEvent.change(screen.getByPlaceholderText("Ask"), { target: { value: "half a question" } });

    newChat();
    expect(transcript().queryByText("First question")).toBeNull();
    expect(screen.getByPlaceholderText<HTMLTextAreaElement>("Ask").value).toBe("");
    await ask("Second question");
    await screen.findByText("The answer");
    expect(sentBody(1).messages.map((message) => message.content)).toEqual(["Second question"]);

    fireEvent.click(tabs().getByRole("button", { name: "First question" }));
    expect(transcript().getByText("First question")).toBeTruthy();
    expect(transcript().queryByText("Second question")).toBeNull();
    expect(screen.getByPlaceholderText<HTMLTextAreaElement>("Ask").value).toBe("half a question");
  });

  it("goes on receiving an answer while another conversation is read", async () => {
    let reply: (response: Response) => void = () => {};
    request.mockImplementationOnce(() => new Promise((resolve) => { reply = resolve; }));
    openDrawer(SERVER);
    await ask("Slow question");
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    newChat();
    await ask("Fast question");
    await screen.findByText("The answer");
    await act(async () => reply(answer("Late answer")));
    expect(screen.queryByText("Late answer")).toBeNull();
    fireEvent.click(tabs().getByRole("button", { name: "Slow question" }));
    expect(await screen.findByText("Late answer")).toBeTruthy();
  });

  it("does not pile up empty conversations", async () => {
    openDrawer(SERVER);
    await screen.findByPlaceholderText("Ask");
    newChat();
    newChat();
    expect(tabs().getAllByRole("listitem")).toHaveLength(1);
  });
});

describe("history", () => {
  async function askOnTwoDays() {
    openDrawer(SERVER);
    vi.setSystemTime(new Date(2026, 4, 19, 10, 0));
    await ask("How to install");
    await screen.findByText("The answer");
    vi.setSystemTime(new Date(2026, 4, 20, 15, 0));
    newChat();
    await ask("How to publish");
    await screen.findByText("The answer");
  }

  it("lists the conversations by day, the newest first", async () => {
    await askOnTwoDays();
    openHistory();
    expect(history().getAllByRole("heading", { level: 3 }).map((day) => day.textContent)).toEqual(["Today", "Yesterday"]);
    expect(history().getAllByTestId("ai-chat-history-entry").map((entry) => entry.textContent)).toEqual([
      expect.stringContaining("How to publish"),
      expect.stringContaining("How to install"),
    ]);
  });

  it("finds a conversation by what was said in it", async () => {
    await askOnTwoDays();
    openHistory();
    fireEvent.change(history().getByRole("searchbox"), { target: { value: "INSTALL" } });
    expect(history().getAllByTestId("ai-chat-history-entry")).toHaveLength(1);
    fireEvent.change(history().getByRole("searchbox"), { target: { value: "nothing like this" } });
    expect(history().getByText("No conversation found.")).toBeTruthy();
  });

  it("opens again a conversation whose tab was closed", async () => {
    await askOnTwoDays();
    fireEvent.click(tabs().getByRole("button", { name: "Close conversation: How to install" }));
    expect(tabs().queryByRole("button", { name: "How to install" })).toBeNull();
    openHistory();
    fireEvent.click(history().getByRole("button", { name: /^How to install/ }));
    expect(screen.queryByTestId("ai-chat-history")).toBeNull();
    expect(transcript().getByText("How to install")).toBeTruthy();
    expect(tabs().getByRole("button", { name: "How to install" })).toBeTruthy();
  });

  it("deletes a conversation for good", async () => {
    await askOnTwoDays();
    openHistory();
    fireEvent.click(history().getByRole("button", { name: "Delete conversation: How to publish" }));
    expect(history().getAllByTestId("ai-chat-history-entry")).toHaveLength(1);
    fireEvent.click(history().getByRole("button", { name: "Close" }));
    expect(screen.queryByText("How to publish")).toBeNull();
  });

  it("is erased with everything else after the idle time, even while it is open", async () => {
    openDrawer({ ...SERVER, autoLockSeconds: 10 });
    await ask("How to install");
    await screen.findByText("The answer");
    openHistory();
    await stayIdle(6);
    expect(screen.getByTestId("ai-lock-dialog")).toBeTruthy();
    // The warning has to be over it.
    expect(screen.getByTestId("ai-chat-history").hasAttribute("open")).toBe(false);
    await stayIdle(5);
    expect(screen.queryByTestId("ai-chat-history")).toBeNull();
    openHistory();
    expect(history().getByText("No conversation found.")).toBeTruthy();
  });

  it("comes back after a reload of the page when the chat only locks, and stays encrypted until then", async () => {
    const page = openDrawer(LOCK_ONLY);
    await configureKey();
    await ask("What is this?");
    await screen.findByText("The answer");
    await vi.waitFor(async () => {
      const saved = new AiSecureStorage(window.sessionStorage);
      expect(await saved.getKey(PASSWORD, ARCHIVE_ENTRY)).toContain("The answer");
    }, KEY_DERIVATION);
    expect(JSON.stringify({ ...window.sessionStorage })).not.toContain("What is this?");
    page.unmount();

    openDrawer(LOCK_ONLY);
    await enterPassword(PASSWORD);
    expect(await screen.findByText("The answer", {}, KEY_DERIVATION)).toBeTruthy();
  });
});

describe("AI of each conversation", () => {
  async function chooseModel(name: string) {
    fireEvent.click(screen.getByLabelText("Settings"));
    const picker = screen.getByTestId("drawer-provider-select");
    fireEvent.click(within(picker).getAllByRole("button")[0]);
    fireEvent.click(screen.getByRole("button", { name }));
  }

  const saveSettings = async () => {
    fireEvent.click(screen.getByTestId("drawer-save-key"));
    await screen.findByPlaceholderText("Ask", {}, KEY_DERIVATION);
  };

  it("asks another model only in the conversation that chose it", async () => {
    openDrawer({ ...ERASE, autoLockSeconds: 0 });
    await configureKey();
    const otherModel = "OpenAI · GPT-4o";
    await chooseModel(otherModel);
    fireEvent.click(screen.getByRole("radio", { name: "Only this conversation" }));
    await saveSettings();
    await ask("First question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    expect(sentBody(0).model).toBe("gpt-4o");

    newChat();
    await ask("Second question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    expect(sentBody(1).model).toBe("gpt-4o-mini");
  });

  it("changes every conversation at once by default", async () => {
    openDrawer({ ...ERASE, autoLockSeconds: 0 });
    await configureKey();
    await chooseModel("OpenAI · GPT-4o");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "All conversations" }).checked).toBe(true);
    await saveSettings();
    newChat();
    await ask("Second question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    expect(sentBody(0).model).toBe("gpt-4o");
  });
});

describe("what must not go wrong", () => {
  it("keeps the width the reader chose after the drawer is closed", () => {
    const drawer = (isOpen: boolean) => <AiChatDrawer isOpen={isOpen} onClose={() => {}} icons={{}} labels={LABELS} language="en" settings={SERVER} />;
    const { container, rerender } = render(drawer(true));
    const frame = () => container.querySelector<HTMLElement>('[style*="width"]')!;
    fireEvent.keyDown(frame().querySelector("button")!, { key: "ArrowLeft" });
    expect(frame().style.width).toBe("424px");
    rerender(drawer(false));
    rerender(drawer(true));
    expect(frame().style.width).toBe("424px");
  });

  const NO_TIMER: AiChatSettings = { ...ERASE, autoLockSeconds: 0 };

  async function chooseFor(model: string, scope: string) {
    fireEvent.click(screen.getByLabelText("Settings"));
    fireEvent.click(within(screen.getByTestId("drawer-provider-select")).getAllByRole("button")[0]);
    fireEvent.click(screen.getByRole("button", { name: model }));
    fireEvent.click(screen.getByRole("radio", { name: scope }));
    fireEvent.click(screen.getByTestId("drawer-save-key"));
    await screen.findByPlaceholderText("Ask", {}, KEY_DERIVATION);
  }

  it("applies the AI of all conversations also to the ones that had their own", async () => {
    openDrawer(NO_TIMER);
    await configureKey();
    await chooseFor("OpenAI · o1", "Only this conversation");
    await ask("First question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    newChat();
    await chooseFor("OpenAI · GPT-4o", "All conversations");
    fireEvent.click(tabs().getByRole("button", { name: "First question" }));
    await ask("Again");
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2), KEY_DERIVATION);
    expect(sentBody(1).model).toBe("gpt-4o");
  });

  it("does not offer to clear a conversation that is locked", async () => {
    openDrawer(NO_TIMER);
    await configureKey();
    expect(screen.getByLabelText("Clear Chat")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Lock"));
    expect(screen.queryByLabelText("Clear Chat")).toBeNull();
  });

  it("asks for the password at once when it is locked from the guide", async () => {
    openDrawer(NO_TIMER);
    await configureKey();
    fireEvent.click(screen.getByTestId("ai-chat-info"));
    fireEvent.click(screen.getByLabelText("Lock"));
    expect(screen.getByTestId("drawer-password-input")).toBeTruthy();
  });

  it("does not bring back what was reset while the password was being checked", async () => {
    openDrawer(NO_TIMER);
    await configureKey();
    await ask("What is this?");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    fireEvent.click(screen.getByLabelText("Lock"));
    const opened = vi.spyOn(AiSecureStorage.prototype, "getKey");
    await enterPassword(PASSWORD);
    await vi.waitFor(() => expect(opened).toHaveBeenCalled(), { ...KEY_DERIVATION, interval: 1 });
    fireEvent.click(screen.getByTestId("drawer-reset-password"));
    fireEvent.click(screen.getByRole("button", { name: "Reset and erase" }));
    await act(async () => {
      await opened.mock.results[0].value;
      await new Promise((resolve) => setTimeout(resolve, 1_500));
    });
    opened.mockRestore();
    expect(screen.queryByText("The answer")).toBeNull();
    expect(screen.getByText(/Create a local password/)).toBeTruthy();
  });

  it("tells when the browser cannot encrypt", async () => {
    vi.stubGlobal("crypto", {});
    openDrawer(NO_TIMER);
    await enterPassword(PASSWORD);
    expect((await screen.findByTestId("drawer-gate-error")).textContent).toMatch(/unexpected error/i);
  });

  it("keeps two files chosen one right after the other", async () => {
    openDrawer(SERVER);
    await screen.findByPlaceholderText("Ask");
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    const choose = (name: string) => fireEvent.change(input, { target: { files: [new File([name], name, { type: "image/png" })] } });
    choose("a.png");
    choose("b.png");
    expect(await screen.findByText(/^2/)).toBeTruthy();
  });

  it("shows the history in a language the browser does not know", async () => {
    render(<AiChatDrawer isOpen onClose={() => {}} icons={{}} labels={LABELS} language="pt_BR" settings={SERVER} />);
    await ask("How to install");
    await screen.findByText("The answer");
    openHistory();
    expect(history().getAllByTestId("ai-chat-history-entry")).toHaveLength(1);
  });

  it("keeps the keyboard in the chat when a tab or an entry of the history goes away", async () => {
    openDrawer(SERVER);
    await ask("How to install");
    await screen.findByText("The answer");
    openHistory();
    fireEvent.click(history().getByRole("button", { name: /^Delete conversation/ }));
    expect(document.activeElement).toBe(history().getByRole("searchbox"));
    fireEvent.click(history().getByRole("button", { name: "Close" }));
    fireEvent.click(tabs().getByRole("button", { name: /^Close conversation/ }));
    expect(document.activeElement).toBe(tabs().getByRole("button", { name: "New conversation" }));
  });
});
