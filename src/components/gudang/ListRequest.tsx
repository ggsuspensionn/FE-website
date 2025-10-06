import { useEffect, useState } from "react";
import NavbarDashboard from "../fragments/NavbarDashboard";
import Swal from "sweetalert2";
import { decodeToken, getAuthToken, removeAuthToken } from "@/utils/auth";
import { useNavigate } from "react-router-dom";
import {
  getAllStockRequests,
  approveStockRequest,
  rejectStockRequest,
  updateStockRequest,
} from "@/utils/ggAPI";
import { StockRequest } from "@/types";
import { FaCheck, FaEdit, FaTimes } from "react-icons/fa";

const ListRequest = () => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [stockRequests, setStockRequests] = useState<StockRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuantity, setEditQuantity] = useState<string>("");

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigate("/auth/login", { replace: true });
      return;
    }
    const decoded = decodeToken(token);
    if (!decoded) {
      removeAuthToken();
      navigate("/auth/login", { replace: true });
      return;
    }
    setUserRole(decoded.role);
  }, [navigate]);

  const fetchStockRequests = async () => {
    setLoading(true);
    try {
      const data = await getAllStockRequests();
      setStockRequests(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Fetch Error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Gagal mengambil data stock requests.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userRole === "GUDANG") {
      fetchStockRequests();
    }
  }, [userRole]);

  const handleEdit = (request: StockRequest) => {
    setEditingId(request.id);
    setEditQuantity(request.qty_requested?.toString() || "1");
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditQuantity("");
  };

  const handleSaveQuantity = async (id: number) => {
    const quantity = parseInt(editQuantity, 10);
    if (isNaN(quantity) || quantity <= 0) {
      Swal.fire("Error", "Jumlah harus berupa angka lebih dari 0.", "error");
      return;
    }

    try {
      const response = await updateStockRequest(id, {
        qty_requested: quantity,
      });
      setStockRequests((prev) =>
        prev.map((req) => (req.id === id ? response.data : req))
      );
      Swal.fire("Berhasil", "Jumlah permintaan telah disimpan.", "success");
      handleCancel();
    } catch (error: any) {
      Swal.fire("Error", error.message || "Gagal menyimpan jumlah.", "error");
    }
  };

  const handleApprove = async (id: number) => {
    Swal.fire({
      title: "Anda yakin?",
      text: "Aksi ini akan menyetujui permintaan dan mengurangi stok gudang.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, setujui!",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await approveStockRequest(id);
          Swal.fire("Berhasil!", "Permintaan telah disetujui.", "success");
          fetchStockRequests();
        } catch (error: any) {
          Swal.fire(
            "Gagal!",
            error.message || "Gagal menyetujui permintaan.",
            "error"
          );
        }
      }
    });
  };

  const handleReject = async (id: number) => {
    Swal.fire({
      title: "Tolak Permintaan?",
      text: "Anda yakin ingin menolak permintaan stok ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, tolak!",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await rejectStockRequest(id);
          Swal.fire("Berhasil!", "Permintaan telah ditolak.", "success");
          fetchStockRequests();
        } catch (error: any) {
          Swal.fire(
            "Gagal!",
            error.message || "Gagal menolak permintaan.",
            "error"
          );
        }
      }
    });
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderContent = () => {
    if (loading) return <p className="text-center mt-8">Memuat data...</p>;
    if (userRole !== "GUDANG")
      return <p>Anda tidak memiliki akses ke halaman ini.</p>;
    if (stockRequests.length === 0)
      return (
        <p className="text-center mt-8">Tidak ada permintaan stok saat ini.</p>
      );

    return (
      <div>
        <h3 className="text-2xl mb-4 font-bold">Daftar Permintaan Stok</h3>
        <div className="overflow-x-auto shadow-md rounded-lg">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Gerai</th>
                <th className="p-3">Sparepart</th>
                <th className="p-3">Tanggal Request</th>
                <th className="p-3">Tanggal Selesai</th>
                <th className="p-3 text-center">Jumlah</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {stockRequests.map((request) => (
                <tr
                  key={request.id}
                  className="bg-white border-b hover:bg-gray-50"
                >
                  <td className="p-3 font-bold">{request.id}</td>
                  <td className="p-3">{request.gerai?.name || "N/A"}</td>
                  <td className="p-3">
                    <div className="font-semibold">
                      {request.warehouse_seal?.category}
                    </div>
                    <div>{request.warehouse_seal?.name}</div>
                  </td>
                  <td className="p-3">{formatDate(request.created_at)}</td>
                  <td className="p-3">
                    {formatDate(request.approved_at || request.rejected_at)}
                  </td>
                  <td className="p-3 text-center">
                    {editingId === request.id ? (
                      <input
                        type="number"
                        value={editQuantity}
                        onChange={(e) => setEditQuantity(e.target.value)}
                        className="w-20 text-center border rounded p-1"
                        autoFocus
                      />
                    ) : (
                      request.qty_requested || (
                        <span className="text-gray-400 italic">
                          Belum diisi
                        </span>
                      )
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${
                        request.status === "PENDING"
                          ? "bg-yellow-500"
                          : request.status === "APPROVED"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    >
                      {request.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    {request.status === "PENDING" && (
                      <div className="flex gap-2 justify-center">
                        {editingId === request.id ? (
                          <>
                            <button
                              onClick={() => handleSaveQuantity(request.id)}
                              className="text-green-600 hover:text-green-800"
                            >
                              <FaCheck />
                            </button>
                            <button
                              onClick={handleCancel}
                              className="text-red-600 hover:text-red-800"
                            >
                              <FaTimes />
                            </button>
                          </>
                        ) : (
                          <>
                            {(request.qty_requested ?? 0) > 0 ? (
                              <>
                                <button
                                  onClick={() => handleApprove(request.id)}
                                  className="bg-green-500 text-white px-3 py-1 text-xs rounded hover:bg-green-600"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleReject(request.id)}
                                  className="bg-red-500 text-white px-3 py-1 text-xs rounded hover:bg-red-600"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => handleEdit(request)}
                                className="bg-blue-500 text-white px-3 py-1 text-xs rounded hover:bg-blue-600 flex items-center gap-1"
                              >
                                <FaEdit /> Isi Qty
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div>
      <NavbarDashboard userRole={userRole} />
      <main className="container mx-auto mt-20 p-4">{renderContent()}</main>
    </div>
  );
};

export default ListRequest;
