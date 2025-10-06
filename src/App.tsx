import { createHashRouter, RouterProvider } from "react-router-dom";
import Home from "./Home";
import AntrianPage from "./components/pages/AntrianPage";
import AntrianSemuaGerai from "./components/pages/AntrianSemuaGerai";
import Nusantara from "./components/pages/Nusantara";
import Sample from "./components/pages/Sample";
import KlaimGaransi from "./components/pages/KlaimGaransi";
import Login from "./components/auth/login";
import ProtectedRoute from "./components/ProtectedRoute";
import Antrian from "./components/admin/antrian";
import LayoutManager from "./components/manager/antrian";
import DashboardAdmin from "./components/admin";
import DashboardCEO from "./components/manager";
import ListRequest from "./components/gudang/ListRequest";
import SealManagement from "./components/gudang/SparepartManagement";
import DashboardGudang from "./components/gudang";
import FinanceCEO from "./components/manager/finance";
import AllGeraiSpareparts from "./components/cservices/spareparts";
import AntrianCS from "./components/cservices/antrian";
import AddRole from "./components/pages/AddRole";
import Customer from "./components/layouts/Customer";
import CustomerProfileForm from "./components/pages/CustomerProfileForm";
import ImageUploader from "./components/pages/ImageUpload";
import Stock from "./components/gudang/Stock";
import { useEffect, useState } from "react";
import { RealtimeChannel } from "@supabase/supabase-js";
import { getChannel } from "./utils/ggAPI";
import { supabase } from "./utils/realtime";
import SparepartAdmin from "./components/admin/sparepart";
import Notifikasi from "./components/admin/notifikasi";
import { decodeToken, getAuthToken } from "./utils/auth";
import { useDispatch } from "react-redux";
import { fetchSparepartNotifications } from "./slice/notifSparepartAlmostOutStockSlice";
import Pengeluaran from "./components/admin/pengeluaran";
import Dashboard from "./components/finance/Dashboard";

const router = createHashRouter([
  {
    path: "/",
    element: <Sample />,
  },
  {
    path: "/menu",
    element: <Home />,
  },
  {
    path: "/image",
    element: <ImageUploader />,
  },
  {
    path: "/add-role",
    element: <AddRole />,
  },
  {
    path: "/customer",
    element: <Customer />,
  },
  {
    path: "/ceo/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["CEO"]}>
        <DashboardCEO />
      </ProtectedRoute>
    ),
  },
  {
    path: "/ceo/finance",
    element: (
      <ProtectedRoute allowedRoles={["CEO"]}>
        <FinanceCEO />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <DashboardAdmin />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/antrian",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <Antrian />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/notifikasi",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <Notifikasi />
      </ProtectedRoute>
    ),
  },
  {
    path: "/ceo/antrian",
    element: (
      <ProtectedRoute allowedRoles={["CEO"]}>
        <LayoutManager />
      </ProtectedRoute>
    ),
  },
  {
    path: "/purchasing/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["GUDANG"]}>
        <DashboardGudang />
      </ProtectedRoute>
    ),
  },
  {
    path: "/purchasing/request",
    element: (
      <ProtectedRoute allowedRoles={["GUDANG"]}>
        <ListRequest />
      </ProtectedRoute>
    ),
  },
  {
    path: "/purchasing/stock",
    element: (
      <ProtectedRoute allowedRoles={["GUDANG"]}>
        <Stock />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/pengeluaran",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <Pengeluaran />
      </ProtectedRoute>
    ),
  },
  // {
  //   path: "/admin/form-customer",
  //   element: (
  //     <ProtectedRoute allowedRoles={["ADMIN"]}>
  //       <FormCustomer />
  //     </ProtectedRoute>
  //   ),
  // },
  {
    path: "/purchasing/sparepart",
    element: (
      <ProtectedRoute allowedRoles={["GUDANG"]}>
        <SealManagement />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/sparepart",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <SparepartAdmin />
      </ProtectedRoute>
    ),
  },
  {
    path: "/cs/antrian",
    element: (
      <ProtectedRoute allowedRoles={["CS"]}>
        <AntrianCS />
      </ProtectedRoute>
    ),
  },
  {
    path: "/cs/sparepart",
    element: (
      <ProtectedRoute allowedRoles={["CS"]}>
        <AllGeraiSpareparts />
      </ProtectedRoute>
    ),
  },
  {
    path: "/ceo/sparepart",
    element: (
      <ProtectedRoute allowedRoles={["CEO"]}>
        <AllGeraiSpareparts />
      </ProtectedRoute>
    ),
  },
  {
    path: "/finance/index",
    element: (
      <ProtectedRoute allowedRoles={["FINANCE"]}>
        <Dashboard></Dashboard>
      </ProtectedRoute>
    ),
  },
  {
    path: "/ceo/sparepart",
    element: (
      <ProtectedRoute allowedRoles={["CEO"]}>
        <AllGeraiSpareparts />
      </ProtectedRoute>
    ),
  },
  {
    path: "/auth/login",
    element: <Login />,
  },
  {
    path: "/antrian",
    element: <AntrianSemuaGerai />,
  },
  {
    path: "/antrian/:gerai",
    element: <AntrianPage />,
  },
  {
    path: "/nusantara",
    element: <Nusantara />,
  },
  {
    path: "/customer-form",
    element: <CustomerProfileForm />,
  },
  {
    path: "/admin/cek-garansi",
    element: <KlaimGaransi />,
  },
]);
const App = () => {
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);
  const [status, setStatus] = useState("");
  const currentRoute = router.state.location.pathname;
  const authorizedRoutes = [
    "/admin",
    "/ceo",
    "/purchasing",
    "/cs",
    "/antrian",
    "klaim_garansi",
  ];
  const dispatch = useDispatch();
  const handleFetchNotifications = (userToken: any) => {
    dispatch(fetchSparepartNotifications(userToken));
  };

  useEffect(() => {
    if (currentRoute.includes("/admin/")) {
      let userToken: any = getAuthToken();
      userToken = decodeToken(userToken);
      handleFetchNotifications(userToken);
    }
    if (!authorizedRoutes.find((route) => currentRoute.includes(route))) return;
    const newChannel = getChannel();
    setChannel(newChannel);
    newChannel
      .on("broadcast", { event: "queue" }, (payload: any) => {
        payload &&
          (currentRoute.includes("/antrian/") ||
            currentRoute.includes("/cs/antrian")) &&
          window.location.reload();
      })
      .on("broadcast", { event: "sparepart_queue" }, (payload: any) => {
        payload &&
          currentRoute.includes("/antrian/") &&
          window.location.reload();
      })
      .on("broadcast", { event: "sparepart_purchasing" }, (payload: any) => {
        payload &&
          currentRoute.includes("/purchasing") &&
          !currentRoute.includes("/purchasing/sparepart") &&
          window.location.reload();
      })
      .on(
        "presence",
        { event: "join" },
        () => {
          console.log("User joined");
        }
      )
      .on(
        "presence",
        { event: "leave" },
        () => {
          console.log("User left");
        }
      )
      .on(
        "system",
        { event: "connection_state_change" },
        ({ old, new: newState }: { old: string; new: string }) => {
          console.log(`Connection state changed from ${old} to ${newState}`);
          setStatus(newState);
        }
      );

    newChannel.subscribe((status: string) => {
      if (status === "SUBSCRIBED") {
        newChannel.track({
          online_at: new Date().toISOString(),
        });
      }
    });

    return () => {
      if (newChannel) {
        supabase.removeChannel(newChannel);
      }
    };
  }, []);

  useEffect(() => {
    if (channel && status === "SUBSCRIBED") {
      channel.track({
        online_at: new Date().toISOString(),
      });
    }
  }, [channel, status]);
  return <RouterProvider router={router} />;
};

export default App;
