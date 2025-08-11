import {
  LowerCasePaperFormat,
  PuppeteerLifeCycleEvent,
} from "npm:puppeteer-core";

function pickLiteral<
  T extends readonly string[],
>(
  value: string | undefined | null,
  fallback: string,
  literals: T,
): T[number] {
  return literals.includes(value as T[number])
    ? (value as T[number])
    : fallback;
}

const DefaultParams = {
  url: "about:blank",
  format: "letter",
  media: "print",
  wait: "networkidle0",
  marginTop: "0.4in",
  marginRight: "0.4in",
  marginBottom: "0.4in",
  marginLeft: "0.4in",
  printBackground: false,
  includeHeaderFooter: false,
  fontRenderHinting: "medium",
  disableHeadCheck: false,
  dumpio: false, // Set to true for debugging
};

export function getParams(p: URLSearchParams) {
  return {
    url: p.get("url") ?? DefaultParams.url,

    format: pickLiteral(
      p.get("format"),
      DefaultParams.format,
      [
        "letter",
        "legal",
        "tabloid",
        "ledger",
        "a0",
        "a1",
        "a2",
        "a3",
        "a4",
        "a5",
        "a6",
      ] as LowerCasePaperFormat[],
    ),

    media: pickLiteral(
      p.get("media") ?? DefaultParams.media,
      "print",
      ["print", "screen"] as const,
    ),

    wait: pickLiteral(
      p.get("wait"),
      DefaultParams.wait,
      [
        "load",
        "domcontentloaded",
        "networkidle0",
        "networkidle2",
      ] as PuppeteerLifeCycleEvent[],
    ),

    marginTop: p.get("margin-top") ?? DefaultParams.marginTop,
    marginRight: p.get("margin-right") ?? DefaultParams.marginRight,
    marginBottom: p.get("margin-bottom") ?? DefaultParams.marginBottom,
    marginLeft: p.get("margin-left") ?? DefaultParams.marginLeft,

    printBackground: (p.get("print-background") === "true") ||
      DefaultParams.printBackground,
    includeHeaderFooter: (p.get("include-header-footer") === "true") ||
      DefaultParams.includeHeaderFooter,

    fontRenderHinting: pickLiteral(
      p.get("font-render-hinting"),
      "medium",
      ["none", "slight", "medium", "full", "max"] as const,
    ),

    disableHeadCheck: (p.get("disable-head-check") === "true") ||
      DefaultParams.disableHeadCheck,
    dumpio: (p.get("dumpio") === "true") || DefaultParams.dumpio,
  };
}
