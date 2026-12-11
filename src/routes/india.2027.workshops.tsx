import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/workshops")({
  beforeLoad: () => {
    throw redirect({ to: "/workshops", statusCode: 301 });
  },
});
