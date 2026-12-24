"use client";

import type { ReactElement } from "react";
import { FiSkipBack } from "@react-icons/all-files/fi/FiSkipBack";
import { FiSkipForward } from "@react-icons/all-files/fi/FiSkipForward";
import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import { FiChevronRight } from "@/shared/ui/fallback-icons";
import { ControlIcon } from "@/shared/ui/control-icon";
import siteBaseline from "@/shared/config/site-baseline.json";
import type { ContainerPageAction, ContainerPageSelection, PaginatedContainer } from "@/entities/docs";
import { containerControlClassName, containerControlIcon } from "./container-controls";
import paginationStyles from "./container-pagination.module.css";

const DEFAULT_LABELS = { first: "First page", previous: "Previous page", next: "Next page", last: "Last page", pages: "Pages" };
const DEFAULT_ICONS = siteBaseline.containerPagination.icons;

interface ContainerPaginationProps {
  container: PaginatedContainer;
  language: string;
  onSelect: (selection: ContainerPageSelection) => void;
}

export function ContainerPagination({ container, language, onSelect }: Readonly<ContainerPaginationProps>): ReactElement {
  return <PaginationControls index={container.index} count={container.items.length} options={container.options} part="pagination"
    language={language} onSelect={(index) => onSelect({ key: container.key, index })} />;
}

export interface PageNavigation {
  index: number;
  count: number;
  onSelect: (index: number) => void;
}

interface PaginationControlsProps extends PageNavigation {
  language: string;
  options: PaginatedContainer["options"];
  /** What the controls are of the page, for whoever acts on what the page draws. */
  part?: string;
}

export function PaginationControls({ index, count, options, language, part, onSelect }: Readonly<PaginationControlsProps>): ReactElement {
  const last = count - 1;
  const labelFor = (action: ContainerPageAction | "pages"): string => {
    const label = options.labels?.[action];
    return (typeof label === "string" ? label : label?.[language] ?? label?.en) || DEFAULT_LABELS[action];
  };
  const controls = [
    { action: "first", destination: 0, disabled: index <= 0, icon: <FiSkipBack aria-hidden /> },
    { action: "previous", destination: index - 1, disabled: index <= 0, icon: <FiChevronLeft aria-hidden /> },
    { action: "next", destination: index + 1, disabled: index >= last, icon: <FiChevronRight aria-hidden /> },
    { action: "last", destination: last, disabled: index >= last, icon: <FiSkipForward aria-hidden /> },
  ] as const;
  return (
    <nav className={paginationStyles.pagination} data-part={part} data-alignment={options.alignment ?? "right"} aria-label={labelFor("pages")}>
      {options.showCount !== false && <output className={paginationStyles.counter}>{labelFor("pages")} {index + 1} / {count}</output>}
      <div className={paginationStyles.buttons}>
        {controls.filter(({ action }) => options.controls?.[action] !== false).map(({ action, destination, disabled, icon }) => (
          <button key={action} type="button" className={containerControlClassName(options.display)}
            disabled={disabled} aria-label={labelFor(action)} title={labelFor(action)} onClick={() => onSelect(destination)}>
            {options.display === "text" ? labelFor(action) : <ControlIcon icon={containerControlIcon(options.icons?.[action] ?? DEFAULT_ICONS[action], options.iconSize)} fallback={icon} />}
          </button>
        ))}
      </div>
    </nav>
  );
}
