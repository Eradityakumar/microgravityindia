import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/gmf/legal-page";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/media-credits")({
  head: () =>
    pageHead(
      "Media Credits | Global Microgravity Forum",
      "Media Credits and current publication status for the Global Microgravity Forum 2027 platform.",
    ),
  component: Page,
});
function Page() {
  return <LegalPage page="media-credits" />;
}
