import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Bell, Filter, Calendar, Loader } from "lucide-react";
import NavbarDashboard from "../fragments/NavbarDashboard";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import {
  HistorySparepartBranch,
  StockRequest,
  type DecodedToken,
} from "@/types";
import { getStockRequestsByGerai } from "@/utils/ggAPI";
import { getTypeIcon } from "@/setting/icon";
import { STATUS_COLORS_SPAREPART_HISTORY } from "@/setting/color";
import { TITLE_SPAREPART_BRANCH } from "@/setting/title";
import { MdWarning } from "react-icons/md";
import { useSelector } from "react-redux";
import { RootState } from "@/store";

const formatDateForDisplay = (
  date: Date | string | null | undefined,
  isBackendTime: boolean = false
): string => {
  if (!date) {
    return "Tidak tersedia";
  }

  const inputDate = typeof date === "string" ? new Date(date) : date;
  if (isNaN(inputDate.getTime())) {
    return "Tanggal tidak valid";
  }

  const displayDate = isBackendTime
    ? new Date(inputDate.getTime() + 7 * 60 * 60 * 1000)
    : inputDate;

  const dayNames = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const day = dayNames[displayDate.getDay()];
  const dateNum = displayDate.getDate();
  const month = monthNames[displayDate.getMonth()];
  const year = displayDate.getFullYear();
  const hours = ("0" + displayDate.getHours()).slice(-2);
  const minutes = ("0" + displayDate.getMinutes()).slice(-2);
  return `${day}, ${dateNum} ${month} ${year}, ${hours}:${minutes} WIB`;
};

interface Transaction {
  id: number;
  type:
    | "SPAREPART_REQUEST"
    | "SPAREPART_APPROVED"
    | "SPAREPART_REJECTED"
    | "STOCK_UPDATE"
    | "SYSTEM_NOTIFICATION";
  title: string;
  description: string;
  amount?: number;
  status: "SUCCESS" | "PENDING" | "FAILED" | "INFO";
  timestamp: string;
  category: string;
  isRead: boolean;
}

export default function NotificationPage() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [historySparepartBranch, setHistorySparepartBranch] =
    useState<HistorySparepartBranch>({ origin: [], filtered: [] });
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userGeraiName, setUserGeraiName] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString()
  );
  const notifikasi = useSelector(
    (state: RootState) => state.notifSparepartAlmostOutStock.value
  );

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "Login Diperlukan",
        text: "Silakan login terlebih dahulu.",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => navigate("/auth/login", { replace: true }));
      return;
    }

    const decoded = decodeToken(token);
    if (!decoded || !decoded.geraiId) {
      removeAuthToken();
      Swal.fire({
        icon: "error",
        title: "Token Tidak Valid",
        text: "Silakan login ulang.",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => navigate("/auth/login", { replace: true }));
      return;
    }

    const validDecoded: DecodedToken = decoded;
    setUserRole(validDecoded.role);
    setUserGeraiName(validDecoded.gerai?.name || "");

    if (validDecoded.role !== "ADMIN") {
      Swal.fire({
        icon: "error",
        title: "Akses Ditolak",
        text: "Halaman ini hanya untuk ADMIN.",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => navigate("/", { replace: true }));
      return;
    }
    getStockRequestsByGerai(validDecoded.geraiId).then((StockRequests) => {
      const StockRequest = StockRequests.reduce((acc: any, curr: any) => {
        if (acc.find((item: any) => item.status === curr.status)) {
          acc.map((item: any) => {
            if (item.status === curr.status) {
              curr.updated_at.split("T")[0] ==
                new Date().toISOString().split("T")[0] && item.data.push(curr);
              return item;
            }
          });
        } else {
          curr.updated_at?.split("T")[0] ==
            new Date().toISOString().split("T")[0] &&
            acc.push({
              status: curr.status,
              data: [curr],
            });
        }
        return acc;
      }, []);
      setHistorySparepartBranch({
        origin: StockRequests,
        filtered: StockRequest,
      });
    });
  }, [navigate]);

  useEffect(() => {
    let filtered = transactions;
    if (selectedDate) {
      const filterDate = new Date(selectedDate);
      filtered = filtered.filter((transaction) => {
        const transactionDate = new Date(transaction.timestamp);
        return transactionDate.toDateString() === filterDate.toDateString();
      });
    }
  }, [selectedDate, transactions]);

  const markAllAsRead = () => {
    setTransactions((prev) =>
      prev.map((transaction) => ({ ...transaction, isRead: true }))
    );
  };
  const unreadCount = transactions.filter((t) => !t.isRead).length;
  if (userRole !== "ADMIN") return null;

  const handleSelectDate = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(event.target.value);
    const StockRequest = historySparepartBranch.origin.reduce(
      (acc: any, curr: any) => {
        if (acc.find((item: any) => item.status === curr.status)) {
          acc.map((item: any) => {
            if (item.status === curr.status) {
              curr.updated_at.split("T")[0] ==
                event.target.value.split("T")[0] && item.data.push(curr);
              return item;
            }
          });
        } else {
          curr.updated_at?.split("T")[0] == event.target.value.split("T")[0] &&
            acc.push({
              status: curr.status,
              data: [curr],
            });
        }
        return acc;
      },
      []
    );
    setHistorySparepartBranch({
      ...historySparepartBranch,
      filtered: StockRequest,
    });
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 bg-slate-100 shadow-lg">
      <NavbarDashboard userRole={userRole} />
      <div className="mt-20">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="w-7 h-7 text-orange-600" />
            Notifikasi & Riwayat Sparepart - {userGeraiName || "Memuat..."}
          </h1>
          {unreadCount > 0 && (
            <Button
              onClick={markAllAsRead}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Tandai Semua Dibaca ({unreadCount})
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {/* Notifications List */}
          {notifikasi ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Notifikasi Sparepart ({notifikasi.length})</span>
                  <Calendar className="w-5 h-5 text-gray-500" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {notifikasi.length === 0 ? (
                  <div className="text-center">
                    <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">
                      Tidak ada notifikasi dan informasi apapun
                    </p>
                  </div>
                ) : (
                  <div className="p-4 border bg-red-300 rounded-md mb-2">
                    <p className="flex items-center gap-2 font-semibold">
                      <MdWarning className="w-5 h-5 text-red-500 " />
                      Ada {notifikasi.length} sparepart yang stok nya mau habis
                      nih!
                    </p>
                    {notifikasi.map((notif, index) => (
                      <div key={index} className="">
                        <span className="flex items-center gap-2">
                          <p>{index + 1}.</p>
                          <p>{notif.name}</p>
                          <p className="font-bold">- {notif.qty} pcs</p>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <div className="flex gap-2 items-center">
                  Memuat! Tunggu sebentar <Loader />
                </div>
              </CardHeader>
            </Card>
          )}

          {/* Filter Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filter & Pencarian
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="flex w-full justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-semibold">
                      {formatDateForDisplay(selectedDate)
                        .split(" ")[0]
                        .concat(
                          formatDateForDisplay(selectedDate).split(",")[1]
                        )}
                    </h2>
                  </div>

                  {/* Date Filter */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Pilih Tanggal
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={handleSelectDate}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                </div>

                {/* Type Filter */}
                {/* <div>
                  <label className="block text-sm font-medium mb-2">
                    Tipe Transaksi
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                  >
                    <option value="ALL">Semua Tipe</option>
                    <option value="SPAREPART_REQUEST">
                      Permintaan Sparepart
                    </option>
                    <option value="SPAREPART_APPROVED">
                      Sparepart Disetujui
                    </option>
                    <option value="SPAREPART_REJECTED">
                      Sparepart Ditolak
                    </option>
                    <option value="STOCK_UPDATE">Update Stok</option>
                    <option value="SYSTEM_NOTIFICATION">
                      Notifikasi Sistem
                    </option>
                  </select>
                </div> */}

                {/* Search */}
                {/* <div>
                  <label className="block text-sm font-medium mb-2">
                    Cari Transaksi
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Cari berdasarkan judul atau deskripsi..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg"
                    />
                  </div>
                </div> */}
              </div>
            </CardContent>
          </Card>

          {/* Transactions List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  Riwayat Sparepart ({historySparepartBranch.filtered.length})
                </span>
                <Calendar className="w-5 h-5 text-gray-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {historySparepartBranch.filtered.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">
                    Tidak ada transaksi yang ditemukan
                  </p>
                  <p className="text-gray-400 text-sm">
                    Coba ubah filter atau kriteria pencarian
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {historySparepartBranch.filtered.map((transaction, index) => (
                    <div
                      key={index}
                      className={`p-4 border rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <span className="text-2xl">
                            {getTypeIcon(transaction.status)}
                          </span>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className={`font-semibold text-lg`}>
                                {
                                  TITLE_SPAREPART_BRANCH[
                                    transaction.status as keyof typeof TITLE_SPAREPART_BRANCH
                                  ]
                                }
                              </h3>
                              {/* {!transaction.isRead && (
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                              )} */}
                            </div>
                            <div>
                              {transaction.data.map(
                                (item: StockRequest, index: number) => (
                                  <div key={index}>
                                    <div className="flex items-center gap-2">
                                      <p>{index + 1}.</p>
                                      <p>{item.warehouse_seal?.name}</p>
                                      <span className="text-gray-600">-</span>
                                      <span className="text-gray-600">
                                        {item.qty_requested}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                      <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {formatDateForDisplay(
                                          item.created_at,
                                          true
                                        ).slice(-10)}
                                      </span>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span
                            className={`px-3 py-1 rounded text-white text-sm ${
                              STATUS_COLORS_SPAREPART_HISTORY[
                                transaction.status as keyof typeof STATUS_COLORS_SPAREPART_HISTORY
                              ]
                            }`}
                          >
                            {transaction.status}
                          </span>
                          {/* {transaction.amount && (
                              <span className="text-sm font-medium text-green-600">
                                {formatRupiah(transaction.amount)}
                              </span>
                            )} */}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
