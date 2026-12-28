import type { Metadata } from "next";
import { AdminStudioView } from "@/components/admin/admin-studio-view";

export const metadata: Metadata = {
  title: "Admin Studio — RankPulse",
  description: "Create coding quiz topics and publish timed server-graded challenges.",
};

export default function AdminPage() {
  return <AdminStudioView />;
}
