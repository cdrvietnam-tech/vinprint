import type { Metadata } from "next";
import MemberPage from "../components/member/MemberPage";
import { MEMBERSHIP_CONFIGURED } from "../lib/membership/rules";

export const metadata: Metadata = {
  title: "Thành viên VinPrint: voucher 20k, sticker tặng kèm, VIP giá sỉ",
  description: "Đăng nhập Google để điểm danh nhận voucher 20.000đ, chia sẻ nhận sticker tặng kèm và nạp ví lên VIP: miễn phí giao hàng, thiết kế, giá sỉ cho số lượng ít.",
  alternates: { canonical: "/thanh-vien" },
  robots: MEMBERSHIP_CONFIGURED ? undefined : { index: false, follow: true },
};

export default function MembershipPage() {
  return <MemberPage />;
}
