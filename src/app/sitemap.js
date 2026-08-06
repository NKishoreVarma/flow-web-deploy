// Generates /sitemap.xml for the public routes.
const BASE = "https://flowos.dev";

export default function sitemap() {
  const routes = ["", "/manifesto", "/vision", "/journal", "/status", "/pricing"];
  const now = new Date();
  return routes.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
