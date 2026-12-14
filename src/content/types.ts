export interface PageMeta {
  title: string;
  description: string;
}

export interface Link {
  label: string;
  path: string;
}

export interface Entry {
  title: string;
  body: string[];
}

export interface Prose {
  heading: string;
  body: string[];
}

export interface ListSection {
  heading: string;
  intro?: string;
  items: string[];
}
