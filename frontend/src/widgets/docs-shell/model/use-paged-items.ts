"use client";

import { useState } from "react";

export interface PagedItems<T> {
  /** The items of the current page; all of them when there is one page. */
  items: readonly T[];
  /** Current page, from 1. */
  page: number;
  pageCount: number;
  previous: () => void;
  next: () => void;
}

/** A page size that keeps every item on one page. */
export const ALL_ON_ONE_PAGE = Number.POSITIVE_INFINITY;

/** How many pages `itemCount` items take, `pageSize` to a page; at least one. */
export function pageCountOf(itemCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(itemCount / Math.max(1, pageSize)));
}

/**
 * Shows `items` one page at a time, `pageSize` to a page. The page asked for is
 * kept inside what exists, so a list that gets shorter never shows an empty page.
 */
export function usePagedItems<T>(items: readonly T[], pageSize: number): PagedItems<T> {
  const [requestedPage, setRequestedPage] = useState(1);
  const pageCount = pageCountOf(items.length, pageSize);
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * Math.max(1, pageSize);
  return {
    items: pageCount === 1 ? items : items.slice(start, start + pageSize),
    page,
    pageCount,
    previous: () => setRequestedPage(Math.max(1, page - 1)),
    next: () => setRequestedPage(Math.min(pageCount, page + 1)),
  };
}
