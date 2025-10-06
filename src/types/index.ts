import { ReactNode } from "react";

export interface DecodedToken {
  geraiId: number;
  role: string;
  [key: string]: any;
}

export interface DailyTrendData {
  date: string;
  gerai: string;
  netRevenue: number;
}

export interface RevenueData {
  date: string;
  total: number;
  gerai: string;
}

export interface GeraiData {
  name: string;
  totalRevenue: number;
  lastDayRevenue?: number;
  previousDayRevenue?: number;
  percentageChange?: number;
}

export interface ExpenseCategory {
  id: number;
  name: string;
}

export interface Expense {
  id?: number;
  geraiId: number;
  amount: number;
  totalAmount: number;
  date: string;
  detail?: string;
  category: string;
  qty?: number;
  created_at: string;
}

export interface StockRequest {
  id: number;
  gerai_id: number;
  warehouse_seal_id: number;
  qty_requested: number | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string | null;
  updated_at: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  warehouse_seal?: {
    id: number;
    category: string;
    name: string;
    price: number;
    qty: number;
    motor_id: number;
    created_at: string;
    updated_at: string;
    motor?: {
      id: number;
      name: string;
    };
  };
  gerai?: {
    id: number;
    name: string;
    location: string;
    created_at: string;
    updated_at: string;
  };
}

export interface UpdateStockRequestPayload {
  qty_requested: number;
}

export interface SparepartRequestPayload {
  category: string;
  name: string;
  qty?: number | null;
  motor_id: number;
  price: number;
  motor: null | string;
}

export interface Category {
  id: number;
  name: string;
  img_path?: string;
}

export interface Subcategory {
  id: number;
  name: string;
  category_id?: number;
  category?: { id: number; name: string };
  img_path: string;
}

export interface MotorPart {
  id: number;
  name: string;
  price: number;
  subcategory_id: number | string;
  subcategory: {
    id: number;
    name: string;
    category: Category;
  };
  motors?: string[];
  orders?: { id: number; nama: string }[];
  img_path: string;
}

export interface Motor {
  id: number;
  name: string;
  subcategory: string;
  created_at?: string;
  updated_at?: string;
}

export interface Gerai {
  id: number;
  name: string;
  location?: string;
  created_at?: string;
  updated_at?: string;
  seals?: Sparepart[];
}

export interface Sparepart {
  id: number;
  category: string;
  name: string;
  price: number;
  qty: number;
  gerai_id: number;
  motor_id: number;
  created_at?: string;
  updated_at?: string;
  seal_id?: number | null;
  motor?: {
    id: number;
    name: string;
    created_at?: string;
    updated_at?: string;
  };
  gerai?: Gerai;
}

export interface ServiceOrderPayload {
  id?: number;
  nama: string;
  no_wa: string;
  plat: string;
  gerai_id: number;
  motor_id: number;
  motor_part_id: number;
  seal_ids: number[];
  total_harga: number;
  waktu: string;
  status: "PROGRESS" | "FINISH" | "CANCEL" | "MENUNGGU ANTRIAN";
  info?: string;
  sumber_info?: string;
  warranty_claimed: boolean;
  layanan?: string;
  subcategory?: string;
  motor?: string;
  bagian_motor?: string;
  harga_layanan?: number;
  harga_seal?: number;
  seal?: string;
  motor_name?: string;
}

export interface Antrian {
  id: number;
  waktu: string;
  geraiId: number;
  totalHarga: number;
  status: string;
  createdAt: string;
  updatedAt?: string;
  nama?: string;
  plat?: string;
  noWA?: string;
  gerai: {
    id: number;
    name: string;
    location?: string;
    created_at?: string;
    updated_at?: string;
  };
  layanan: string;
  motor?: {
    id: number;
    name: string;
    created_at?: string;
    updated_at?: string;
  };
  motorPart?: {
    id: number;
    service: string;
    price: number;
    subcategoryId: number;
    subcategory: {
      id: number;
      name: string;
      categoryId: number;
      category: { id: number; name: string };
    };
  };
  seals?: {
    orderId: number;
    sealId: number;
    seal: {
      id: number;
      ccRange: string;
      price: number;
      qty: number;
    };
  }[];
  customer?: {
    nama?: string;
    plat?: string;
    no_wa?: string;
    layanan?: string;
    subcategory?: string;
    motor?: string;
    bagian_motor?: string;
    harga_layanan?: number;
    harga_seal?: number;
    total_harga?: number;
    keterangan?: string;
  };
}

export interface SparepartItem {
  name: ReactNode;
  category: string;
  sparepart_id: number;
  type: string;
  size: string;
  price: number;
  qty: number;
}

export interface TransformedAntrian {
  id: number;
  nama: string;
  plat: string;
  noWA: string;
  layanan?: string;
  subcategory: string;
  motor: string;
  bagianMotor: string;
  bagianMotor2: string;
  hargaLayanan: number;
  klaim_garansi: string;
  spareparts: SparepartItem[];
  totalHarga: number;
  data_lainnya: {
    keteranganCancel: string;
    metodePembayaran: string;
  };
  status: "PROGRESS" | "FINISH" | "CANCEL" | "MENUNGGU ANTRIAN";
  waktu: string;
  sudah_chat: string;
  sumber_info: string;
  gerai: string;
  layanan_details?: {
    layanan: string;
    bagianMotor: string;
    bagianMotor2: string;
  }[];
}
export interface CustomerQueue {
  id: number;
  nama: string;
  plat: string;
  noWA: string;
  layanan?: string;
  subcategory: string;
  motor: string;
  bagianMotor: string;
  bagianMotor2: string;
  hargaLayanan: number;
  spareparts: SparepartItem[];
  totalHarga: number;
  status: "PROGRESS" | "FINISH" | "CANCEL" | "MENUNGGU ANTRIAN";
  created_at: string;
  sudah_chat: string;
  sumber_info: string;
  gerai: string;
}

export interface GroupedAntrian {
  id: number;
  gerai: string;
  status: "PROGRESS" | "FINISH" | "CANCEL" | "MENUNGGU ANTRIAN";
  data: TransformedAntrian[];
}

export interface WarehouseSeal {
  id: number;
  name: string;
  purchase_price: number;
  price: number;
  qty: number;
  motor_id: number;
  created_at: string;
  updated_at: string;
  motor?: Motor;
  gerai_id?: number;
  category: string;
}

export interface CreateSealPayload {
  motor_id: number;
  price: number | string;
  purchase_price: number | string;
  name: string;
  category: string;
  qty: number;
}

export interface HistorySparepart {
  id: number;
  gerai_id: number;
  gerai_name: string;
  layanan: string;
  sparepart_name: string;
  sparepart_price: number;
  created_at: string;
  qty: number;
  motor: string;
  status: "FINISH" | "PROGRESS" | "CANCEL";
}

export interface SearchEvent extends React.KeyboardEvent<HTMLInputElement> {
  target: HTMLInputElement;
}

export interface SparepartOriginAndFiltered {
  origin: Sparepart[];
  filtered: Sparepart[] | undefined;
}
export interface HistorySparepartOriginAndFiltered {
  origin: HistorySparepart[];
  filteredDate: HistorySparepart[];
}

export interface PresenceData {
  user: string;
  online_at: string;
}

export interface HistorySparepartBranch {
  origin: OriginFilteredHistorySparepartBranch[];
  filtered: OriginFilteredHistorySparepartBranch[];
}

export interface OriginFilteredHistorySparepartBranch {
  data: StockRequest[];
  status: "PENDING|APPROVED|REJECTED";
}

export interface SparepartOfflineOriginAndFiltered {
  origin: Expense[];
  filtered: Expense[] | undefined;
}

export interface FormData {
  name: string;
  qty: number;
  category: string;
  categoryLainnya: string;
  price: number | string;
  purchase_price: number | string;
  motor_id: number;
}
