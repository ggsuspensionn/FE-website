import {
  HistorySparepartOriginAndFiltered,
  Sparepart,
  SparepartOriginAndFiltered,
} from "@/types";
import * as XLSX from "xlsx";

// Function alternatif dengan formatting yang lebih advanced
export const handleExportExcelStockSparepart = (
  outletSelected: any,
  spareparts: SparepartOriginAndFiltered
): void => {
  const namaGerai =
    typeof outletSelected === "object"
      ? outletSelected.name
      : JSON.parse(outletSelected).name;

  try {
    const workbook = XLSX.utils.book_new();

    // Membuat data dengan formatting
    const headerData = [
      [`LAPORAN STOK SPAREPART GERAI ${namaGerai.toUpperCase()}`],
      [],
      ["KATEGORI", "TIPE", "HARGA", "STOK"],
    ];

    // Mengelompokkan data berdasarkan kategori untuk tampilan yang lebih rapi
    const groupedData: { [key: string]: Sparepart[] } = {};
    spareparts.filtered?.forEach((item) => {
      if (!groupedData[item.category]) {
        groupedData[item.category] = [];
      }
      groupedData[item.category].push(item);
    });

    // Membuat spareparts.filtered terstruktur berdasarkan kategori
    const exportData: any[][] = [];
    Object.keys(groupedData)
      .sort()
      .forEach((category) => {
        groupedData[category].forEach((item) => {
          exportData.push([
            item.category,
            item.name,
            `Rp ${item.price.toLocaleString("id-ID")}`, // Format mata uang
            item.qty,
          ]);
        });
      });
    let totalItems;
    let totalStock;
    let totalValue;
    // Menambahkan summary di akhir
    if (spareparts.filtered) {
      totalItems = spareparts.filtered.length;
      totalStock = spareparts.filtered.reduce((sum, item) => sum + item.qty, 0);
      totalValue = spareparts.filtered.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      );
    }

    exportData.push([]);
    exportData.push(["SUMMARY"]);
    exportData.push(["Total Jenis Item", totalItems, "", ""]);
    exportData.push(["Total Stok", totalStock, "", ""]);
    exportData.push([
      "Total Nilai Stok",
      `Rp ${totalValue?.toLocaleString("id-ID")}`,
      "",
      "",
    ]);

    const finalData = [...headerData, ...exportData];
    const worksheet = XLSX.utils.aoa_to_sheet(finalData);

    // Mengatur lebar kolom
    worksheet["!cols"] = [
      { wch: 20 }, // KATEGORI
      { wch: 45 }, // TIPE
      { wch: 18 }, // HARGA
      { wch: 10 }, // STOK
    ];

    // Merge cells untuk judul
    worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];

    XLSX.utils.book_append_sheet(workbook, worksheet, "Stok Sparepart");

    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
    const fileName = `Laporan_Stok_Sparepart_${namaGerai.replace(
      /\s+/g,
      "_"
    )}_${timestamp.split("T")[0]}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  } catch (error) {
    console.error("Error saat mengekspor ke Excel:", error);
    throw new Error("Gagal mengekspor data ke Excel");
  }
};

// Function untuk mengekspor history transaksi ke Excel
export const handleExportExcelHistorySparepart = (
  historyUseSparepart: HistorySparepartOriginAndFiltered,
  outletSelected: any
): void => {
  try {
    const data = historyUseSparepart.origin;
    const geraiName =
      typeof outletSelected === "object"
        ? outletSelected.name
        : JSON.parse(outletSelected).name;

    // --- 1. Definisikan Styles untuk Sel ---
    const titleStyle = {
      font: { name: "Calibri", sz: 18, bold: true },
      alignment: { horizontal: "center", vertical: "center" },
    };
    const headerStyle = {
      font: { name: "Calibri", sz: 12, bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4F81BD" } },
      alignment: { horizontal: "center" },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };
    const currencyFormat = '"Rp"#,##0';
    const currencyStyle = {
      numFmt: currencyFormat,
      font: { name: "Calibri", sz: 11 },
    };
    const defaultCellStyle = { font: { name: "Calibri", sz: 11 } };
    const summaryLabelStyle = { font: { name: "Calibri", sz: 11, bold: true } };
    const grandTotalStyle = {
      font: { name: "Calibri", sz: 12, bold: true },
      fill: { fgColor: { rgb: "D3D3D3" } },
      border: { top: { style: "double" } },
    };
    const grandTotalCurrencyStyle = {
      ...grandTotalStyle,
      numFmt: currencyFormat,
    };

    // --- 2. Persiapan Data & Kalkulasi ---
    const workbook = XLSX.utils.book_new();
    const header = [
      "NO",
      "TANGGAL",
      "GERAI",
      "MOTOR",
      "SPAREPART",
      "HARGA",
      "QTY",
      "TOTAL",
      "STATUS",
    ];

    const bodyData = data.map((item, index) => ({
      NO: index + 1,
      TANGGAL: new Date(item.created_at),
      GERAI: item.gerai_name,
      MOTOR: item.motor,
      SPAREPART: item.sparepart_name,
      HARGA: item.sparepart_price,
      QTY: item.qty,
      TOTAL: item.sparepart_price * item.qty,
      STATUS: item.status,
    }));

    const totalQty = data.reduce((sum, item) => sum + item.qty, 0);
    const totalNilai = data.reduce(
      (sum, item) => sum + item.sparepart_price * item.qty,
      0
    );

    // --- 3. Buat Layout Laporan (Header, Summary Atas, Body, Grand Total) ---
    const reportTitle = [[`LAPORAN HISTORY TRANSAKSI GERAI ${geraiName}`], []]; // Judul + baris kosong
    const summaryDashboard = [
      ["Total Transaksi", data.length],
      [
        "Transaksi Selesai",
        data.filter((item) => item.status === "FINISH").length,
      ],
      [], // Baris kosong sebelum tabel
    ];
    const grandTotalRow = [
      "GRAND TOTAL",
      null,
      null,
      null,
      null,
      null,
      totalQty,
      totalNilai,
      null,
    ];

    // --- 4. Logika untuk Auto-fit Kolom ---
    const allDataForWidthCalculation = [
      header,
      ...bodyData.map(Object.values),
      grandTotalRow,
    ];
    const columnWidths = allDataForWidthCalculation[0].map((_, i) => ({
      wch: allDataForWidthCalculation.reduce((w, r) => {
        const cellValue = r[i] ? r[i].toString() : "";
        if (typeof r[i] === "number" && (i === 5 || i === 7)) {
          return Math.max(w, r[i].toLocaleString("id-ID").length + 4);
        }
        return Math.max(w, cellValue.length);
      }, 10),
    }));

    // --- 5. Buat Worksheet & Gabungkan Semua Bagian ---
    const worksheet = XLSX.utils.aoa_to_sheet(reportTitle);
    const tableStartRow = 3 + summaryDashboard.length;
    XLSX.utils.sheet_add_aoa(worksheet, summaryDashboard, { origin: "A3" });
    XLSX.utils.sheet_add_aoa(worksheet, [header], {
      origin: `A${tableStartRow}`,
    });
    XLSX.utils.sheet_add_json(worksheet, bodyData, {
      origin: `A${tableStartRow + 1}`,
      skipHeader: true,
    });
    XLSX.utils.sheet_add_aoa(worksheet, [grandTotalRow], {
      origin: `A${tableStartRow + 1 + bodyData.length}`,
    });

    worksheet["!cols"] = columnWidths;

    // --- 6. Terapkan Styles ke Setiap Sel ---
    const grandTotalRowNum = tableStartRow + 1 + bodyData.length;
    
    // Style untuk title - pastikan cell A1 ada
    if (worksheet["A1"]) {
      worksheet["A1"].s = titleStyle;
    }

    // Style untuk summary dashboard
    summaryDashboard.forEach((_, i) => {
      const cellRef = `A${3 + i}`;
      if (worksheet[cellRef]) {
        worksheet[cellRef].s = summaryLabelStyle;
      }
    });

    // Style untuk header
    header.forEach((_, c) => {
      const cellRef = XLSX.utils.encode_cell({ r: tableStartRow - 1, c });
      if (worksheet[cellRef]) {
        worksheet[cellRef].s = headerStyle;
      }
    });

    // Style untuk body data
    bodyData.forEach((row, r) => {
      const rowNum = tableStartRow + r;
      Object.keys(row).forEach((key, c) => {
        const cellRef = XLSX.utils.encode_cell({ r: rowNum, c });
        const cell = worksheet[cellRef];
        if (!cell) return; // Skip jika cell tidak ada
        
        cell.s = defaultCellStyle;
        if (key === "TANGGAL") {
          cell.s = { ...cell.s, numFmt: "dd/mm/yyyy hh:mm" };
        }
        if (key === "HARGA" || key === "TOTAL") {
          cell.s = currencyStyle;
        }
      });
    });

    // Style untuk grand total row
    grandTotalRow.forEach((_, c) => {
      const cellRef = XLSX.utils.encode_cell({ r: grandTotalRowNum - 1, c });
      const cell = worksheet[cellRef];
      if (cell) { // Pastikan cell ada sebelum mengatur style
        cell.s = c === 6 || c === 7 ? grandTotalCurrencyStyle : grandTotalStyle;
      }
    });

    // --- 7. Atur Merge Sel ---
    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
      {
        s: { r: grandTotalRowNum - 1, c: 0 },
        e: { r: grandTotalRowNum - 1, c: 5 },
      },
    ];

    // --- 8. Buat dan Ekspor File ---
    XLSX.utils.book_append_sheet(workbook, worksheet, "History Transaksi");
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
    const fileName = `History_Transaksi_${geraiName.replace(
      /\s+/g,
      "_"
    )}_${timestamp}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  } catch (error) {
    console.error("Error saat mengekspor history ke Excel:", error);
    throw new Error("Gagal mengekspor history transaksi ke Excel");
  }
};

export const formatNumber = (value: string): string => {
  // Hapus semua karakter non-digit
  const numericValue = value.replace(/\D/g, "");
  // Jika kosong, return string kosong
  if (!numericValue) return "";
  // Format dengan titik sebagai pemisah ribuan
  return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};