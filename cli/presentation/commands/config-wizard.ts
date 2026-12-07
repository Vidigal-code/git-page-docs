import { isAppError } from "@gitpagedocs/tools";
import { AI_MODEL_DEFAULTS } from "../../ai/config";
import type { ProjectSettings } from "../../settings/project-settings";
import type { SettingsScope } from "../../settings/project-settings-store";
import { AI_LANGUAGES, AI_PROVIDER_IDS, SETTING_DESCRIPTIONS, getSetting, setSetting, type SettingKey } from "../../settings/setting-keys";
import { askConfirm, askMultiSelect, askSelect, askText, intro, note, outro } from "../ui/clack";
import { changeLanguage, formatLanguages, formatSettings, type ConfigCommandServices } from "./config-settings";

type Section = "structure" | "ai" | "languages" | "location" | "review" | "save" | "quit";
type LanguageChoice = "add" | "toggle" | "path" | "remove" | "back";

const STRUCTURE_KEYS: readonly SettingKey[] = ["structure.docsDir", "structure.layoutsDir"];
const AI_TEXT_KEYS: readonly SettingKey[] = ["ai.model", "ai.baseUrl", "ai.paths", "ai.outputDir", "ai.filePrefix", "ai.contextPrompt"];

interface WizardState {
  settings: ProjectSettings;
  scope: SettingsScope;
  changed: boolean;
}

/** Asks for one key until the answer is accepted, showing why a value was refused. */
async function askSetting(settings: ProjectSettings, key: SettingKey): Promise<ProjectSettings> {
  const answer = await askText({
    message: `${SETTING_DESCRIPTIONS[key]}:`,
    defaultValue: getSetting(settings, key),
    validate: (value) => {
      try {
        setSetting(settings, key, value);
        return undefined;
      } catch (error) {
        if (isAppError(error)) return error.message;
        throw error;
      }
    },
  });
  return setSetting(settings, key, answer);
}

async function askKeys(settings: ProjectSettings, keys: readonly SettingKey[]): Promise<ProjectSettings> {
  let current = settings;
  for (const key of keys) current = await askSetting(current, key);
  return current;
}

async function editAi(settings: ProjectSettings): Promise<ProjectSettings> {
  const provider = await askSelect(
    "AI provider:",
    AI_PROVIDER_IDS.map((id) => ({ value: id, label: id, hint: `default model ${AI_MODEL_DEFAULTS[id]}` })),
    settings.ai?.provider ?? AI_PROVIDER_IDS[0],
  );
  let current = provider === settings.ai?.provider ? settings : setSetting(settings, "ai.provider", provider);
  current = await askKeys(current, AI_TEXT_KEYS);
  const languages = await askMultiSelect(
    "Languages of the generated pages:",
    AI_LANGUAGES.map((language) => ({ value: language, label: language })),
    [...(current.ai?.languages ?? AI_LANGUAGES)],
  );
  return setSetting(current, "ai.languages", languages.join(","));
}

async function pickLanguage(services: ConfigCommandServices, message: string): Promise<string | null> {
  const settings = await services.store.read();
  const file = await services.siteConfig(settings).read();
  if (!file || file.languages.length === 0) return null;
  return askSelect(message, file.languages.map(({ code, enabled, path }) => ({ value: code, label: code, hint: `${enabled ? "on" : "off"} - ${path}` })));
}

async function runLanguageChoice(services: ConfigCommandServices, choice: Exclude<LanguageChoice, "back">): Promise<void> {
  if (choice === "add") {
    const code = await askText({ message: "Language name (for example en, pt-BR, Portuguese):", validate: (value) => (value.trim() ? undefined : "Required") });
    const file = await askText({ message: "Language file (.json, .js, .mjs or .ts; empty for the langs folder):", defaultValue: "" });
    await changeLanguage(services, code.trim(), "add", file.trim() || undefined);
    return;
  }
  const code = await pickLanguage(services, "Language:");
  if (!code) return;
  if (choice === "toggle") {
    await changeLanguage(services, code, (await askConfirm(`Enable "${code}"?`, true)) ? "on" : "off");
  } else if (choice === "path") {
    const file = await askText({ message: `File of "${code}":`, validate: (value) => (value.trim() ? undefined : "Required") });
    await changeLanguage(services, code, "path", file.trim());
  } else if (await askConfirm(`Remove "${code}" from the site configuration? Its file is kept.`, false)) {
    await changeLanguage(services, code, "remove");
  }
}

/** Languages live in the site configuration, so each change is written at once. */
async function editLanguages(services: ConfigCommandServices): Promise<void> {
  for (;;) {
    const file = await services.siteConfig(await services.store.read()).read();
    if (!file) {
      note("The site configuration does not exist yet. Run `gitpagedocs` to generate it, then manage its languages.", "Languages");
      return;
    }
    note(formatLanguages(file.languages), `Languages of ${file.relativePath}`);
    const choice = await askSelect<LanguageChoice>("Languages:", [
      { value: "add", label: "Add a language" },
      { value: "toggle", label: "Enable or disable a language" },
      { value: "path", label: "Change the file of a language" },
      { value: "remove", label: "Remove a language" },
      { value: "back", label: "Back" },
    ]);
    if (choice === "back") return;
    try {
      await runLanguageChoice(services, choice);
    } catch (error) {
      if (!isAppError(error)) throw error;
      note(error.message, "Not changed");
    }
  }
}

async function askScope(current: SettingsScope, services: ConfigCommandServices): Promise<SettingsScope> {
  return askSelect<SettingsScope>("Where should the settings be saved?", [
    { value: "project", label: "In this project", hint: services.store.pathFor("project") },
    { value: "user", label: "In my user profile", hint: services.store.pathFor("user") },
  ], current);
}

async function editSection(section: Section, state: WizardState, services: ConfigCommandServices): Promise<WizardState> {
  if (section === "structure") return { ...state, settings: await askKeys(state.settings, STRUCTURE_KEYS), changed: true };
  if (section === "ai") return { ...state, settings: await editAi(state.settings), changed: true };
  if (section === "location") return { ...state, scope: await askScope(state.scope, services), changed: true };
  if (section === "languages") await editLanguages(services);
  if (section === "review") note(formatSettings(state.settings), `Settings (${state.scope})`);
  return state;
}

/** `gitpagedocs config` in a terminal: every setting, section by section, saved when the person asks. */
export async function runConfigWizard(services: ConfigCommandServices): Promise<void> {
  intro("GitPageDocs settings");
  let state: WizardState = {
    settings: await services.store.read(),
    scope: (await services.store.locate())?.scope ?? "project",
    changed: false,
  };
  for (;;) {
    const section = await askSelect<Section>("What do you want to configure?", [
      { value: "structure", label: "Folder structure", hint: `${state.settings.structure.docsDir}/, ${state.settings.structure.layoutsDir}/` },
      { value: "languages", label: "Languages", hint: "register, enable, disable, point to a file" },
      { value: "ai", label: "AI provider and options", hint: state.settings.ai ? `${state.settings.ai.provider} / ${state.settings.ai.model}` : "not set" },
      { value: "location", label: "Where the settings are saved", hint: state.scope },
      { value: "review", label: "Review the settings" },
      { value: "save", label: "Save and exit" },
      { value: "quit", label: "Exit without saving" },
    ]);
    if (section === "save") {
      const location = await services.store.write(state.settings, state.scope);
      outro(`Saved to ${location.path}`);
      return;
    }
    if (section === "quit") {
      outro(state.changed ? "Nothing was saved." : "No changes.");
      return;
    }
    state = await editSection(section, state, services);
  }
}
