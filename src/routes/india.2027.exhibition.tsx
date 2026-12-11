import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/exhibition")({
  beforeLoad: () => {
    throw redirect({ to: "/exhibition", statusCode: 301 });
  },
});
