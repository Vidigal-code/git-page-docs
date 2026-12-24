import { useState } from "react";

/**
 * `sidebarOpenByDefault` says how the desktop sidebar is until the reader opens
 * or closes it. A sidebar that floats over the content starts collapsed: the
 * page loads with the nav rail and the full-width content, and expanding never
 * reflows the page. One that stands beside the content may start open.
 *
 * `isSidebarAside` closes it for as long as a page that hosts the documentation
 * needs what it covers. The reader can open it over the page meanwhile, and has
 * it as it was once that is over.
 */
export function useDocsShellPopups(sidebarOpenByDefault = false, isSidebarAside = false) {
  const [menuOpen, setMenuOpen] = useState(false);
  // What the reader chose; nothing until the sidebar is opened or closed.
  const [sidebarChoice, setSidebarChoice] = useState<boolean | null>(null);
  const [isOpenAside, setIsOpenAside] = useState(false);
  if (isOpenAside && !isSidebarAside) setIsOpenAside(false);
  const sidebarOpen = isSidebarAside ? isOpenAside : sidebarChoice ?? sidebarOpenByDefault;
  const [versionLinksPopupOpen, setVersionLinksPopupOpen] = useState(false);
  const [infoPopupOpen, setInfoPopupOpen] = useState(false);

  return {
    menuOpen,
    setMenuOpen,
    sidebarOpen,
    setSidebarOpen: isSidebarAside ? setIsOpenAside : setSidebarChoice,
    versionLinksPopupOpen,
    setVersionLinksPopupOpen,
    infoPopupOpen,
    setInfoPopupOpen,
  };
}
