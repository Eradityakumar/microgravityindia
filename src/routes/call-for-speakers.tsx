import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/call-for-speakers")({
  head: () =>
    pageHead(
      publicPages["call-for-speakers"].label + " | GMF India 2027",
      publicPages["call-for-speakers"].intro,
      publicPages["call-for-speakers"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="call-for-speakers" />;
}
