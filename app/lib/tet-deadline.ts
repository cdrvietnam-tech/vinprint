// Lịch nghỉ Tết Đinh Mùi do chủ xưởng chốt ngày 29/11/2026: xưởng nghỉ từ 23 tháng Chạp.
// 23 tháng Chạp năm Bính Ngọ = thứ Bảy 30/01/2027; mùng 1 Tết = thứ Bảy 06/02/2027.
// Mùa sau chỉ cần đổi ba mốc này và nhãn âm lịch.
export const TET_SEASON = {
  lastOrderDay: "2027-01-29",
  lastOrderLunar: "22 tháng Chạp",
  closedFrom: "2027-01-30",
  closedFromLunar: "23 tháng Chạp",
  newYear: "2027-02-06",
  /** Bắt đầu hiện dải nhắc hạn trên trang chủ. */
  showFrom: "2026-11-15",
} as const;

export const TET_PAGES = [
  { label: "In tem Tết lấy liền", href: "/nganh/tem-nhan-tet" },
  { label: "Tem bánh mứt, hạt", href: "/nganh/tem-banh-mut-tet" },
  { label: "Sticker hộp quà Tết", href: "/nganh/sticker-hop-qua-tet" },
  { label: "Quà Tết doanh nghiệp", href: "/nganh/tem-qua-tet-doanh-nghiep" },
  { label: "Tem trà, cà phê Tết", href: "/nganh/tem-tra-ca-phe-tet" },
  { label: "Tem chai, hũ quà Tết", href: "/nganh/tem-chai-hu-qua-tet" },
] as const;

const DAY = 86_400_000;
/** Mốc 00:00 giờ Việt Nam của một ngày YYYY-MM-DD. */
function vnMidnight(day: string): number {
  return Date.parse(`${day}T00:00:00+07:00`);
}
export function formatVnDate(day: string): string {
  const [y, m, d] = day.split("-");
  return `${d}/${m}/${y}`;
}

export type TetDeadlineState =
  | { phase: "hidden" }
  | { phase: "open"; daysLeft: number }
  | { phase: "closed" };

/** daysLeft = số ngày còn nhận đơn, tính cả hôm nay (hôm hạn chót là 1). */
export function tetDeadlineState(now: number): TetDeadlineState {
  if (now < vnMidnight(TET_SEASON.showFrom)) return { phase: "hidden" };
  const closed = vnMidnight(TET_SEASON.closedFrom);
  if (now >= vnMidnight(TET_SEASON.newYear)) return { phase: "hidden" };
  if (now >= closed) return { phase: "closed" };
  const todayStart = vnMidnight(new Date(now + 7 * 3_600_000).toISOString().slice(0, 10));
  return { phase: "open", daysLeft: Math.round((closed - todayStart) / DAY) };
}

/** Bài cẩm nang mùa Tết được trỏ từ trang chủ và các trang Tết, để Google tìm thấy và lập chỉ mục. */
export const TET_GUIDES = [
  { label: "Tem hộp mứt Tết 2027: đồng bộ nhãn cho cả bộ quà", href: "/blog/tem-hop-mut-tet-2027" },
  { label: "Đặt tem Tết nhiều mẫu: chia file và số lượng", href: "/blog/chia-file-tem-tet-nhieu-mau" },
  { label: "Tem Tết cho chai đồ uống lạnh", href: "/blog/tem-tet-chai-do-uong-lanh" },
  { label: "Giá in tem số lượng ít phụ thuộc gì?", href: "/blog/gia-in-tem-so-luong-it-phu-thuoc-gi" },
] as const;
