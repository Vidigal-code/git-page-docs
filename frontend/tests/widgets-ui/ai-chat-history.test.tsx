// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AiChatSettings } from "@/entities/docs";
import { AiChatDrawer } from "@/widgets/ai-chat-drawer/ui/ai-chat-drawer";

const LABELS = { aiChatPlaceholder: "Ask", aiChatSendBtn: "Send", aiChatConfigTitle: "Settings", aiChatLockBtn: "Lock" };
const OWN_KEY: AiChatSettings = { eraseOnLock: true, autoLockSeconds: 0 };
const SERVER: AiChatSettings = { ...OWN_KEY, server: { kind: "ready", url: "https://ai.example.com/v1", model: "docs" } };
/** The password goes through 210,000 iterations, which takes seconds on a busy machine. */
const KEY_DERIVATION = { timeout: 8_000 };
const GEAR = /^Choose the AI/;

const request = vi.fn<typeof fetch>();

const streamOf = (event: unknown) => new Response(`data: ${JSON.stringify(event)}\n\n`);
const openAiAnswer = (content: string) => streamOf({ choices: [{ delta: { content } }] });
const anthropicAnswer = (text: string) => streamOf({ type: "content_block_delta", delta: { type: "text_delta", text } });

const tabs = () => within(screen.getByTestId("ai-chat-tabs"));
const history = () => within(screen.getByTestId("ai-chat-history"));
const transcript = () => within(screen.getByTestId("ai-chat-messages"));
const openHistory = () => fireEvent.click(screen.getByTestId("ai-chat-history-button"));
const newChat = () => fireEvent.click(tabs().getByRole("button", { name: "New conversation" }));

function openDrawer(settings: AiChatSettings) {
  return render(<AiChatDrawer isOpen onClose={() => {}} icons={{}} labels={LABELS} language="en" settings={settings} />);
}

async function configureKey() {
  fireEvent.change(await screen.findByTestId("drawer-password-input"), { target: { value: "pw-long" } });
  fireEvent.click(screen.getByTestId("drawer-unlock-button"));
  fireEvent.change(await screen.findByTestId("drawer-apikey-input", {}, KEY_DERIVATION), { target: { value: "sk-secret" } });
  fireEvent.click(screen.getByTestId("drawer-save-key"));
  await screen.findByPlaceholderText("Ask", {}, KEY_DERIVATION);
}

async function ask(question: string) {
  fireEvent.change(await screen.findByPlaceholderText("Ask"), { target: { value: question } });
  fireEvent.click(screen.getByTitle("Send"));
  await transcript().findByText(question);
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  request.mockReset();
  request.mockImplementation(async () => openAiAnswer("The answer"));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe("the AI of each conversation", () => {
  const SHARED = /^Use the AI of all conversations/;
  const OWN = "Choose an AI only for this conversation";
  const dialog = () => within(screen.getByTestId("ai-chat-conversation-ai"));
  const openFrom = (place: ReturnType<typeof within>) => fireEvent.click(place.getAllByRole("button", { name: GEAR })[0]);

  /** The list of providers is a dialog of its own, over the one of the conversation. */
  function pickProvider(model: string) {
    fireEvent.click(within(dialog().getByTestId("drawer-provider-select")).getByRole("button"));
    fireEvent.click(within(screen.getByRole("dialog", { name: "Provider" })).getByRole("button", { name: model }));
  }

  async function save() {
    fireEvent.click(dialog().getByRole("button", { name: "Save" }));
    await vi.waitFor(() => expect(screen.queryByTestId("ai-chat-conversation-ai")).toBeNull(), KEY_DERIVATION);
  }

  async function chooseOwn(model: string, key?: string) {
    fireEvent.click(dialog().getByRole("radio", { name: OWN }));
    pickProvider(model);
    if (key) fireEvent.change(dialog().getByTestId("drawer-apikey-input"), { target: { value: key } });
    await save();
  }

  it("begins with one provider and goes on with another, which receives what was said", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    await ask("First question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);

    openFrom(tabs());
    await chooseOwn("Anthropic Claude · Sonnet 4.6", "sk-ant-secret");
    // The AI changes when its key is stored.
    await screen.findByTitle("Anthropic Claude · Sonnet 4.6", {}, KEY_DERIVATION);
    request.mockImplementation(async () => anthropicAnswer("From the other"));
    await ask("Second question");
    expect(await screen.findByText("From the other", {}, KEY_DERIVATION)).toBeTruthy();

    const [url, options] = request.mock.calls[1];
    expect(String(url)).toContain("anthropic");
    for (const said of ["First question", "The answer", "Second question"]) expect(String(options?.body)).toContain(said);
  });

  it("goes back to the AI of all conversations", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    openFrom(tabs());
    await chooseOwn("OpenAI · o1");
    expect(await screen.findByTitle("OpenAI · o1")).toBeTruthy();

    openFrom(tabs());
    expect((dialog().getByRole("radio", { name: OWN }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(dialog().getByRole("radio", { name: SHARED }));
    expect(dialog().queryByTestId("drawer-apikey-input")).toBeNull();
    await save();
    expect(await screen.findByTitle("OpenAI · GPT-4o mini")).toBeTruthy();
  });

  it("is chosen from the history without opening the conversation", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    await ask("First question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    newChat();
    openHistory();
    openFrom(history());
    await chooseOwn("OpenAI · o1");
    expect(await history().findByText(/OpenAI · o1/)).toBeTruthy();
    expect(transcript().queryByText("First question")).toBeNull();
  });

  it("stays as it was when the dialog is closed without saving", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    openFrom(tabs());
    fireEvent.click(dialog().getByRole("radio", { name: OWN }));
    fireEvent.click(dialog().getByRole("button", { name: "Close" }));
    expect(screen.queryByTestId("ai-chat-conversation-ai")).toBeNull();
    expect(screen.getByTitle("OpenAI · GPT-4o mini")).toBeTruthy();
  });

  it("keeps what was chosen and typed while the idle warning is on the screen", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    openDrawer({ ...OWN_KEY, autoLockSeconds: 30 });
    await configureKey();
    openFrom(tabs());
    fireEvent.click(dialog().getByRole("radio", { name: OWN }));
    pickProvider("Anthropic Claude · Sonnet 4.6");
    fireEvent.change(dialog().getByTestId("drawer-apikey-input"), { target: { value: "sk-ant-typed" } });
    await act(() => vi.advanceTimersByTimeAsync(20_000));
    expect(screen.getByTestId("ai-chat-conversation-ai").hasAttribute("open")).toBe(false);
    fireEvent.click(within(screen.getByTestId("ai-lock-dialog")).getByRole("button", { name: "Keep using" }));

    expect(screen.getByTestId("ai-chat-conversation-ai").hasAttribute("open")).toBe(true);
    expect(dialog().getByTestId<HTMLInputElement>("drawer-apikey-input").value).toBe("sk-ant-typed");
    expect(dialog().getByTestId("drawer-provider-select").textContent).toContain("Anthropic");
    vi.useRealTimers();
  });

  it("does not close the dialog of another conversation when a key ends being saved", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    await ask("First question");
    await screen.findByText("The answer", {}, KEY_DERIVATION);
    newChat();
    const [first, second] = tabs().getAllByRole("button", { name: GEAR });
    fireEvent.click(first);
    fireEvent.click(dialog().getByRole("radio", { name: OWN }));
    pickProvider("Anthropic Claude · Sonnet 4.6");
    fireEvent.change(dialog().getByTestId("drawer-apikey-input"), { target: { value: "sk-ant" } });
    fireEvent.click(dialog().getByRole("button", { name: "Save" }));
    expect(screen.queryByTestId("ai-chat-conversation-ai")).toBeNull();
    fireEvent.click(second);
    await act(() => new Promise((resolve) => setTimeout(resolve, 2_000)));
    expect(dialog().getByText("Untitled conversation")).toBeTruthy();
  });

  it("is the one the settings start from after it changes", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    fireEvent.click(screen.getByLabelText("Settings"));
    openFrom(tabs());
    await chooseOwn("OpenAI · o1");
    await vi.waitFor(() => expect(screen.getByTestId("drawer-provider-select").textContent).toContain("o1"));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Only this conversation" }).checked).toBe(true);
  });

  it("is kept by a press that began in the list of providers and ended over the backdrop", async () => {
    openDrawer(OWN_KEY);
    await configureKey();
    openFrom(tabs());
    const backdrop = screen.getByTestId("ai-chat-conversation-ai");
    fireEvent.click(backdrop);
    expect(screen.getByTestId("ai-chat-conversation-ai")).toBeTruthy();
    fireEvent.pointerDown(backdrop);
    fireEvent.click(backdrop);
    expect(screen.queryByTestId("ai-chat-conversation-ai")).toBeNull();
  });

  it("is not offered when the server of the site answers", async () => {
    openDrawer(SERVER);
    await ask("How to install");
    expect(tabs().queryByRole("button", { name: GEAR })).toBeNull();
    openHistory();
    expect(history().queryByRole("button", { name: GEAR })).toBeNull();
  });
});

describe("pages of the history", () => {
  const entries = () => history().queryAllByTestId("ai-chat-history-entry");
  const control = (name: string) => history().getByRole<HTMLButtonElement>("button", { name });

  async function haveConversations(count: number) {
    const clock = vi.spyOn(Date, "now");
    openDrawer(SERVER);
    for (let index = 1; index <= count; index += 1) {
      if (index > 1) newChat();
      clock.mockReturnValue(new Date(2026, 4, 20, 15, index).getTime());
      await ask(`Question ${index}`);
      await screen.findByText("The answer");
    }
    clock.mockRestore();
    openHistory();
  }

  it("shows a few conversations at a time, the newest first", async () => {
    await haveConversations(8);
    expect(entries()).toHaveLength(6);
    expect(history().getByRole("status").textContent).toBe("Pages 1 / 2");
    expect(control("Previous page").getAttribute("aria-disabled")).toBe("true");

    control("Next page").focus();
    fireEvent.click(control("Next page"));
    expect(entries()).toHaveLength(2);
    expect(history().getByText("Question 1")).toBeTruthy();
    // It is still there for the keyboard, and does nothing.
    expect(control("Next page").getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(control("Next page"));
    fireEvent.click(control("Next page"));
    expect(history().getByRole("status").textContent).toBe("Pages 2 / 2");

    fireEvent.click(control("Previous page"));
    expect(history().getByText("Question 8")).toBeTruthy();
  }, 20_000);

  it("stays on a page that exists after a deletion or a search", async () => {
    await haveConversations(7);
    fireEvent.click(control("Next page"));
    expect(entries()).toHaveLength(1);
    fireEvent.click(control("Delete conversation: Question 1"));
    expect(entries()).toHaveLength(6);
    expect(history().queryByRole("status")).toBeNull();

    fireEvent.change(history().getByRole("searchbox"), { target: { value: "Question 3" } });
    expect(entries()).toHaveLength(1);
  }, 20_000);

  it("has no pages while everything fits", async () => {
    await haveConversations(2);
    expect(history().queryByRole("button", { name: "Next page" })).toBeNull();
  });
});
