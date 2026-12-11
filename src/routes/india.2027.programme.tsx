import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/programme")({
  beforeLoad: () => {
    throw redirect({ to: "/programme", statusCode: 301 });
  },
});
