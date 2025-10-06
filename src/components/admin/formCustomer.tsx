// import { useNavigate } from "react-router-dom";
// import NavbarDashboard from "../fragments/NavbarDashboard";
// import { useEffect, useState } from "react";
// import { decodeToken, getAuthToken, removeAuthToken } from "@/utils/auth";
// import Swal from "sweetalert2";
// import { Label } from "../ui/label";
// import { Input } from "../ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectLabel,
//   SelectTrigger,
//   SelectValue,
// } from "../ui/select";
// import { Button } from "../ui/button";

// // Tipe untuk layanan dengan harga
// interface LayananOption {
//   label: string;
//   harga: number;
// }

// export default function FormCustomer() {
//   const navigate = useNavigate();
//   const [userGeraiId, setUserGeraiId] = useState<number | null>(null);
//   const [userGeraiName, setUserGeraiName] = useState<string>("");
//   const [userRole, setUserRole] = useState<string | null>(null);

//   const [selectedType, setSelectedType] = useState<string | null>(null);
//   const [layananOptions, setLayananOptions] = useState<LayananOption[]>([]);
//   const [showShockOnly, setShowShockOnly] = useState(true);
//   const [claimOptions, setClaimOptions] = useState<string[]>([]);
//   const [totalHarga, setTotalHarga] = useState<number>(0);

//   // Suspensi multiple
//   const [selectedSuspensi, setSelectedSuspensi] = useState<LayananOption[]>([]);
//   const [selectedLayanan, setSelectedLayanan] = useState<LayananOption | null>(
//     null
//   );
//   const [selectedLayananKomstir, setSelectedLayananKomstir] =
//     useState<LayananOption | null>(null);

//   const token = getAuthToken();

//   if (!token) {
//     Swal.fire({
//       icon: "warning",
//       title: "Login Diperlukan",
//       text: "Silakan login terlebih dahulu.",
//       timer: 1500,
//       showConfirmButton: false,
//     }).then(() => {
//       navigate("/auth/login", { replace: true });
//     });
//     return null;
//   }

//   const decoded = decodeToken(token);

//   useEffect(() => {
//     if (!decoded) {
//       removeAuthToken();
//       Swal.fire({
//         icon: "error",
//         title: "Token Tidak Valid",
//         text: "Silakan login ulang.",
//         timer: 1500,
//         showConfirmButton: false,
//       }).then(() => {
//         navigate("/auth/login", { replace: true });
//       });
//       return;
//     }

//     setUserRole(decoded.role);
//     setUserGeraiId(decoded.geraiId);
//     setUserGeraiName(decoded.gerai.name);
//   }, [navigate]);

//   // Daftar layanan dengan harga
//   const layananSuspensi: LayananOption[] = [
//     { label: "Rebound Depan STD", harga: 200000 },
//     { label: "Downsize Depan STD", harga: 250000 },
//     { label: "Maintenance Depan STD", harga: 300000 },
//     { label: "Paket Rebound & Downsize Depan USD", harga: 500000 },
//   ];

//   const layananKomstir: LayananOption[] = [
//     { label: "Ganti Komstir Depan", harga: 150000 },
//   ];

//   // Reset saat ganti type
//   useEffect(() => {
//     setSelectedLayanan(null);
//     setSelectedLayananKomstir(null);
//     setSelectedSuspensi([]);
//     setTotalHarga(0);

//     if (selectedType === "suspensi") {
//       setLayananOptions(layananSuspensi);
//       setShowShockOnly(true);
//       setClaimOptions(["Garansi Suspensi 1 Bulan", "Tanpa Garansi"]);
//     } else if (selectedType === "komstir") {
//       setLayananOptions(layananKomstir);
//       setShowShockOnly(false);
//       setClaimOptions(["Garansi Komstir 1 Minggu", "Tanpa Garansi"]);
//     } else if (selectedType === "komstir_suspensi") {
//       setLayananOptions([]);
//       setShowShockOnly(false);
//       setClaimOptions([
//         "Garansi Komstir 1 Minggu",
//         "Garansi Suspensi 1 Bulan",
//         "Tanpa Garansi",
//       ]);
//     } else {
//       setLayananOptions([]);
//       setClaimOptions([]);
//     }
//   }, [selectedType]);

//   // Hitung total harga
//   useEffect(() => {
//     if (selectedType === "suspensi") {
//       const total = selectedSuspensi.reduce((acc, item) => acc + item.harga, 0);
//       setTotalHarga(total);
//     } else if (selectedType === "komstir" && selectedLayanan) {
//       setTotalHarga(selectedLayanan.harga);
//     } else if (selectedType === "komstir_suspensi") {
//       const total =
//         (selectedLayananKomstir?.harga || 0) +
//         selectedSuspensi.reduce((acc, item) => acc + item.harga, 0);
//       setTotalHarga(total);
//     } else {
//       setTotalHarga(0);
//     }
//   }, [selectedType, selectedLayanan, selectedLayananKomstir, selectedSuspensi]);

//   // handler pilih suspensi multiple
//   const handleSelectSuspensi = (val: string) => {
//     const opt = layananSuspensi.find((o) => o.label === val);
//     if (!opt) return;

//     // toggle (biar bisa pilih lebih dari satu, dan batalin kalau pilih lagi)
//     setSelectedSuspensi((prev) => {
//       if (prev.some((item) => item.label === opt.label)) {
//         return prev.filter((item) => item.label !== opt.label);
//       } else {
//         return [...prev, opt];
//       }
//     });
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col">
//       <NavbarDashboard userRole={userRole} />
//       <div className="container mx-auto mt-10 flex flex-col gap-6 p-4 pt-12 z-10 relative">
//         <h1 className="font-bold text-2xl mb-6 text-center">Customer Form</h1>

//         <form className="w-full">
//           <div className="grid grid-cols-12 gap-6">
//             <div className="col-span-12 lg:col-span-8 lg:col-start-3 space-y-8">
//               {/* Input Identitas */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                 <div className="grid w-full gap-2">
//                   <Label htmlFor="name">Nama</Label>
//                   <Input type="text" id="name" placeholder="Nama" />
//                 </div>
//                 <div className="grid w-full gap-2">
//                   <Label htmlFor="plat">Plat Motor</Label>
//                   <Input type="text" id="plat" placeholder="Plat Motor" />
//                 </div>
//                 <div className="grid w-full gap-2">
//                   <Label htmlFor="nowhatsapp">No WhatsApp</Label>
//                   <div className="flex items-center">
//                     <span className="px-3 py-2 bg-gray-100 border border-r-0 border-gray-300 rounded-l-md text-sm">
//                       +62
//                     </span>
//                     <Input
//                       id="nowhatsapp"
//                       type="number"
//                       placeholder="81234567890"
//                       className="rounded-l-none"
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Motor & Jenis */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                 <div className="grid w-full gap-2">
//                   <Label htmlFor="motor">Pilih Motor</Label>
//                   <Select>
//                     <SelectTrigger className="w-full">
//                       <SelectValue placeholder="Pilih Motor" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectGroup>
//                         <SelectItem value="vario">Honda Vario 125</SelectItem>
//                         <SelectItem value="nmax">Yamaha Nmax</SelectItem>
//                         <SelectItem value="pcx">Honda PCX</SelectItem>
//                         <SelectItem value="supra">Supra 125</SelectItem>
//                       </SelectGroup>
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div className="grid w-full gap-2">
//                   <Label htmlFor="jenis-motor">Jenis Motor</Label>
//                   <Input
//                     id="jenis-motor"
//                     type="text"
//                     value="Bebek / Matic"
//                     readOnly
//                     className="bg-gray-100 cursor-not-allowed"
//                   />
//                 </div>
//                 <div className="grid w-full gap-2">
//                   <Label>Pilih Jenis</Label>
//                   <Select onValueChange={(val) => setSelectedType(val)}>
//                     <SelectTrigger className="w-full">
//                       <SelectValue placeholder="Pilih Type Service" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="suspensi">Suspensi</SelectItem>
//                       <SelectItem value="komstir">Komstir</SelectItem>
//                       <SelectItem value="komstir_suspensi">
//                         Komstir + Suspensi
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               {/* Layanan */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
//                 {/* Suspensi */}
//                 {selectedType === "suspensi" && (
//                   <div className="grid w-full gap-2">
//                     <Label>
//                       Pilih Layanan Suspensi (bisa pilih lebih dari 1)
//                     </Label>
//                     <Select onValueChange={handleSelectSuspensi}>
//                       <SelectTrigger className="w-full">
//                         <SelectValue placeholder="Pilih Layanan" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {layananSuspensi.map((item, idx) => (
//                           <SelectItem key={idx} value={item.label}>
//                             {item.label} - Rp{" "}
//                             {item.harga.toLocaleString("id-ID")}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                     {/* Tampilkan yang terpilih */}
//                     {selectedSuspensi.length > 0 && (
//                       <ul className="text-sm mt-2">
//                         {selectedSuspensi.map((item, idx) => (
//                           <li key={idx}>
//                             ✅ {item.label} - Rp{" "}
//                             {item.harga.toLocaleString("id-ID")}
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </div>
//                 )}

//                 {/* Komstir */}
//                 {selectedType === "komstir" && (
//                   <div className="grid w-full gap-2">
//                     <Label>Pilih Layanan Komstir</Label>
//                     <Select
//                       onValueChange={(val) => {
//                         const opt = layananKomstir.find((o) => o.label === val);
//                         setSelectedLayanan(opt || null);
//                       }}
//                     >
//                       <SelectTrigger className="w-full">
//                         <SelectValue placeholder="Pilih Layanan Komstir" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {layananKomstir.map((item, idx) => (
//                           <SelectItem key={idx} value={item.label}>
//                             {item.label} - Rp{" "}
//                             {item.harga.toLocaleString("id-ID")}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </div>
//                 )}

//                 {/* Komstir + Suspensi */}
//                 {selectedType === "komstir_suspensi" && (
//                   <>
//                     <div className="grid w-full gap-2">
//                       <Label>Layanan Komstir</Label>
//                       <Select
//                         onValueChange={(val) => {
//                           const opt = layananKomstir.find(
//                             (o) => o.label === val
//                           );
//                           setSelectedLayananKomstir(opt || null);
//                         }}
//                       >
//                         <SelectTrigger className="w-full">
//                           <SelectValue placeholder="Pilih Layanan Komstir" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           {layananKomstir.map((item, idx) => (
//                             <SelectItem key={idx} value={item.label}>
//                               {item.label} - Rp{" "}
//                               {item.harga.toLocaleString("id-ID")}
//                             </SelectItem>
//                           ))}
//                         </SelectContent>
//                       </Select>
//                     </div>

//                     <div className="grid w-full gap-2">
//                       <Label>Layanan Suspensi (bisa pilih lebih dari 1)</Label>
//                       <Select onValueChange={handleSelectSuspensi}>
//                         <SelectTrigger className="w-full">
//                           <SelectValue placeholder="Pilih Layanan Suspensi" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           {layananSuspensi.map((item, idx) => (
//                             <SelectItem key={idx} value={item.label}>
//                               {item.label} - Rp{" "}
//                               {item.harga.toLocaleString("id-ID")}
//                             </SelectItem>
//                           ))}
//                         </SelectContent>
//                       </Select>
//                       {selectedSuspensi.length > 0 && (
//                         <ul className="text-sm mt-2">
//                           {selectedSuspensi.map((item, idx) => (
//                             <li key={idx}>
//                               ✅ {item.label} - Rp{" "}
//                               {item.harga.toLocaleString("id-ID")}
//                             </li>
//                           ))}
//                         </ul>
//                       )}
//                     </div>
//                   </>
//                 )}

//                 {/* Total Harga */}
//                 <div className="grid w-full gap-2">
//                   <Label>Total Harga</Label>
//                   <div className="flex items-center">
//                     <span className="px-3 py-2 bg-gray-100 border border-r-0 border-gray-300 rounded-l-md text-sm">
//                       Rp.
//                     </span>
//                     <Input
//                       type="text"
//                       value={totalHarga.toLocaleString("id-ID")}
//                       readOnly
//                       className="rounded-l-none bg-gray-100 cursor-not-allowed"
//                     />
//                   </div>
//                 </div>

//                 {/* Shock Only */}
//                 {showShockOnly && (
//                   <div className="grid w-full gap-2">
//                     <Label htmlFor="shock_only">Shock Only?</Label>
//                     <Select>
//                       <SelectTrigger className="w-full">
//                         <SelectValue placeholder="Pilih" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         <SelectItem value="iya">Iya</SelectItem>
//                         <SelectItem value="tidak">Tidak</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   </div>
//                 )}
//               </div>

//               {/* Informasi Tambahan */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                 <div className="grid w-full gap-2">
//                   <Label>Sudah Chat Admin?</Label>
//                   <Select>
//                     <SelectTrigger className="w-full">
//                       <SelectValue placeholder="Pilih" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="sudah">Sudah Chat</SelectItem>
//                       <SelectItem value="langsung">Datang Langsung</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div className="grid w-full gap-2">
//                   <Label>Sumber Informasi</Label>
//                   <Select>
//                     <SelectTrigger className="w-full">
//                       <SelectValue placeholder="Pilih" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="instagram">Instagram</SelectItem>
//                       <SelectItem value="tiktok">Tiktok</SelectItem>
//                       <SelectItem value="youtube">Youtube</SelectItem>
//                       <SelectItem value="facebook">Facebook</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div className="grid w-full gap-2">
//                   <Label>Claim Garansi</Label>
//                   <Select>
//                     <SelectTrigger className="w-full">
//                       <SelectValue placeholder="Pilih" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {claimOptions.map((item, idx) => (
//                         <SelectItem key={idx} value={item}>
//                           {item}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               {/* Actions */}
//               <div className="flex flex-col sm:flex-row gap-4">
//                 <Button className="w-full sm:w-auto" type="submit">
//                   Simpan
//                 </Button>
//                 <Button
//                   className="w-full sm:w-auto"
//                   variant="outline"
//                   type="button"
//                   onClick={() => navigate(-1)}
//                 >
//                   Batal
//                 </Button>
//               </div>
//             </div>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
