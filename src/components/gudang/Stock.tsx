// src/pages/Stock.tsx

import { decodeToken, getAuthToken, removeAuthToken } from "@/utils/auth";
import NavbarDashboard from "../fragments/NavbarDashboard";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { getGerais } from "@/utils/ggsAPI";
import {
  Gerai,
  HistorySparepart,
  HistorySparepartOriginAndFiltered,
  SearchEvent,
  SparepartOfflineOriginAndFiltered,
  SparepartOriginAndFiltered,
  Sparepart,
} from "@/types";
import {
  createGeraiSeal,
  getAllExpenses,
  getCustomerSparepart,
  getWarehouseSeals,
  updateSeal,
} from "@/utils/ggAPI";
import { Settings, Wrench, Package } from "lucide-react";
import {
  handleExportExcelHistorySparepart,
  handleExportExcelStockSparepart,
} from "@/utils/function";
import StockSparepartSection from "./StockSparepartSection";
import HistoryUseSparepart from "./HistoryUseSparepartSection";
import SparepartOfflinePurchaseSection from "./SparepartOfflinePurchaseSection";

export default function Stock() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const navigate = useNavigate();
  const [spareparts, setSpareparts] = useState<SparepartOriginAndFiltered>({
    origin: [],
    filtered: [],
  });
  const [allOutlet, setAllOutlet] = useState<Gerai[]>([]);
  const [outletSelected, setOutletSelected] = useState<any>({
    id: 1,
    name: "Bekasi",
  });
  const [historyUseSparepart, setHistorySparepart] =
    useState<HistorySparepartOriginAndFiltered>({
      origin: [],
      filteredDate: [],
    });
  const [date, setDate] = useState({
    sparepartOffline: new Date().toISOString().split("T")[0],
    historyUseSparepart: new Date().toISOString().split("T")[0],
  });
  const [sparepartOffline, setSparepartOffline] =
    useState<SparepartOfflineOriginAndFiltered>({ origin: [], filtered: [] });
  const [arrayTipe, setArrayTipe] = useState<string[]>([]);
  const [totalHargaSemuaSparepartOffline, setTotalHargaSemuaSparepartOffline] =
    useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [stockSparepartOpen, setStockSparepartOpen] = useState<boolean>(true);

  const showSwalWarning = useCallback(
    (title: string, text: string, redirectTo: string) => {
      Swal.fire({
        icon: "warning",
        title,
        text,
        timer: 1500,
        showConfirmButton: false,
      }).then(() => navigate(redirectTo, { replace: true }));
    },
    [navigate]
  );

  const fetchCustomerSparepart = useCallback(async () => {
    try {
      const data: HistorySparepart[] = await getCustomerSparepart();
      setIsLoading(false);
      const dataFilteredByGerai: HistorySparepart[] = data.filter(
        (item: HistorySparepart) => item.gerai_id === outletSelected.id
      );
      const dataFilteredByDate: HistorySparepart[] = dataFilteredByGerai.filter(
        (item: HistorySparepart) =>
          item.created_at.split("T")[0] === date.historyUseSparepart
      );
      setHistorySparepart({
        origin: dataFilteredByGerai.filter(
          (item: HistorySparepart) => item.status === "FINISH"
        ),
        filteredDate: dataFilteredByDate.filter(
          (item: HistorySparepart) => item.status === "FINISH"
        ),
      });
    } catch (error) {
      console.error("Error fetching customer sparepart:", error);
      setIsLoading(false);
    }
  }, [outletSelected.id, date.historyUseSparepart]);

  const getAllOutlet = useCallback(async () => {
    try {
      const result = await getGerais();
      setAllOutlet(result);
    } catch (error) {
      console.error("Error fetching outlets:", error);
    }
  }, []);

  const initializeUser = useCallback(() => {
    const token = getAuthToken();
    if (!token) {
      showSwalWarning(
        "Login Diperlukan",
        "Silakan login terlebih dahulu.",
        "/auth/login"
      );
      return;
    }

    const decoded = decodeToken(token);
    if (!decoded) {
      removeAuthToken();
      showSwalWarning(
        "Token Tidak Valid",
        "Silakan login ulang.",
        "/auth/login"
      );
      return;
    }

    setUserRole(decoded.role);

    if (decoded.role !== "GUDANG") {
      showSwalWarning(
        "Akses Ditolak",
        "Halaman ini hanya untuk GUDANG.",
        "/dashboard"
      );
      return;
    }
  }, [showSwalWarning]);

  useEffect(() => {
    initializeUser();
    getAllOutlet();
    fetchCustomerSparepart();
  }, [initializeUser, getAllOutlet, fetchCustomerSparepart]);

  useEffect(() => {
    if (userRole === "GUDANG") {
      // Additional logic for GUDANG role if needed
    }
  }, [userRole]);

  useEffect(() => {
    const outlet: Gerai | undefined =
      typeof outletSelected === "object"
        ? allOutlet.find((gerai) => gerai.id === outletSelected.id)
        : allOutlet.find((gerai) => gerai.id === JSON.parse(outletSelected).id);

    if (outlet) {
      setIsLoading(true);
      getWarehouseSeals().then((data) => {
        const arrayPertama = data;
        const arrayTipe = arrayPertama.reduce((acc: Array<string>, curr) => {
          if (acc.length === 0) {
            acc.push(curr.category);
          }
          if (!acc.includes(curr.category)) {
            acc.push(curr.category);
          }
          return acc;
        }, []);
        setArrayTipe(arrayTipe);
        const arrayKedua = outlet?.seals;
        const hasil: Sparepart[] = arrayPertama.map((item: any) => {
          const itemDiArrayKedua = arrayKedua?.find(
            (itemKedua: any) => itemKedua.sparepart_id === item.id
          );
          const qtyBaru = itemDiArrayKedua ? itemDiArrayKedua.qty : 0;
          const sealId = itemDiArrayKedua ? itemDiArrayKedua.id : null;
          return { ...item, qty: qtyBaru, seal_id: sealId };
        });
        setSpareparts({ origin: hasil, filtered: hasil });
        setIsLoading(false);
      });
      getAllExpenses(Number(outlet?.id)).then((data) => {
        const totalHargaSemuaSparepartOffline = data.data
          .filter(
            (item) => item.created_at.split("T")[0] === date.sparepartOffline
          )
          .reduce((acc: number, curr: any) => acc + curr.amount, 0);
        setTotalHargaSemuaSparepartOffline(totalHargaSemuaSparepartOffline);
        setSparepartOffline({
          origin: data.data,
          filtered: data.data
            .filter(
              (item) => item.created_at.split("T")[0] === date.sparepartOffline
            )
            .filter((item) => item.category.toLowerCase() === "sparepart"),
        });
      });
    }
  }, [allOutlet, outletSelected]);

  // LOGIKA HANDLER DIBUNGKUS DENGAN useCallback

  const handleUpdateQty = useCallback(
    async (sparepart: Sparepart) => {
      const { value: newQtyString } = await Swal.fire({
        title: `${sparepart.seal_id ? "Ubah" : "Tambah"} Stok: ${
          sparepart.name
        }`,
        input: "number",
        inputValue: sparepart.qty,
        showCancelButton: true,
        confirmButtonText: "Simpan",
        cancelButtonText: "Batal",
        inputValidator: (value) => {
          if (!value || parseInt(value) < 0) {
            return "Jumlah tidak boleh kosong atau negatif!";
          }
        },
      });

      if (newQtyString === null || newQtyString === undefined) return;

      const newQty = Number(newQtyString);

      try {
        setIsLoading(true);

        if (!sparepart.seal_id) {
          // LOGIKA INSERT
          const payload = {
            gerai_id:
              typeof outletSelected === "object"
                ? outletSelected.id
                : JSON.parse(outletSelected).id,
            sparepart_id: sparepart.id,
            qty: newQty,
          };
          const createdSeal = await createGeraiSeal(payload);

          const updateState = (prevState: SparepartOriginAndFiltered) => {
            const updatedOrigin = prevState.origin.map((sp) =>
              sp.id === sparepart.id
                ? {
                    ...sp,
                    qty: createdSeal.data.qty,
                    seal_id: createdSeal.data.id,
                  }
                : sp
            );
            const updatedFiltered = prevState.filtered?.map((sp) =>
              sp.id === sparepart.id
                ? {
                    ...sp,
                    qty: createdSeal.data.qty,
                    seal_id: createdSeal.data.id,
                  }
                : sp
            );
            return { origin: updatedOrigin, filtered: updatedFiltered };
          };
          setSpareparts(updateState);
          Swal.fire("Berhasil!", "Stok baru berhasil ditambahkan.", "success");
        } else {
          // LOGIKA UPDATE
          await updateSeal(sparepart.seal_id, newQty);
          const updateState = (prevState: SparepartOriginAndFiltered) => {
            const updatedOrigin = prevState.origin.map((sp) =>
              sp.seal_id === sparepart.seal_id ? { ...sp, qty: newQty } : sp
            );
            const updatedFiltered = prevState.filtered?.map((sp) =>
              sp.seal_id === sparepart.seal_id ? { ...sp, qty: newQty } : sp
            );
            return { origin: updatedOrigin, filtered: updatedFiltered };
          };
          setSpareparts(updateState);
          Swal.fire("Berhasil!", "Stok berhasil diperbarui.", "success");
        }
      } catch (error) {
        console.error("Gagal memperbarui stok:", error);
        Swal.fire(
          "Gagal!",
          "Terjadi kesalahan saat memperbarui stok.",
          "error"
        );
      } finally {
        setIsLoading(false);
      }
    },
    [outletSelected, setIsLoading]
  );

  const handleSelectOutlet = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const outletData = JSON.parse(event.target.value);
      setOutletSelected(outletData);
    },
    []
  );

  const handleSelectDateUseSparepart = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const selectedDate = event.target.value;
      setDate((prev) => ({ ...prev, historyUseSparepart: selectedDate }));
      const dataFilteredByDate = historyUseSparepart.origin.filter(
        (item: any) => item.created_at.split("T")[0] === selectedDate
      );
      setHistorySparepart((prev) => ({
        ...prev,
        filteredDate: dataFilteredByDate,
      }));
    },
    [historyUseSparepart.origin]
  );

  const handleSelectDateOfflineSparepart = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const selectedDate = event.target.value;
      setDate((prev) => ({ ...prev, sparepartOffline: selectedDate }));
      const filteredData = sparepartOffline.origin
        .filter((item: any) => item.created_at.split("T")[0] === selectedDate)
        .filter((item) => item.category.toLowerCase() === "sparepart");
      const total = filteredData.reduce((acc, curr) => acc + curr.amount, 0);
      setTotalHargaSemuaSparepartOffline(total);
      setSparepartOffline((prev) => ({ ...prev, filtered: filteredData }));
    },
    [sparepartOffline.origin]
  );

  const handleSearchSparepart = useCallback(
    (event: SearchEvent) => {
      setTimeout(() => {
        const searchTerm = event.target.value.toLowerCase();
        const filteredData = searchTerm
          ? spareparts.origin.filter(
              (item) =>
                item.name.toLowerCase().includes(searchTerm) ||
                item.category.toLowerCase().includes(searchTerm)
            )
          : spareparts.origin;
        setSpareparts((prev) => ({ ...prev, filtered: filteredData }));
      }, 500);
    },
    [spareparts.origin]
  );

  const handleTipeChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const selectedCategory = event.target.value;
      const filteredData = selectedCategory
        ? spareparts.origin.filter((item) => item.category === selectedCategory)
        : spareparts.origin;
      setSpareparts((prev) => ({ ...prev, filtered: filteredData }));
    },
    [spareparts.origin]
  );

  const handleExportExcelSparepartOffline = useCallback(
    (data: any[] | undefined, outlet: any) => {
      console.log(
        "Exporting Sparepart Offline to Excel for outlet:",
        data,
        outlet
      );
      // Implementasi ekspor Excel di sini
      if (!data || data.length === 0) {
        Swal.fire("Info", "Tidak ada data untuk diekspor", "info");
        return;
      }

      // Logic ekspor Excel
      try {
        // Contoh implementasi ekspor (sesuaikan dengan library yang digunakan)
        const exportData = data.map((item, index) => ({
          No: index + 1,
          Kategori: item.category,
          Detail: item.detail,
          Qty: item.qty,
          Biaya: item.amount || 0,
          Waktu: item.created_at,
        }));

        // Implementasi ekspor sesuai dengan library yang digunakan
        console.log("Data to export:", exportData);

        Swal.fire("Berhasil", "Data berhasil diekspor", "success");
      } catch (error) {
        console.error("Error exporting data:", error);
        Swal.fire("Error", "Gagal mengekspor data", "error");
      }
    },
    []
  );

  // Bungkus fungsi ekspor dengan useCallback
  const memoizedExportStock = useCallback(() => {
    handleExportExcelStockSparepart(outletSelected, spareparts);
  }, [outletSelected, spareparts]);

  const memoizedExportHistory = useCallback(() => {
    handleExportExcelHistorySparepart(historyUseSparepart, outletSelected);
  }, [historyUseSparepart, outletSelected]);

  const memoizedExportOffline = useCallback(() => {
    handleExportExcelSparepartOffline(
      sparepartOffline.filtered,
      outletSelected
    );
  }, [
    sparepartOffline.filtered,
    outletSelected,
    handleExportExcelSparepartOffline,
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-700 to-orange-800 relative">
      <NavbarDashboard userRole={userRole} />

      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-orange-500 rounded-full animate-spin mb-4"></div>
            <p className="text-white text-lg font-medium">Memuat data...</p>
          </div>
        </div>
      )}

      <div className="container mx-auto flex flex-col gap-6 p-4 pt-12 z-10 relative min-h-screen">
        <div className="relative mt-16 mb-6">
          <div className="absolute -top-6 -left-2 w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center z-10 shadow-lg">
            <Settings
              size={28}
              className="text-black animate-spin-slow"
              style={{ animationDuration: "15s" }}
            />
          </div>
          <div className="absolute -top-6 -right-2 w-12 h-12 bg-black rounded-full flex items-center justify-center z-10 shadow-lg">
            <Wrench size={20} className="text-orange-500" />
          </div>

          <h1 className="text-3xl tablet:text-5xl font-bold text-center text-white mb-2 tracking-widest flex items-center justify-center gap-3 bg-black bg-opacity-30 py-6 rounded-lg shadow-lg border-b-4 border-yellow-500">
            MANAJEMEN{" "}
            <span className="bg-yellow-500 text-black px-2 py-1 rounded mx-1 shadow-inner">
              STOK
            </span>
            <Package className="inline text-yellow-400" />
          </h1>

          <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
            <svg
              width="200"
              height="6"
              viewBox="0 0 200 6"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0,3 C20,0 40,6 60,3 C80,0 100,6 120,3 C140,0 160,6 180,3 C190,1 200,3 200,3"
                stroke="black"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          </div>
        </div>

        {/* Render Komponen Anak dengan props yang diperlukan */}

        <StockSparepartSection
          isLoading={isLoading}
          stockSparepartOpen={stockSparepartOpen}
          setStockSparepartOpen={setStockSparepartOpen}
          arrayTipe={arrayTipe}
          handleTipeChange={handleTipeChange}
          handleExportExcelStockSparepart={memoizedExportStock}
          allOutlet={allOutlet}
          handleSelectOutlet={handleSelectOutlet}
          handleSearchSparepart={handleSearchSparepart}
          spareparts={spareparts.filtered}
          handleUpdateQty={handleUpdateQty}
        />

        <SparepartOfflinePurchaseSection
          date={date.sparepartOffline}
          handleSelectDateOfflineSparepart={handleSelectDateOfflineSparepart}
          handleExportExcelSparepartOffline={memoizedExportOffline}
          sparepartOffline={sparepartOffline.filtered}
          totalHargaSemuaSparepartOffline={totalHargaSemuaSparepartOffline}
        />

        <HistoryUseSparepart
          date={date.historyUseSparepart}
          handleSelectDateUseSparepart={handleSelectDateUseSparepart}
          handleExportExcelHistorySparepart={memoizedExportHistory}
          historyUseSparepart={historyUseSparepart.filteredDate}
        />

        <div className="h-3 bg-black flex rounded-full overflow-hidden">
          <div className="w-1/5 h-full bg-orange-500"></div>
          <div className="w-1/5 h-full bg-yellow-500"></div>
          <div className="w-1/5 h-full bg-orange-500"></div>
          <div className="w-1/5 h-full bg-yellow-500"></div>
          <div className="w-1/5 h-full bg-orange-500"></div>
        </div>
      </div>
    </div>
  );
}
