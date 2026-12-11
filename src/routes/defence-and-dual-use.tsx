import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/defence-and-dual-use")({
  head: () =>
    pageHead(
      publicPages["defence-and-dual-use"].label + " | GMF India 2027",
      publicPages["defence-and-dual-use"].intro,
      publicPages["defence-and-dual-use"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="defence-and-dual-use" />;
}
