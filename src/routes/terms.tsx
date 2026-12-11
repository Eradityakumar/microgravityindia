import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/gmf/legal-page";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead(
      "Website Terms | Global Microgravity Forum",
      "Website Terms and current publication status for the Global Microgravity Forum 2027 platform.",
    ),
  component: Page,
});
function Page() {
  return <LegalPage page="terms" />;
}
