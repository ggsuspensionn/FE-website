import { useState } from "react";
import {
  LayoutDashboard,
  Wallet,
  List,
  PackageCheck,
  Bell,
  FileArchive,
} from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { removeAuthToken } from "@/utils/auth";
import Swal from "sweetalert2";
import { IoIosLogOut } from "react-icons/io";
import { RiStockLine } from "react-icons/ri";
import { BsCart } from "react-icons/bs";
import { useSelector } from "react-redux";
import { RootState } from "@/store";

interface NavbarProps {
  userRole: string | null;
}

export default function NavbarDashboard({ userRole }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const notifSparepartAlmostOutStock = useSelector(
    (state: RootState) => state.notifSparepartAlmostOutStock
  );

  const handleLogout = () => {
    Swal.fire({
      icon: "success",
      title: "Logged Out",
      text: "Anda telah berhasil logout.",
      timer: 1500,
      showConfirmButton: false,
    }).then(() => {
      removeAuthToken();
      navigate("/auth/login", { replace: true });
    });
  };

  // Definisikan menu berdasarkan role
  const menuItemsByRole: any = {
    admin: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard className="h-4 w-4" />,
        path: "/admin/dashboard",
      },
      {
        name: "Antrian",
        icon: <List className="h-4 w-4" />,
        path: "/admin/antrian",
      },
      {
        name: "Spareparts",
        icon: <BsCart className="h-4 w-4" />,
        path: "/admin/sparepart",
      },
      {
        name: "Pengeluaran",
        icon: <Wallet className="h-4 w-4" />,
        path: "/admin/pengeluaran",
      },
      {
        name: "Notifikasi",
        icon: <Bell className="h-4 w-4" />,
        path: "/admin/notifikasi",
        notif: notifSparepartAlmostOutStock.value.length,
      },
      {
        name: "Cek Garansi",
        icon: <FileArchive className="h-4 w-4" />,
        path: "/admin/cek-garansi",
      },
    ],
    gudang: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard className="h-4 w-4" />,
        path: "/purchasing/dashboard",
      },
      {
        name: "Request",
        icon: <List className="h-4 w-4" />,
        path: "/purchasing/request",
      },
      {
        name: "Item",
        icon: <PackageCheck className="h-4 w-4" />,
        path: "/purchasing/sparepart",
      },
      {
        name: "Stok Gerai",
        icon: <RiStockLine className="h-4 w-4" />,
        path: "/purchasing/stock",
      },
    ],
    ceo: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard className="h-4 w-4" />,
        path: "/ceo/dashboard",
      },
      {
        name: "Antrian",
        icon: <List className="h-4 w-4" />,
        path: "/ceo/antrian",
      },
      {
        name: "Pengeluaran",
        icon: <Wallet className="h-4 w-4" />,
        path: "/ceo/finance",
      },
      {
        name: "Spareparts",
        icon: <PackageCheck className="h-4 w-4" />,
        path: "/ceo/sparepart",
      },
    ],
    cs: [
      {
        name: "Antrian",
        icon: <List className="h-4 w-4" />,
        path: "/cs/antrian",
      },
      {
        name: "Spareparts",
        icon: <PackageCheck className="h-4 w-4" />,
        path: "/cs/sparepart",
      },
    ],
  };

  // Normalisasi userRole ke huruf kecil agar case-insensitive
  const normalizedRole =
    userRole?.toLowerCase() as keyof typeof menuItemsByRole;
  const menuItems =
    normalizedRole && menuItemsByRole[normalizedRole]
      ? menuItemsByRole[normalizedRole]
      : [];

  return (
    <header className="bg-orange-500 border-b px-6 py-3 md:py-4 fixed top-0 left-0 w-full z-50">
      <div className="container mx-auto flex items-center justify-between">
        <a className="flex items-center text-white font-medium">
          <img
            src="./LOGO%20REMAKE.png"
            className="w-10 h-10 md:w-12 md:h-12 shadow-lg rounded-full border-2"
            alt="Logo"
          />
          <span className="ml-4 text-base md:text-lg font-bold">
            Dashboard{" "}
            {userRole === "ADMIN"
              ? "GERAI"
              : userRole == "CS"
              ? "ADMIN"
              : userRole || "Loading..."}
          </span>
        </a>

        <div className="lg:hidden">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-white focus:outline-none"
          >
            {isMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        <nav
          className={`${
            isMenuOpen ? "block" : "hidden"
          } lg:flex flex-col lg:flex-row lg:items-center lg:space-x-4 absolute lg:relative top-full left-0 w-full lg:w-auto bg-orange-500 lg:bg-transparent shadow-lg lg:shadow-none transition-all duration-300`}
        >
          {menuItems.length > 0 ? (
            menuItems.map((item: any) => (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-2 p-3 text-white transition md:text-base ${
                  location.pathname === item.path
                    ? "bg-orange-600 rounded-md shadow-sm"
                    : "hover:bg-orange-600"
                }`}
              >
                <span className="relative">
                  {item.notif > 0 && (
                    <span className="absolute text-sm -top-4 -right-2 bg-red-500 rounded-full w-4 h-4 text-center font-semibold flex justify-center items-center p-2">
                      {item.notif > 0 ? item.notif : ""}
                    </span>
                  )}
                  <span>{item.icon}</span>
                </span>
                <span>{item.name}</span>
              </Link>
            ))
          ) : (
            <span className="p-3 text-white">No menu available</span>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 p-3 text-white hover:bg-orange-600 transition md:text-base"
          >
            <IoIosLogOut />
          </button>
        </nav>
      </div>
    </header>
  );
}
