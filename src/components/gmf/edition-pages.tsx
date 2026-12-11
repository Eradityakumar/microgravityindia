import { HomePage } from "./home-page";
import { PublicPage } from "./public-page";
export function IndiaPage() {
  return <HomePage />;
}
export type IndiaDetail =
  | "organizers"
  | "venue"
  | "exhibition"
  | "sponsorship"
  | "programme"
  | "speakers"
  | "workshops"
  | "registration"
  | "faq";
export function IndiaDetailPage({ page }: { page: IndiaDetail }) {
  return <PublicPage page={page} />;
}
