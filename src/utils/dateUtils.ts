import { DateTime } from "luxon";

export const formatDateToLocalTimeZone = (date: string | Date): string => {
  let dateTime: DateTime;
  if (typeof date === "string") {
    dateTime = DateTime.fromISO(date, { zone: "utc" });
  } else {
    dateTime = DateTime.fromJSDate(date);
  }

  if (!dateTime.isValid) {
    console.warn("Invalid date provided to formatDateToLocalTimeZone:", date);
    return "Tanggal tidak valid";
  }

  const detectedTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zoneMap: { [key: string]: { name: string } } = {
    "Asia/Jakarta": { name: "WIB" },
    "Asia/Pontianak": { name: "WIB" },
    "Asia/Bangkok": { name: "WIB" },
    "Asia/Makassar": { name: "WITA" },
    "Asia/Jayapura": { name: "WIT" },
  };

  // Default ke WIB jika zona waktu tidak dikenali
  const { name: zoneName } = zoneMap[detectedTimeZone] || { name: "WIB" };

  let localDate: DateTime;
  if (typeof date === "string") {
    localDate = dateTime.setZone(detectedTimeZone);
  } else {
    localDate = dateTime;
  }

  // Daftar nama hari dalam bahasa Indonesia
  const dayNames = [
    "Senin", // luxon weekday: 1
    "Selasa", // 2
    "Rabu", // 3
    "Kamis", // 4
    "Jumat", // 5
    "Sabtu", // 6
    "Minggu", // 7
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

  const day = dayNames[localDate.weekday - 1];
  const dateNum = localDate.day;
  const month = monthNames[localDate.month - 1];
  const year = localDate.year;
  const hours = localDate.hour.toString().padStart(2, "0");
  const minutes = localDate.minute.toString().padStart(2, "0");

  const formattedDate = `${day}, ${dateNum} ${month} ${year} ${hours}:${minutes} ${zoneName}`;
  return formattedDate;
};


export const formatTimeForDisplay = (date: string | Date): string => {
  return formatDateToLocalTimeZone(date).split(" ")[4]; // Hanya mengembalikan bagian waktu (HH:MM)
}
