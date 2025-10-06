import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Clock, Users, Loader2, Download } from "lucide-react";
import NavbarDashboard from "../fragments/NavbarDashboard";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { getAntrianCustomer, getGerais } from "@/utils/ggAPI";
import type {
  GroupedAntrian,
  DecodedToken,
  TransformedAntrian,
  CustomerQueue,
} from "@/types";
import * as XLSX from "xlsx";

const formatRupiah = (value: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value);

// Format waktu WIB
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

// Format tanggal untuk display (DD-MM-YY)
const getFormattedDate = (date: Date): string => {
  const day = ("0" + date.getDate()).slice(-2);
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const year = date.getFullYear().toString().slice(-2);
  return `${day}-${month}-${year}`; // DD-MM-YY
};

// Konversi DD-MM-YY ke YYYY-MM-DD untuk input
const getInputDate = (formattedDate: string): string => {
  const [day, month, year] = formattedDate.split("-");
  return `20${year}-${month}-${day}`; // YYYY-MM-DD
};

interface Gerai {
  id: number;
  name: string;
}

export default function AntrianCS() {
  const navigate = useNavigate();
  const [data, setData] = useState<GroupedAntrian[]>([]);
  const [dataFixed, setDataFixed] = useState<GroupedAntrian[]>([]);
  const [allQueue, setAllQueue] = useState<CustomerQueue[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    getFormattedDate(new Date())
  );
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [allGerai, setAllGerai] = useState<Gerai[]>([]);
  const [geraiSelected, setGeraiSelected] = useState<string>("Bekasi");

  const token = getAuthToken();
  if (!token) {
    Swal.fire({
      icon: "warning",
      title: "Login Diperlukan",
      text: "Silakan login terlebih dahulu.",
      timer: 1500,
      showConfirmButton: false,
    }).then(() => navigate("/auth/login", { replace: true }));
    return null;
  }

  const decoded = decodeToken(token);
  useEffect(() => {
    if (!decoded) {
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

    if (validDecoded.role !== "CS") {
      Swal.fire({
        icon: "error",
        title: "Akses Ditolak",
        text: "Halaman ini hanya untuk role CS.",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => navigate("/", { replace: true }));
      return;
    }

    if (validDecoded.role === "CS") {
      fetchData(selectedDate);
    }

    getGerais().then((gerais) => setAllGerai(gerais));
  }, [navigate]);

  const fetchData = async (date: string) => {
    try {
      setIsLoading(true);
      setData([]);
      setErrorMessage(null);
      const response = await getAntrianCustomer();
      let rawData = response;
      rawData = rawData.filter((item: any) => item.gerai === geraiSelected);
      if (!Array.isArray(rawData) || rawData.length === 0) {
        setData([]);
        setErrorMessage(`Tidak ada data antrian untuk tanggal ${date}.`);
        setIsLoading(false);
        return;
      }
      const geraiName = rawData[0].gerai || "Unknown Gerai";
      const transformedData: TransformedAntrian[] = rawData.map((item: any) => {
        if (!item.id || !item.created_at) {
          console.warn("Data antrian tidak lengkap:", item);
          return {
            id: 0,
            nama: "kosong",
            plat: "kosong",
            noWA: "kosong",
            layanan: "kosong",
            keterangan: "",
            subcategory: "kosong",
            motor: "kosong",
            bagianMotor: "kosong",
            data_lainnya:{keteranganCancel:"",metodePembayaran:""},
            bagianMotor2: "kosong",
            hargaLayanan: 0,
            spareparts: [],
            totalHarga: 0,
            sumber_info: "kosong",
            klaim_garansi: "kosong",
            sudah_chat: "kosong",
            status: "PROGRESS" as const,
            waktu: "kosong",
            gerai: geraiName,
          };
        }
        return {
          id: item.id,
          nama: item.nama || "kosong",
          plat: item.plat_motor || "kosong",
          noWA: item.noWA || "kosong",
          layanan: item.layanan || "kosong",
          data_lainnya: item.data_lainnya
            ? JSON.parse(item.data_lainnya)
            : { keteranganCancel: "", metodePembayaran: "" },
          subcategory: item.jenis_motor || "kosong",
          motor: item.motor || "kosong",
          klaim_garansi: item.klaim_garansi || "kosong",
          bagianMotor: item.bagian_motor || "kosong",
          bagianMotor2: item.bagian_motor2 || "kosong",
          hargaLayanan: item.harga_service || 0,
          sumber_info: item.sumber_info,
          sudah_chat: item.sudah_chat,
          spareparts: Array.isArray(item.spareparts)
            ? item.spareparts.map((sp: any) => ({
                sparepart_id: sp.sparepart_id,
                gerai_id: sp.gerai_id,
                name: sp.name,
                price: sp.price,
                qty: sp.qty,
              }))
            : [],
          totalHarga:
            (item.harga_service || 0) +
            (Array.isArray(item.spareparts)
              ? item.spareparts.reduce(
                  (sum: number, sp: any) => sum + sp.price * sp.qty,
                  0
                )
              : 0),
          status: item.status || "PROGRESS",
          gerai: item.gerai,
          waktu: item.created_at,
        };
      });

      if (
        transformedData.length === 0 ||
        transformedData.every((item) => item.id === 0)
      ) {
        setData([]);
        setErrorMessage(
          `Tidak ada data antrian valid untuk tanggal ${date} di gerai ${geraiName}.`
        );
        setIsLoading(false);
        return;
      }
      const grouped: GroupedAntrian = {
        id: transformedData[0].id,
        gerai: geraiName,
        status: transformedData[0].status,
        data: transformedData.filter(
          (data: any) =>
            data.waktu.substring(2, 10).split("-").reverse().join("-") === date
        ),
      };
      setData([grouped]);
      setDataFixed([grouped]);
      setAllQueue(response);
      setIsLoading(false);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      setErrorMessage(
        error.message || "Gagal mengambil data antrian. Silakan coba lagi."
      );
      setData([]);
      setIsLoading(false);
    }
  };

  // const fetchData = async (date: string) => {
  //   try {
  //     setIsLoading(true);
  //     setData([]);
  //     setErrorMessage(null);
  //     const geraiList: Gerai[] = await getGerais();

  //     if (!geraiList || geraiList.length === 0) {
  //       setErrorMessage("Tidak ada gerai yang tersedia.");
  //       setIsLoading(false);
  //       return;
  //     }

  //     const allData: any[] = [];
  //     for (const gerai of geraiList) {
  //       const response = await getAntrianCustomer();
  //       const rawData = response.filter(
  //         (item: any) => item.gerai === gerai.name
  //       );
  //       allData.push(...rawData);
  //     }

  //     if (!Array.isArray(allData) || allData.length === 0) {
  //       setData([]);
  //       setErrorMessage(`Tidak ada data antrian untuk tanggal ${date}.`);
  //       setIsLoading(false);
  //       return;
  //     }

  //     function getTime(inputDate: string) {
  //       const date = new Date(inputDate);
  //       const hours = ("0" + date.getHours()).slice(-2);
  //       const minutes = ("0" + date.getMinutes()).slice(-2);
  //       return `${hours}:${minutes}`;
  //     }

  //     // Parse selectedDate (DD-MM-YY) to Date
  //     const [day, month, year] = date.split("-");
  //     const filterDate = new Date(`20${year}-${month}-${day}`);

  //     // Transformasi data
  //     const transformedData: TransformedAntrian[] = allData
  //       .filter((item: any) => {
  //         const itemDate = new Date(item.created_at);
  //         const itemDateWIB = new Date(itemDate.getTime() + 7 * 60 * 60 * 1000);
  //         return (
  //           itemDateWIB.getFullYear() === filterDate.getFullYear() &&
  //           itemDateWIB.getMonth() === filterDate.getMonth() &&
  //           itemDateWIB.getDate() === filterDate.getDate()
  //         );
  //       })
  //       .map((item: any) => {
  //         const sparepartTotal = Array.isArray(item.spareparts)
  //           ? item.spareparts.reduce(
  //               (sum: number, sparepart: any) =>
  //                 sum + (sparepart.price * sparepart.qty || 0),
  //               0
  //             )
  //           : 0;

  //         const transformedItem: TransformedAntrian = {
  //           id: item.id || 0,
  //           nama: item.nama || "kosong",
  //           plat: item.plat_motor || "kosong",
  //           noWA: item.noWA || "kosong",
  //           layanan: item.layanan || "kosong",
  //           subcategory: item.jenis_motor || "kosong",
  //           motor: item.motor || "kosong",
  //           bagianMotor: item.bagian_motor || "kosong",
  //           bagianMotor2: item.bagian_motor2 || "kosong",
  //           hargaLayanan: item.harga_service || 0,
  //           spareparts: item.spareparts || [],
  //           totalHarga: (item.harga_service || 0) + sparepartTotal,
  //           status: item.status || "kosong",
  //           sumber_info: item.sumber_info || "kosong",
  //           sudah_chat: item.sudah_chat || "kosong",
  //           waktu: getTime(item.created_at),
  //           gerai: item.gerai || "Unknown Gerai",
  //         };
  //         return transformedItem;
  //       });

  //     if (transformedData.length === 0) {
  //       setData([]);
  //       setErrorMessage(`Tidak ada data antrian valid untuk tanggal ${date}.`);
  //       setIsLoading(false);
  //       return;
  //     }

  //     // Kelompokkan berdasarkan gerai
  //     const groupedData: GroupedAntrian[] = Object.values(
  //       transformedData.reduce(
  //         (
  //           acc: { [key: string]: GroupedAntrian },
  //           item: TransformedAntrian
  //         ) => {
  //           const gerai = item.gerai || "Unknown Gerai";
  //           if (!acc[gerai]) {
  //             acc[gerai] = {
  //               id: item.id,
  //               gerai,
  //               status: item.status,
  //               data: [],
  //             };
  //           }
  //           acc[gerai].data.push(item);
  //           return acc;
  //         },
  //         {}
  //       )
  //     );
  //     setData(groupedData);
  //     setDataFixed(groupedData);
  //     setIsLoading(false);
  //   } catch (error: any) {
  //     console.error("Error fetching data:", error);
  //     if (error.message.includes("Sesi telah berakhir")) {
  //       Swal.fire({
  //         icon: "error",
  //         title: "Sesi Berakhir",
  //         text: "Silakan login ulang.",
  //         timer: 1500,
  //         showConfirmButton: false,
  //       }).then(() => navigate("/auth/login", { replace: true }));
  //     } else {
  //       setErrorMessage(
  //         error.message || "Gagal mengambil data antrian. Silakan coba lagi."
  //       );
  //     }
  //     setData([]);
  //     setIsLoading(false);
  //   }
  // };

  if (!userRole || userRole !== "CS") {
    return null;
  }

  const totalAntrian = data.reduce((sum, group) => sum + group.data.length, 0);

  const handleExport = () => {
    if (data.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Tidak Ada Data",
        text: "Tidak ada data antrian untuk diekspor.",
        timer: 1500,
        showConfirmButton: false,
      });
      return;
    }

    // Transform data sesuai struktur layout yang diinginkan
    const dataExcel = data.map((group: GroupedAntrian) => ({
      gerai: group.gerai,
      data: group.data,
      totalAntrian: group.data.length,
    }));

    // Buat sheet data dengan format array of arrays sesuai layout asli
    const sheetData = dataExcel.flatMap((item: any) => {
      return item.data.length > 0
        ? [
            [
              `GERAI: ${item.gerai}`,
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              `Total: ${item.totalAntrian} antrian`,
            ],
            [
              "No",
              "Nama",
              "Plat Nomor",
              "No WhatsApp",
              "Layanan",
              "Jenis Motor",
              "Motor",
              "Bagian Motor",
              "Harga Layanan",
              "Harga Sparepart",
              "Total Harga",
              "Status",
              "Waktu",
            ],
            ...item.data.map((row: TransformedAntrian, i: number) => {
              const sparepartTotal = row.spareparts.reduce(
                (sum, sparepart) =>
                  sum + (sparepart.price * sparepart.qty || 0),
                0
              );
              return [
                i + 1,
                row.nama || "-",
                row.plat || "-",
                row.noWA || "-",
                row.layanan || "-",
                row.subcategory || "-",
                row.motor || "-",
                row.bagianMotor || "-",
                row.hargaLayanan
                  ? `Rp ${row.hargaLayanan.toLocaleString("id-ID")}`
                  : "Rp 0",
                sparepartTotal
                  ? `Rp ${sparepartTotal.toLocaleString("id-ID")}`
                  : "Rp 0",
                row.totalHarga
                  ? `Rp ${row.totalHarga.toLocaleString("id-ID")}`
                  : "Rp 0",
                row.status || "-",
                row.waktu,
              ];
            }),
            [
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "SUBTOTAL:",
              `Rp ${item.data
                .reduce(
                  (sum: number, row: TransformedAntrian) =>
                    sum +
                    (row.hargaLayanan || 0) +
                    row.spareparts.reduce(
                      (s, sparepart) =>
                        s + (sparepart.price * sparepart.qty || 0),
                      0
                    ),
                  0
                )
                .toLocaleString("id-ID")}`,
              "",
              "",
            ],
            ["", "", "", "", "", "", "", "", "", "", "", "", ""],
          ]
        : [
            [
              `GERAI: ${decoded?.gerai?.name || "Unknown Gerai"}`,
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "Total: 0 antrian",
            ],
            [
              "No",
              "Nama",
              "Plat Nomor",
              "No WhatsApp",
              "Layanan",
              "Jenis Motor",
              "Motor",
              "Bagian Motor",
              "Harga Layanan",
              "Harga Sparepart",
              "Total Harga",
              "Status",
              "Waktu",
            ],
            [
              "",
              "",
              "",
              "",
              "TIDAK ADA DATA ANTRIAN",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              "",
            ],
            ["", "", "", "", "", "", "", "", "", "", "", "", ""],
          ];
    });

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    worksheet["!cols"] = [
      { width: 5 },
      { width: 20 },
      { width: 12 },
      { width: 15 },
      { width: 15 },
      { width: 15 },
      { width: 12 },
      { width: 15 },
      { width: 15 },
      { width: 15 },
      { width: 15 },
      { width: 10 },
      { width: 18 },
    ];

    const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");
    for (let row = range.s.r; row <= range.e.r; row++) {
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = worksheet[cellAddress];

        if (
          cell &&
          typeof cell.v === "string" &&
          (cell.v.startsWith("GERAI:") ||
            cell.v === "No" ||
            cell.v === "SUBTOTAL:" ||
            cell.v === "GRAND TOTAL:" ||
            cell.v === "TOTAL KESELURUHAN")
        ) {
          if (!cell.s) cell.s = {};
          cell.s.font = { bold: true };
        }
      }
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Antrian");
    const formattedDate = selectedDate.replace(/\//g, "-");
    XLSX.writeFile(workbook, `Laporan_Antrian_${formattedDate}.xlsx`);
    Swal.fire({
      icon: "success",
      title: "Export Berhasil",
      text: `Data antrian tanggal ${selectedDate} berhasil diekspor ke Excel.`,
      timer: 2000,
      showConfirmButton: false,
    });
  };

  function handleSelectGerai(e: any) {
    setGeraiSelected(e.target.value);
    const dataSelected = dataFixed.filter(
      (item) => item.gerai === e.target.value
    );
    setData(dataSelected);
  }
  function handleSelectDate(e: any) {
    const date = new Date(e.target.value);
    if (isNaN(date.getTime())) return;
    const formattedDate = getFormattedDate(date);
    setSelectedDate(formattedDate);
    // const dataOnAntrian: any = dataFixed.map((item) =>
    //   item.data.filter(
    //     (antrian) =>
    //       antrian.waktu.split("T")[0] === e.target.value.split("T")[0]
    //   )
    // );
    let dataAntrian: any = data;
    dataAntrian[0]["data"] = allQueue
      .filter(
        (item) => item.created_at.split("T")[0] === e.target.value.split("T")[0]
      )
      .filter(
        (item) => item.gerai.toLowerCase() === geraiSelected.toLowerCase()
      );
    setData(dataAntrian);
  }


  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 bg-gray-50">
      <NavbarDashboard userRole={userRole} />
      <div className="mt-20 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Data Antrian</h1>
          <div className="relative w-48 sm:w-64">
            <label
              htmlFor="date-select"
              className="block text-sm font-medium text-gray-700 mb-1 sr-only"
            >
              Pilih Tanggal
            </label>
            <input
              id="date-select"
              type="date"
              value={getInputDate(selectedDate)}
              onChange={handleSelectDate}
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-gray-700 transition-all duration-200"
              aria-label="Pilih tanggal untuk melihat antrian"
            />
          </div>
        </div>

        <div className="sticky top-0 bg-gray-50 z-10 pb-4">
          <Card className="bg-gradient-to-r from-orange-500 to-yellow-600 rounded-xl shadow-lg animate-fade">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center justify-between">
                <div>
                  <span className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Total Antrian ({selectedDate})
                  </span>
                  <select
                    className="bg-orange-500 text-xl"
                    onClick={handleSelectGerai}
                    name=""
                    id=""
                  >
                    {allGerai &&
                      allGerai.map((gerai) => (
                        <option key={gerai.id} value={gerai.name}>
                          {gerai.name}
                        </option>
                      ))}
                  </select>
                </div>
                <button
                  onClick={handleExport}
                  className="flex items-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition shadow-md"
                >
                  <Download className="w-5 h-5 mr-2" /> Download
                </button>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-white">
              <div className="text-3xl font-bold">{totalAntrian} Antrian</div>
              <div className="flex items-center text-sm mt-2">
                <Clock className="h-4 w-4 mr-1" />
                Diperbarui: {formatDateForDisplay(new Date())}
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin w-12 h-12 text-orange-600" />
            <span className="ml-2 text-lg text-gray-600">Memuat Data...</span>
          </div>
        ) : (
          <>
            {errorMessage && (
              <p className="text-red-600 text-center my-4">{errorMessage}</p>
            )}

            {data.length === 0 && !errorMessage && (
              <p className="text-center text-gray-600 my-4">
                Tidak ada data antrian untuk tanggal {selectedDate}.
              </p>
            )}

            {data
              .filter((item) => item.gerai === geraiSelected)
              .map((group) => (
                <Card
                  key={group.gerai}
                  className="mt-6 bg-white rounded-xl shadow-lg animate-fade"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl flex justify-between text-gray-800">
                        Antrian - {group.gerai}
                      </CardTitle>
                    </div>
                    <div className="text-lg font-semibold text-gray-700">
                      Jumlah Antrian: {group.data.length}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {group.data.length === 0 ? (
                      <p className="text-center text-gray-600">
                        Tidak ada antrian untuk gerai ini.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-orange-100">
                              <th className="p-2 text-left text-gray-700 font-semibold">
                                No.
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Nama
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Plat
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                No WA
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Layanan
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Jenis Motor
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Motor
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Bagian Motor
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Harga Layanan
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Sparepart
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Harga Sparepart
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Total Harga
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Status
                              </th>
                              <th className="p-3 text-left text-gray-700 font-semibold">
                                Waktu
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.data.map(
                              (item: TransformedAntrian, index) => {
                                const sparepartTotal = item.spareparts.reduce(
                                  (sum, sparepart) =>
                                    sum +
                                    (sparepart.price * sparepart.qty || 0),
                                  0
                                );
                                return (
                                  <tr
                                    key={item.id}
                                    className={`border-b hover:bg-gray-50 transition-colors duration-150 ${item.status==="CANCEL" ? "bg-red-100 hover:bg-red-200" : ""}`}
                                  >
                                    <td className="p-3 text-gray-700">
                                      {index + 1}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.nama.toUpperCase()}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.plat}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.noWA}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.layanan}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.subcategory}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.motor}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.bagianMotor}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {formatRupiah(item.hargaLayanan)}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.spareparts
                                        .map(
                                          (sp) => `${sp.name} (${sp.qty} pcs)`
                                        )
                                        .join(", ") || "-"}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {formatRupiah(sparepartTotal)}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {formatRupiah(item.totalHarga)}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {item.status}
                                    </td>
                                    <td className="p-3 text-gray-700">
                                      {
                                        formatDateForDisplay(item.waktu).split(
                                          ", "
                                        )[
                                          formatDateForDisplay(
                                            item.waktu
                                          ).split(", ").length - 1
                                        ]
                                      }
                                    </td>
                                    {item.klaim_garansi == "ya" && (
                                      <td className="p-3 text-green-600 font-bold">
                                        Klaim Garansi
                                      </td>
                                    )}
                                    {item.status == "CANCEL" && (
                                      <td className="p-3 text-red-600 font-bold">
                                        {item.data_lainnya.keteranganCancel}
                                      </td>
                                    )}
                                  </tr>
                                );
                              }
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
          </>
        )}
      </div>
    </div>
  );
}
