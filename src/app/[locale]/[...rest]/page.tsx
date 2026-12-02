import { notFound } from "next/navigation";

// Unknown URLs land here so the branded not-found page renders inside the site layout, with nav and footer.
export default function CatchAll() {
  notFound();
}
