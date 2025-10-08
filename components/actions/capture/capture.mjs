// Using native fetch to avoid requiring the Pipedream `$` helper in dev/runtime

export default {
  key: "screenshotbase-take",
  name: "Take Screenshot",
  description: "Render a website screenshot or PDF via Screenshotbase.",
  version: "0.1.2",
  type: "action",
  props: {
    apiKey: {
      label: "API Key",
      type: "string",
      description: "Get your key from the Screenshotbase dashboard.",
      optional: true,
      secret: true,
    },
    baseUrl: {
      label: "Base URL (optional)",
      type: "string",
      description: "Override API base, defaults to https://api.screenshotbase.com",
      optional: true,
      default: "https://api.screenshotbase.com",
    },
    url: {
      label: "URL",
      type: "string",
      description: "Website to render",
      optional: true,
      default: "https://example.com",
    },
    width: {
      type: "integer",
      label: "Width",
      optional: true,
      default: 1280,
    },
    height: {
      type: "integer",
      label: "Height",
      optional: true,
      default: 800,
    },
    format: {
      type: "string",
      label: "Format",
      description: "png | jpeg | pdf",
      optional: true,
      default: "png",
      options: ["png", "jpeg", "pdf"],
    },
    fullPage: {
      type: "boolean",
      label: "Full Page",
      optional: true,
      default: false,
    },
    waitForSelector: {
      type: "string",
      label: "Wait for CSS Selector",
      optional: true,
      default: "",
    },
    omitBackground: {
      type: "boolean",
      label: "Transparent Background",
      optional: true,
      default: false,
    },
  },
  async run({ steps, $ }) {
    const base = (this.baseUrl?.trim()) || "https://api.screenshotbase.com";
    const apiKey = (this.apiKey?.trim()) || process.env.SCREENSHOTBASE_API_KEY;
    if (!apiKey) {
      throw new Error("Missing API key. Provide `apiKey` prop or set env SCREENSHOTBASE_API_KEY.");
    }
    const query = new URLSearchParams();
    if (this.url) query.set("url", this.url);
    if (this.width) query.set("viewport_width", String(this.width));
    if (this.height) query.set("viewport_height", String(this.height));
    if (this.format) query.set("format", this.format);
    if (this.fullPage) query.set("full_page", "1");

    const requestUrl = `${base}/v1/take?${query.toString()}`;
    const response = await fetch(requestUrl, {
      method: "GET",
      headers: { apikey: apiKey },
    });

    const contentType = response.headers.get("content-type") || "";
    const buffer = Buffer.from(await response.arrayBuffer());
    const base64 = buffer.toString("base64");

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        contentType,
        bodyBase64: base64,
        message: `Request failed with status ${response.status}`,
      };
    }

    return {
      ok: true,
      status: response.status,
      contentType,
      bodyBase64: base64,
      suggestedFilename: this.format === "pdf" ? "screenshot.pdf" : `screenshot.${this.format || "png"}`,
      endpoint: requestUrl,
    };
  },
};


