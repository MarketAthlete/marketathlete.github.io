/*
 * The folder this build of the house is served from. It is empty at the house's own address, "/preview" for the
 * preview, and "/earlier/<name>" for an earlier version kept as it was. The build reads it from
 * NEXT_PUBLIC_BASE_PATH (see next.config.ts).
 *
 * A link made with next/link finds its folder by itself. A plain address of one of the site's own files (a
 * picture, the tab icon) does not, so it is written at("/assets/...").
 */
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const at = (path: string): string => `${base}${path}`;
