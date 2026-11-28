import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import SmoothScroll from "./components/smooth-scroll";
import GoogleAnalytics from "./components/GoogleAnalytics";
import MobileActionBar from "./components/home/MobileActionBar";
import SiteContentProvider from "./components/SiteContentProvider";
import ShareVisitTracker from "./components/member/ShareVisitTracker";
import { MEMBERSHIP_CONFIGURED } from "./lib/membership/rules";

export const metadata: Metadata = {
  metadataBase: new URL("https://vinprint.vn"),
  title: {
    default: "VinPrint — In tem nhãn theo yêu cầu tại TP.HCM",
    template: "%s | VinPrint",
  },
  description:
    "In tem giấy, tem nhựa chống nước, tem ánh kim và UV DTF tại TP.HCM. Xem giá tham khảo, mẫu minh họa, thông tin đặt in và gửi file chốt đơn qua Zalo.",
  keywords: [
    "in tem nhãn",
    "in tem nhãn theo yêu cầu",
    "in tem UV DTF",
    "tem nhựa chống nước",
    "tem giấy",
    "in tem TP.HCM",
    "in tem Gò Vấp",
    "in tem Tết lấy liền",
    "in tem nhãn Tết",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: "VinPrint",
    title: "VinPrint — Tem đẹp đúng chất, gửi file là chốt",
    description:
      "Xem các loại tem, giá tham khảo, mẫu minh họa và gửi file đặt in tại TP.HCM.",
    images: [
      {
        url: "/images/hero-products.webp",
        width: 1024,
        height: 682,
        alt: "Bộ sưu tập tem nhãn VinPrint",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VinPrint — In tem nhãn theo yêu cầu tại TP.HCM",
    description: "Tem giấy, tem nhựa, UV DTF và tem ánh kim. Gửi file để chốt đơn qua Zalo.",
    images: ["/images/hero-products.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: {
    "geo.region": "VN-SG",
    "geo.placename": "An Phú Đông, TP.HCM",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#171310",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
        <SmoothScroll />
        <GoogleAnalytics />
        <SiteContentProvider>{children}<MobileActionBar />{MEMBERSHIP_CONFIGURED ? <ShareVisitTracker /> : null}</SiteContentProvider>
      </body>
    </html>
  );
}
