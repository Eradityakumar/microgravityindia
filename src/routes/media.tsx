import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/media")({
  head: () =>
    pageHead(
      publicPages["media"].label + " | GMF India 2027",
      publicPages["media"].intro,
      publicPages["media"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="media" />;
}
