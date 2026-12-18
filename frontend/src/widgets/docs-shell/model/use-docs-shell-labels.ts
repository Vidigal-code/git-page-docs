import { useMemo } from "react";
import { getLangMenuLabelFromMenu, resolveTranslation, type LoadedDocsData } from "@/entities/docs";

/** Chat texts whose English version lives next to the component that shows them; empty means it is used. */
const AI_CHAT_COMPONENT_LABELS = [
  "aiChatAutoEraseTitle",
  "aiChatAutoEraseDesc",
  "aiChatAutoEraseConfirmBtn",
  "aiChatAutoEraseCancelBtn",
  "aiChatErasedNotice",
  "aiChatServerSignInDesc",
  "aiChatServerSignInBtn",
  "aiChatServerRetryBtn",
  "aiChatServerInvalid",
  "aiChatServerError401",
  "aiChatServerErrorNetwork",
  "aiChatInfoTitle",
  "aiChatInfoIntro",
  "aiChatInfoWorksTitle",
  "aiChatInfoWorksItems",
  "aiChatInfoEraseItems",
  "aiChatInfoLockItems",
  "aiChatInfoHowTitle",
  "aiChatInfoHowItems",
  "aiChatInfoFlowTitle",
  "aiChatInfoFlowItems",
  "aiChatInfoRisksTitle",
  "aiChatInfoRisksItems",
  "aiChatInfoServerIntro",
  "aiChatInfoServerWorksItems",
  "aiChatInfoServerEraseItems",
  "aiChatInfoServerHowItems",
  "aiChatInfoServerFlowItems",
  "aiChatInfoServerRisksItems",
  "aiChatInfoKeylessTitle",
  "aiChatInfoKeylessItems",
  "aiChatInfoBackBtn",
  "aiChatNewChatBtn",
  "aiChatUntitledChat",
  "aiChatTabsLabel",
  "aiChatCloseChatBtn",
  "aiChatHistoryTitle",
  "aiChatHistorySearch",
  "aiChatHistoryEmpty",
  "aiChatHistoryToday",
  "aiChatHistoryYesterday",
  "aiChatHistoryDeleteBtn",
  "aiChatConversationAiBtn",
  "aiChatConversationAiTitle",
  "aiChatConversationAiLabel",
  "aiChatConversationAiShared",
  "aiChatConversationAiOwn",
  "aiChatConversationAiHint",
  "aiChatConversationAiSaveBtn",
  "paginationPages",
  "paginationPrevious",
  "paginationNext",
  "aiChatScopeLabel",
  "aiChatScopeAll",
  "aiChatScopeConversation",
  "aiChatSavedKeyHint",
] as const;

type AiChatComponentLabels = Record<(typeof AI_CHAT_COMPONENT_LABELS)[number], string>;

export interface DocsShellLabels extends AiChatComponentLabels {
  focusSectionsLabel: string;
  focusDocumentsLabel: string;
  focusPreviousSectionLabel: string;
  focusNextSectionLabel: string;
  focusFirstSectionLabel: string;
  focusLastSectionLabel: string;
  focusPreviousDocumentLabel: string;
  focusNextDocumentLabel: string;
  focusFirstDocumentLabel: string;
  focusLastDocumentLabel: string;
  previousLabel: string;
  nextLabel: string;
  browsePrevLabel: string;
  browseNextLabel: string;
  menuOpenLabel: string;
  menuCloseLabel: string;
  quickNavPlaceholder: string;
  noNavigationResults: string;
  navigateHintLabel: string;
  selectHintLabel: string;
  escHintLabel: string;
  closeHintLabel: string;
  fullscreenExpandLabel: string;
  mdCopyLabel: string;
  mdCopiedLabel: string;
  mdCopyErrorLabel: string;
  mdDownloadLabel: string;
  aiChatTitle: string;
  aiChatPlaceholder: string;
  aiChatConfigTitle: string;
  aiChatConfigDesc: string;
  aiChatClearDataBtn: string;
  aiChatSendBtn: string;
  aiChatAttachAriaLabel: string;
  aiChatOpenBtnAriaLabel: string;
  aiChatCloseBtnAriaLabel: string;
  aiChatSystemPrompt: string;
  aiChatEmptyStateGreeting: string;
  aiChatDisclaimer: string;
  aiChatPasswordCreateDesc: string;
  aiChatPasswordUnlockDesc: string;
  aiChatPasswordPlaceholder: string;
  aiChatCreatePasswordBtn: string;
  aiChatUnlockBtn: string;
  aiChatWrongPassword: string;
  aiChatLockBtn: string;
  aiChatProviderLabel: string;
  aiChatApiKeyLabel: string;
  aiChatProviderOpenAI: string;
  aiChatProviderClaude: string;
  aiChatProviderGemini: string;
  aiChatProviderOllama: string;
  aiChatEmptyPageContent: string;
  aiChatNoPageId: string;
  aiChatOllamaUrlLabel: string;
  aiChatClearChatPopupTitle: string;
  aiChatClearChatPopupDesc: string;
  aiChatClearChatConfirmBtn: string;
  aiChatClearChatCancelBtn: string;
  aiChatClearDataPopupTitle: string;
  aiChatClearDataPopupDesc: string;
  aiChatClearDataConfirmBtn: string;
  aiChatClearDataCancelBtn: string;
  aiChatUserLabel: string;
  aiChatApiError: string;
  aiChatError401: string;
  aiChatError429: string;
  aiChatError500: string;
  aiChatErrorGeneric: string;
  aiChatSaveStartBtn: string;
  aiChatAttachedFilesLabel: string;
  aiChatRemoveAttachmentBtn: string;
  aiChatCancelResponseLabel: string;
  aiChatResetBtn: string;
  aiChatResetPopupTitle: string;
  aiChatResetPopupDesc: string;
  aiChatResetConfirmBtn: string;
  aiChatResetCancelBtn: string;
  aiChatRetryHint: string;
  aiChatAutoLockTitle: string;
  aiChatAutoLockDesc: string;
  aiChatAutoLockConfirmBtn: string;
  aiChatAutoLockCancelBtn: string;
  aiChatInfoBtn: string;
  docsAccessGateTitle: string;
  docsAccessGateDescription: string;
  docsAccessInputPlaceholder: string;
  docsAccessUnlockBtn: string;
  docsAccessWrongCredential: string;
  docsAccessLockTooltip: string;
  docsAccessBlockPopupTitle: string;
  docsAccessBlockPopupDesc: string;
  docsAccessBlockConfirmBtn: string;
  docsAccessBlockCancelBtn: string;
}

export function useDocsShellLabels(data: LoadedDocsData, language: string): DocsShellLabels {
  return useMemo(() => {
    const previousLabel = resolveTranslation(
      data.config.translations?.navigation?.previous,
      language,
      "Previous",
    );
    const nextLabel = resolveTranslation(data.config.translations?.navigation?.next, language, "Next");
    const browsePrevLabel = resolveTranslation(
      data.config.translations?.navigation?.browsePrev,
      language,
      previousLabel,
    );
    const browseNextLabel = resolveTranslation(
      data.config.translations?.navigation?.browseNext,
      language,
      nextLabel,
    );
    const menuCloseLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "menuClose",
      resolveTranslation(data.config.translations?.navigation?.menuClose, language, "Close"),
    );
    const menuOpenLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "menuOpen",
      resolveTranslation(data.config.translations?.navigation?.menuOpen, language, "Menu"),
    );
    const quickNavPlaceholder = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "typeToNavigate",
      "Type to navigate...",
    );
    const noNavigationResults = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "noNavigationResults",
      "No navigation results.",
    );
    const navigateHintLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "navigateHint",
      "Navigate",
    );
    const selectHintLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "selectHint",
      "Select",
    );
    const escHintLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "escHint",
      "ESC",
    );
    const closeHintLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "closeHint",
      menuCloseLabel,
    );
    const fullscreenExpandLabel = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "showMenu",
      "Fullscreen",
    );
    const mdCopyLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "mdCopyLabel", "Copy markdown");
    const mdCopiedLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "mdCopiedLabel", "Copied!");
    const mdCopyErrorLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "mdCopyErrorLabel", "Could not copy");
    const mdDownloadLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "mdDownloadLabel", "Download .md");
    const aiChatTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatTitle", "AI Assistant");
    const aiChatPlaceholder = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatPlaceholder", "Ask about the documentation...");
    const aiChatConfigTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatConfigTitle", "Configure AI");
    const aiChatConfigDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatConfigDesc", "Enter your API key to enable the chat.");
    const aiChatClearDataBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearDataBtn", "Clear local data");
    const aiChatSendBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatSendBtn", "Send");
    const aiChatAttachAriaLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatAttachAriaLabel", "Attach audio or image file");
    const aiChatOpenBtnAriaLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatOpenBtnAriaLabel", "Open AI Chat");
    const aiChatCloseBtnAriaLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatCloseBtnAriaLabel", "Close chat");
    const aiChatSystemPrompt = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatSystemPrompt", "You are the official AI documentation assistant for the '{headerName}' project. Your primary role is to answer questions strictly related to the project's documentation, configurations (like config.json), and markdown files located in the 'gitpagedocs' directory. Be highly professional and helpful.\n\nIMPORTANT: You MUST address the user and respond EXCLUSIVELY in the following language: {language}.\n\nHere is the raw content of the active page the user is currently looking at:\n[Page ID]: {pageId}\n[Hidden Current Context Content]:\n{rawContent}");
    const aiChatEmptyStateGreeting = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatEmptyStateGreeting", "Hello! I am the artificial intelligence assistant of this documentation. You can ask me questions about the content or search for a term across the documentation. How can I help you today?");
    const aiChatDisclaimer = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatDisclaimer", "AI can make mistakes. Always verify the information.");
    const aiChatPasswordCreateDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatPasswordCreateDesc", "Create a local password to encrypt your API keys.");
    const aiChatPasswordUnlockDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatPasswordUnlockDesc", "Enter your local password to unlock.");
    const aiChatPasswordPlaceholder = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatPasswordPlaceholder", "Local password");
    const aiChatCreatePasswordBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatCreatePasswordBtn", "Create password");
    const aiChatUnlockBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatUnlockBtn", "Unlock");
    const aiChatWrongPassword = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatWrongPassword", "Incorrect password.");
    const aiChatLockBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatLockBtn", "Lock");

    // Auth and API Key texts
    const aiChatProviderLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatProviderLabel", "Provider:");
    const aiChatApiKeyLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatApiKeyLabel", "API Key (leave blank for Local AI):");
    const aiChatProviderOpenAI = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatProviderOpenAI", "OpenAI");
    const aiChatProviderClaude = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatProviderClaude", "Anthropic Claude");
    const aiChatProviderGemini = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatProviderGemini", "Google Gemini");
    const aiChatProviderOllama = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatProviderOllama", "Ollama");

    // Content states
    const aiChatEmptyPageContent = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatEmptyPageContent", "No compatible active page.");
    const aiChatNoPageId = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatNoPageId", "No page");
    const aiChatOllamaUrlLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatOllamaUrlLabel", "Ollama API URL (leave blank for local)");

    // Popups
    const aiChatClearChatPopupTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearChatPopupTitle", "Clear conversation?");
    const aiChatClearChatPopupDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearChatPopupDesc", "This will delete the messages of this conversation. The other ones stay in the history. This action cannot be undone.");
    const aiChatClearChatConfirmBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearChatConfirmBtn", "Yes, delete");
    const aiChatClearChatCancelBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearChatCancelBtn", "Cancel");
    const aiChatClearDataPopupTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearDataPopupTitle", "Erase all data?");
    const aiChatClearDataPopupDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearDataPopupDesc", "This will delete every conversation of the history, the API keys and the local password. This action cannot be undone.");
    const aiChatClearDataConfirmBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearDataConfirmBtn", "Yes, erase everything");
    const aiChatClearDataCancelBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatClearDataCancelBtn", "Cancel");
    const aiChatUserLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatUserLabel", "You");
    const aiChatApiError = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatApiError", "An API connection error occurred.");
    const aiChatError401 = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatError401", "Invalid access key or unauthorized provider.");
    const aiChatError429 = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatError429", "Rate limit exceeded. Please try again later.");
    const aiChatError500 = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatError500", "An internal server error occurred on the AI model.");
    const aiChatErrorGeneric = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatErrorGeneric", "An unexpected error occurred while communicating with the AI.");

    // Chat strings migrated from hardcoded literals
    const aiChatSaveStartBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatSaveStartBtn", "Save & Start Chatting");
    const aiChatAttachedFilesLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatAttachedFilesLabel", "file(s) attached");
    const aiChatRemoveAttachmentBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatRemoveAttachmentBtn", "Remove");
    const aiChatCancelResponseLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatCancelResponseLabel", "Cancel response");
    const aiChatResetBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatResetBtn", "Reset password");
    const aiChatResetPopupTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatResetPopupTitle", "Reset password?");
    const aiChatResetPopupDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatResetPopupDesc", "This erases the saved API keys, every conversation and the local password. You will then create a new password. This cannot be undone.");
    const aiChatResetConfirmBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatResetConfirmBtn", "Yes, reset");
    const aiChatResetCancelBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatResetCancelBtn", "Cancel");
    const aiChatRetryHint = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatRetryHint", "Try again!");
    const aiChatAutoLockTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatAutoLockTitle", "Inactivity lock");
    const aiChatAutoLockDesc = getLangMenuLabelFromMenu(
      data.config.site.langmenu,
      language,
      "aiChatAutoLockDesc",
      "You have not used the AI for a while. The chat locks and your keys stay encrypted in {seconds}s.",
    );
    const aiChatAutoLockConfirmBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatAutoLockConfirmBtn", "OK");
    const aiChatAutoLockCancelBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatAutoLockCancelBtn", "Cancel");
    // Long guide copy: an empty fallback lets the panel use its built-in English text.
    const aiChatInfoBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "aiChatInfoBtn", "How to use and risks");
    const aiChatComponentLabels = Object.fromEntries(
      AI_CHAT_COMPONENT_LABELS.map((key) => [key, getLangMenuLabelFromMenu(data.config.site.langmenu, language, key, "")]),
    ) as AiChatComponentLabels;

    // Documentation access gate
    const docsAccessGateTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessGateTitle", "Protected documentation");
    const docsAccessGateDescription = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessGateDescription", "Enter the password or private key to view the documentation.");
    const docsAccessInputPlaceholder = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessInputPlaceholder", "Password or private key");
    const docsAccessUnlockBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessUnlockBtn", "Unlock");
    const docsAccessWrongCredential = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessWrongCredential", "Incorrect password or key.");
    const docsAccessLockTooltip = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessLockTooltip", "Lock documentation");
    const docsAccessBlockPopupTitle = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessBlockPopupTitle", "Block the documentation?");
    const docsAccessBlockPopupDesc = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessBlockPopupDesc", "You'll need the password again on your next visit.");
    const docsAccessBlockConfirmBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessBlockConfirmBtn", "Yes, block");
    const docsAccessBlockCancelBtn = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "docsAccessBlockCancelBtn", "Cancel");

    return {
      previousLabel,
      nextLabel,
      browsePrevLabel,
      browseNextLabel,
      menuOpenLabel,
      menuCloseLabel,
      quickNavPlaceholder,
      noNavigationResults,
      navigateHintLabel,
      selectHintLabel,
      escHintLabel,
      closeHintLabel,
      fullscreenExpandLabel,
      mdCopyLabel,
      mdCopiedLabel,
      mdCopyErrorLabel,
      mdDownloadLabel,
      focusSectionsLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusSectionsLabel", "Sections"),
      focusDocumentsLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusDocumentsLabel", "Documents"),
      focusPreviousSectionLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusPreviousSectionLabel", "Previous section"),
      focusNextSectionLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusNextSectionLabel", "Next section"),
      focusFirstSectionLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusFirstSection", "First section"),
      focusLastSectionLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusLastSection", "Last section"),
      focusPreviousDocumentLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusPreviousDocumentLabel", "Previous document"),
      focusNextDocumentLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusNextDocumentLabel", "Next document"),
      focusFirstDocumentLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusFirstDocument", "First document"),
      focusLastDocumentLabel: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "focusLastDocument", "Last document"),
      aiChatTitle,
      aiChatPlaceholder,
      aiChatConfigTitle,
      aiChatConfigDesc,
      aiChatClearDataBtn,
      aiChatPasswordCreateDesc,
      aiChatPasswordUnlockDesc,
      aiChatPasswordPlaceholder,
      aiChatCreatePasswordBtn,
      aiChatUnlockBtn,
      aiChatWrongPassword,
      aiChatLockBtn,
      aiChatSendBtn,
      aiChatAttachAriaLabel,
      aiChatOpenBtnAriaLabel,
      aiChatCloseBtnAriaLabel,
      aiChatSystemPrompt,
      aiChatEmptyStateGreeting,
      aiChatDisclaimer,
      aiChatProviderLabel,
      aiChatApiKeyLabel,
      aiChatProviderOpenAI,
      aiChatProviderClaude,
      aiChatProviderGemini,
      aiChatProviderOllama,
      aiChatEmptyPageContent,
      aiChatNoPageId,
      aiChatOllamaUrlLabel,
      aiChatClearChatPopupTitle,
      aiChatClearChatPopupDesc,
      aiChatClearChatConfirmBtn,
      aiChatClearChatCancelBtn,
      aiChatClearDataPopupTitle,
      aiChatClearDataPopupDesc,
      aiChatClearDataConfirmBtn,
      aiChatClearDataCancelBtn,
      aiChatUserLabel,
      aiChatApiError,
      aiChatError401,
      aiChatError429,
      aiChatError500,
      aiChatErrorGeneric,
      aiChatSaveStartBtn,
      aiChatAttachedFilesLabel,
      aiChatRemoveAttachmentBtn,
      aiChatCancelResponseLabel,
      aiChatResetBtn,
      aiChatResetPopupTitle,
      aiChatResetPopupDesc,
      aiChatResetConfirmBtn,
      aiChatResetCancelBtn,
      aiChatRetryHint,
      aiChatAutoLockTitle,
      aiChatAutoLockDesc,
      aiChatAutoLockConfirmBtn,
      aiChatAutoLockCancelBtn,
      aiChatInfoBtn,
      ...aiChatComponentLabels,
      docsAccessGateTitle,
      docsAccessGateDescription,
      docsAccessInputPlaceholder,
      docsAccessUnlockBtn,
      docsAccessWrongCredential,
      docsAccessLockTooltip,
      docsAccessBlockPopupTitle,
      docsAccessBlockPopupDesc,
      docsAccessBlockConfirmBtn,
      docsAccessBlockCancelBtn,
    };
  }, [data.config.site.langmenu, data.config.translations, language]);
}
