import { useEffect, useState } from "react";
import TabelAntrianHarianEdit, {
  EditItemWithId,
} from "../fragments/TabelAntrianHarianEdit";
import { Link, useNavigate } from "react-router-dom";
import {
  cancelOrder,
  finishOrder,
  getAntrianCustomer,
  getChannel,
  progressCustomer,
  updateAntrian,
  updateSeal,
  updateCustomer,
} from "@/utils/ggAPI";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import NavbarDashboard from "../fragments/NavbarDashboard";
import type {
  Category,
  DecodedToken,
  GroupedAntrian,
  MotorPart,
  Subcategory,
  TransformedAntrian,
} from "@/types";
import {
  getMotorParts,
  getSealsByGeraiId,
  getServices,
  getServiceTypes,
} from "@/utils/ggsAPI";
import { Activity, CalendarDays, PlusCircle, Settings } from "lucide-react";
import { BsTools } from "react-icons/bs";
import { FaClock, FaMotorcycle } from "react-icons/fa6";
import { FaUserAlt } from "react-icons/fa";
import { ExportButton } from "../fragments/ExportButton";

function getFormattedDate(date: Date): string {
  const day = ("0" + date.getDate()).slice(-2);
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const year = date.getFullYear().toString().slice(-2);
  return `${day}-${month}-${year}`;
}

export default function Antrian() {
  const navigate = useNavigate();
  const [data, setData] = useState<GroupedAntrian[]>([]);
  const [selectedGeraiId, setSelectedGeraiId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(
    getFormattedDate(new Date())
  );
  const [userRole, setUserRole] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<EditItemWithId | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dataSeal, setDataSeal] = useState<any[]>([]);

  const [daftarLayanan, setDaftarLayanan] = useState<Category[]>([]);
  const [daftarBagianMotor, setDaftarBagianMotor] = useState<MotorPart[]>([]);
  const [daftarBagianMotorLain, setDaftarBagianMotorLain] = useState<
    MotorPart[]
  >([]);
  const [daftarSubkategori, setDaftarSubkategori] = useState<Subcategory[]>([]);

  const token = getAuthToken();
  const channel = getChannel();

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
    setSelectedGeraiId(decoded.geraiId?.toString() || "");
  }, [navigate]);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const servicesData = await getServices();
        const motorPartsData = await getMotorParts();
        const subcategoriesData = await getServiceTypes();

        setDaftarLayanan(servicesData);
        setDaftarBagianMotor(motorPartsData);
        setDaftarBagianMotorLain(motorPartsData);
        setDaftarSubkategori(subcategoriesData);
      } catch (error) {
        console.error("Gagal memuat data untuk opsi dropdown:", error);
        Swal.fire({
          icon: "error",
          title: "Gagal Memuat Opsi",
          text: "Gagal mengambil data layanan dan bagian motor.",
        });
      }
    };
    fetchDropdownData();
  }, []);

  async function getSealsByGerai() {
    if (decoded?.geraiId) {
      const seals = await getSealsByGeraiId(decoded.geraiId);
      setDataSeal(seals);
    }
  }

  useEffect(() => {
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
      return;
    }
    const decoded = decodeToken(token) as DecodedToken | null;
    if (decoded) {
      getSealsByGerai();
      if (userRole && userRole !== "CEO" && selectedDate && selectedGeraiId) {
        fetchData(selectedDate, decoded);
      } else if (userRole === "CEO") {
        setData([]);
        setErrorMessage("Akses ke halaman edit tidak diizinkan untuk CEO.");
        setIsLoading(false);
      }
    }
  }, [selectedDate, selectedGeraiId, userRole]);

  const fetchData = async (date: string, decoded: DecodedToken) => {
    try {
      setIsLoading(true);
      setData([]);
      setErrorMessage(null);
      let rawData = await getAntrianCustomer();
      rawData = rawData
        .filter(
          (data: any) =>
            data.created_at.substring(2, 10).split("-").reverse().join("-") ===
            date
        )
        .filter((item: any) => item.gerai === decoded.gerai.name);
      if (!Array.isArray(rawData) || rawData.length === 0) {
        setData([]);
        setErrorMessage(`Tidak ada data antrian untuk tanggal ${date}.`);
        setIsLoading(false);
        return;
      }
      const geraiName = rawData[0].gerai || "Unknown Gerai";
      const transformedData: TransformedAntrian[] = rawData.map((item: any) => {
        const layananArr = item.layanan
          ? item.layanan.split(",").map((s: string) => s.trim())
          : [];
        const bagianMotorArr = item.bagian_motor
          ? item.bagian_motor.split(",").map((s: string) => s.trim())
          : [];
        const bagianMotor2Arr = item.bagian_motor2
          ? item.bagian_motor2.split(",").map((s: string) => s.trim())
          : [];

        const layananDetails = [];
        const detailsCount = Math.max(
          layananArr.length,
          bagianMotorArr.length,
          bagianMotor2Arr.length
        );

        if (detailsCount > 0) {
          for (let i = 0; i < detailsCount; i++) {
            if (layananArr[i] || bagianMotorArr[i] || bagianMotor2Arr[i]) {
              layananDetails.push({
                layanan: layananArr[i] || "",
                bagianMotor: bagianMotorArr[i] || "",
                bagianMotor2: bagianMotor2Arr[i] || "",
              });
            }
          }
        }

        return {
          id: item.id,
          nama: item.nama || "kosong",
          plat: item.plat_motor || "kosong",
          noWA: item.noWA || "kosong",
          layanan: item.layanan || "kosong",
          subcategory: item.jenis_motor || "kosong",
          motor: item.motor || "kosong",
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
                category: sp.category,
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
          data_lainnya: item.data_lainnya
            ? JSON.parse(item.data_lainnya)
            : { keteranganCancel: "", metodePembayaran: "" },
          klaim_garansi: item.klaim_garansi,
          status: item.status || "PROGRESS",
          gerai: item.gerai,
          waktu: item.created_at,
          layanan_details: layananDetails,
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
      const filteredCancelled = transformedData;
      // const filteredCancelled = transformedData.filter(
      //   (item) => item.status !== "CANCEL"
      // );
      const grouped: GroupedAntrian = {
        id: transformedData[0].id,
        gerai: geraiName,
        status: transformedData[0].status,
        data: filteredCancelled,
      };
      setData([grouped]);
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

  // const handleExport = () => {
  //   if (data.length === 0) {
  //     Swal.fire({
  //       icon: "warning",
  //       title: "Tidak Ada Data",
  //       text: "Tidak ada data antrian untuk diekspor.",
  //       timer: 1500,
  //       showConfirmButton: false,
  //     });
  //     return;
  //   }

  //   const dataExcel = data.map((group: GroupedAntrian) => ({
  //     gerai: group.gerai,
  //     data: group.data,
  //     totalAntrian: group.data.length,
  //   }));

  //   const sheetData = dataExcel.flatMap((item) => {
  //     const paymentTotals = item.data.reduce(
  //       (totals, row) => {
  //         const totalHargaRow =
  //           (row.hargaLayanan || 0) +
  //           row.spareparts.reduce(
  //             (sum, sp) => sum + (sp.price || 0) * (sp.qty || 0),
  //             0
  //           );

  //         const keterangan = (
  //           row.data_lainnya.metodePembayaran || ""
  //         ).toUpperCase();

  //         if (keterangan === "CASH") {
  //           totals.cash += totalHargaRow;
  //         } else if (keterangan === "TRANSFER") {
  //           totals.transfer += totalHargaRow;
  //         }
  //         return totals;
  //       },
  //       { cash: 0, transfer: 0 }
  //     );

  //     return item.data.length > 0
  //       ? [
  //           [
  //             `GERAI: ${decoded?.gerai.name}`,
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             `Total: ${item.totalAntrian} antrian`,
  //           ],
  //           [
  //             "No",
  //             "Nama",
  //             "Plat Nomor",
  //             "No WhatsApp",
  //             "Layanan",
  //             "Subkategori",
  //             "Motor",
  //             "Bagian Motor",
  //             "Bagian Motor Lain",
  //             "Harga Layanan",
  //             "Sparepart",
  //             "Harga Sparepart",
  //             "Total Harga",
  //             "Keterangan",
  //             "Status",
  //             "Waktu",
  //           ],
  //           ...item.data.map((row: TransformedAntrian, i: number) => [
  //             i + 1,
  //             row.nama || "-",
  //             row.plat || "-",
  //             row.noWA || "-",
  //             row.layanan || "-",
  //             row.subcategory || "-",
  //             row.motor || "-",
  //             row.bagianMotor || "-",
  //             row.bagianMotor2 || "-",
  //             row.hargaLayanan
  //               ? `Rp ${row.hargaLayanan.toLocaleString("id-ID")}`
  //               : "Rp 0",
  //             row.spareparts.length > 0
  //               ? row.spareparts
  //                   .map((sp) => `${sp.name} (x${sp.qty})`)
  //                   .join(", ")
  //               : "-",
  //             `Rp ${row.spareparts
  //               .reduce((sum, sp) => sum + sp.price * sp.qty, 0)
  //               .toLocaleString("id-ID")}`,
  //             `Rp ${(
  //               (row.hargaLayanan || 0) +
  //               row.spareparts.reduce((sum, sp) => sum + sp.price * sp.qty, 0)
  //             ).toLocaleString("id-ID")}`,
  //             row.data_lainnya.metodePembayaran || "-",
  //             row.status || "-",
  //             row.waktu
  //               ? new Date(row.waktu).toLocaleString("id-ID", {
  //                   day: "2-digit",
  //                   month: "2-digit",
  //                   year: "numeric",
  //                   hour: "2-digit",
  //                   minute: "2-digit",
  //                 })
  //               : "-",
  //           ]),
  //           [""],
  //           [
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "TOTAL CASH:",
  //             `Rp ${paymentTotals.cash.toLocaleString("id-ID")}`,
  //             "",
  //             "",
  //             "",
  //             "",
  //           ],
  //           [
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "TOTAL TRANSFER:",
  //             `Rp ${paymentTotals.transfer.toLocaleString("id-ID")}`,
  //             "",
  //             "",
  //             "",
  //             "",
  //           ],
  //           [
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "",
  //             "SUBTOTAL:",
  //             `Rp ${item.data
  //               .reduce(
  //                 (sum: number, row: TransformedAntrian) =>
  //                   sum +
  //                   (row.hargaLayanan || 0) +
  //                   row.spareparts.reduce(
  //                     (sum, sp) => sum + sp.price * sp.qty,
  //                     0
  //                   ),
  //                 0
  //               )
  //               .toLocaleString("id-ID")}`,
  //             "",
  //             "",
  //             "",
  //           ],
  //           ["", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  //         ]
  //       : [];
  //   });

  //   const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  //   worksheet["!cols"] = [
  //     { width: 5 },
  //     { width: 20 },
  //     { width: 12 },
  //     { width: 15 },
  //     { width: 15 },
  //     { width: 15 },
  //     { width: 12 },
  //     { width: 15 },
  //     { width: 15 },
  //     { width: 15 },
  //     { width: 30 },
  //     { width: 15 },
  //     { width: 15 },
  //     { width: 10 },
  //     { width: 18 },
  //   ];

  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Antrian");
  //   const formattedDate = selectedDate.replace(/\//g, "-");
  //   XLSX.writeFile(
  //     workbook,
  //     `Laporan_Antrian_${formattedDate}_${decoded?.gerai.name.toUpperCase()}.xlsx`
  //   );

  //   Swal.fire({
  //     icon: "success",
  //     title: "Export Berhasil",
  //     text: `Data antrian tanggal ${selectedDate} berhasil diekspor ke Excel.`,
  //     timer: 2000,
  //     showConfirmButton: false,
  //   });
  // };

  const handleEdit = (item: TransformedAntrian) => {
    const itemToEdit = { ...item };
    if (
      !itemToEdit.layanan_details ||
      itemToEdit.layanan_details.length === 0
    ) {
      itemToEdit.layanan_details = [
        { layanan: "", bagianMotor: "", bagianMotor2: "" },
      ];
    }
    setEditItem(itemToEdit as EditItemWithId);
  };

  function handleProgress(id: number | string) {
    progressCustomer({ id, status: "PROGRESS" }).then((res: any) => {
      if (res.success) {
        const sendMessage = (data: any) => {
          channel?.send({
            type: "broadcast",
            event: "queue",
            payload: { data, timestamp: new Date().toISOString() },
          });
        };
        sendMessage("Success");
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Antrian berhasil diperbarui.",
          timer: 1500,
          showConfirmButton: false,
        });
        if (decoded) fetchData(selectedDate, decoded);
      }
    });
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem || !editItem.id) {
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "ID antrian tidak valid.",
      });
      return;
    }

    const layanan_details = editItem.layanan_details || [];
    const validLayananDetails = layanan_details.filter(
      (d) => d.layanan && d.layanan.trim() !== ""
    );

    const layananStr = validLayananDetails.map((d) => d.layanan).join(", ");
    const bagianMotorStr = validLayananDetails
      .map((d) => d.bagianMotor || "")
      .join(", ");
    const bagianMotor2Str = validLayananDetails
      .map((d) => d.bagianMotor2 || "")
      .join(", ");

    try {
      await updateAntrian(editItem.id, {
        nama: editItem.nama,
        plat_motor: editItem.plat,
        noWA: editItem.noWA,
        waktu: editItem.waktu,
        status: editItem.status,
        layanan: layananStr,
        jenis_motor: editItem.subcategory,
        motor: editItem.motor,
        bagian_motor: bagianMotorStr,
        bagian_motor2: bagianMotor2Str,
        harga_service: editItem.hargaLayanan,
      });

      if (editItem.spareparts && decoded) {
        await updateCustomer({
          id: editItem.id,
          spareparts: editItem.spareparts.map(
            ({ sparepart_id, qty, price, name }) => ({
              sparepart_id,
              gerai_id: decoded.geraiId,
              qty,
              price,
              name,
            })
          ),
        });
      }

      const sendMessage = (data: any) => {
        channel?.send({
          type: "broadcast",
          event: "queue",
          payload: { data, timestamp: new Date().toISOString() },
        });
      };
      sendMessage("Success");

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data antrian dan sparepart berhasil diperbarui.",
        timer: 1500,
        showConfirmButton: false,
      });

      setEditItem(null);
      if (decoded) {
        fetchData(selectedDate, decoded);
      }
    } catch (error: any) {
      console.error("Error updating antrian:", error);
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: `Terjadi kesalahan saat memperbarui data: ${error.message}`,
      });
    }
  };

  const handleFinish = async (id: number, sparepart_ids: (number | null)[]) => {
    if (!id || typeof id !== "number") {
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "ID antrian tidak valid untuk menyelesaikan.",
      });
      return;
    }
    try {
      const antrian = data
        .flatMap((group: GroupedAntrian) => group.data)
        .find((item: TransformedAntrian) => item.id === id);
      if (!antrian) {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: "Data antrian tidak ditemukan.",
        });
        return;
      }

      const response = await finishOrder(id);

      const validSparepartIds = sparepart_ids.filter(
        (spId): spId is number => spId !== null
      );

      if (validSparepartIds.length > 0) {
        for (const sparepart_id of validSparepartIds) {
          const sealSelected = dataSeal.find(
            (item: any) => item.id === sparepart_id
          );

          const sparepart = antrian.spareparts.find(
            (sp) => sp.sparepart_id === sparepart_id
          );

          if (sealSelected && sparepart) {
            if (sealSelected.qty >= sparepart.qty) {
              await updateSeal(sparepart_id, sealSelected.qty - sparepart.qty);
            } else {
              Swal.fire({
                icon: "warning",
                title: "Stock tidak cukup",
                text: `Stock untuk sparepart ${sealSelected.name} tidak cukup (sisa: ${sealSelected.qty}, dibutuhkan: ${sparepart.qty}).`,
              });
              return;
            }
          }
        }
      }

      if (response.message) {
        const sendMessage = (data: any) => {
          channel?.send({
            type: "broadcast",
            event: "queue",
            payload: { data, timestamp: new Date().toISOString() },
          });
        };
        sendMessage("Success");
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Antrian berhasil diselesaikan.",
          timer: 1500,
          showConfirmButton: false,
        });
      }

      await getSealsByGerai();
      setEditItem(null);
      if (decoded) {
        fetchData(selectedDate, decoded);
      }
    } catch (error: any) {
      console.error("Error finishing antrian:", error);
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: `Gagal menyelesaikan antrian: ${error.message}`,
      });
    }
  };

  const handleCancel = async (id: number, keteranganCancel?: string) => {
    if (!id || typeof id !== "number") {
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "ID antrian tidak valid untuk membatalkan.",
      });
      return;
    }
    try {
      if (keteranganCancel) {
        const response = await cancelOrder(id, keteranganCancel);
        if (response) {
          const sendMessage = (data: any) => {
            channel?.send({
              type: "broadcast",
              event: "queue",
              payload: { data, timestamp: new Date().toISOString() },
            });
          };
          sendMessage("Success");
          Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: "Antrian berhasil dibatalkan.",
            timer: 1500,
            showConfirmButton: false,
          });
          setEditItem(null);
          if (decoded) {
            fetchData(selectedDate, decoded);
          }
        }
      }
    } catch (error: any) {
      console.error("Error cancelling antrian:", error);
      if (error.message.includes("Sesi telah berakhir")) {
        Swal.fire({
          icon: "error",
          title: "Sesi Berakhir",
          text: "Silakan login ulang.",
          timer: 1500,
          showConfirmButton: false,
        }).then(() => {
          navigate("/auth/login", { replace: true });
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal!",
          text: `Gagal membatalkan antrian: ${error.message}`,
        });
      }
    }
  };

  if (!userRole) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-700 to-orange-800 relative">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-10">
        <svg
          className="absolute left-0 top-0 h-full w-1/3"
          viewBox="0 0 100 800"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10,10 L10,790 M30,10 L30,790 M50,10 L50,790 M70,10 L70,790 M90,10 L90,790"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 20"
          />
        </svg>
        <svg
          className="absolute right-0 top-0 h-full w-1/3"
          viewBox="0 0 100 800"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10,10 L10,790 M30,10 L30,790 M50,10 L50,790 M70,10 L70,790 M90,10 L90,790"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 20"
          />
        </svg>
        <svg
          className="absolute left-1/4 top-20 w-1/2"
          viewBox="0 0 200 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,50 Q50,0 100,50 Q150,100 200,50"
            stroke="white"
            strokeWidth="4"
            fill="none"
          />
        </svg>
        <svg
          className="absolute left-1/4 bottom-20 w-1/2"
          viewBox="0 0 200 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,50 Q50,0 100,50 Q150,100 200,50"
            stroke="white"
            strokeWidth="4"
            fill="none"
          />
        </svg>
      </div>

      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center z-20">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-orange-500 rounded-full animate-spin"></div>
        </div>
      )}
      
      <NavbarDashboard userRole={userRole} />

      <div className="container mx-auto flex flex-col gap-3 p-4 pt-12 z-10 relative min-h-screen">
        <div className="relative mt-16 mb-6">
          <div className="absolute -top-6 -left-2 w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center z-10 shadow-lg">
            <Settings
              size={28}
              className="text-black animate-spin-slow"
              style={{ animationDuration: "15s" }}
            />
          </div>
          <div className="absolute -top-6 -right-2 w-12 h-12 bg-black rounded-full flex items-center justify-center z-10 shadow-lg">
            <BsTools size={20} className="text-orange-500" />
          </div>

          <h1 className="text-3xl tablet:text-5xl font-bold text-center text-white mb-2 tracking-widest flex items-center justify-center gap-3 bg-black bg-opacity-30 py-6 rounded-lg shadow-lg border-b-4 border-yellow-500">
            TABEL DATA{" "}
            <span className="bg-yellow-500 text-black px-2 py-1 rounded mx-1 shadow-inner">
              ANTRIAN
            </span>
            <FaMotorcycle className="inline text-yellow-400" />
          </h1>

          {/* Decorative suspension line */}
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

        <div className="bg-black bg-opacity-80 rounded-lg shadow-xl p-6 border-l-4 border-yellow-500 relative overflow-hidden">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <svg
              className="w-full h-full"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0,50 C25,30 75,70 100,50 M0,30 C25,10 75,50 100,30 M0,70 C25,50 75,90 100,70"
                stroke="white"
                strokeWidth="1"
                fill="none"
              />
            </svg>
          </div>

          {/* Date header */}
          <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-600 to-yellow-500 rounded-lg p-3 shadow-lg">
            <div className="bg-black rounded-full p-2">
              <CalendarDays className="text-yellow-500" size={20} />
            </div>
            <h2 className="text-xl tablet:text-2xl font-bold text-black">
              Tanggal: {selectedDate}
            </h2>
            <div className="bg-black rounded-full p-2">
              <Activity className="text-orange-500" size={20} />
            </div>
          </div>

          <div className="flex justify-between mb-6 items-center">
            <div className="flex gap-4 self-end">
              <div className="flex items-center gap-2">
                <FaClock className="text-yellow-500" />
                <input
                  type="date"
                  value={selectedDate
                    .split("-")
                    .reverse()
                    .map((part, index) => (index === 0 ? `20${part}` : part))
                    .join("-")}
                  onChange={(e) => {
                    const date = new Date(e.target.value);
                    const formattedDate = getFormattedDate(date);
                    setSelectedDate(formattedDate);
                  }}
                  className="px-4 py-3 bg-slate-800 backdrop-blur-sm rounded-lg border border-orange-500/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                />
              </div>

              <ExportButton
                data={data}
                date={selectedDate}
                variant="success"
                size="lg"
                className="shadow-xl"
              />
            </div>

            {!isLoading && (
              <Link to="/customer-form" className="bg-blue-700 text-white px-6 py-4 rounded-lg shadow-lg font-semibold">
                <p className="flex items-center gap-2 cursor-pointer">Tambah Antrian <PlusCircle/></p>
              </Link>
            )}
          </div>

          {errorMessage && !isLoading && (
            <div className="bg-red-900 border-l-4 border-red-400 text-white px-6 py-4 rounded-lg shadow-lg mb-6 flex items-start">
              <Activity className="mr-3 flex-shrink-0 text-red-400" />
              <p>{errorMessage}</p>
            </div>
          )}

          {!isLoading && data.length === 0 && !errorMessage && (
            <div className="bg-gray-900 border-l-4 border-gray-400 text-white px-6 py-4 rounded-lg shadow-lg mb-6 flex items-start">
              <FaUserAlt className="mr-3 flex-shrink-0 text-gray-400" />
              <p>Tidak ada data antrian untuk ditampilkan.</p>
            </div>
          )}

          {userRole !== "CEO" && data.length > 0 && (
            <TabelAntrianHarianEdit
              data={data}
              dataSeal={dataSeal}
              isLoading={isLoading}
              onEdit={handleEdit}
              onFinish={handleFinish}
              onCancel={handleCancel}
              editItem={editItem}
              setEditItem={setEditItem}
              onUpdate={handleUpdate}
              fetchData={fetchData}
              selectedDate={selectedDate}
              decoded={decoded}
              onProgress={handleProgress}
              daftarLayanan={daftarLayanan}
              daftarBagianMotor={daftarBagianMotor}
              daftarBagianMotorLain={daftarBagianMotorLain}
              daftarSubkategori={daftarSubkategori}
            />
          )}
        </div>
      </div>
    </div>
  );
}
