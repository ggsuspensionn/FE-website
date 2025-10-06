import React from "react";
import type { TransformedAntrian, WarehouseSeal } from "@/types";

interface TabelAntrianHarianProps {
  data: {
    data: TransformedAntrian[];
  };
  dataSeal: WarehouseSeal[];
}

const TabelAntrianHarian: React.FC<TabelAntrianHarianProps> = ({
  data,
  dataSeal,
}) => {
  if (!data || !data.data || data.data.length === 0) {
    return (
      <p className="text-center text-gray-500 mt-4">Tidak ada data antrian.</p>
    );
  }

  const hasilObjectPerGerai = data.data.reduce(
    (
      acc: { [key: string]: TransformedAntrian[] },
      item: TransformedAntrian
    ) => {
      const geraiKey = item.gerai || "Tanpa Gerai";
      if (!acc[geraiKey]) {
        acc[geraiKey] = [];
      }
      acc[geraiKey].push(item);
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6 mt-6">
      {Object.keys(hasilObjectPerGerai).map((gerai: string) => {
        const dataGerai = hasilObjectPerGerai[gerai];

        const totals = dataGerai.reduce(
          (acc, item) => {
            const layananLower = String(item.layanan).toLowerCase();
            const isDownsizeService =
              layananLower.includes("downsize") ||
              layananLower.includes("paket rebound & downsize");
            const isReboundService = layananLower.includes("rebound");

            const hargaSparepartItem = item.spareparts.reduce((sum, sp) => {
              const fullSparepartData = dataSeal.find(
                (seal) => seal.id === sp.sparepart_id
              );
              const sparepartCategory = fullSparepartData
                ? fullSparepartData.category
                : "";
              const sparepartCategoryLower = sparepartCategory.toLowerCase();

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
            }, 0);

            const totalHargaItem =
              (item.hargaLayanan || 0) + hargaSparepartItem;
            acc.keseluruhan += totalHargaItem;

            const keterangan = (item.data_lainnya.metodePembayaran || "").toUpperCase();
            if (keterangan === "CASH") {
              acc.cash += totalHargaItem;
            } else if (keterangan === "TRANSFER") {
              acc.transfer += totalHargaItem;
            }

            return acc;
          },
          { cash: 0, transfer: 0, keseluruhan: 0 }
        );

        return (
          <div key={gerai} className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              Gerai: {gerai}
            </h2>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="min-w-full w-full table-auto border">
                <thead>
                  <tr>
                    <th className="p-2 border text-sm font-semibold">NO</th>
                    <th className="p-2 border text-sm font-semibold">NAMA</th>
                    <th className="p-2 border text-sm font-semibold">PLAT</th>
                    <th className="p-2 border text-sm font-semibold">NO WA</th>
                    <th className="p-2 border text-sm font-semibold">
                      LAYANAN
                    </th>
                    <th className="p-2 border text-sm font-semibold">MOTOR</th>
                    <th className="p-2 border text-sm font-semibold">
                      SPAREPART
                    </th>
                    <th className="p-2 border text-sm font-semibold">
                      HARGA LAYANAN
                    </th>
                    <th className="p-2 border text-sm font-semibold">
                      HARGA SPAREPART
                    </th>
                    <th className="p-2 border text-sm font-semibold">
                      TOTAL HARGA
                    </th>
                    <th className="p-2 border text-sm font-semibold">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {dataGerai.map((item: TransformedAntrian, index: number) => {
                    const layananLower = String(item.layanan).toLowerCase();
                    const isDownsizeService =
                      layananLower.includes("downsize") ||
                      layananLower.includes("paket rebound & downsize");
                    const isReboundService = layananLower.includes("rebound");

                    const hargaSparepart = item.spareparts.reduce((sum, sp) => {
                      const fullSparepartData = dataSeal.find(
                        (seal) => seal.id === sp.sparepart_id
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
                    }, 0);
                    const totalHarga =
                      (item.hargaLayanan || 0) + hargaSparepart;

                    return (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="p-2 border text-center text-sm">
                          {index + 1}
                        </td>
                        <td className="p-2 border text-sm">
                          {item.nama || "-"}
                        </td>
                        <td className="p-2 border text-sm">
                          {item.plat || "-"}
                        </td>
                        <td className="p-2 border text-sm">
                          {item.noWA || "-"}
                        </td>
                        <td className="p-2 border text-sm">
                          {item.layanan || "-"}
                        </td>
                        <td className="p-2 border text-sm">
                          {item.motor || "-"}
                        </td>
                        <td className="p-2 border text-sm">
                          {item.spareparts && item.spareparts.length > 0 ? (
                            <ul className="list-disc list-inside">
                              {item.spareparts.map((sp, i) => (
                                <li key={i}>{`${sp.name} (x${sp.qty})`}</li>
                              ))}
                            </ul>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="p-2 border text-sm">
                          {"Rp " +
                            (item.hargaLayanan || 0).toLocaleString("id-ID")}
                        </td>
                        <td className="p-2 border text-sm">
                          {"Rp " + hargaSparepart.toLocaleString("id-ID")}
                        </td>
                        <td className="p-2 border text-sm font-semibold">
                          {"Rp " + totalHarga.toLocaleString("id-ID")}
                        </td>
                        <td className="p-2 border text-sm font-bold">
                          {item.status || "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td
                      colSpan={9}
                      className="p-2 border text-right font-bold text-gray-700"
                    >
                      TOTAL CASH
                    </td>
                    <td className="p-2 border font-bold text-gray-700">
                      {"Rp " + totals.cash.toLocaleString("id-ID")}
                    </td>
                    <td className="p-2 border"></td>
                  </tr>
                  <tr>
                    <td
                      colSpan={9}
                      className="p-2 border text-right font-bold text-gray-700"
                    >
                      TOTAL TRANSFER
                    </td>
                    <td className="p-2 border font-bold text-gray-700">
                      {"Rp " + totals.transfer.toLocaleString("id-ID")}
                    </td>
                    <td className="p-2 border"></td>
                  </tr>
                  <tr>
                    <td
                      colSpan={9}
                      className="p-2 border text-right font-extrabold text-blue-800"
                    >
                      TOTAL KESELURUHAN
                    </td>
                    <td className="p-2 border font-extrabold text-blue-800">
                      {"Rp " + totals.keseluruhan.toLocaleString("id-ID")}
                    </td>
                    <td className="p-2 border"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TabelAntrianHarian;
