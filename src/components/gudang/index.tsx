import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import {
  getWarehouseSeals,
  getAllStockRequests,
  getCustomerSparepart,
} from "@/utils/ggAPI";
import Swal from "sweetalert2";
import NavbarDashboard from "../fragments/NavbarDashboard";
import { StockRequest, HistorySparepart } from "@/types";

interface GeraiFilter {
  id: number;
  name: string;
}

const DashboardGudang = () => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalStock: 0,
    totalRequests: 0,
    approvedRequests: 0,
    canceledRequests: 0,
  });
  const [financialStats, setFinancialStats] = useState({
    totalCostOfGoodsSold: 0,
    totalRevenue: 0,
    totalProfit: 0,
  });
  const [requests, setRequests] = useState<StockRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [allSalesData, setAllSalesData] = useState<HistorySparepart[]>([]);
  const [geraiList, setGeraiList] = useState<GeraiFilter[]>([]);
  const [selectedGerai, setSelectedGerai] = useState<string>("semua");
  const [selectedMonth, setSelectedMonth] = useState<number>(
    new Date().getMonth() + 1
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear()
  );

  useEffect(() => {
    const initializeUser = () => {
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
      setUserName(decoded.username || "Gudang");
      if (decoded.role !== "GUDANG") {
        showSwalWarning(
          "Akses Ditolak",
          "Halaman ini hanya untuk GUDANG.",
          "/dashboard"
        );
        return;
      }
    };
    initializeUser();
  }, [navigate]);

  useEffect(() => {
    if (userRole === "GUDANG") {
      fetchData();
    }
  }, [userRole]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [seals, stockRequests, salesData] = await Promise.all([
        getWarehouseSeals(),
        getAllStockRequests(),
        getCustomerSparepart(),
      ]);

      const totalStock = seals.reduce(
        (sum: number, seal: any) => sum + (seal.qty || 0),
        0
      );
      const totalRequests = stockRequests.length;
      const approvedRequests = stockRequests.filter(
        (req: StockRequest) => req.status.toUpperCase() === "APPROVED"
      ).length;
      const canceledRequests = stockRequests.filter(
        (req: StockRequest) => req.status.toUpperCase() === "CANCELLED"
      ).length;

      setStats({
        totalStock,
        totalRequests,
        approvedRequests,
        canceledRequests,
      });
      setRequests(stockRequests);
      setAllSalesData(salesData);

      const uniqueGerais = new Map<number, string>();
      salesData.forEach((sale: HistorySparepart) => {
        if (
          sale.gerai_id &&
          sale.gerai_name &&
          !uniqueGerais.has(sale.gerai_id)
        ) {
          uniqueGerais.set(sale.gerai_id, sale.gerai_name);
        }
      });
      setGeraiList(Array.from(uniqueGerais, ([id, name]) => ({ id, name })));
    } catch (error) {
      console.error("Error fetching data:", error);
      Swal.fire("Error", "Gagal mengambil data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const calculateFinancials = async () => {
      if (allSalesData.length === 0) return;

      const seals = await getWarehouseSeals();
      const costPriceMapByName = new Map<string, number>();
      seals.forEach((seal: any) => {
        const combinedName = `${seal.category
          .toUpperCase()
          .trim()} - ${seal.name.trim()}`;
        costPriceMapByName.set(combinedName, seal.purchase_price);
      });

      const filteredSales = allSalesData.filter((sale: HistorySparepart) => {
        const saleDate = new Date(sale.created_at);
        const monthMatch = saleDate.getMonth() + 1 === selectedMonth;
        const yearMatch = saleDate.getFullYear() === selectedYear;
        const geraiMatch =
          selectedGerai === "semua" ||
          (sale.gerai_id && sale.gerai_id.toString() === selectedGerai);
        const statusMatch = sale.status.toUpperCase() === "FINISH";

        return monthMatch && yearMatch && geraiMatch && statusMatch;
      });

      let totalRevenue = 0;
      let totalCostOfGoodsSold = 0;

      filteredSales.forEach((sale: HistorySparepart) => {
        const sparepartNameFromSale = sale.sparepart_name.trim();
        const costPrice = costPriceMapByName.get(sparepartNameFromSale) || 0;
        totalRevenue += sale.qty * sale.sparepart_price;
        totalCostOfGoodsSold += sale.qty * costPrice;
      });

      const totalProfit = totalRevenue - totalCostOfGoodsSold;

      setFinancialStats({
        totalCostOfGoodsSold,
        totalRevenue,
        totalProfit,
      });
    };

    calculateFinancials();
  }, [allSalesData, selectedGerai, selectedMonth, selectedYear]);

  const showSwalWarning = (title: string, text: string, redirectTo: string) => {
    Swal.fire({
      icon: "warning",
      title,
      text,
      timer: 1500,
      showConfirmButton: false,
    }).then(() => navigate(redirectTo, { replace: true }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
      years.push(i);
    }
    return years;
  };

  if (!userRole) return null;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <NavbarDashboard userRole={userRole} />
      <main className="mt-20 px-6 flex-1">
        <h1 className="text-2xl font-semibold text-gray-800 mt-10">
          Selamat datang kembali, {userName}
        </h1>
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <p className="text-xl text-gray-600">Memuat data...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-700">
                  Total Stok Gudang
                </h3>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalStock} unit
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-700">
                  Total Request
                </h3>
                <p className="text-2xl font-bold text-gray-600">
                  {stats.totalRequests}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-700">
                  Sparepart Disetujui
                </h3>
                <p className="text-2xl font-bold text-green-600">
                  {stats.approvedRequests}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-700">
                  Sparepart Dibatalkan
                </h3>
                <p className="text-2xl font-bold text-red-600">
                  {stats.canceledRequests}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  Ringkasan Keuangan Sparepart
                </h2>
                <div className="flex items-center gap-2 mt-2 md:mt-0">
                  <select
                    value={selectedGerai}
                    onChange={(e) => setSelectedGerai(e.target.value)}
                    className="p-2 border rounded-md"
                  >
                    <option value="semua">Semua Gerai</option>
                    {geraiList.map((gerai) => (
                      <option key={gerai.id} value={gerai.id}>
                        {gerai.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="p-2 border rounded-md"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(0, i).toLocaleString("id-ID", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="p-2 border rounded-md"
                  >
                    {generateYearOptions().map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-700">
                    Total Penjualan Sparepart
                  </h3>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(financialStats.totalRevenue)}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-700">
                    Total Modal Sparepart (HPP)
                  </h3>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(financialStats.totalCostOfGoodsSold)}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-700">
                    Profit (Penjualan - Modal)
                  </h3>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(financialStats.totalProfit)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Detail Request Seal
              </h3>
              {requests.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-200">
                      <th className="p-3 border-b">ID</th>
                      <th className="p-3 border-b">Gerai</th>
                      <th className="p-3 border-b">Seal</th>
                      <th className="p-3 border-b">Jumlah</th>
                      <th className="p-3 border-b">Status</th>
                      <th className="p-3 border-b">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req: StockRequest) => (
                      <tr key={req.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{req.id}</td>
                        <td className="p-3">
                          {req.gerai?.name || "Unknown Gerai"}
                        </td>
                        <td className="p-3">
                          {req.warehouse_seal?.name
                            ? `${req.warehouse_seal.name} (${req.warehouse_seal.category})`
                            : `Seal Tidak Diketahui (${
                                req.warehouse_seal?.category || "N/A"
                              })`}
                        </td>
                        <td className="p-3">{req.qty_requested}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded ${
                              req.status === "APPROVED"
                                ? "bg-green-100 text-green-800"
                                : req.status === "REJECTED"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="p-3">
                          {new Date(req.created_at!).toLocaleDateString(
                            "id-ID"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-gray-600">
                  Tidak ada request seal saat ini.
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardGudang;
