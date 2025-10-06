import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAntrianCustomer } from "@/utils/ggAPI";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import NavbarDashboard from "../fragments/NavbarDashboard";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Bell, Calendar, Loader, Settings, Activity } from "lucide-react";
import { FaMotorcycle, FaUserAlt, FaClock } from "react-icons/fa";
import { BsTools } from "react-icons/bs";
import { MdWarning } from "react-icons/md";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function getFormattedDate(date: Date): string {
  const day = ("0" + date.getDate()).slice(-2);
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const year = date.getFullYear().toString().slice(-2);
  return `${day}-${month}-${year}`;
}

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [userGeraiId, setUserGeraiId] = useState<number | null>(null);
  const [userGeraiName, setUserGeraiName] = useState<string>("");
  const [stats, setStats] = useState({
    total: 0,
    progress: 0,
    finished: 0,
    cancelled: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const notifSparepartAlmostOutStock = useSelector(
    (state: RootState) => state.notifSparepartAlmostOutStock.value
  );
  const [userRole, setUserRole] = useState<string | null>(null);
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
      }).then(() => {
        navigate("/auth/login", { replace: true });
      });
      return;
    }

    setUserRole(decoded.role);
    setUserGeraiId(decoded.geraiId);
    setUserGeraiName(decoded.gerai.name);
  }, [navigate]);

  const fetchStats = async () => {
    if (!userGeraiId || !userGeraiName) return;

    try {
      setIsLoading(true);
      const response = await getAntrianCustomer();
      const today = getFormattedDate(new Date());

      const filteredData = response.filter((item: any) => {
        const itemDate = item.created_at
          .substring(2, 10)
          .split("-")
          .reverse()
          .join("-");
        return item.gerai === userGeraiName && itemDate === today;
      });

      const total = filteredData.length;
      const progress = filteredData.filter(
        (item: any) => item.status === "PROGRESS"
      ).length;
      const finished = filteredData.filter(
        (item: any) => item.status === "FINISH"
      ).length;
      const cancelled = filteredData.filter(
        (item: any) => item.status === "CANCEL"
      ).length;

      setStats({ total, progress, finished, cancelled });
    } catch (error) {
      console.error("Error fetching stats:", error);
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Data",
        text: "Terjadi kesalahan saat memuat statistik.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userGeraiId && userGeraiName) {
      fetchStats();
    }
  }, [userGeraiId, userGeraiName]);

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
            DASHBOARD{" "}
            <span className="bg-yellow-500 text-black px-2 py-1 rounded mx-1 shadow-inner">
              {userGeraiName}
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

        <div className="bg-black bg-opacity-80 rounded-lg shadow-xl p-6 border-l-4 border-yellow-500 relative overflow-hidden mb-6">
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

          {/* Gerai header */}
          <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-600 to-yellow-500 rounded-lg p-3 shadow-lg">
            <div className="bg-black rounded-full p-2">
              <FaUserAlt className="text-yellow-500" size={20} />
            </div>
            <h2 className="text-xl tablet:text-2xl font-bold text-black">
              Gerai: {userGeraiName}
            </h2>
            <div className="bg-black rounded-full p-2">
              <Activity className="text-orange-500" size={20} />
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 rounded-lg shadow-lg border border-blue-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Total Antrian
                  </h3>
                  <p className="text-2xl font-bold text-blue-200">
                    {isLoading ? "Memuat..." : stats.total}
                  </p>
                </div>
                <FaUserAlt className="text-blue-200" size={24} />
              </div>
            </div>

            <div className="bg-gradient-to-r from-orange-600 to-orange-700 p-4 rounded-lg shadow-lg border border-orange-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Dalam Progres
                  </h3>
                  <p className="text-2xl font-bold text-orange-200">
                    {isLoading ? "Memuat..." : stats.progress}
                  </p>
                </div>
                <FaClock className="text-orange-200" size={24} />
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 rounded-lg shadow-lg border border-green-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">Selesai</h3>
                  <p className="text-2xl font-bold text-green-200">
                    {isLoading ? "Memuat..." : stats.finished}
                  </p>
                </div>
                <Activity className="text-green-200" size={24} />
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-600 to-red-700 p-4 rounded-lg shadow-lg border border-red-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Dibatalkan
                  </h3>
                  <p className="text-2xl font-bold text-red-200">
                    {isLoading ? "Memuat..." : stats.cancelled}
                  </p>
                </div>
                <BsTools className="text-red-200" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        {notifSparepartAlmostOutStock ? (
          <Card className="bg-black bg-opacity-80 border-l-4 border-yellow-500 text-white">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Bell className="text-yellow-500" />
                  Notifikasi Sparepart ({notifSparepartAlmostOutStock.length})
                </span>
                <Calendar className="w-5 h-5 text-yellow-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {notifSparepartAlmostOutStock.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">
                    Tidak ada notifikasi dan informasi apapun
                  </p>
                </div>
              ) : (
                <div className="p-4 border-l-4 border-red-500 bg-red-900 bg-opacity-50 rounded-lg mb-2">
                  <p className="flex items-center gap-2 font-semibold text-red-300 mb-3">
                    <MdWarning className="w-5 h-5 text-red-400" />
                    Ada {notifSparepartAlmostOutStock.length} sparepart yang
                    stok nya mau habis nih!
                  </p>
                  <div className="space-y-2">
                    {notifSparepartAlmostOutStock.map((notif, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-white"
                      >
                        <span className="bg-yellow-500 text-black px-2 py-1 rounded text-sm font-bold">
                          {index + 1}
                        </span>
                        <span className="flex-1">{notif.name}</span>
                        <span className="bg-red-600 text-white px-3 py-1 rounded font-bold">
                          {notif.qty} pcs
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-black bg-opacity-80 border-l-4 border-yellow-500 text-white">
            <CardHeader>
              <div className="flex gap-2 items-center">
                <Loader className="animate-spin text-yellow-500" />
                <span>Memuat! Tunggu sebentar</span>
              </div>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
}
