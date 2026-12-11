import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/investment")({
  head: () =>
    pageHead(
      publicPages["investment"].label + " | GMF India 2027",
      publicPages["investment"].intro,
      publicPages["investment"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="investment" />;
}
