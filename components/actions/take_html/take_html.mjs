// Using native fetch and camelCase props

export default {
  key: "screenshotbase-take-html",
  name: "Take from HTML",
  description: "Render a screenshot from raw HTML (served by Screenshotbase)",
  version: "0.1.1",
  type: "action",
  props: {
    apiKey: { label: "API Key", type: "string", optional: true, secret: true },
    baseUrl: { label: "Base URL (optional)", type: "string", optional: true, default: "https://api.screenshotbase.com" },
    html: { label: "HTML", type: "string", optional: true, default: "<html><body><h1>Hello</h1></body></html>" },
    width: { label: "Width", type: "integer", optional: true, default: 800 },
    height: { label: "Height", type: "integer", optional: true, default: 400 },
    format: { label: "Format", type: "string", optional: true, options: ["jpeg", "png", "pdf"], default: "png" },
  },
  async run() {
    const base = (this.baseUrl?.trim()) || "https://api.screenshotbase.com";
    const apiKey = (this.apiKey?.trim()) || process.env.SCREENSHOTBASE_API_KEY;
    if (!apiKey) throw new Error("Missing API key. Provide `apiKey` or set env SCREENSHOTBASE_API_KEY.");

    const query = new URLSearchParams();
    if (this.html) query.set("html", this.html);
    if (this.format) query.set("format", this.format);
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

    return { ok: true, status: response.status, contentType, bodyBase64: base64, endpoint: requestUrl };
  },
};


