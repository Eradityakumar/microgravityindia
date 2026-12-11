import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/registration")({
  beforeLoad: () => {
    throw redirect({ to: "/registration", statusCode: 301 });
  },
});
