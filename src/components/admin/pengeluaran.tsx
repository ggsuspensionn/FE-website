import { useEffect, useState } from "react";
import NavbarDashboard from "../fragments/NavbarDashboard";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { decodeToken, getAuthToken, removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { DecodedToken } from "@/types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { createExpense, getAllExpenses } from "@/utils/ggAPI";
import {
  Receipt,
  ChevronDown,
  Send,
  Plus,
  Trash2,
  Wrench,
  Coffee,
  Calendar,
  DollarSign,
  Package,
  Filter,
  Search,
  Eye,
} from "lucide-react";

interface TableRow {
  id: string;
  category: string;
  qty: string;
  amount: string;
  sparepart_name: string;
  tipe_qty: string;
}

interface ExpenseData {
  id: number;
  gerai_id: number;
  amount: number;
  detail: string;
  qty: number | null;
  date: string;
  created_at: string;
  updated_at: string;
  category: string;
}

export default function Pengeluaran() {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"view" | "add">("view");
  const [expenseData, setExpenseData] = useState<ExpenseData[]>([]);
  const [filteredData, setFilteredData] = useState<ExpenseData[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [tableRows, setTableRows] = useState<TableRow[]>([
    {
      id: "1",
      category: "",
      qty: "",
      amount: "",
      sparepart_name: "",
      tipe_qty: "pcs",
    },
  ]);

  // Sample data dari props Anda
  // const sampleExpenseData: ExpenseData[] = [
  //   {
  //     id: 1,
  //     gerai_id: 1,
  //     amount: 300000,
  //     detail: "seal lama",
  //     qty: 60,
  //     date: "2025-09-13T17:00:00.000000Z",
  //     created_at: "2025-09-14T04:40:48.000000Z",
  //     updated_at: "2025-09-14T04:40:48.000000Z",
  //     category: "Sparepart",
  //   },
  //   {
  //     id: 2,
  //     gerai_id: 1,
  //     amount: 400000,
  //     detail: "seal baru",
  //     qty: 10,
  //     date: "2025-09-13T17:00:00.000000Z",
  //     created_at: "2025-09-14T04:41:50.000000Z",
  //     updated_at: "2025-09-14T04:41:50.000000Z",
  //     category: "Sparepart",
  //   },
  //   {
  //     id: 3,
  //     gerai_id: 1,
  //     amount: 200000,
  //     detail: "seal lama",
  //     qty: 10,
  //     date: "2025-09-13T17:00:00.000000Z",
  //     created_at: "2025-09-14T04:41:50.000000Z",
  //     updated_at: "2025-09-14T04:41:50.000000Z",
  //     category: "Sparepart",
  //   },
  //   {
  //     id: 4,
  //     gerai_id: 1,
  //     amount: 30000,
  //     detail: "makan",
  //     qty: null,
  //     date: "2025-09-13T17:00:00.000000Z",
  //     created_at: "2025-09-14T04:41:50.000000Z",
  //     updated_at: "2025-09-14T04:41:50.000000Z",
  //     category: "Lainnya",
  //   },
  //   {
  //     id: 5,
  //     gerai_id: 1,
  //     amount: 15000,
  //     detail: "cuci mobil",
  //     qty: null,
  //     date: "2025-09-13T17:00:00.000000Z",
  //     created_at: "2025-09-14T04:41:50.000000Z",
  //     updated_at: "2025-09-14T04:41:50.000000Z",
  //     category: "Lainnya",
  //   },
  //   {
  //     id: 6,
  //     gerai_id: 1,
  //     amount: 200000,
  //     detail: "Kost",
  //     qty: null,
  //     date: "2025-09-14T17:00:00.000000Z",
  //     created_at: "2025-09-15T08:06:40.000000Z",
  //     updated_at: "2025-09-15T08:06:40.000000Z",
  //     category: "Lainnya",
  //   },
  //   {
  //     id: 7,
  //     gerai_id: 1,
  //     amount: 250000,
  //     detail: "AS BARU",
  //     qty: 5,
  //     date: "2025-09-14T17:00:00.000000Z",
  //     created_at: "2025-09-15T08:06:43.000000Z",
  //     updated_at: "2025-09-15T08:06:43.000000Z",
  //     category: "Sparepart",
  //   },
  //   {
  //     id: 8,
  //     gerai_id: 1,
  //     amount: 105000,
  //     detail: "SEAL",
  //     qty: 6,
  //     date: "2025-09-14T17:00:00.000000Z",
  //     created_at: "2025-09-15T08:06:44.000000Z",
  //     updated_at: "2025-09-15T08:06:44.000000Z",
  //     category: "Sparepart",
  //   },
  //   {
  //     id: 9,
  //     gerai_id: 1,
  //     amount: 200000,
  //     detail: "Kost",
  //     qty: null,
  //     date: "2025-09-14T17:00:00.000000Z",
  //     created_at: "2025-09-15T08:06:45.000000Z",
  //     updated_at: "2025-09-15T08:06:45.000000Z",
  //     category: "Lainnya",
  //   },
  //   {
  //     id: 10,
  //     gerai_id: 1,
  //     amount: 250000,
  //     detail: "AS BARU",
  //     qty: 5,
  //     date: "2025-09-14T17:00:00.000000Z",
  //     created_at: "2025-09-15T08:06:46.000000Z",
  //     updated_at: "2025-09-15T08:06:46.000000Z",
  //     category: "Sparepart",
  //   },
  //   {
  //     id: 11,
  //     gerai_id: 1,
  //     amount: 105000,
  //     detail: "SEAL",
  //     qty: 6,
  //     date: "2025-09-14T17:00:00.000000Z",
  //     created_at: "2025-09-15T08:06:46.000000Z",
  //     updated_at: "2025-09-15T08:06:46.000000Z",
  //     category: "Sparepart",
  //   },
  // ];

  const arrayTipe = ["Sparepart", "Lainnya"];

  const formatNumber = (value: string): string => {
    const numericValue = value.replace(/\D/g, "");
    if (!numericValue) return "";
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const parseNumber = (value: string): string => {
    return value.replace(/\./g, "");
  };

  const getCategoryIcon = (category: string) => {
    return category === "Sparepart" ? (
      <Wrench className="w-5 h-5 text-blue-500" />
    ) : (
      <Coffee className="w-5 h-5 text-green-500" />
    );
  };

  const getCategoryColor = (category: string) => {
    return category === "Sparepart"
      ? "bg-blue-100 text-blue-800 border-blue-200"
      : "bg-green-100 text-green-800 border-green-200";
  };

  const token = getAuthToken();

  if (!token) {
    Swal.fire({
      icon: "warning",
      title: "Login Diperlukan",
      text: "Silakan login terlebih dahulu.",
      timer: 1500,
      showConfirmButton: false,
    }).then(() => {
      navigate("/auth/login", { replace: true });
    });
    return null;
  }

  const decoded = decodeToken(token) as DecodedToken | null;

  useEffect(() => {
    if (!decoded) {
      removeAuthToken();
      Swal.fire({
        icon: "error",
        title: "Token Tidak Valid",
        text: "Silakan login ulang.",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => {
        navigate("/auth/login", { replace: true });
      });
      return;
    }
    setUserRole(decoded.role);

    // Load sample data untuk demo
    // setExpenseData(sampleExpenseData);
    // setFilteredData(sampleExpenseData);

    // Uncomment untuk menggunakan API real

    setSelectedDate(new Date().toISOString().split("T")[0]);
    getAllExpenses(decoded.geraiId).then((data) => {
      setFilteredData(data.data.filter((item) => formatDate(item.date)==formatDate(new Date().toISOString().split("T")[0])));
      setExpenseData(data.data);
    });
  }, [navigate]);

  useEffect(() => {
    let filtered = expenseData;

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((item) =>
        item.detail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredData(filtered);
  }, [selectedCategory, searchTerm]);

  if (!userRole) {
    return null;
  }

  // Calculate statistics
  const totalAmount = filteredData.reduce((sum, item) => sum + item.amount, 0);
  const sparepartAmount = filteredData
    .filter((item) => item.category === "Sparepart")
    .reduce((sum, item) => sum + item.amount, 0);
  const lainnyaAmount = filteredData
    .filter((item) => item.category === "Lainnya")
    .reduce((sum, item) => sum + item.amount, 0);

  // Fungsi untuk menambah baris baru
  const addNewRow = () => {
    const newRow: TableRow = {
      id: Date.now().toString(),
      category: "",
      qty: "",
      amount: "",
      sparepart_name: "",
      tipe_qty: "pcs",
    };
    setTableRows([...tableRows, newRow]);
  };

  // Fungsi untuk menghapus baris
  const removeRow = (id: string) => {
    if (tableRows.length > 1) {
      setTableRows(tableRows.filter((row) => row.id !== id));
    }
  };

  // Fungsi untuk update data baris
  const updateRow = (id: string, field: keyof TableRow, value: string) => {
    setTableRows(
      tableRows.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  // Fungsi untuk submit semua data
  const handleSubmitAll = async () => {
    // Validasi semua baris
    const invalidRows = tableRows.filter(
      (row) =>
        !row.category || !row.amount || !row.sparepart_name || !row.tipe_qty
    );

    if (invalidRows.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Data Tidak Lengkap",
        text: "Pastikan semua field sudah terisi.",
      });
      return;
    }

    // Submit semua data
    try {
      const promises = tableRows.map((row) => {
        const parsedAmount = parseNumber(row.amount);
        return createExpense({
          geraiId: token && decodeToken(token)?.geraiId,
          qty: row.tipe_qty === "set" ? parseInt(row.qty) * 2 : row.qty,
          category: row.category,
          amount: parsedAmount,
          detail: row.sparepart_name,
          date: new Date().toISOString().split("T")[0],
        });
      });

      const results = await Promise.all(promises);
      if (results.every((result) => result.id)) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Semua pengeluaran berhasil ditambahkan",
          timer: 1500,
          showConfirmButton: false,
        });
        // Reset tabel ke satu baris kosong
        setTableRows([
          {
            id: Date.now().toString(),
            category: "",
            qty: "",
            amount: "",
            sparepart_name: "",
            tipe_qty: "pcs",
          },
        ]);
        setActiveTab("view");
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Terjadi kesalahan saat menyimpan data",
      });
    }
  };

  function handleSelectDate(e: any) {
    setSelectedDate(e.target.value);
    setFilteredData(expenseData.filter((item) => formatDate(item.date)==formatDate(e.target.value)));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50">
      <NavbarDashboard userRole={userRole}></NavbarDashboard>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">
                      Total Pengeluaran
                    </p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(totalAmount)}
                    </p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-xl">
                    <DollarSign className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">
                      Sparepart
                    </p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(sparepartAmount)}
                    </p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-xl">
                    <Wrench className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium">
                      Lainnya
                    </p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(lainnyaAmount)}
                    </p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-xl">
                    <Coffee className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Card */}
          <Card className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-500 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <Receipt className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl sm:text-2xl font-bold text-white">
                      Pengeluaran Cabang
                    </CardTitle>
                    <p className="text-orange-100 mt-1 text-sm sm:text-base">
                      {activeTab === "view"
                        ? "Data pengeluaran operasional cabang"
                        : "Tambah pengeluaran baru"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setActiveTab("view")}
                    className={`${
                      activeTab === "view"
                        ? "bg-white text-orange-500"
                        : "bg-white/20 text-white"
                    } border border-white/30 flex items-center gap-2`}
                  >
                    <Eye className="w-4 h-4" />
                    Lihat Data
                  </Button>
                  <Button
                    onClick={() => setActiveTab("add")}
                    className={`${
                      activeTab === "add"
                        ? "bg-white text-orange-500"
                        : "bg-white/20 text-white"
                    } border border-white/30 flex items-center gap-2`}
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Data
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {activeTab === "view" ? (
                <>
                  {/* Filter Controls */}
                  <div className="p-6 bg-gray-50 border-b">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Cari pengeluaran..."
                          className="pl-10 border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                      <div className="relative min-w-[200px]">
                        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select
                          className="w-full pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white appearance-none cursor-pointer"
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                          <option value="All">Semua Kategori</option>
                          <option value="Sparepart">Sparepart</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                      <div className="relative min-w-[180px]">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="date"
                          className="pl-10 border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          value={selectedDate}
                          onChange={handleSelectDate}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Data Display */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-100 border-b">
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            No
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Kategori
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Detail
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Qty
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Amount
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Tanggal
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredData.map((item, index) => (
                          <tr
                            key={item.id}
                            className="border-b hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <span className="text-sm font-medium text-gray-900">
                                {index + 1}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {getCategoryIcon(item.category)}
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getCategoryColor(
                                    item.category
                                  )}`}
                                >
                                  {item.category}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-gray-900 font-medium">
                                {item.detail.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1">
                                <Package className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-900">
                                  {item.qty ? `${item.qty} pcs` : "-"}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm font-semibold text-green-600">
                                {formatCurrency(item.amount)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-900">
                                  {formatDate(item.date)}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredData.length === 0 && (
                          <tr>
                            <td colSpan={6} className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <div className="p-3 bg-gray-100 rounded-full">
                                  <Receipt className="w-6 h-6 text-gray-400" />
                                </div>
                                <p className="text-gray-500 text-sm">
                                  Tidak ada data pengeluaran
                                </p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary Footer */}
                  {filteredData.length > 0 && (
                    <div className="p-6 bg-gray-50 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">
                          Total {filteredData.length} transaksi
                        </span>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            Total Pengeluaran
                          </p>
                          <p className="text-xl font-bold text-gray-900">
                            {formatCurrency(totalAmount)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Add New Data Form */}
                  <div className="p-6">
                    <div className="flex justify-end mb-4">
                      <Button
                        onClick={addNewRow}
                        className="bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Tambah Input
                      </Button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-100 border-b">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[150px]">
                            Kategori
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[200px]">
                            Keterangan
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[120px]">
                            Jumlah
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[150px]">
                            Biaya
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[100px]">
                            Satuan
                          </th>
                          <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 w-[80px]">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableRows.map((row, index) => {
                          const isSparepart = row.category === "Sparepart";
                          return (
                            <tr
                              key={index}
                              className="border-b hover:bg-gray-50"
                            >
                              {/* Kategori */}
                              <td className="px-4 py-3">
                                <div className="relative">
                                  <select
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white appearance-none cursor-pointer text-sm"
                                    value={row.category}
                                    onChange={(e) =>
                                      updateRow(
                                        row.id,
                                        "category",
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option value="">Pilih kategori</option>
                                    {arrayTipe.map((item, idx) => (
                                      <option key={idx} value={item}>
                                        {item}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                </div>
                              </td>

                              {/* Keterangan */}
                              <td className="px-4 py-3">
                                <Input
                                  type="text"
                                  placeholder={
                                    isSparepart
                                      ? "Nama sparepart..."
                                      : "Keterangan pengeluaran..."
                                  }
                                  className="w-full text-sm border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                  value={row.sparepart_name}
                                  onChange={(e) =>
                                    updateRow(
                                      row.id,
                                      "sparepart_name",
                                      e.target.value
                                    )
                                  }
                                />
                              </td>

                              {/* Jumlah */}
                              <td className="px-4 py-3">
                                <Input
                                  type="text"
                                  placeholder="0"
                                  className="w-full text-sm border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                  value={row.qty}
                                  onChange={(e) => {
                                    const formattedValue = formatNumber(
                                      e.target.value
                                    );
                                    updateRow(row.id, "qty", formattedValue);
                                  }}
                                />
                              </td>

                              {/* Biaya */}
                              <td className="px-4 py-3">
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm font-medium">
                                    Rp
                                  </span>
                                  <Input
                                    type="text"
                                    placeholder="0"
                                    className="pl-8 text-sm border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    value={row.amount}
                                    onChange={(e) => {
                                      const formattedValue = formatNumber(
                                        e.target.value
                                      );
                                      updateRow(
                                        row.id,
                                        "amount",
                                        formattedValue
                                      );
                                    }}
                                  />
                                </div>
                              </td>

                              {/* Satuan */}
                              <td className="px-4 py-3">
                                {isSparepart ? (
                                  <div className="flex gap-2">
                                    <label className="flex items-center gap-1 cursor-pointer">
                                      <input
                                        type="radio"
                                        name={`tipe_qty_${row.id}`}
                                        value="pcs"
                                        checked={row.tipe_qty === "pcs"}
                                        onChange={(e) =>
                                          updateRow(
                                            row.id,
                                            "tipe_qty",
                                            e.target.value
                                          )
                                        }
                                        className="w-3 h-3 text-orange-500"
                                      />
                                      <span className="text-sm text-gray-700">
                                        pcs
                                      </span>
                                    </label>
                                    <label className="flex items-center gap-1 cursor-pointer">
                                      <input
                                        type="radio"
                                        name={`tipe_qty_${row.id}`}
                                        value="set"
                                        checked={row.tipe_qty === "set"}
                                        onChange={(e) =>
                                          updateRow(
                                            row.id,
                                            "tipe_qty",
                                            e.target.value
                                          )
                                        }
                                        className="w-3 h-3 text-orange-500"
                                      />
                                      <span className="text-sm text-gray-700">
                                        set
                                      </span>
                                    </label>
                                  </div>
                                ) : (
                                  <span className="text-sm text-gray-400">
                                    -
                                  </span>
                                )}
                              </td>

                              {/* Aksi */}
                              <td className="px-4 py-3 text-center">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeRow(row.id)}
                                  disabled={tableRows.length === 1}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Submit Button */}
                  <div className="p-6 bg-gray-50 border-t">
                    <div className="flex justify-end gap-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setTableRows([
                            {
                              id: Date.now().toString(),
                              category: "",
                              qty: "",
                              amount: "",
                              sparepart_name: "",
                              tipe_qty: "pcs",
                            },
                          ])
                        }
                        className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-100"
                      >
                        Reset
                      </Button>
                      <Button
                        type="button"
                        onClick={handleSubmitAll}
                        className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-500 hover:from-orange-600 hover:to-orange-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Simpan Semua Data
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
