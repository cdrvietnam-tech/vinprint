import type { Metadata } from "next";
import AdminShell from "../../components/admin/AdminShell";
import MembersAdmin from "../../components/admin/MembersAdmin";

export const metadata: Metadata = {
  title: "Thành viên & ví VIP | Quản trị VinPrint",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function MembersAdminPage() {
  return <AdminShell active="thanh-vien"><MembersAdmin /></AdminShell>;
}
