export const PRINT_QUOTE_FORM_ID="vp-print-specification-form";
export const PRINT_SERVICE_LABELS={"card-visit":"Card visit",catalog:"Catalog",voucher:"Voucher","bao-thu":"Bao thư",folder:"Folder","tui-giay":"Túi giấy","hop-giay":"Hộp giấy","the-treo":"Thẻ treo"} as const;
export function printServiceNavigation(pathname:string){
 if(/^\/in-lich-de-ban(?:\/(?:phong-canh|doanh-nghiep|toi-gian))?\/?$/.test(pathname))return {slug:"lich-de-ban",shortName:"Lịch để bàn"};
 const match=/^\/dich-vu-in\/([^/]+)\/?$/.exec(pathname);
 if(!match||!Object.hasOwn(PRINT_SERVICE_LABELS,match[1]))return undefined;
 return {slug:match[1],shortName:PRINT_SERVICE_LABELS[match[1] as keyof typeof PRINT_SERVICE_LABELS]};
}
