import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { editionState } from "@/lib/gmf-content";
export function EventAction({
  label,
  variant = "hero",
  size = "default",
  className,
}: {
  label: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) {
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const update = () => setEnded(editionState("india", new Date()).status === "ended");
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);
  return (
    <Button variant={variant} size={size} className={className} asChild>
      <Link to={ended ? "/archive" : "/registration"}>
        {ended ? "Explore the India archive" : label}
        <ArrowUpRight />
      </Link>
    </Button>
  );
}
