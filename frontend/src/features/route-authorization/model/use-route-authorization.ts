"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  AuthConfig,
  ExternalAuthProviderType,
  GitPageDocsConfig,
  LanguageCode,
  LoadedDocsData,
  RouteAuthorizationConfig,
} from "@/entities/docs";
import { getLangMenuLabelFromMenu } from "@/entities/docs";
import { resolveExternalProviderState } from "../infrastructure/external-auth-adapters";
import { evaluateRouteAccess } from "./access-policy";
import { resolveRouteAuthorizationTarget } from "./resolve-route-authorization";
import type { ExternalProviderState, RouteAccessDeniedReason } from "./types";

const ACCESS_KEYS_STORAGE_PREFIX = "git-page-docs:route-auth:keys";
const ROLES_STORAGE_PREFIX = "git-page-docs:route-auth:roles";

function normalizeSiteName(siteName: string): string {
  return siteName.toLowerCase().replaceAll(" ", "-");
}

function buildKeysStorageKey(siteName: string): string {
  return `${ACCESS_KEYS_STORAGE_PREFIX}:${normalizeSiteName(siteName)}`;
}

function buildRolesStorageKey(siteName: string, authConfig: AuthConfig | undefined): string {
  return authConfig?.rolesStorageKey ?? `${ROLES_STORAGE_PREFIX}:${normalizeSiteName(siteName)}`;
}

function parseStoredList(rawValue: string | null): string[] {
  if (!rawValue) return [];
  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item).trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function parseRolesFromQuery(searchParams: URLSearchParams): string[] {
  const value = searchParams.get("authRoles");
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.map((item) => item.trim()).filter(Boolean)));
}

function toLowerUnique(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim().toLowerCase()).filter(Boolean)));
}

type LangMenuConfig = GitPageDocsConfig["site"]["langmenu"];

function reasonMessage(
  reason: RouteAccessDeniedReason,
  language: LanguageCode,
  routeTitle: string | undefined,
  langmenu: LangMenuConfig,
): string {
  const titleSuffix = routeTitle ? ` (${routeTitle})` : "";
  const suffixVar = "{titleSuffix}";

  if (reason === "missing_access_key") {
    return getLangMenuLabelFromMenu(langmenu, language, "authAccessDenied", `Access denied${suffixVar}: access key required.`).replace(suffixVar, titleSuffix);
  }
  if (reason === "missing_roles") {
    return getLangMenuLabelFromMenu(langmenu, language, "authMissingRoles", `Access denied${suffixVar}: missing required roles.`).replace(suffixVar, titleSuffix);
  }
  if (reason === "provider_not_allowed") {
    return getLangMenuLabelFromMenu(langmenu, language, "authProviderNotAllowed", `Access denied${suffixVar}: external provider not allowed for this route.`).replace(suffixVar, titleSuffix);
  }

  return getLangMenuLabelFromMenu(langmenu, language, "authExternalRequired", `Access denied${suffixVar}: external authentication required.`).replace(suffixVar, titleSuffix);
}

export function useRouteAuthorization(data: LoadedDocsData, language: LanguageCode, searchParams: URLSearchParams) {
  const authConfig = data.config.auth;
  const siteName = data.config.site.name;
  const siteLangMenu = data.config.site.langmenu;
  const [unlockedKeyIds, setUnlockedKeyIds] = useState<string[]>([]);
  const [storedRoles, setStoredRoles] = useState<string[]>([]);
  const [providerStates, setProviderStates] = useState<ExternalProviderState[]>([]);
  const [providersResolved, setProvidersResolved] = useState(false);

  const keysStorageKey = useMemo(() => buildKeysStorageKey(siteName), [siteName]);
  const rolesStorageKey = useMemo(() => buildRolesStorageKey(siteName, authConfig), [siteName, authConfig]);

  useEffect(() => {
    try {
      setUnlockedKeyIds(parseStoredList(window.localStorage.getItem(keysStorageKey)));
    } catch {
      setUnlockedKeyIds([]);
    }
  }, [keysStorageKey]);

  useEffect(() => {
    try {
      setStoredRoles(
        parseStoredList(window.localStorage.getItem(rolesStorageKey)).map((role) => role.toLowerCase()),
      );
    } catch {
      setStoredRoles([]);
    }
  }, [rolesStorageKey]);

  const queryRoles = useMemo(() => parseRolesFromQuery(searchParams), [searchParams]);

  useEffect(() => {
    let cancelled = false;
    const providers = (authConfig?.providers ?? []).filter((provider) => provider.enabled !== false);
    if (!providers.length) {
      setProviderStates([]);
      setProvidersResolved(true);
      return () => {
        cancelled = true;
      };
    }

    setProvidersResolved(false);
    Promise.all(providers.map((provider) => resolveExternalProviderState(provider)))
      .then((states) => {
        if (cancelled) return;
        setProviderStates(states);
        setProvidersResolved(true);
      })
      .catch(() => {
        if (cancelled) return;
        setProviderStates([]);
        setProvidersResolved(true);
      });

    return () => {
      cancelled = true;
    };
  }, [authConfig?.providers]);

  const providerRoles = useMemo(
    () =>
      providerStates
        .filter((provider) => provider.authenticated)
        .flatMap((provider) => provider.roles)
        .map((role) => role.toLowerCase()),
    [providerStates],
  );
  const authenticatedProviders = useMemo<ExternalAuthProviderType[]>(
    () =>
      providerStates
        .filter((provider) => provider.authenticated)
        .map((provider) => provider.provider),
    [providerStates],
  );
  const effectiveRoles = useMemo(
    () => toLowerUnique([...storedRoles, ...queryRoles, ...providerRoles]),
    [storedRoles, queryRoles, providerRoles],
  );

  const persistUnlockedKeys = useCallback(
    (nextKeys: string[]) => {
      try {
        window.localStorage.setItem(keysStorageKey, JSON.stringify(nextKeys));
      } catch {
        // Ignore storage failures (private mode, blocked storage).
      }
    },
    [keysStorageKey],
  );

  /** Prompts for the key; returns the updated unlocked-key list on success, null otherwise. */
  const tryUnlockAccessKey = useCallback(
    (accessKeyId: string): string[] | null => {
      const expected = authConfig?.accessKeys?.[accessKeyId];
      if (!expected) return null;
      const promptLabelTemplate = getLangMenuLabelFromMenu(
        siteLangMenu,
        language,
        "authEnterAccessKeyFor",
        "Enter access key for '{accessKeyId}':"
      );
      const promptLabel = promptLabelTemplate.replace("{accessKeyId}", accessKeyId);
      const input = window.prompt(promptLabel);
      if (typeof input !== "string") return null;
      if (input.trim() !== expected) return null;

      const updated = unique([...unlockedKeyIds, accessKeyId]);
      setUnlockedKeyIds(updated);
      persistUnlockedKeys(updated);
      return updated;
    },
    [authConfig?.accessKeys, language, persistUnlockedKeys, siteLangMenu, unlockedKeyIds],
  );

  const evaluatePathAccessWithKeys = useCallback(
    (pathClick: string, keyIds: string[]) => {
      const target = resolveRouteAuthorizationTarget(data, pathClick, language);
      const result = evaluateRouteAccess(target?.authorization, authConfig, {
        unlockedKeyIds: keyIds,
        roles: effectiveRoles,
        authenticatedProviders,
      });
      return { ...result, target };
    },
    [authConfig, authenticatedProviders, data, effectiveRoles, language],
  );

  const evaluatePathAccess = useCallback(
    (pathClick: string) => evaluatePathAccessWithKeys(pathClick, unlockedKeyIds),
    [evaluatePathAccessWithKeys, unlockedKeyIds],
  );

  const isRouteAccessible = useCallback(
    (authorization: RouteAuthorizationConfig | undefined): boolean => evaluateRouteAccess(authorization, authConfig, {
      unlockedKeyIds,
      roles: effectiveRoles,
      authenticatedProviders,
    }).allowed,
    [authConfig, authenticatedProviders, effectiveRoles, unlockedKeyIds],
  );

  const ensurePathAccess = useCallback(
    async (pathClick: string) => {
      const initial = evaluatePathAccess(pathClick);
      if (initial.allowed) return initial;

      const accessKeyId = initial.target?.authorization?.accessKeyId;
      if (initial.reason === "missing_access_key" && accessKeyId) {
        const unlockedKeyIdsNow = tryUnlockAccessKey(accessKeyId);
        if (unlockedKeyIdsNow) {
          // The state update above has not re-rendered yet, so evaluate with
          // the freshly unlocked list instead of the memoized (stale) one.
          return evaluatePathAccessWithKeys(pathClick, unlockedKeyIdsNow);
        }
      }
      return initial;
    },
    [evaluatePathAccess, evaluatePathAccessWithKeys, tryUnlockAccessKey],
  );

  const isPageAccessible = useCallback(
    (pageIndex: number): boolean => {
      const page = data.pages?.[pageIndex];
      if (!page) return false;
      if (page.blocks !== undefined) return isRouteAccessible(page.authorization);
      const candidates = [
        page.md?.config?.path?.[language] ?? page.md?.config?.path?.en,
        page.html?.config?.path?.[language] ?? page.html?.config?.path?.en,
        page.html?.config?.url?.[language] ?? page.html?.config?.url?.en,
        page.video ? `page:${page.video.routeId}` : undefined,
        page.pdf ? page.pdf.config.pdf?.pathPdf[language] ?? `page:${page.pdf.routeId}` : undefined,
        page.mmd ? `page:${page.mmd.routeId}` : undefined,
        page.code ? `page:${page.code.routeId}` : undefined,
        page.downloads ? `page:${page.downloads.routeId}` : undefined,
        page.home ? `page:${page.home.routeId}` : undefined,
        page.links ? `page:${page.links.routeId}` : undefined,
      ].filter((candidate): candidate is string => Boolean(candidate));

      if (!candidates.length) return true;
      return candidates.some((candidate) => evaluatePathAccess(candidate).allowed);
    },
    [data.pages, evaluatePathAccess, isRouteAccessible, language],
  );

  const firstAccessiblePageIndex = useMemo(() => {
    for (let index = 0; index < (data.pages?.length ?? 0); index += 1) {
      if (isPageAccessible(index)) return index;
    }
    return 0;
  }, [data.pages, isPageAccessible]);

  const getDeniedMessage = useCallback(
    (pathClick: string) => {
      const decision = evaluatePathAccess(pathClick);
      if (decision.allowed || !decision.reason) return undefined;
      return reasonMessage(decision.reason, language, decision.target?.title, siteLangMenu);
    },
    [evaluatePathAccess, language, siteLangMenu],
  );

  return {
    providersResolved,
    effectiveRoles,
    authenticatedProviders,
    evaluatePathAccess,
    isRouteAccessible,
    ensurePathAccess,
    isPageAccessible,
    firstAccessiblePageIndex,
    getDeniedMessage,
  };
}
