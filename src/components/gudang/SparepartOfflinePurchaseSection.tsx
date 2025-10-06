// src/components/sections/PembelianSparepartOfflineSection.tsx

import React, { memo } from "react";
import { CalendarDays, Activity, Download } from "lucide-react";
import { formatTimeForDisplay } from "@/utils/dateUtils";
import { Expense } from "@/types"; // Asumsi ada tipe Expense

// Definisikan tipe untuk props
interface PembelianSparepartOfflineSectionProps {
  date: string;
  handleSelectDateOfflineSparepart: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  handleExportExcelSparepartOffline: () => void;
  sparepartOffline: Expense[]|undefined;
  totalHargaSemuaSparepartOffline: number;
}

const SparepartOfflinePurchaseSection: React.FC<
  PembelianSparepartOfflineSectionProps
> = ({
  date,
  handleSelectDateOfflineSparepart,
  handleExportExcelSparepartOffline,
  sparepartOffline,
  totalHargaSemuaSparepartOffline,
}) => {
  return (
    <div className="bg-black bg-opacity-80 rounded-lg shadow-xl p-6 border-l-4 border-yellow-500 relative overflow-hidden mb-8">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        {/* SVG background pattern */}
      </div>

      <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-600 to-yellow-500 rounded-lg p-3 shadow-lg">
        <div className="bg-black rounded-full p-2">
          <CalendarDays className="text-yellow-500" size={20} />
        </div>
        <h2 className="text-xl tablet:text-2xl font-bold text-black">
          Pembelian Sparepart Offline
        </h2>
        <div className="bg-black rounded-full p-2">
          <Activity className="text-orange-500" size={20} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row justify-center gap-4 mb-6">
        <div className="flex items-center gap-2 bg-slate-800 rounded-lg p-2">
          <CalendarDays className="text-yellow-500" />
          <input
            value={date}
            onChange={handleSelectDateOfflineSparepart}
            type="date"
            className="bg-transparent text-white focus:outline-none"
          />
        </div>
        <button
          onClick={handleExportExcelSparepartOffline}
          className="flex items-center bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-lg"
        >
          <Download className="w-5 h-5 mr-2" /> Laporan
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg">
        <table className="w-full border-collapse bg-slate-900 rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-gradient-to-r from-yellow-600 to-orange-600 text-black">
              <th className="p-3 font-bold">No</th>
              <th className="p-3 font-bold">Kategori</th>
              <th className="p-3 font-bold">Detail</th>
              <th className="p-3 font-bold">Qty</th>
              <th className="p-3 font-bold">Biaya</th>
              <th className="p-3 font-bold">Waktu</th>
            </tr>
          </thead>
          <tbody>
            {sparepartOffline && sparepartOffline.length > 0 ? (
              <>
                {sparepartOffline.map((item, index) => (
                  <tr
                    key={item.id}
                    className="bg-slate-800 border-b border-gray-700 hover:bg-slate-700 transition-colors"
                  >
                    <td className="text-center p-3 text-white">{index + 1}</td>
                    <td className="text-center p-3 text-white">
                      {item.category}
                    </td>
                    <td className="text-center p-3 text-white">
                      {item.detail}
                    </td>
                    <td className="text-center p-3 text-white font-bold">
                      {item.qty}
                    </td>
                    <td className="text-center p-3 text-white">
                      Rp.{" "}
                      {item.amount ? item.amount.toLocaleString("id-ID") : "-"}
                    </td>
                    <td className="text-center p-3 text-white">
                      {formatTimeForDisplay(item.created_at)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-yellow-500 text-black font-bold">
                  <td colSpan={6} className="text-center p-3 font-bold">
                    TOTAL HARGA SPAREPART : Rp.{" "}
                    {totalHargaSemuaSparepartOffline.toLocaleString("id-ID")}
                  </td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan={6} className="text-center p-4 text-gray-400">
                  Belum ada data...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default memo(SparepartOfflinePurchaseSection);
