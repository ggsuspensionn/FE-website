// src/components/sections/RiwayatPenggunaanSection.tsx

import React, { memo } from "react";
import { CalendarDays, Activity, Download } from "lucide-react";
import { formatDateToLocalTimeZone } from "@/utils/dateUtils";
import { HistorySparepart } from "@/types";

// Definisikan tipe untuk props
interface RiwayatPenggunaanSectionProps {
  date: string;
  handleSelectDateUseSparepart: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  handleExportExcelHistorySparepart: () => void;
  historyUseSparepart: HistorySparepart[];
}

const HistoryUseSparepartSection: React.FC<RiwayatPenggunaanSectionProps> = ({
  date,
  handleSelectDateUseSparepart,
  handleExportExcelHistorySparepart,
  historyUseSparepart,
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
          Riwayat Penggunaan Sparepart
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
            onChange={handleSelectDateUseSparepart}
            type="date"
            className="bg-transparent text-white focus:outline-none"
          />
        </div>
        <button
          onClick={handleExportExcelHistorySparepart}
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
              <th className="p-3 font-bold">Layanan</th>
              <th className="p-3 font-bold">Sparepart</th>
              <th className="p-3 font-bold">Qty</th>
              <th className="p-3 font-bold">Harga</th>
              <th className="p-3 font-bold">Total Harga</th>
              <th className="p-3 font-bold">Motor</th>
              <th className="p-3 font-bold">Waktu</th>
            </tr>
          </thead>
          <tbody>
            {historyUseSparepart.length > 0 ? (
              historyUseSparepart.map((item, index) => (
                <tr
                  key={item.id}
                  className="bg-slate-800 border-b border-gray-700 hover:bg-slate-700 transition-colors"
                >
                  <td className="text-center p-3 text-white">{index + 1}</td>
                  <td className="text-center p-3 text-white">{item.layanan}</td>
                  <td className="text-center p-3 text-white">{item.sparepart_name}</td>
                  <td className="text-center p-3 text-white font-bold">{item.qty} / pcs</td>
                  <td className="text-center p-3 text-white">
                    Rp.{item.sparepart_price.toLocaleString("id-ID")}
                  </td>
                  <td className="text-center p-3 text-white font-bold">
                    Rp.{(item.qty * item.sparepart_price).toLocaleString("id-ID")}
                  </td>
                  <td className="text-center p-3 text-white">{item.motor}</td>
                  <td className="text-center p-3 text-white">
                    {formatDateToLocalTimeZone(item.created_at).substring(11, 19)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="text-center p-4 text-gray-400">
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

export default memo(HistoryUseSparepartSection);