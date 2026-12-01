import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PreschoolWonder } from "@/components/preschool/wonder/PreschoolWonder";
// Lab is excluded from normal production builds. Enable only in isolated CI or local builds.
const BallLab = import.meta.env.VITE_PRESCHOOL_ENGINE_LAB === "1" ? lazy(() => import("@/components/preschool/engine/BallLab")) : null;
function PreschoolEntry() {
  if (BallLab && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("lab") === "physics") {
    return <Suspense fallback={<p>Φόρτωση εργαστηρίου…</p>}><BallLab /></Suspense>;
  }
  return <PreschoolWonder />;
}
export const Route = createFileRoute("/virtual-preschool")({
  head: () => ({
    meta: [
      { title: "Πισιπούκ • Παίζω, Μαθαίνω, Δημιουργώ | Online Preschool 2–6" },
      {
        name: "description",
        content:
          "Το διαδραστικό χωριό μάθησης του Πισιπούκ για παιδιά 2–6 ετών: 6 παιχνίδια, πατρόν Α4, οπτικές κατασκευές, ζωγραφική, ελληνικά παραμύθια και 16 εκπαιδευτικοί κόσμοι.",
      },
    ],
  }),
  component: PreschoolEntry,
});
