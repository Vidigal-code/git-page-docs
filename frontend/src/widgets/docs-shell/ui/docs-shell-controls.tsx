import { showsHeaderControl, type HeaderControl, type VersionLinkOption } from "@/entities/docs";
import { DocsShellControlsAudio } from "./docs-shell-controls-audio";
import { DocsShellControlsIcons } from "./docs-shell-controls-icons";
import { JsonContextButton } from "@/features/json-context";
import { LanguageSelector } from "@/features/language-selector";
import { QuickNavigationTrigger } from "@/features/quick-navigation";
import { ThemeModeToggle } from "@/features/theme-switcher";
import { ThemeSelector } from "@/features/theme-selector";
import { VersionSelector } from "@/features/version-selector";
import { ControlIcon } from "@/shared/ui/control-icon";
import { FiLayout } from "@react-icons/all-files/fi/FiLayout";
import { DropdownSelector } from "@/shared/ui/dropdown-selector";
import { selectContainerMode } from "../model/container-mode";
import { LuScanEye } from "@/shared/ui/fallback-icons";
import type {
  DocsShellControlsBaseProps,
  DocsShellControlsAudioProps,
} from "../model/docs-shell-config-types";
import styles from "../docs-shell.module.css";

export type DocsShellControlsProps = DocsShellControlsBaseProps & DocsShellControlsAudioProps;

/** What the button of the repository links opens when the site leaves it out of the header. */
const NO_VERSION_LINKS: VersionLinkOption[] = [];

/**
 * The controls of the header. Each is drawn when the site has what it opens
 * and does not leave it out with `headerControls`.
 */
export function DocsShellControls({
  headerControls,
  fallbackProjectLink,
  projectLabel,
  useReactProjectLinkIcon,
  projectLinkReactIconTag,
  projectLinkReactIconStyle,
  versionLinkOptionsWithLabels,
  versionLinksLabel,
  useReactVersionLinksIcon,
  versionLinksIconTag,
  versionLinksIconStyle,
  versionLinksIconImage,
  versionLinksIconImgWidth,
  versionLinksIconImgHeight,
  infoIconImgWidth,
  infoIconImgHeight,
  previewIconImgWidth,
  previewIconImgHeight,
  showInfoButton,
  updateDate: _updateDate,
  lastUpdateLabel,
  useReactInfoIcon,
  infoIconTag,
  infoIconStyle,
  infoIconImage,
  showPreviewButton,
  previewProjectUrl,
  useReactPreviewIcon,
  previewIconTag,
  previewIconStyle,
  previewIconImage,
  jsonContext,
  jsonContextIcon,
  focusModeEnabled,
  focusModeLabel,
  focusModeIcon,
  activeNavigation,
  quickNavLabel,
  quickNavigationIcon,
  showVersionSelector,
  availableVersions,
  selectedVersionValue,
  versionLabel,
  versionSelectorIcon,
  isLanguageSelectVisible,
  availableLanguages,
  language,
  languageLabelResolver,
  selectorDialogLabels,
  languageSelectorIcon,
  containerModeSelector,
  containerMode,
  themeSelectorIcon,
  hideThemeSelector,
  activeThemeId,
  layouts,
  canToggleMode,
  nextModeIsDark,
  darkModeLabel,
  lightModeLabel,
  showAudioPlayer,
  audioPlayerConfig,
  themeVarsStyle,
  audioPlayIconTag,
  audioPlayIconStyle,
  audioPauseIconTag,
  audioPlayLabel,
  audioPauseLabel,
  onOpenVersionLinksPopup,
  onOpenInfoPopup,
  onOpenFocusMode,
  onOpenQuickNavigation,
  onVersionChange,
  onLanguageChange,
  onThemeChange,
  onToggleMode,
}: DocsShellControlsProps) {
  const shows = (control: HeaderControl): boolean => showsHeaderControl(headerControls, control);
  return (
    <>
      <DocsShellControlsIcons
        fallbackProjectLink={shows("projectLink") ? fallbackProjectLink : undefined}
        projectLabel={projectLabel}
        useReactProjectLinkIcon={useReactProjectLinkIcon}
        projectLinkReactIconTag={projectLinkReactIconTag}
        projectLinkReactIconStyle={projectLinkReactIconStyle}
        versionLinkOptionsWithLabels={shows("versionLinks") ? versionLinkOptionsWithLabels : NO_VERSION_LINKS}
        versionLinksLabel={versionLinksLabel}
        useReactVersionLinksIcon={useReactVersionLinksIcon}
        versionLinksIconTag={versionLinksIconTag}
        versionLinksIconStyle={versionLinksIconStyle}
        versionLinksIconImage={versionLinksIconImage}
        versionLinksIconImgWidth={versionLinksIconImgWidth}
        versionLinksIconImgHeight={versionLinksIconImgHeight}
        infoIconImgWidth={infoIconImgWidth}
        infoIconImgHeight={infoIconImgHeight}
        previewIconImgWidth={previewIconImgWidth}
        previewIconImgHeight={previewIconImgHeight}
        showInfoButton={showInfoButton && shows("info")}
        lastUpdateLabel={lastUpdateLabel}
        useReactInfoIcon={useReactInfoIcon}
        infoIconTag={infoIconTag}
        infoIconStyle={infoIconStyle}
        infoIconImage={infoIconImage}
        showPreviewButton={showPreviewButton && shows("preview")}
        previewProjectUrl={previewProjectUrl}
        useReactPreviewIcon={useReactPreviewIcon}
        previewIconTag={previewIconTag}
        previewIconStyle={previewIconStyle}
        previewIconImage={previewIconImage}
        onOpenVersionLinksPopup={onOpenVersionLinksPopup}
        onOpenInfoPopup={onOpenInfoPopup}
      />
      {jsonContext && shows("jsonContext") && (
        <JsonContextButton
          className={`${styles.button} ${styles.headerIconButton}`}
          label={jsonContext.labels.title}
          icon={jsonContextIcon}
          files={jsonContext.files}
          language={language}
          fileName={jsonContext.fileName}
          labels={jsonContext.labels}
          closeLabel={selectorDialogLabels?.close}
        />
      )}
      <DocsShellControlsAudio
        showAudioPlayer={showAudioPlayer}
        audioPlayerConfig={audioPlayerConfig}
        audioPlayIconTag={audioPlayIconTag}
        audioPlayIconStyle={audioPlayIconStyle}
        audioPauseIconTag={audioPauseIconTag}
        audioPlayLabel={audioPlayLabel}
        audioPauseLabel={audioPauseLabel}
      />
      {focusModeEnabled && (
        <button
          type="button"
          className={focusModeIcon ? `${styles.button} ${styles.modeIconButton}` : styles.button}
          onClick={onOpenFocusMode}
          aria-label={focusModeLabel}
          title={focusModeLabel}
        >
          {focusModeIcon ? <ControlIcon icon={focusModeIcon} fallback={<LuScanEye aria-hidden />} /> : focusModeLabel}
        </button>
      )}
      {activeNavigation && shows("quickNavigation") && <QuickNavigationTrigger className={quickNavigationIcon ? `${styles.button} ${styles.modeIconButton}` : styles.button} label={quickNavLabel} icon={quickNavigationIcon} onClick={onOpenQuickNavigation} />}
      {showVersionSelector && shows("versionSelector") && (
        <VersionSelector
          className={versionSelectorIcon ? `${styles.button} ${styles.modeIconButton}` : styles.select}
          icon={versionSelectorIcon}
          versions={availableVersions}
          value={selectedVersionValue}
          onChange={onVersionChange}
          ariaLabel={versionLabel}
          closeLabel={selectorDialogLabels?.close}
          themeVarsStyle={themeVarsStyle}
        />
      )}
      {isLanguageSelectVisible && shows("languageSelector") && (
        <LanguageSelector
          className={languageSelectorIcon ? `${styles.button} ${styles.modeIconButton}` : styles.select}
          icon={languageSelectorIcon}
          languages={availableLanguages}
          value={language}
          onChange={onLanguageChange}
          getLabel={languageLabelResolver}
          ariaLabel="Language selector"
          dialogTitle={selectorDialogLabels?.language}
          closeLabel={selectorDialogLabels?.close}
          themeVarsStyle={themeVarsStyle}
        />
      )}
      {containerModeSelector && containerMode && shows("containerModeSelector") && (
        <DropdownSelector
          className={containerModeSelector.icon ? `${styles.button} ${styles.modeIconButton}` : styles.select}
          triggerIcon={containerModeSelector.icon && <ControlIcon icon={containerModeSelector.icon} fallback={<FiLayout aria-hidden />} />}
          label={containerModeSelector.label}
          options={containerModeSelector.options}
          selectedId={containerMode}
          onSelect={selectContainerMode}
          closeLabel={selectorDialogLabels?.close}
          themeVarsStyle={themeVarsStyle}
        />
      )}
      {!hideThemeSelector && shows("themeSelector") && (
        <ThemeSelector
          className={themeSelectorIcon ? `${styles.button} ${styles.modeIconButton}` : styles.select}
          icon={themeSelectorIcon}
          layouts={layouts}
          value={activeThemeId}
          onChange={onThemeChange}
          ariaLabel="Theme selector"
          dialogTitle={selectorDialogLabels?.theme}
          closeLabel={selectorDialogLabels?.close}
          search={selectorDialogLabels?.themeSearch}
          themeVarsStyle={themeVarsStyle}
        />
      )}
      <ThemeModeToggle
        className={`${styles.button} ${styles.modeIconButton}`}
        isDarkMode={nextModeIsDark}
        canToggle={canToggleMode && shows("themeModeToggle")}
        label={nextModeIsDark ? darkModeLabel : lightModeLabel}
        onToggle={onToggleMode}
      />
    </>
  );
}
