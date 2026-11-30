/** Build-time only: renders one route to HTML for scripts/prerender.mjs. */
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { App } from "./App";
import { resolve } from "./routes";
export { PAGES, NOT_FOUND, SITE_URL, REDIRECTS } from "./routes";
export { PROFILE } from "./data/portfolio";

export async function render(path: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App initialRoute={resolve(path)} />
    </StrictMode>,
  );
  let html = "";
  for await (const chunk of prelude as unknown as AsyncIterable<{ toString(): string }>) html += chunk.toString();
  return html;
}
