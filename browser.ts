import puppeteer from "puppeteer-core";

type BrowserType = Awaited<ReturnType<typeof puppeteer.launch>>;
interface BrowserConfig {
  dumpio: boolean;
  fontRenderHinting: string;
}

// --- Browser lifecycle & caching -------------------------------------------------
// We keep a singleton (actually a memoized Promise) for the browser so each /pdf
// request only opens a new Page instead of a whole Chromium instance.
// If launch options change, we recycle the instance.
let browserPromise: Promise<BrowserType> | null = null;
let browserConfig: BrowserConfig | null = null;

function getChromiumPath(): string {
  const os = Deno.build.os;
  let path: string;
  switch (os) {
    case "windows":
      path = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
      break;
    case "linux":
      path = "/usr/bin/chromium-browser";
      break;
    case "darwin":
      path = "/Applications/Chromium.app/Contents/MacOS/Chromium";
      break;
    default:
      throw new Error(`Unsupported OS: ${os}`);
  }
  return Deno.env.get("CHROMIUM_PATH") ?? path;
}

export function closeBrowser() {
  browserPromise?.then((b) => b.close()).catch(() => {/* ignore */});
}

function needsRecycle(cfg: BrowserConfig): boolean {
  if (!browserPromise) return true;
  if (!browserConfig) return true;
  if (browserConfig.dumpio !== cfg.dumpio) return true;
  if (browserConfig.fontRenderHinting !== cfg.fontRenderHinting) return true;
  return false;
}

function launchBrowser(cfg: BrowserConfig) {
  browserConfig = cfg; // set early so racing calls see intended config
  return puppeteer.launch({
    executablePath: getChromiumPath(),
    dumpio: cfg.dumpio,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      `--font-render-hinting=${cfg.fontRenderHinting}`,
      "--disable-breakpad",
      "--disable-crash-reporter",
      "--no-crash-upload",
      "--enable-logging=stderr",
    ],
  }).then((browser) => {
    browser.on("disconnected", () => {
      // reset on crash/close
      browserPromise = null;
      browserConfig = null;
    });
    return browser;
  }).catch((err) => {
    // reset cache on failed launch so future attempts can retry
    browserPromise = null;
    browserConfig = null;
    throw err;
  });
}

export function getBrowser(
  dumpio = false,
  fontRenderHinting = "medium",
): Promise<BrowserType> {
  const desired: BrowserConfig = { dumpio, fontRenderHinting };
  if (needsRecycle(desired)) {
    // if an existing instance exists, close it in background
    if (browserPromise) {
      closeBrowser();
    }
    browserPromise = launchBrowser(desired);
  }
  return browserPromise!;
}
