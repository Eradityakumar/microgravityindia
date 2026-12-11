import { createFileRoute } from "@tanstack/react-router";
import { publicPages } from "@/lib/india-public";
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const origin = "https://microgravityindia.com";
        const paths = [
          "/",
          "/partners",
          "/call-for-abstracts",
          ...Object.keys(publicPages)
            .filter((key) => key !== "archive")
            .map((key) => "/" + key),
          "/privacy",
          "/terms",
        ];
        const xml =
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          paths
            .map((path) => "<url><loc>" + origin.replace(/&/g, "&amp;") + path + "</loc></url>")
            .join("") +
          "</urlset>";
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
