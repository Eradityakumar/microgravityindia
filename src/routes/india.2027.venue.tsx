import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/venue")({
  beforeLoad: () => {
    throw redirect({ to: "/venue", statusCode: 301 });
  },
});
