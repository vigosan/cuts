import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APP_STORE, AUDIO_VIDEO, BREW, content, DARK_SCREENSHOTS, DOWNLOADS, DROPS_VIDEO, FFMPEG_FILES, IPHONE_SCREENSHOTS, LANGS, REPO, SCREENSHOTS, VERSION } from "./content";

const keys = (value: unknown): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => [k, ...keys(v).map((sub) => `${k}.${sub}`)])
    : [];

describe("site content", () => {
  it("has the same sections in English and Spanish, so no page is left half translated", () => {
    expect(keys(content.es)).toEqual(keys(content.en));
  });

  it("groups the features under a few titled tasks, so visitors can scan the list instead of reading every line", () => {
    for (const lang of LANGS) {
      const groups = content[lang].home.features;
      expect(groups.length, lang).toBeGreaterThanOrEqual(3);
      expect(groups.length, lang).toBeLessThanOrEqual(5);
      for (const group of groups) {
        expect(group.title, lang).not.toBe("");
        expect(group.items.length, `${lang} ${group.title}`).toBeGreaterThan(0);
      }
    }
  });

  it("says opening a session's videos together is on Mac, so Windows, Linux and iPhone visitors do not look for it", () => {
    const items = (lang: (typeof LANGS)[number]) => content[lang].home.features.flatMap((group) => group.items);
    expect(items("en")).toContainEqual(
      "On Mac, open all the videos of a session at once: each name shows on the timeline and you cut from all of them.",
    );
    expect(items("es")).toContainEqual(
      "En Mac, abre todos los vídeos de una sesión a la vez: cada nombre aparece en la línea de tiempo y cortas de todos.",
    );
  });

  it("links every route to a page that exists, so the App Store privacy and support URLs never 404", () => {
    for (const lang of LANGS) {
      for (const path of Object.values(content[lang].routes)) {
        const page = path === "/" ? "app/(en)/page.tsx" : `app/${path.startsWith("/es") ? "(es)" : "(en)"}${path}/page.tsx`;
        expect(existsSync(page), page).toBe(true);
      }
    }
  });

  it("keeps the public URLs that the app menu and App Store Connect point to", () => {
    expect(content.en.routes.privacy).toBe("/privacy");
    expect(content.en.routes.support).toBe("/support");
  });

  it("has every screenshot the home page shows, in both languages", () => {
    for (const lang of LANGS) {
      for (const name of SCREENSHOTS) expect(existsSync(`public/screenshots/${lang}-${name}.png`), `${lang}-${name}`).toBe(true);
      for (const name of IPHONE_SCREENSHOTS) expect(existsSync(`public/screenshots/${lang}-iphone-${name}.png`), `${lang}-iphone-${name}`).toBe(true);
    }
  });

  it("has every screenshot in its dark version, in both languages, so dark mode never shows a broken or glaring light image", () => {
    for (const lang of LANGS) {
      for (const name of Object.values(DARK_SCREENSHOTS)) expect(existsSync(`public/screenshots/${lang}-${name}.png`), `${lang}-${name}`).toBe(true);
    }
  });

  it("has the share card each language points to, so a link pasted in a chat shows a preview", () => {
    for (const lang of LANGS) expect(existsSync(`public${content[lang].meta.image}`), lang).toBe(true);
  });

  it("shows the app version next to the download in both languages, so visitors know which release they get", () => {
    for (const lang of LANGS) expect(content[lang].home.version).toContain(VERSION);
  });

  it("opens with the drops video instead of a still screenshot of the same screen, so the app is not shown twice in a row", () => {
    expect(SCREENSHOTS).toEqual(["timeline", "framing", "dark"]);
    expect(Object.keys(DARK_SCREENSHOTS)).toEqual(SCREENSHOTS);
  });

  it("has the audio session video and its poster in both languages and themes, so the section is never empty or out of theme", () => {
    for (const lang of LANGS) {
      for (const file of Object.values(AUDIO_VIDEO)) expect(existsSync(`public/screenshots/${lang}-${file}`), `${lang}-${file}`).toBe(true);
    }
  });

  it("tells someone who only has the audio that Cuts makes the video, naming the formats, the background, the waveform and the progress bar", () => {
    expect(content.en.home.audioText).toMatch(/MP3.*background.*waveform.*progress bar/);
    expect(content.es.home.audioText).toMatch(/MP3.*fondo.*onda.*barra de progreso/);
  });

  it("says in the first sentence that a set can be video or audio, so someone with an MP3 does not leave at the headline", () => {
    expect(content.en.home.intro).toContain("video or audio");
    expect(content.es.home.intro).toContain("vídeo o audio");
  });

  it("has the drop suggestion video and its poster in both languages and themes, so the section is never empty or out of theme", () => {
    for (const lang of LANGS) {
      for (const file of Object.values(DROPS_VIDEO)) expect(existsSync(`public/screenshots/${lang}-${file}`), `${lang}-${file}`).toBe(true);
    }
  });

  it("publishes the source, build details and licenses of every bundled FFmpeg, as the LGPL and BSD licenses require", () => {
    for (const href of Object.values(FFMPEG_FILES)) expect(existsSync(`public${href}`), href).toBe(true);
    expect(Object.keys(content.en.ffmpeg.links)).toEqual(Object.keys(FFMPEG_FILES));
  });

  it("downloads the installers the release workflow publishes, so the button never leads to a 404", () => {
    const workflow = readFileSync("../../.github/workflows/release.yml", "utf8");
    for (const url of Object.values(DOWNLOADS)) {
      expect(url).toMatch(/^https:\/\/github\.com\/vigosan\/cuts-releases\/releases\/latest\/download\//);
      expect(workflow).toContain(url.split("/").pop());
    }
  });

  it("links to the public repository this site is built from, not the releases one, so visitors can read the source", () => {
    expect(REPO).toBe("https://github.com/vigosan/cuts");
  });

  it("installs with Homebrew from the tap the release workflow keeps current, so brew never installs an old version", () => {
    const workflow = readFileSync("../../.github/workflows/release.yml", "utf8");
    expect(BREW).toBe("brew install --cask vigosan/cuts/cuts");
    expect(workflow).toContain("repository: vigosan/homebrew-cuts");
  });

  it("links to the Mac App Store by the app's Apple ID, so the link keeps working if the listing is renamed", () => {
    expect(APP_STORE).toBe("https://apps.apple.com/app/id6826686848");
    for (const lang of LANGS) expect(content[lang].home.appStore.link, lang).toContain("App Store");
  });

  it("keeps the intro under the headline to one short sentence, so the download button stays in the first screen", () => {
    for (const lang of LANGS) expect(content[lang].home.intro.split(/\s+/).length, lang).toBeLessThanOrEqual(20);
  });

  it("titles the site without long dashes, which read as machine-written in a browser tab or a shared link", () => {
    for (const lang of LANGS) expect(content[lang].meta.title, lang).not.toMatch(/[—–]/);
  });

  it("tells in the privacy policy that the app goes online to check for updates, instead of claiming it never does", () => {
    for (const lang of LANGS) {
      const text = content[lang].privacy.sections.flatMap((section) => section.body).join(" ");
      expect(text).toContain("GitHub");
      expect(text).not.toMatch(/does not connect to the internet|no se conecta a internet/);
    }
  });

  it("covers the iPhone app in the privacy policy, since App Review reads it for the Photos access", () => {
    const iphone = { en: "The iPhone app", es: "La app de iPhone" }
    for (const lang of LANGS) {
      const section = content[lang].privacy.sections.find((candidate) => candidate.heading === iphone[lang])
      expect(section, lang).toBeDefined()
      const text = section!.body.join(" ")
      expect(text).toMatch(/Photos|Fotos/)
      expect(text).toContain("Cuts")
    }
  })
})

describe("stats copy", () => {
  it("says the App Store figures come from Apple and that Microsoft Store is not counted, so nobody thinks every store is in the number", () => {
    for (const lang of LANGS) {
      const { lede, how } = content[lang].stats;
      expect(lede, lang).toContain("App Store");
      expect(how.filter((line) => line.includes("Mac App Store")), lang).toHaveLength(1);
      expect(how.filter((line) => line.includes("Microsoft Store")), lang).toHaveLength(1);
      expect(how.find((line) => line.includes("Mac App Store")), lang).not.toContain("Microsoft");
    }
  });
});
