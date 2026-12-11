import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/gmf/legal-page";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/accessibility")({
  head: () =>
    pageHead(
      "Accessibility | Global Microgravity Forum",
      "Accessibility and current publication status for the Global Microgravity Forum 2027 platform.",
    ),
  component: Page,
});
function Page() {
  return <LegalPage page="accessibility" />;
}
