interface ImportMetaEnv {
  /** "true" = povolit indexaci (jen produkce). Viz .env.example. */
  readonly PUBLIC_INDEXING?: string;
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
