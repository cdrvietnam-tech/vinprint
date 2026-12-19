import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { imageSize } from "image-size";

const root = process.cwd();
const publicImages = path.join(root, "public", "images");
const sourceRoot = path.join(root, "app");
const imagePattern = /\.(?:png|jpe?g|webp|avif)$/i;
const sourcePattern = /\.(?:ts|tsx|js|jsx|mjs)$/i;
const shopCatalog=JSON.parse(await readFile(path.join(root,"app/lib/shopee-catalog.json"),"utf8"));
const shopImages=new Map();
for(const product of shopCatalog){for(const [index,image] of product.images.entries()){if(!shopImages.has(image.src))shopImages.set(image.src,{title:product.name+" · Ảnh "+(index+1),route:"/mau-co-san/"+product.id});}for(const option of product.options){if(option.image&&!shopImages.has(option.image.src))shopImages.set(option.image.src,{title:product.name+" · "+option.name,route:"/mau-co-san/"+product.id});}}

async function walk(directory, pattern) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory() && fullPath!==path.join(publicImages,"previews")) files.push(...await walk(fullPath, pattern));
    else if (pattern.test(entry.name)) files.push(fullPath);
  }
  return files;
}

function categoryFor(publicPath) {
  if(publicPath.includes("/product-family-photos/"))return {id:"product-family-photos",label:"Các loại tem · Ảnh ứng dụng & cận cảnh",route:"/san-pham/"+path.basename(publicPath,".webp").replace(/-(?:main|detail|application|surface)$/,"")};
  if(publicPath.includes("/product-family-tet/"))return {id:"product-family",label:"Các loại tem · Minh họa Tết",route:"/san-pham/"+path.basename(publicPath,".webp")};
  if(publicPath.includes("/approved-demos/"))return {id:"uv-dtf-approved",label:"Tem UV DTF · Minh họa Tết",route:"/san-pham/tem-uv-dtf"};
  if(publicPath.includes("/shopee-catalog/"))return {id:"shop-catalog",label:"Sản phẩm cửa hàng VinPrint",route:shopImages.get(publicPath)?.route||"/mau-co-san"};
  if(publicPath.includes("/desk-calendar-tet/"))return {id:"desk-calendars",label:"Lịch để bàn Tết · Minh họa AI",route:"/in-lich-de-ban"+(path.basename(publicPath,".webp")==="hero"?"":"/"+path.basename(publicPath,".webp"))};
  if(publicPath.includes("/print-comparisons-tet/"))return {id:"print-comparisons",label:"So sánh giấy & gia công · Minh họa AI",route:"/dich-vu-in/card-visit#so-sanh-hoan-thien"};
  if(publicPath.includes("/print-services-tet/"))return {id:"print-services",label:"Văn phòng & bao bì · Minh họa AI",route:"/dich-vu-in/"+path.basename(publicPath,".webp")};
  if(publicPath.includes("/lucky-envelopes-tet/"))return {id:"lucky-envelopes",label:"Bao lì xì Tết · Minh họa AI",route:"/in-bao-li-xi"};
  if(publicPath.includes("/tools-demo-tet/"))return {id:"tools-artwork",label:"Công cụ · Ảnh minh họa Tết",route:"/cong-cu-mien-phi"};
  if(publicPath.includes("/product-applications-tet/")&&/\/(brochure|poster|menu|warranty-card|flyer)-application\.webp$/.test(publicPath))return {id:"advertising",label:"Ấn phẩm quảng cáo · Minh họa AI",route:"/an-pham-quang-cao"};
  if(publicPath.includes("/product-applications-tet/"))return {id:"product-applications",label:"Ứng dụng sản phẩm · Minh họa AI",route:"/san-pham"};
  if(publicPath.includes("/packaging-tet/"))return {id:"packaging",label:"Tem hộp & túi · Minh họa AI",route:"/nganh/sticker-hop-qua-tet"};
  if(publicPath.includes("/large-format-tet/"))return {id:"large-format",label:"In khổ lớn · Minh họa AI",route:"/in-kho-lon"};
  if(publicPath.includes("/tet-2027/materials/")) return {id:"products",label:"Ảnh sản phẩm · Minh họa AI",route:"/#san-pham-tet"};
  if (publicPath.includes("/sample-gallery-ai/")) return {id:"samples",label:"Mẫu tem tham khảo · Minh họa AI",route:"/mau-tem-moi"};
  if (publicPath.includes("/tet-2027/products/")) return { id:"products", label:"Ảnh sản phẩm Tết", route:"/san-pham" };
  if (publicPath.includes("/tet-2027/")) return { id:"hero", label:"Ảnh giao diện Tết", route:"/" };
  if (/\/(hero-admin|hot-products|products|mockups)\//.test(publicPath) || publicPath.endsWith("/holographic_sticker.webp")) return { id:"archive", label:"Ảnh cũ lưu trữ", route:"/san-pham" };
  if (publicPath.includes("/hero-admin/")) return { id: "hero", label: "Ảnh hero", route: "/" };
  if (publicPath.includes("/hot-products/")) return { id: "hot-products", label: "Sản phẩm hot", route: "/#san-pham-noi-bat" };
  if (publicPath.includes("/pricing/")) return { id: "pricing", label: "Bảng giá", route: "/#bang-gia" };
  if (publicPath.includes("/products/") || publicPath.includes("/mockups/") || /\/(application-photo|materials-flatlay|holographic_sticker|hero-products)\./.test(publicPath)) return { id: "products", label: "Ảnh sản phẩm", route: "/san-pham" };
  if (publicPath.includes("/blog/")) return { id: "blog", label: "Ảnh bài viết", route: "/blog" };
  if (publicPath.includes("/reviews/") || publicPath.includes("/avatars/")) return { id: "reviews", label: "Đánh giá & khách hàng", route: "/#danh-gia" };
  if (publicPath.includes("/ai-design/")) return { id: "design", label: "Thiết kế & tư liệu", route: "/" };
  if (publicPath.includes("zalo") || publicPath.includes("logo")) return { id: "brand", label: "Thương hiệu & liên hệ", route: "/#lien-he" };
  return { id: "other", label: "Ảnh khác", route: "/" };
}

function routeForSource(relativeSource, fallbackRoute) {
  const normalized = relativeSource.replaceAll("\\", "/");
  if (normalized.includes("/blog/") || normalized.includes("articles")) return { href: "/blog", label: "Cẩm nang" };
  if (normalized.includes("products") || normalized.includes("catalog") || normalized.includes("san-pham")) return { href: "/san-pham", label: "Sản phẩm" };
  if (normalized.includes("components/home") || normalized === "app/page.tsx") return { href: "/", label: "Trang chủ" };
  return { href: fallbackRoute, label: fallbackRoute === "/" ? "Trang chủ" : "Xem vị trí dùng" };
}

function titleFor(publicPath) {
  if(publicPath.includes("/product-family-photos/"))return "Ảnh riêng "+path.basename(publicPath,".webp")+" · Minh họa AI";
  if(publicPath.includes("/product-family-tet/"))return "Ảnh demo "+path.basename(publicPath,".webp")+" — giữ nguyên kích thước khung đã duyệt";
  if(publicPath.endsWith("/approved-demos/uv-dtf-tet.webp"))return "Ảnh UV DTF đã duyệt — giữ kích thước 1536 × 1024";
  if(publicPath.endsWith("/approved-demos/uv-dtf-lower.webp"))return "Ảnh tư vấn UV DTF đã duyệt — giữ kích thước 1024 × 1536";
  if(shopImages.has(publicPath))return shopImages.get(publicPath).title;
  if (/\/tet-2027\/artwork\.(png|webp)$/.test(publicPath)) return "Nền giao diện Tết đã duyệt — giữ kích thước 1781 × 883";
  if (/\/tet-2027\/reference-products\.(png|webp)$/.test(publicPath)) return "Bố cục minh họa sản phẩm Tết";
  const filename = path.basename(publicPath, path.extname(publicPath));
  return filename.replaceAll(/[-_]+/g, " ").replaceAll(/\b\w/g, (letter) => letter.toUpperCase());
}

const [imageFiles, sourceFiles] = await Promise.all([
  walk(publicImages, imagePattern),
  walk(sourceRoot, sourcePattern),
]);
const sources = await Promise.all(sourceFiles.map(async (file) => ({
  file,
  relative: path.relative(root, file),
  content: await readFile(file, "utf8"),
})));

const items = [];
for (const file of imageFiles.sort((a, b) => a.localeCompare(b))) {
  const relative = path.relative(path.join(root, "public"), file).replaceAll("\\", "/");
  const publicPath = `/${relative}`;
  // Derived previews are not independent editable price posters.
  if (publicPath.startsWith("/images/pricing/thumbs/")) continue;
  if(/^\/images\/shopee-catalog\/[a-f0-9]{20}-400\.webp$/.test(publicPath))continue;
  const category = categoryFor(publicPath);
  const buffer = await readFile(file);
  const dimensions = imageSize(buffer);
  const fileStat = await stat(file);
  const usages = sources
    .filter((source) => source.content.includes(publicPath))
    .map((source) => routeForSource(source.relative, category.route));
  usages.push({ href: category.route, label: category.route === "/" ? "Trang chủ" : "Trang liên quan" });

  items.push({
    path: publicPath,
    title: titleFor(publicPath),
    category: category.id,
    categoryLabel: category.label,
    width: dimensions.width || null,
    height: dimensions.height || null,
    bytes: fileStat.size,
    usages: [...new Map(usages.map((usage) => [usage.href, usage])).values()],
  });
}

await writeFile(path.join(root, "public", "image-catalog.json"), `${JSON.stringify({ version: 1, items }, null, 2)}\n`, "utf8");
console.log(`Image catalog updated: ${items.length} images.`);
