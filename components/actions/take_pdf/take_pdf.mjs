// Using native fetch and camelCase props; maps to API snake_case params under the hood

export default {
  key: "screenshotbase-take-pdf",
  name: "Take PDF",
  description: "Render a PDF from a website URL",
  version: "0.1.1",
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
    url: { label: "URL", type: "string", optional: true, default: "https://example.com" },
    width: { label: "Width", type: "integer", optional: true, default: 1280 },
    height: { label: "Height", type: "integer", optional: true, default: 800 },
  },
  async run() {
    const base = (this.baseUrl?.trim()) || "https://api.screenshotbase.com";
    const apiKey = (this.apiKey?.trim()) || process.env.SCREENSHOTBASE_API_KEY;
    if (!apiKey) throw new Error("Missing API key. Provide `apiKey` or set env SCREENSHOTBASE_API_KEY.");

    const query = new URLSearchParams();
    if (this.url) query.set("url", this.url);
    query.set("format", "pdf");
    if (this.width) query.set("viewport_width", String(this.width));
    if (this.height) query.set("viewport_height", String(this.height));

    const requestUrl = `${base}/v1/take?${query.toString()}`;
    const response = await fetch(requestUrl, {
      method: "GET",
      headers: { apikey: apiKey },
    });

    const contentType = response.headers.get("content-type") || "";
    const buffer = Buffer.from(await response.arrayBuffer());
    const base64 = buffer.toString("base64");

    if (!response.ok) {
      return { ok: false, status: response.status, contentType, bodyBase64: base64 };
    }

    return {
      ok: true,
      status: response.status,
      contentType,
      bodyBase64: base64,
      suggestedFilename: "screenshot.pdf",
      endpoint: requestUrl,
    };
  },
};


