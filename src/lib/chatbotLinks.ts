const pages = new Set(['parquet', 'cladding', 'externo', 'sopraelevati', 'kalea-elements', 'contatti', 'posatori-certificati', 'servizi/fornitura-e-posa', 'servizi/rigenerazione-parquet', 'servizi/levigatura-verniciatura-oliatura']);
export function chatbotPageLink(href: string | undefined, language: string): string | null {
  if (!href) return null;
  let path = href;
  if (/^https:\/\/(www\.)?kalea\.space\//.test(path)) path = new URL(path).pathname;
  const match = path.match(/^\/(it|en|de|fr)\/(.+)$/);
  if (!match || !pages.has(match[2]!)) return null;
  return `/${language}/${match[2]}`;
}