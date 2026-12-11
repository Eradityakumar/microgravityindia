import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/faq")({
  head: () =>
    pageHead(
      publicPages["faq"].label + " | GMF India 2027",
      publicPages["faq"].intro,
      publicPages["faq"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="faq" />;
}
