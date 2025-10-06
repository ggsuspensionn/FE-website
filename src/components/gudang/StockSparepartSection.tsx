// src/components/sections/StockSparepartSection.tsx

import React, { memo } from "react";
import { ChevronsDown, Download, SearchIcon, Edit } from "lucide-react";
import { Sparepart, Gerai, SearchEvent } from "@/types";

// Definisikan tipe untuk props
interface StockSparepartSectionProps {
  isLoading: boolean;
  stockSparepartOpen: boolean;
  setStockSparepartOpen: (isOpen: boolean) => void;
  arrayTipe: string[];
  handleTipeChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  handleExportExcelStockSparepart: () => void;
  allOutlet: Gerai[];
  handleSelectOutlet: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  handleSearchSparepart: (event: SearchEvent) => void;
  spareparts: Sparepart[]|undefined;
  handleUpdateQty: (sparepart: Sparepart) => void;
}

const StockSparepartSection: React.FC<StockSparepartSectionProps> = ({
  isLoading,
  stockSparepartOpen,
  setStockSparepartOpen,
  arrayTipe,
  handleTipeChange,
  handleExportExcelStockSparepart,
  allOutlet,
  handleSelectOutlet,
  handleSearchSparepart,
  spareparts,
  handleUpdateQty,
}) => {
  return (
    <div
      className={`bg-black bg-opacity-80 rounded-lg shadow-xl p-6 border-l-4 border-yellow-500 relative overflow-hidden mb-8 transition-all duration-500 ease-in-out ${
        stockSparepartOpen ? "max-h-[2000px]" : "max-h-96"
      }`}
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        {/* SVG background pattern */}
      </div>

      <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-600 to-yellow-500 rounded-lg p-3 shadow-lg">
        <h2 className="text-xl tablet:text-2xl font-bold text-black">
          Stok Sparepart Gerai
        </h2>
        <div className="rounded-full p-2">
          <ChevronsDown
            onClick={() => setStockSparepartOpen(!stockSparepartOpen)}
            className="text-black cursor-pointer transform transition-transform duration-300"
            style={{ transform: stockSparepartOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
            size={30}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">
        <div className="flex gap-4 items-center">
          <select
            onChange={handleTipeChange}
            className="px-4 py-2 bg-slate-800 backdrop-blur-sm rounded-lg border border-orange-500/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
          >
            <option value="">Semua Kategori</option>
            {arrayTipe.map((tipe, index) => (
              <option key={index} value={tipe}>
                {tipe}
              </option>
            ))}
          </select>
          <button
            onClick={handleExportExcelStockSparepart}
            className="flex items-center bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-lg"
          >
            <Download className="w-5 h-5 mr-2" /> Laporan
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-yellow-500 font-medium">Gerai:</label>
          <select
            className="px-4 py-2 bg-slate-800 backdrop-blur-sm rounded-lg border border-orange-500/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
            onChange={handleSelectOutlet}
          >
            {allOutlet.map((gerai) => (
              <option
                key={gerai.id}
                value={JSON.stringify({ id: gerai.id, name: gerai.name })}
              >
                {gerai.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-yellow-500 font-medium">Cari:</label>
          <div className="relative">
            <input
              onChange={handleSearchSparepart}
              type="text"
              className="pl-10 pr-4 py-2 bg-slate-800 backdrop-blur-sm rounded-lg border border-orange-500/20 placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
              placeholder="Cari sparepart..."
            />
            <SearchIcon
              className="absolute left-3 top-1/2 -translate-y-1/2 text-yellow-500"
              size={16}
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg">
        <table className="w-full border-collapse bg-slate-900 rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-gradient-to-r from-yellow-600 to-orange-600 text-black">
              <th className="p-3 font-bold">Kategori</th>
              <th className="p-3 font-bold">Tipe</th>
              <th className="p-3 font-bold">Harga</th>
              <th className="p-3 font-bold">Stok</th>
              <th className="p-3 font-bold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {spareparts&&spareparts.length > 0 ? (
              spareparts.map((sparepart) => (
                <tr
                  key={`${sparepart.id}-${sparepart.seal_id}`}
                  className={`border-b border-gray-700 hover:bg-slate-700 transition-colors ${
                    sparepart.qty < 6 ? "bg-red-900/50" : "bg-slate-800"
                  }`}
                >
                  <td className="p-3 text-center text-white">
                    {sparepart.category.toUpperCase()}
                  </td>
                  <td className="p-3 text-center text-white">
                    {sparepart.name || "-"}
                  </td>
                  <td className="p-3 text-center text-white">
                    Rp. {sparepart.price.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-center text-white font-bold">
                    {sparepart.qty}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => handleUpdateQty(sparepart)}
                      className="flex items-center justify-center gap-2 bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <Edit size={16} />
                      Ubah
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-400">
                  {isLoading ? "Memuat..." : "Data tidak ditemukan..."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Gunakan React.memo untuk mencegah re-render yang tidak perlu
export default memo(StockSparepartSection);