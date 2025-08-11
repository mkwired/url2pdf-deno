import { assertEquals } from "@std/assert";
import { getParams } from "./params.ts";

Deno.test("getParams applies defaults", () => {
  const p = new URLSearchParams();
  const r = getParams(p);
  assertEquals(r.url, "about:blank");
  assertEquals(r.format, "letter");
  assertEquals(r.media, "print");
  assertEquals(r.wait, "networkidle0");
});

Deno.test("getParams parses provided values + ignores invalid ones", () => {
  const p = new URLSearchParams({
    url: "https://example.com",
    format: "a4",
    media: "screen",
    wait: "networkidle2",
    "margin-top": "1in",
    "margin-left": "0.5in",
    // invalid format should fallback
    // intentionally leaving out right/bottom margins
  });
  const r = getParams(p);
  assertEquals(r.url, "https://example.com");
  assertEquals(r.format, "a4");
  assertEquals(r.media, "screen");
  assertEquals(r.wait, "networkidle2");
  assertEquals(r.marginTop, "1in");
  assertEquals(r.marginLeft, "0.5in");
  assertEquals(r.marginRight, "0.4in");
  assertEquals(r.marginBottom, "0.4in");
});

Deno.test("getParams falls back to defaults for invalid literals", () => {
  const p = new URLSearchParams({
    url: "https://deno.land",
    format: "weird", // invalid -> letter
    media: "paper", // invalid -> print
    wait: "eventually", // invalid -> networkidle0
    "font-render-hinting": "ultra", // invalid -> medium
  });
  const r = getParams(p);
  assertEquals(r.url, "https://deno.land");
  assertEquals(r.format, "letter");
  assertEquals(r.media, "print");
  assertEquals(r.wait, "networkidle0");
  assertEquals(r.fontRenderHinting, "medium");
});

Deno.test("getParams accepts valid alternative literals", () => {
  const p = new URLSearchParams({
    format: "a3",
    media: "screen",
    wait: "domcontentloaded",
    "font-render-hinting": "full",
  });
  const r = getParams(p);
  assertEquals(r.format, "a3");
  assertEquals(r.media, "screen");
  assertEquals(r.wait, "domcontentloaded");
  assertEquals(r.fontRenderHinting, "full");
});

Deno.test("getParams parses boolean flags", () => {
  const p = new URLSearchParams({
    "print-background": "true",
    "include-header-footer": "true",
    "disable-head-check": "true",
    dumpio: "true",
  });
  const r = getParams(p);
  assertEquals(r.printBackground, true);
  assertEquals(r.includeHeaderFooter, true);
  assertEquals(r.disableHeadCheck, true);
  assertEquals(r.dumpio, true);
});

Deno.test("getParams boolean flags remain false when not 'true'", () => {
  const p = new URLSearchParams({
    "print-background": "TRUE", // case-sensitive, should be false
    "include-header-footer": "false",
  });
  const r = getParams(p);
  assertEquals(r.printBackground, false);
  assertEquals(r.includeHeaderFooter, false);
});

Deno.test("getParams uses provided full margins", () => {
  const p = new URLSearchParams({
    "margin-top": "0.2in",
    "margin-right": "0.3in",
    "margin-bottom": "0.6in",
    "margin-left": "0.7in",
  });
  const r = getParams(p);
  assertEquals(r.marginTop, "0.2in");
  assertEquals(r.marginRight, "0.3in");
  assertEquals(r.marginBottom, "0.6in");
  assertEquals(r.marginLeft, "0.7in");
});
