import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Download, PhoneDownload } from "./components/Download";
import { IPhone } from "./components/IPhone";
import { APP_STORE, content, IPHONE_SCREENSHOTS } from "./content";

const render = (brew: boolean) => renderToStaticMarkup(<Download home={content.es.home} brew={brew} />);

describe("download", () => {
  it("offers the Mac App Store next to the hero download too, not only at the foot of the page", () => {
    expect(render(false)).toContain(`data-testid="app-store" href="${APP_STORE}"`);
  });

  it("keeps the Homebrew command for the foot of the page", () => {
    expect(render(false)).not.toContain('data-testid="brew"');
    expect(render(true)).toContain('data-testid="brew"');
  });

  it("puts a copy button right after the Homebrew command, so nobody has to select it by hand", () => {
    for (const lang of ["es", "en"] as const) {
      const html = renderToStaticMarkup(<Download home={content[lang].home} brew />);
      const after = html.slice(html.indexOf('data-testid="brew"'));
      expect(after, lang).toMatch(new RegExp(`^[^]*?</code>\\s*<button[^>]*data-testid="copy-brew"[^>]*aria-label="${content[lang].home.copy}"`));
    }
  });

  it("says Also once, with the other platforms, the iPhone and the Mac App Store on one line", () => {
    const html = render(false);
    expect(html.split(content.es.home.download.also).length - 1).toBe(1);
    expect(html).toContain(`data-testid="iphone-link" href="${APP_STORE}"`);
  });

  it("on an iPhone the main button opens the App Store, since the Mac, Windows and Linux files cannot run there", () => {
    const html = renderToStaticMarkup(<PhoneDownload home={content.es.home} />);
    expect(html).toContain(`data-testid="download" href="${APP_STORE}"`);
    expect(html).toContain(content.es.home.iphone.download);
    expect(html).toContain(content.es.home.iphone.requirements);
  });

  it("the iPhone section ends with Apple's App Store badge rather than a second big button competing with the main download", () => {
    const html = renderToStaticMarkup(<IPhone c={content.es} />);
    expect(html).toContain('id="iphone"');
    expect(html).toMatch(new RegExp(`data-testid="iphone-app-store" href="${APP_STORE}"[^>]*><img src="/badges/app-store-es.svg" alt="${content.es.home.iphone.download}"`));
    expect(html).toContain(content.es.home.iphone.requirements);
    expect(html).not.toContain(content.es.home.version);
    expect(html.match(/<img /g)).toHaveLength(IPHONE_SCREENSHOTS.length + 1);
  });
});
