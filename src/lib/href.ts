const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefixes an internal path with the deployment base, e.g. "/about/" -> "/qcap/about/". */
export function href(path: string): string {
  return `${base}${path}`;
}

/** True when `pathname` is the page that `path` points to. */
export function isCurrent(pathname: string, path: string): boolean {
  const trim = (value: string) => value.replace(/\/$/, '');
  return trim(pathname) === trim(href(path));
}
