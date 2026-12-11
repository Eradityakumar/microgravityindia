import { createFileRoute } from "@tanstack/react-router";
import { CallForAbstractsPage } from "@/components/gmf/abstract-portal";
import { pageHead } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";

export const Route = createFileRoute("/call-for-abstracts")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPlatformOptions),
  head: () =>
    pageHead(
      "Call for Abstracts | GMF India 2027",
      "Proposed scientific research abstract submission guidelines, categories, and review portal for Global Microgravity Forum India 2027.",
    ),
  component: CallForAbstractsPage,
});
