type Dau = { bai: number; muc: string; trang: number; chuDe: string };
export function nhieuLuaChon(): (Dau & { loai: "n"; cau: string; chon: string[]; dapAn: number; giai: string })[];
export function traLoiNgan(): (Dau & { loai: "s"; cau: string; dapSo: string; so: number; lech: number; donVi: string; tinh: string; giai: string })[];
export function tuLuan(): (Dau & { loai: "f"; ten: string; de: string; y: { hoi: string; diem: number; goi?: string; dap: string }[]; tinh: [number, string][] })[];
export function ghep(): (Dau & { loai: "j"; ten: string; kieu: "ghep" | "xep" | "nhom" | "dien"; lenh: string; dong: string[]; thua?: string[]; giai: string })[];
