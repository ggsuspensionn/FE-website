import { useEffect, useState, useMemo, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";
import NavbarDashboard from "../fragments/NavbarDashboard";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import {
  getSealsByGerai,
  getWarehouseSeals,
  requestSeal,
  getStockRequestsByGerai,
  getChannel,
} from "@/utils/ggAPI";
import { type DecodedToken, type Sparepart, type StockRequest } from "@/types";
import { BsTrash, BsWhatsapp } from "react-icons/bs";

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

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value);

export default function SparepartAdmin() {
  const navigate = useNavigate();
  const [seals, setSeals] = useState<Sparepart[]>([]);
  const [warehouseSeals, setWarehouseSeals] = useState<any[]>([]);
  const [stockRequests, setStockRequests] = useState<StockRequest[]>([]);
  const [requesting, setRequesting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userGeraiId, setUserGeraiId] = useState<number | null>(null);
  const [userGeraiName, setUserGeraiName] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [arraySparepart, setArraySparepart] = useState<any[]>([]);
  const channel = getChannel();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // const [selectedWarehouseSealId, setSelectedWarehouseSealId] = useState<
  //   number | null
  // >(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const fetchData = async (geraiId: number) => {
    try {
      const [sealData, warehouseData, stockRequestData] = await Promise.all([
        getSealsByGerai({ geraiId }),
        getWarehouseSeals(),
        getStockRequestsByGerai(geraiId),
      ]);
      setSeals(sealData || []);
      console.log(sealData);
      setWarehouseSeals(warehouseData || []);
      setStockRequests(stockRequestData || []);
      setLastUpdated(formatDateForDisplay(new Date()));
    } catch (error: any) {
      setErrorMessage("Gagal mengambil data: " + error.message);
    }
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigate("/auth/login", { replace: true });
      return;
    }
    const decoded = decodeToken(token);
    if (!decoded || !decoded.geraiId) {
      removeAuthToken();
      navigate("/auth/login", { replace: true });
      return;
    }
    const validDecoded: DecodedToken = decoded;
    setUserRole(validDecoded.role);
    setUserGeraiId(validDecoded.geraiId);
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
    const init = async () => {
      await fetchData(validDecoded.geraiId);
    };
    init();
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const uniqueCategories = useMemo(() => {
    if (!seals || seals.length === 0) return [];
    const categories = new Set(seals.map((seal) => seal.category));
    return Array.from(categories);
  }, [seals]);

  const filteredSeals = useMemo(() => {
    if (selectedCategory === "ALL") return seals;
    return seals.filter((seal) => seal.category === selectedCategory);
  }, [seals, selectedCategory]);

  const filteredWarehouseSeals = useMemo(() => {
    if (!searchQuery) return [];
    return warehouseSeals.filter(
      (sparepart) =>
        sparepart.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sparepart.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, warehouseSeals]);

  const handleSelectSparepart = (sparepart: any) => {
    // setSelectedWarehouseSealId(sparepart.id);
    setSearchQuery(
      `${sparepart.category.toUpperCase()} - ${sparepart.name} (${
        sparepart.qty
      } tersedia)`
    );
    setIsDropdownOpen(false);
    handleAddSparepart(sparepart.id);
  };

  const handleAddSparepart = (sparepartId: number) => {
    if (!sparepartId) {
      return Swal.fire({
        icon: "warning",
        title: "Pilih Sparepart",
        text: "Anda harus memilih sparepart dari daftar pencarian terlebih dahulu.",
      });
    }
    const selectedWarehouseSeal = warehouseSeals.find(
      (ws) => ws.id === sparepartId
    );
    if (arraySparepart.some((item) => item.id === selectedWarehouseSeal.id)) {
      return Swal.fire({
        icon: "info",
        title: "Sparepart Sudah Ada",
        text: "Sparepart ini sudah ada dalam daftar permintaan.",
      });
    }
    setArraySparepart([...arraySparepart, selectedWarehouseSeal]);
    // setSelectedWarehouseSealId(null);
    setSearchQuery("");
  };

  const handleRemoveSparepart = (index: number) => {
    const newArray = [...arraySparepart];
    newArray.splice(index, 1);
    setArraySparepart(newArray);
  };

  const handleRequestSeal = async () => {
    if (!userGeraiId || arraySparepart.length === 0) {
      return Swal.fire({
        icon: "error",
        title: "Daftar Kosong",
        text: "Pilih minimal satu sparepart untuk diminta.",
        timer: 2000,
        showConfirmButton: false,
      });
    }
    setRequesting(true);
    const payload = arraySparepart.map((item) => ({
      gerai_id: userGeraiId,
      sparepart_id: item.id,
    }));
    try {
      const response = await requestSeal(payload);
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `Permintaan sparepart telah dikirim ke gudang.`,
        timer: 1500,
        showConfirmButton: false,
      });
      if (response && response.data) sendMessage(response.data);
      setArraySparepart([]);
      await fetchData(userGeraiId!);
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Gagal Meminta Sparepart",
        text: error.message || "Terjadi kesalahan.",
      });
    } finally {
      setRequesting(false);
    }
  };

  const sendMessage = (data: any) => {
    channel?.send({
      type: "broadcast",
      event: "sparepart_purchasing",
      payload: { data, timestamp: new Date().toISOString() },
    });
  };

  const handleKonfirmasiPurchasing = () => {
    window.open(
      `https://wa.me/6287823747937?text=Assalamualaikum%20Purchasing,%0A%0ASaya%20dari%20Gerai%20${userGeraiName.toUpperCase()}%20telah%20melakukan%20permintaan%20untuk%20sparepart.%0A%0ATerima kasih!`,
      "_blank"
    );
  };

  if (userRole !== "ADMIN") return null;
  const totalStock = seals.reduce((sum, seal) => sum + seal.qty, 0);
  console.log(filteredSeals);

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 bg-slate-100 shadow-lg">
      <NavbarDashboard userRole={userRole} />
      <div className="mt-20">
        <h1 className="text-2xl font-bold mb-6">
          Spareparts - {userGeraiName || "Memuat..."}
        </h1>
        <>
          {errorMessage && (
            <p className="text-red-600 text-center">{errorMessage}</p>
          )}

          <Card className="bg-gradient-to-r from-orange-500 to-yellow-600 mb-6 rounded-xl shadow-md">
            <CardHeader>
              <CardTitle className="text-white text-xl">
                Total Stok Sparepart
              </CardTitle>
            </CardHeader>
            <CardContent className="text-white text-2xl font-bold">
              {warehouseSeals.length > 0
                ? `${totalStock} Sparepart`
                : "Memuat..."}
              <div className="flex items-center text-sm mt-2">
                <Clock className="w-4 h-4 mr-1" />
                {lastUpdated}
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Request Sparepart Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div
                  className="relative w-full sm:flex-1"
                  ref={searchContainerRef}
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                      // setSelectedWarehouseSealId(null);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="Ketik untuk mencari nama atau kategori sparepart..."
                    className="p-2 border rounded w-full"
                    disabled={warehouseSeals.length === 0}
                  />
                  {isDropdownOpen &&
                    searchQuery &&
                    filteredWarehouseSeals.length > 0 && (
                      <ul className="absolute z-10 w-full bg-white border mt-1 rounded max-h-60 overflow-y-auto shadow-lg">
                        {filteredWarehouseSeals.map((sparepart) => (
                          <li
                            key={sparepart.id}
                            onClick={() => handleSelectSparepart(sparepart)}
                            className="p-2 hover:bg-gray-100 cursor-pointer"
                          >
                            {sparepart.category.toUpperCase()} -{" "}
                            {sparepart.name} ({sparepart.qty} tersedia)
                          </li>
                        ))}
                      </ul>
                    )}
                  {isDropdownOpen &&
                    searchQuery &&
                    filteredWarehouseSeals.length === 0 && (
                      <div className="absolute z-10 w-full bg-white border mt-1 rounded p-2 text-gray-500">
                        Sparepart tidak ditemukan.
                      </div>
                    )}
                </div>

                {/* <Button
                  onClick={handleAddSparepart}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                  disabled={!selectedWarehouseSealId || requesting}
                >
                  Tambah ke Daftar
                </Button> */}
              </div>

              {arraySparepart.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-2">Daftar Permintaan:</h3>
                  <div className="custom-scrollbar">
                    <table className="w-full table-auto border min-w-[600px]">
                      <thead>
                        <tr className="bg-gray-200">
                          <th className="p-2 text-left">No.</th>
                          <th className="p-2 text-left">Kategori</th>
                          <th className="p-2 text-left">Tipe</th>
                          <th className="p-2 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {arraySparepart.map((sparepart, index) => (
                          <tr key={sparepart.id} className="border-b">
                            <td className="p-2">{index + 1}</td>
                            <td className="p-2">
                              {sparepart.category.toUpperCase()}
                            </td>
                            <td className="p-2">{sparepart.name}</td>
                            <td className="p-2 text-center">
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleRemoveSparepart(index)}
                              >
                                <BsTrash className="text-white" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-4 flex flex-col sm:flex-row gap-2">
                    <Button
                      onClick={handleRequestSeal}
                      className="bg-orange-600 hover:bg-orange-700 w-full sm:w-auto"
                      disabled={requesting}
                    >
                      Kirim Permintaan ke Gudang
                    </Button>
                    <Button
                      onClick={handleKonfirmasiPurchasing}
                      className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                    >
                      Konfirmasi via WhatsApp <BsWhatsapp className="ml-2" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Daftar Sparepart</CardTitle>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="p-2 border rounded-md text-sm"
              >
                <option value="ALL">Semua Kategori</option>
                {uniqueCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </CardHeader>
            <CardContent>
              <div className="custom-scrollbar">
                <table className="w-full table-auto border min-w-[1200px]">
                  <thead>
                    <tr className="bg-gray-200">
                      <th className="p-2">No.</th>
                      <th className="p-2">Kategori</th>
                      <th className="p-2">Tipe</th>
                      <th className="p-2">Harga</th>
                      <th className="p-2">Stok</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSeals.map((sparepart,index) => (
                      <tr
                        key={sparepart.id}
                        className={`border-b text-center ${
                          sparepart.qty < 6 && "bg-red-300"
                        }`}
                      >
                        <td className="p-2">
                          {index + 1}
                        </td>
                        <td className="p-2">
                          {sparepart.category.toUpperCase()}
                        </td>
                        <td className="p-2">{sparepart.name || "-"}</td>
                        <td className="p-2">{formatRupiah(sparepart.price)}</td>
                        <td className="p-2">{sparepart.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Daftar Permintaan Stok</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="custom-scrollbar">
                <table className="w-full table-auto border min-w-[1200px]">
                  <thead>
                    <tr className="bg-gray-200 text-center">
                      <th className="p-2">Kategori</th>
                      <th className="p-2">Tipe</th>
                      <th className="p-2">Jumlah</th>
                      <th className="p-2">Tanggal</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockRequests.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-2 text-center">
                          Tidak ada permintaan stok
                        </td>
                      </tr>
                    ) : (
                      stockRequests.map((request) => (
                        <tr key={request.id} className="border-b text-center">
                          <td className="p-2">
                            {request.warehouse_seal?.category.toUpperCase() ||
                              "N/A"}
                          </td>
                          <td className="p-2">
                            {request.warehouse_seal?.name || "N/A"}
                          </td>
                          <td className="p-2">
                            {request.qty_requested || "Belum diisi"}
                          </td>
                          <td className="p-2">
                            {request.created_at
                              ? formatDateForDisplay(request.created_at, false)
                              : "N/A"}
                          </td>
                          <td className="p-2">
                            <span
                              className={`px-2 py-1 rounded text-white text-xs font-semibold ${
                                request.status === "PENDING"
                                  ? "bg-yellow-500"
                                  : request.status === "APPROVED"
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              }`}
                            >
                              {request.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      </div>
    </div>
  );
}
