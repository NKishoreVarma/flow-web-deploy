// Generates /robots.txt. Sitemap URL resolves against the production domain.
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://flowos.dev/sitemap.xml",
  };
}
