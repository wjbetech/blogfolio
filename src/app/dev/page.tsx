import { permanentRedirect } from "next/navigation";

export default function LegacyDevPage() {
  permanentRedirect("/projects");
}
