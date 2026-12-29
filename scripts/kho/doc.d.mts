type Dau = { bai: number; muc: string; trang: number; chuDe: string };
export function nhieuLuaChon(): (Dau & { loai: "n"; cau: string; chon: string[]; dapAn: number; giai: string })[];
export function traLoiNgan(): (Dau & { loai: "s"; cau: string; dapSo: string; so: number; lech: number; donVi: string; tinh: string; giai: string })[];
