import React, { useEffect, useMemo, useRef } from "react";
import Swal from "sweetalert2";
import type {
  GroupedAntrian,
  MotorPart,
  Subcategory,
  TransformedAntrian,
  WarehouseSeal,
} from "@/types";
import { updateCustomer } from "@/utils/ggAPI";
import { getChannel } from "@/utils/realtime";
import { MinusCircle, PlusCircle } from "lucide-react";

type LayananDetailWithId = NonNullable<
  TransformedAntrian["layanan_details"]
>[number] & {
  clientId: number;
};

export interface EditItemWithId
  extends Omit<TransformedAntrian, "layanan_details"> {
  layanan_details: LayananDetailWithId[];
}

interface TabelAntrianHarianEditProps {
  data: GroupedAntrian[];
  dataSeal: any[];
  isLoading: boolean;
  onEdit: (item: TransformedAntrian) => void;
  onFinish: (id: number, sparepart_ids: (number | null)[]) => Promise<void>;
  onCancel: (id: number, keteranganCancel?: string) => Promise<void>;
  editItem: EditItemWithId | null;
  setEditItem: React.Dispatch<React.SetStateAction<EditItemWithId | null>>;
  onUpdate: (e: React.FormEvent) => Promise<void>;
  fetchData: (date: string, decoded: any) => Promise<void>;
  selectedDate: string;
  decoded: any;
  onProgress: (id: number | string) => void;
  daftarLayanan: { id: number; name: string }[];
  daftarBagianMotor: MotorPart[];
  daftarBagianMotorLain: MotorPart[];
  daftarSubkategori: Subcategory[];
}

const TabelAntrianHarianEdit: React.FC<TabelAntrianHarianEditProps> = ({
  data,
  dataSeal,
  isLoading,
  onEdit,
  onCancel,
  editItem,
  setEditItem,
  onUpdate,
  onFinish,
  fetchData,
  selectedDate,
  decoded,
  onProgress,
  daftarLayanan,
  daftarBagianMotor,
  daftarBagianMotorLain,
  daftarSubkategori,
}) => {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeDropdownId, setActiveDropdownId] = React.useState<number | null>(
    null
  );

  const clientIdCounter = useRef(Date.now());

  useEffect(() => {
    if (
      editItem &&
      editItem.layanan_details &&
      editItem.layanan_details.length > 0 &&
      editItem.layanan_details.some((d) => d.clientId === undefined)
    ) {
      const detailsWithIds = editItem.layanan_details.map((d) => ({
        ...d,
        clientId: d.clientId ?? clientIdCounter.current++,
      }));
      setEditItem((prev) =>
        prev ? { ...prev, layanan_details: detailsWithIds } : null
      );
    }
  }, [editItem, setEditItem]);

  const filteredSpareparts = useMemo(() => {
    if (!searchQuery) {
      return dataSeal;
    }
    return dataSeal.filter(
      (sparepart) =>
        sparepart.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sparepart.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, dataSeal]);

  const subcategoryMap = useMemo(
    () => new Map(daftarSubkategori.map((sub) => [sub.id, sub])),
    [daftarSubkategori]
  );

  useEffect(() => {
    if (!editItem || !editItem.layanan_details) return;
    const isWarrantyClaim = editItem.klaim_garansi === "ya";
    if (isWarrantyClaim) return;

    const allParts = [...daftarBagianMotor, ...daftarBagianMotorLain];
    let total = 0;
    const selectedSubcategoryName = editItem.subcategory?.trim().toUpperCase();
    editItem.layanan_details.forEach((detail) => {
      const selectedLayananName = detail.layanan?.trim().toUpperCase();
      if (detail.bagianMotor) {
        const part1 = allParts.find((p) => {
          if (p.name !== detail.bagianMotor) return false;
          const partSubcategory = subcategoryMap.get(Number(p.subcategory_id));
          if (!partSubcategory?.category) return false;
          return (
            partSubcategory.category.name?.trim().toUpperCase() ===
              selectedLayananName &&
            partSubcategory.name?.trim().toUpperCase() ===
              selectedSubcategoryName
          );
        });
        if (part1) total += part1.price;
      }
      if (detail.bagianMotor2) {
        const part2 = allParts.find((p) => {
          if (p.name !== detail.bagianMotor2) return false;
          const partSubcategory = subcategoryMap.get(Number(p.subcategory_id));
          if (!partSubcategory?.category) return false;
          return (
            partSubcategory.category.name?.trim().toUpperCase() ===
              selectedLayananName &&
            partSubcategory.name?.trim().toUpperCase() ===
              selectedSubcategoryName
          );
        });
        if (part2) total += part2.price;
      }
    });
    if (editItem.hargaLayanan !== total) {
      setEditItem((prev) => (prev ? { ...prev, hargaLayanan: total } : null));
    }
  }, [
    editItem,
    daftarBagianMotor,
    daftarBagianMotorLain,
    subcategoryMap,
    setEditItem,
  ]);

  const handleCancelClick = (item: TransformedAntrian) => {
    Swal.fire({
      title: "Masukkan Alasan Cancel",
      input: "text",
      inputPlaceholder: "Tulis alasan Cancel di sini...",
      showCancelButton: true,
      confirmButtonText: "Simpan",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        onCancel(item.id, JSON.stringify({ keteranganCancel: result.value }));
      }
    });
    // onCancel(item.id);
  };

  const handleAddSparepart = async (
    item: TransformedAntrian,
    sparepart: any
  ) => {
    if (item.status === "FINISH") {
      Swal.fire({
        icon: "warning",
        title: "Tidak Diizinkan",
        text: "Tidak dapat menambahkan sparepart pada antrian dengan status FINISH.",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    if (!sparepart || sparepart.qty === 0) {
      Swal.fire({
        icon: "warning",
        title: "Gagal!",
        text: "Stok sparepart sudah habis atau data tidak valid.",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    if (!decoded?.geraiId) {
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "ID gerai tidak tersedia. Silakan login ulang.",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const result = await Swal.fire({
      icon: "question",
      title: "Konfirmasi",
      text: `Tambahkan ${sparepart.name} ${sparepart.id}?`,
      input: "number",
      inputLabel: "Jumlah",
      inputValue: "1",
      inputAttributes: { min: "1", step: "1" },
      showCancelButton: true,
      confirmButtonText: "Ya",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed && result.value) {
      const qty = parseInt(result.value);
      if (qty > sparepart.qty) {
        Swal.fire({
          icon: "warning",
          title: "Gagal!",
          text: "Jumlah melebihi stok yang tersedia.",
          timer: 2000,
          showConfirmButton: false,
        });
        return;
      }

      const selectedSparepart = sparepart;
      const newSparepartEntry = {
        sparepart_id: selectedSparepart.id,
        name: selectedSparepart.name,
        price: selectedSparepart.price,
        qty: qty,
      };

      const existingEntryIndex = item.spareparts.findIndex(
        (sp) => sp.sparepart_id === selectedSparepart.id
      );

      let updatedSparepartsList;

      if (existingEntryIndex > -1) {
        updatedSparepartsList = item.spareparts.map((sp, index) => {
          if (index === existingEntryIndex) {
            return { ...sp, qty: sp.qty + qty };
          }
          return sp;
        });
      } else {
        updatedSparepartsList = [...item.spareparts, newSparepartEntry];
      }

      const channel = getChannel();
      const sendMessage = (data: any) => {
        channel?.send({
          type: "broadcast",
          event: "sparepart",
          payload: { data, timestamp: new Date().toISOString() },
        });
      };
      sendMessage(item.gerai);
      try {
        const response = await updateCustomer({
          id: item.id,
          spareparts: updatedSparepartsList.map(
            ({ sparepart_id, qty, price, name }) => ({
              sparepart_id,
              gerai_id: decoded.geraiId,
              qty,
              price,
              name,
            })
          ),
        });

        if (response.success) {
          await fetchData(selectedDate, decoded);
          Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: "Sparepart berhasil ditambahkan.",
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          throw new Error(response.message || "Gagal memperbarui data");
        }
      } catch (error: any) {
        console.error("Error adding sparepart:", error);
        Swal.fire({
          icon: "error",
          title: "Gagal!",
          text: `Gagal menambahkan sparepart: ${error.message}`,
        });
      }
    }
  };

  const handleDeleteSparepart = async (
    item: TransformedAntrian,
    sparepartToDelete: any
  ) => {
    if (item.status === "FINISH") {
      Swal.fire({
        icon: "warning",
        title: "Tidak Diizinkan",
        text: "Tidak dapat menghapus sparepart dari antrian yang sudah selesai.",
      });
      return;
    }
    if (!decoded?.geraiId) {
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "ID gerai tidak tersedia. Silakan login ulang.",
      });
      return;
    }
    const result = await Swal.fire({
      icon: "warning",
      title: "Konfirmasi Hapus",
      text: `Apakah Anda yakin ingin menghapus ${sparepartToDelete.name}?`,
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    });
    if (result.isConfirmed) {
      const updatedSpareparts = item.spareparts.filter(
        (sp) =>
          sp.sparepart_id !== sparepartToDelete.sparepart_id ||
          sp.name !== sparepartToDelete.name
      );
      try {
        const response = await updateCustomer({
          id: item.id,
          spareparts: updatedSpareparts.map(
            ({ sparepart_id, qty, price, name }) => ({
              sparepart_id,
              gerai_id: decoded.geraiId,
              qty,
              price,
              name,
            })
          ),
        });
        if (response.success) {
          await fetchData(selectedDate, decoded);
          Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: "Sparepart berhasil dihapus.",
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          throw new Error(response.message || "Gagal menghapus sparepart");
        }
      } catch (error: any) {
        console.error("Error deleting sparepart:", error);
        Swal.fire({
          icon: "error",
          title: "Gagal!",
          text: `Gagal menghapus sparepart: ${error.message}`,
        });
      }
    }
  };

  const handleAddManualSparepart = async (item: TransformedAntrian) => {
    if (item.status === "FINISH") {
      Swal.fire({
        icon: "warning",
        title: "Tidak Diizinkan",
        text: "Tidak dapat menambahkan sparepart pada antrian dengan status FINISH.",
      });
      return;
    }

    const { value: formValues } = await Swal.fire({
      title: "Tambah Sparepart Manual (Offline)",
      html: `
    <input id="swal-input-name" class="swal2-input" placeholder="Nama Sparepart">
    <div>
    <span class="-mr-9">Rp. </span>
    <input id="swal-input-price" type="text" class="swal2-input w-1/2" placeholder="Harga @ pcs">
    </div>
    <span>
    <input id="swal-input-qty" type="number" class="swal2-input w-1/2" placeholder="Jumlah (Qty)" value="1">
    <span class="text-lg text-red-600 font-bold -ml-8">pcs</span>
    </span>
    
  `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Tambahkan",
      cancelButtonText: "Batal",
      didOpen: () => {
        const priceInput = document.getElementById(
          "swal-input-price"
        ) as HTMLInputElement;

        priceInput.addEventListener("input", (e) => {
          const target = e.target as HTMLInputElement;
          let value = target.value.replace(/\D/g, "");

          if (value) {
            const formatted = parseInt(value).toLocaleString("id-ID");
            target.value = formatted;
          }
        });
      },
      preConfirm: () => {
        const name = (
          document.getElementById("swal-input-name") as HTMLInputElement
        ).value;
        const priceInput = (
          document.getElementById("swal-input-price") as HTMLInputElement
        ).value;
        const qty = (
          document.getElementById("swal-input-qty") as HTMLInputElement
        ).value;

        const price = priceInput.replace(/\./g, "");

        if (
          !name ||
          !price ||
          !qty ||
          parseInt(qty) <= 0 ||
          parseInt(price) < 0
        ) {
          Swal.showValidationMessage(`Harap isi semua kolom dengan benar.`);
          return false;
        }
        return {
          name: name,
          price: parseInt(price),
          qty: parseInt(qty),
        };
      },
    });

    if (formValues) {
      const { name, price, qty } = formValues;

      const newSparepart = {
        sparepart_id: null,
        name: name,
        price: price,
        qty: qty,
        gerai_id: decoded.geraiId,
      };

      const updatedSpareparts = [...item.spareparts, newSparepart];

      try {
        const response = await updateCustomer({
          id: item.id,
          spareparts: updatedSpareparts.map(
            ({ sparepart_id, qty, price, name }) => ({
              sparepart_id,
              gerai_id: decoded.geraiId,
              qty,
              price,
              name,
            })
          ),
        });

        if (response.success) {
          await fetchData(selectedDate, decoded);
          Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: "Sparepart manual berhasil ditambahkan.",
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          throw new Error(response.message || "Gagal memperbarui data");
        }
      } catch (error: any) {
        console.error("Error adding manual sparepart:", error);
        Swal.fire({
          icon: "error",
          title: "Gagal!",
          text: `Gagal menambahkan sparepart: ${error.message}`,
        });
      }
    }
  };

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
    if (editItem.status === "FINISH") {
      Swal.fire({
        icon: "warning",
        title: "Tidak Diizinkan",
        text: "Tidak dapat mengedit antrian dengan status FINISH.",
        timer: 2000,
        showConfirmButton: false,
      });
      setEditItem(null);
      return;
    }

    if (editItem.layanan_details) {
      const isWarrantyClaim = editItem.klaim_garansi === "ya";
      if (!isWarrantyClaim) {
        for (const detail of editItem.layanan_details) {
          if (detail.layanan && !detail.bagianMotor && !detail.bagianMotor2) {
            Swal.fire({
              icon: "error",
              title: "Data Tidak Lengkap",
              text: `Layanan "${detail.layanan}" harus memiliki isian "Bagian Motor" atau "Bagian Motor Lainnya".`,
            });
            return;
          }
        }
      }
    }

    onUpdate(e);
  };

  const handleLayananChange = (
    index: number,
    field: "layanan" | "bagianMotor" | "bagianMotor2",
    value: string
  ) => {
    if (!editItem) return;
    const updatedLayananDetails = [...(editItem.layanan_details || [])];
    const currentDetail = { ...updatedLayananDetails[index] };
    (currentDetail as any)[field] = value;

    if (field === "layanan") {
      currentDetail.bagianMotor = "";
      currentDetail.bagianMotor2 = "";
    }
    updatedLayananDetails[index] = currentDetail;

    setEditItem({
      ...editItem,
      layanan_details: updatedLayananDetails,
    });
  };

  const addLayanan = () => {
    if (!editItem) return;
    const newLayanan: LayananDetailWithId = {
      clientId: clientIdCounter.current++,
      layanan: "",
      bagianMotor: "",
      bagianMotor2: "",
    };
    setEditItem({
      ...editItem,
      layanan_details: [...(editItem.layanan_details || []), newLayanan],
    });
  };

  const removeLayanan = (clientIdToRemove: number) => {
    if (!editItem) return;
    const updatedLayananDetails = (editItem.layanan_details || []).filter(
      (detail) => detail.clientId !== clientIdToRemove
    );
    setEditItem({ ...editItem, layanan_details: updatedLayananDetails });
  };

  if (isLoading)
    return <p className="text-center text-gray-600">Memuat data...</p>;
  if (!data || data.length === 0)
    return <p className="text-center text-gray-600">Tidak ada data antrian.</p>;

  return (
    <div className="space-y-6 mt-6">
      {data.map((group: GroupedAntrian) => {
        return (
          <div key={group.gerai} className="bg-white p-4 rounded-lg shadow-md">
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full table-auto border min-w-[1200px]">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-2 text-sm font-semibold">No</th>
                    <th className="border p-2 text-sm font-semibold">Nama</th>
                    <th className="border p-2 text-sm font-semibold">Plat</th>
                    <th className="border p-2 text-sm font-semibold">No WA</th>
                    <th
                      colSpan={3}
                      className="border p-2 text-sm font-semibold"
                    >
                      Detail Layanan & Pengerjaan
                    </th>
                    <th className="border p-2 text-sm font-semibold">
                      Subkategori
                    </th>
                    <th className="border p-2 text-sm font-semibold">Motor</th>
                    <th className="border p-2 text-sm font-semibold">
                      Harga Layanan
                    </th>
                    <th className="border p-2 text-sm font-semibold">
                      Sparepart
                    </th>
                    <th className="border p-2 text-sm font-semibold">
                      Harga Sparepart
                    </th>
                    <th className="border p-2 text-sm font-semibold">Total</th>
                    <th className="border p-2 text-sm font-semibold">
                      Pembayaran
                    </th>
                    <th className="border p-2 text-sm font-semibold">
                      Alasan Cancel
                    </th>
                    <th className="border p-2 text-sm font-semibold">
                      Sumber Info
                    </th>
                    <th className="border p-2 text-sm font-semibold">
                      Sudah Chat
                    </th>
                    <th className="border p-2 text-sm font-semibold">Status</th>
                    {/* {item.status==""&&<th className="border p-2 text-sm font-semibold">Alasan Cancel</th>} */}
                    <th className="border p-2 text-sm font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {group.data.map((item: TransformedAntrian, index: number) => {
                    const isEditing = !!(editItem && editItem.id === item.id);
                    const currentDataSource = isEditing ? editItem : item;

                    const isDownsizeService =
                      currentDataSource.layanan_details?.some(
                        (d) =>
                          String(d.layanan)
                            .toLowerCase()
                            .includes("downsize") ||
                          String(d.layanan)
                            .toLowerCase()
                            .includes("paket rebound & downsize")
                      ) || false;

                    const isReboundService =
                      currentDataSource.layanan_details?.some((d) =>
                        String(d.layanan).toLowerCase().includes("rebound")
                      ) || false;

                    const hargaSparepartDisplay =
                      currentDataSource?.spareparts.reduce((sum, sp) => {
                        const fullSparepartData = dataSeal.find(
                          (seal: WarehouseSeal) => seal.id === sp.sparepart_id
                        );
                        const sparepartCategory = fullSparepartData
                          ? fullSparepartData.category
                          : "";
                        const sparepartCategoryLower =
                          sparepartCategory.toLowerCase();

                        if (
                          isDownsizeService &&
                          sparepartCategoryLower === "per downsize"
                        ) {
                          return sum;
                        }
                        if (
                          isReboundService &&
                          sparepartCategoryLower === "per rebound"
                        ) {
                          return sum;
                        }
                        return sum + (sp.price || 0) * (sp.qty || 0);
                      }, 0) || 0;

                    const totalHargaDisplay =
                      (currentDataSource?.hargaLayanan || 0) +
                      hargaSparepartDisplay;

                    const isWarrantyClaim =
                      currentDataSource.klaim_garansi === "ya";

                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-gray-50 ${
                          item.status == "CANCEL" &&
                          "bg-red-200 hover:bg-red-200 text-black"
                        } `}
                      >
                        <td className="border p-2 text-sm">{index + 1}</td>
                        <td className="border p-2 text-sm ">
                          {isEditing ? (
                            <input
                              className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                              value={editItem?.nama || ""}
                              onChange={(e) =>
                                setEditItem((prev) =>
                                  prev
                                    ? { ...prev, nama: e.target.value }
                                    : null
                                )
                              }
                            />
                          ) : (
                            item.nama.toUpperCase() || "-"
                          )}
                          {item.klaim_garansi == "ya" && (
                            <p className="bg-green-500 p-1 text-white rounded text-xs mt-5">
                              KLAIM GARANSI
                            </p>
                          )}
                        </td>
                        <td className="border p-2 text-sm">
                          {isEditing ? (
                            <input
                              className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                              value={editItem?.plat || ""}
                              onChange={(e) =>
                                setEditItem((prev) =>
                                  prev
                                    ? { ...prev, plat: e.target.value }
                                    : null
                                )
                              }
                            />
                          ) : (
                            item.plat || "-"
                          )}
                        </td>
                        <td className="border p-2 text-sm">
                          {isEditing ? (
                            <input
                              className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                              value={editItem?.noWA || ""}
                              onChange={(e) =>
                                setEditItem((prev) =>
                                  prev
                                    ? { ...prev, noWA: e.target.value }
                                    : null
                                )
                              }
                            />
                          ) : (
                            item.noWA || "-"
                          )}
                        </td>

                        {isEditing && editItem ? (
                          <>
                            <td className="border p-2 text-sm align-top">
                              <div className="space-y-2">
                                {editItem.layanan_details.map((detail, idx) => (
                                  <div
                                    key={detail.clientId}
                                    className="p-2 border rounded-md space-y-2 bg-gray-50"
                                  >
                                    <select
                                      className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                                      value={detail.layanan}
                                      onChange={(e) =>
                                        handleLayananChange(
                                          idx,
                                          "layanan",
                                          e.target.value
                                        )
                                      }
                                    >
                                      <option value="">Pilih Layanan</option>
                                      {daftarLayanan.map((l) => (
                                        <option key={l.id} value={l.name}>
                                          {l.name}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      className="text-red-500 hover:text-red-700 text-xs"
                                      onClick={() =>
                                        removeLayanan(detail.clientId)
                                      }
                                    >
                                      Hapus
                                    </button>
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  className="flex items-center text-blue-600 hover:text-blue-800 text-sm mt-2"
                                  onClick={addLayanan}
                                >
                                  <PlusCircle size={16} className="mr-1" />{" "}
                                  Tambah Layanan
                                </button>
                              </div>
                            </td>
                            <td className="border p-2 text-sm align-top">
                              <div className="space-y-2">
                                {editItem.layanan_details.map((detail, idx) => (
                                  <div
                                    key={detail.clientId}
                                    className="p-2 border rounded-md bg-gray-50"
                                  >
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Untuk "{detail.layanan || "..."}"
                                    </label>
                                    {isWarrantyClaim ? (
                                      <input
                                        type="text"
                                        className="border p-1 rounded w-full text-sm"
                                        placeholder="Bagian Motor Garansi"
                                        value={detail.bagianMotor}
                                        onChange={(e) =>
                                          handleLayananChange(
                                            idx,
                                            "bagianMotor",
                                            e.target.value
                                          )
                                        }
                                      />
                                    ) : (
                                      <select
                                        className="border p-1 rounded w-full text-sm"
                                        value={detail.bagianMotor}
                                        onChange={(e) =>
                                          handleLayananChange(
                                            idx,
                                            "bagianMotor",
                                            e.target.value
                                          )
                                        }
                                        disabled={
                                          !detail.layanan ||
                                          !editItem.subcategory
                                        }
                                      >
                                        <option value="">Pilih Bagian</option>
                                        {daftarBagianMotor
                                          .filter((part) => {
                                            const partSub = subcategoryMap.get(
                                              Number(part.subcategory_id)
                                            );
                                            return (
                                              partSub?.category?.name?.toUpperCase() ===
                                                detail.layanan?.toUpperCase() &&
                                              partSub?.name?.toUpperCase() ===
                                                editItem.subcategory?.toUpperCase()
                                            );
                                          })
                                          .map((b) => (
                                            <option key={b.id} value={b.name}>
                                              {b.name}
                                            </option>
                                          ))}
                                      </select>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="border p-2 text-sm align-top">
                              <div className="space-y-2">
                                {editItem.layanan_details.map((detail, idx) => (
                                  <div
                                    key={detail.clientId}
                                    className="p-2 border rounded-md bg-gray-50"
                                  >
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Untuk "{detail.layanan || "..."}"
                                    </label>
                                    {isWarrantyClaim ? (
                                      <input
                                        type="text"
                                        className="border p-1 rounded w-full text-sm"
                                        placeholder="Bagian Lain Garansi"
                                        value={detail.bagianMotor2}
                                        onChange={(e) =>
                                          handleLayananChange(
                                            idx,
                                            "bagianMotor2",
                                            e.target.value
                                          )
                                        }
                                      />
                                    ) : (
                                      <select
                                        className="border p-1 rounded w-full text-sm"
                                        value={detail.bagianMotor2}
                                        onChange={(e) =>
                                          handleLayananChange(
                                            idx,
                                            "bagianMotor2",
                                            e.target.value
                                          )
                                        }
                                        disabled={
                                          !detail.layanan ||
                                          !editItem.subcategory
                                        }
                                      >
                                        <option value="">
                                          Pilih Bagian Lain
                                        </option>
                                        {daftarBagianMotorLain
                                          .filter((part) => {
                                            const partSub = subcategoryMap.get(
                                              Number(part.subcategory_id)
                                            );
                                            return (
                                              partSub?.category?.name?.toUpperCase() ===
                                                detail.layanan?.toUpperCase() &&
                                              partSub?.name?.toUpperCase() ===
                                                editItem.subcategory?.toUpperCase()
                                            );
                                          })
                                          .map((b) => (
                                            <option key={b.id} value={b.name}>
                                              {b.name}
                                            </option>
                                          ))}
                                      </select>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </td>
                          </>
                        ) : (
                          <td
                            className="border p-2 text-sm align-top"
                            colSpan={3}
                          >
                            {item.layanan_details &&
                            item.layanan_details.length > 0 ? (
                              <div className="space-y-2">
                                {item.layanan_details.map((detail, i) =>
                                  detail.layanan ||
                                  detail.bagianMotor ||
                                  detail.bagianMotor2 ? (
                                    <div
                                      key={i}
                                      className="p-2 bg-gray-50 rounded-md"
                                    >
                                      <p className="font-semibold text-gray-800">
                                        {detail.layanan ||
                                          "Layanan tidak spesifik"}
                                      </p>
                                      <ul className="list-disc list-inside pl-2 text-gray-600 text-xs">
                                        {detail.bagianMotor && (
                                          <li>
                                            Bagian Motor:{" "}
                                            <span className="font-medium text-gray-700">
                                              {detail.bagianMotor}
                                            </span>
                                          </li>
                                        )}
                                        {detail.bagianMotor2 && (
                                          <li>
                                            Bagian Lain:{" "}
                                            <span className="font-medium text-gray-700">
                                              {detail.bagianMotor2}
                                            </span>
                                          </li>
                                        )}
                                        {!detail.bagianMotor &&
                                          !detail.bagianMotor2 && (
                                            <li className="text-gray-400 italic">
                                              Tidak ada detail pengerjaan
                                            </li>
                                          )}
                                      </ul>
                                    </div>
                                  ) : null
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        )}

                        <td className="border p-2 text-sm">
                          {isEditing ? (
                            isWarrantyClaim ? (
                              <input
                                type="text"
                                className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                                placeholder="Ketik Subkategori Garansi"
                                value={editItem?.subcategory || ""}
                                onChange={(e) =>
                                  setEditItem((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          subcategory: e.target.value,
                                        }
                                      : null
                                  )
                                }
                              />
                            ) : (
                              <select
                                className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                                value={editItem?.subcategory || ""}
                                onChange={(e) =>
                                  setEditItem((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          subcategory: e.target.value,
                                        }
                                      : null
                                  )
                                }
                                disabled={
                                  !editItem ||
                                  (editItem.layanan_details || []).every(
                                    (d) => !d.layanan
                                  )
                                }
                              >
                                <option value="">Pilih Subkategori</option>
                                {(() => {
                                  if (!editItem) return [];
                                  const selectedLayananNames = new Set(
                                    (editItem.layanan_details || [])
                                      .map((d) => d.layanan)
                                      .filter(Boolean)
                                  );
                                  if (selectedLayananNames.size === 0) {
                                    return daftarSubkategori;
                                  }
                                  return daftarSubkategori.filter((sub) =>
                                    sub.category?.name
                                      ? selectedLayananNames.has(
                                          sub.category.name
                                        )
                                      : false
                                  );
                                })().map((sub) => (
                                  <option key={sub.id} value={sub.name}>
                                    {sub.name}
                                  </option>
                                ))}
                              </select>
                            )
                          ) : (
                            item.subcategory || "-"
                          )}
                        </td>
                        <td className="border p-2 text-sm">
                          {isEditing ? (
                            <input
                              className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                              value={editItem?.motor || ""}
                              onChange={(e) =>
                                setEditItem((prev) =>
                                  prev
                                    ? { ...prev, motor: e.target.value }
                                    : null
                                )
                              }
                            />
                          ) : (
                            item.motor || "-"
                          )}
                        </td>

                        <td className="border p-2 text-sm">
                          {isEditing ? (
                            <input
                              type="text"
                              className={`border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300 ${
                                !isWarrantyClaim ? "bg-gray-100" : "bg-white"
                              }`}
                              value={(
                                editItem?.hargaLayanan || 0
                              ).toLocaleString("id-ID")}
                              disabled={!isWarrantyClaim}
                              onChange={(e) => {
                                if (isWarrantyClaim) {
                                  const numericValue =
                                    parseInt(
                                      e.target.value.replace(/\D/g, ""),
                                      10
                                    ) || 0;
                                  setEditItem((prev) =>
                                    prev
                                      ? { ...prev, hargaLayanan: numericValue }
                                      : null
                                  );
                                }
                              }}
                            />
                          ) : (
                            "Rp " +
                            (item.hargaLayanan || 0).toLocaleString("id-ID")
                          )}
                        </td>
                        <td className="border p-2 text-sm align-top min-w-[250px]">
                          {currentDataSource.spareparts.length > 0 ? (
                            <div className="space-y-2">
                              {currentDataSource.spareparts.map((sp, i) => (
                                <div
                                  key={sp.sparepart_id || `${sp.name}-${i}`}
                                  className="flex items-center justify-between p-2 bg-gray-100 rounded-md"
                                >
                                  <span className="text-sm">
                                    {sp.name} - (x{sp.qty})
                                  </span>
                                  {item.status !== "FINISH" && !isEditing && (
                                    <button
                                      className="text-red-500 hover:text-red-700 transition-colors"
                                      onClick={() =>
                                        handleDeleteSparepart(item, sp)
                                      }
                                      title="Hapus sparepart"
                                    >
                                      <MinusCircle size={16} />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">
                              Tidak ada sparepart
                            </span>
                          )}

                          {item.status !== "FINISH" && !isEditing && (
                            <div className="relative mt-3 flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Cari sparepart..."
                                className="border p-2 rounded w-full text-sm bg-white focus:ring-2 focus:ring-blue-300 transition-colors"
                                value={
                                  activeDropdownId === item.id
                                    ? searchQuery
                                    : ""
                                }
                                onChange={(e) => {
                                  setSearchQuery(e.target.value);
                                  if (activeDropdownId !== item.id) {
                                    setActiveDropdownId(item.id);
                                  }
                                }}
                                onFocus={() => setActiveDropdownId(item.id)}
                                onBlur={() => {
                                  setTimeout(() => {
                                    if (activeDropdownId === item.id) {
                                      setActiveDropdownId(null);
                                    }
                                  }, 150);
                                }}
                              />
                              <button
                                type="button"
                                className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 shrink-0"
                                title="Tambah Sparepart Manual"
                                onClick={() => handleAddManualSparepart(item)}
                              >
                                <PlusCircle size={16} />
                              </button>
                              {activeDropdownId === item.id && (
                                <div className="absolute top-full z-30 w-full min-w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                  {filteredSpareparts.length > 0 ? (
                                    filteredSpareparts.map((sparepart: any) => (
                                      <div
                                        key={sparepart.id}
                                        className="p-2 text-sm hover:bg-blue-100 cursor-pointer"
                                        onMouseDown={() => {
                                          handleAddSparepart(item, sparepart);
                                          setSearchQuery("");
                                        }}
                                      >
                                        <p className="font-semibold">
                                          {sparepart.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          {sparepart.category} - (Stok:{" "}
                                          {sparepart.qty})
                                        </p>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="p-2 text-sm text-gray-500">
                                      Sparepart tidak ditemukan
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="border p-2 text-sm align-top">
                          {currentDataSource.spareparts.length > 0 ? (
                            <div className="space-y-2">
                              {currentDataSource.spareparts.map((sp, i) => {
                                const fullSparepartData = dataSeal.find(
                                  (seal: WarehouseSeal) =>
                                    seal.id === sp.sparepart_id
                                );
                                const sparepartCategory = fullSparepartData
                                  ? fullSparepartData.category
                                  : "";
                                const sparepartCategoryLower =
                                  sparepartCategory.toLowerCase();

                                const isFree =
                                  (isDownsizeService &&
                                    sparepartCategoryLower ===
                                      "per downsize") ||
                                  (isReboundService &&
                                    sparepartCategoryLower === "per rebound");

                                return (
                                  <div
                                    key={sp.sparepart_id || `${sp.name}-${i}`}
                                    className="p-2 bg-gray-100 rounded-md text-right"
                                  >
                                    {isEditing && isWarrantyClaim ? (
                                      <input
                                        type="text"
                                        className="border p-1 rounded w-full text-sm text-right focus:ring-2 focus:ring-blue-300"
                                        value={(sp.price || 0).toLocaleString(
                                          "id-ID"
                                        )}
                                        onChange={(e) => {
                                          if (!editItem) return;
                                          const numericValue =
                                            parseInt(
                                              e.target.value.replace(/\D/g, ""),
                                              10
                                            ) || 0;
                                          const updatedSpareparts =
                                            editItem.spareparts.map(
                                              (part, index) => {
                                                if (i === index) {
                                                  return {
                                                    ...part,
                                                    price: numericValue,
                                                  };
                                                }
                                                return part;
                                              }
                                            );
                                          setEditItem((prev) =>
                                            prev
                                              ? {
                                                  ...prev,
                                                  spareparts: updatedSpareparts,
                                                }
                                              : null
                                          );
                                        }}
                                      />
                                    ) : isFree ? (
                                      <div>
                                        <span className="line-through text-gray-500">
                                          {"Rp " +
                                            (sp.price || 0).toLocaleString(
                                              "id-ID"
                                            )}
                                        </span>
                                        <span className="ml-2 text-xs font-bold text-green-600 block">
                                          (Termasuk Paket)
                                        </span>
                                      </div>
                                    ) : (
                                      <span>
                                        {"Rp " +
                                          (sp.price || 0).toLocaleString(
                                            "id-ID"
                                          )}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <span>-</span>
                          )}
                        </td>

                        <td className="border p-2 text-sm">
                          {"Rp " + totalHargaDisplay.toLocaleString("id-ID")}
                        </td>
                        <td className="border p-2 text-sm">
                          {isEditing ? (
                            <select
                              className="border p-1 rounded w-full text-sm focus:ring-2 focus:ring-blue-300"
                              value={
                                editItem?.data_lainnya.metodePembayaran || ""
                              }
                              onChange={(e) =>
                                setEditItem((prev) =>
                                  prev
                                    ? { ...prev, keterangan: e.target.value }
                                    : null
                                )
                              }
                            >
                              <option value="">Pilih Pembayaran</option>
                              <option value="CASH">CASH</option>
                              <option value="TRANSFER">TRANSFER</option>
                            </select>
                          ) : (
                            item.data_lainnya.metodePembayaran || "-"
                          )}
                        </td>
                        <td className="border p-2 text-sm">
                          {item.data_lainnya.keteranganCancel || "-"}
                        </td>
                        <td className="border p-2 text-sm">
                          {item.sumber_info || "-"}
                        </td>
                        <td className="border p-2 text-sm">
                          {item.sudah_chat || "-"}
                        </td>
                        <td className="border p-2 text-sm font-bold">
                          {item.status || "-"}
                        </td>
                        <td className="p-2 space-y-1 flex flex-col justify-center items-center">
                          {isEditing ? (
                            <>
                              <button
                                className="bg-blue-600 text-white w-full px-3 py-1 rounded hover:bg-blue-700 text-sm transition-colors"
                                onClick={handleUpdate}
                              >
                                Simpan
                              </button>
                              <button
                                className="bg-gray-400 text-white w-full px-3 py-1 rounded hover:bg-gray-500 text-sm transition-colors"
                                onClick={() => setEditItem(null)}
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <>
                              {(item.status === "MENUNGGU ANTRIAN" ||
                                item.status === "PROGRESS") && (
                                <div className="flex flex-col gap-1 w-full">
                                  {item.status === "MENUNGGU ANTRIAN" && (
                                    <button
                                      className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 text-sm"
                                      onClick={() => onProgress(item.id)}
                                    >
                                      Progress
                                    </button>
                                  )}
                                  <button
                                    className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600 text-sm"
                                    onClick={() => onEdit(item)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm transition-colors"
                                    onClick={() => {
                                      Swal.fire({
                                        icon: "question",
                                        title: "Konfirmasi",
                                        text: "Apakah Anda yakin ingin FINISH Motor ini?",
                                        showCancelButton: true,
                                        confirmButtonText: "Ya",
                                        cancelButtonText: "Batal",
                                      }).then((result) => {
                                        if (result.isConfirmed) {
                                          onFinish(
                                            item.id,
                                            item.spareparts.map(
                                              (sp) => sp.sparepart_id
                                            )
                                          );
                                        }
                                      });
                                    }}
                                  >
                                    Finish
                                  </button>
                                  <button
                                    className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 text-sm"
                                    onClick={() => {
                                      Swal.fire({
                                        icon: "warning",
                                        title: "Konfirmasi",
                                        text: "Apakah Anda yakin ingin CANCEL Motor ini?",
                                        showCancelButton: true,
                                        confirmButtonText: "Ya, Batalkan",
                                        cancelButtonText: "Tidak",
                                      }).then((result) => {
                                        if (result.isConfirmed) {
                                          handleCancelClick(item);
                                        }
                                      });
                                    }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TabelAntrianHarianEdit;
