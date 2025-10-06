import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthToken, decodeToken, removeAuthToken } from "@/utils/auth";
import {
  getWarehouseSeals,
  createWarehouseSeal,
  updateWarehouseSeal,
  deleteWarehouseSeal,
} from "@/utils/ggAPI";
import Swal from "sweetalert2";
import NavbarDashboard from "../fragments/NavbarDashboard";
import { FormData, WarehouseSeal } from "@/types";

const SparepartManagement = () => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [sparepart, setSparepart] = useState<WarehouseSeal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [formData, setFormData] = useState<FormData>({
    motor_id: 0,
    price: "",
    purchase_price: "",
    qty: 1,
    category: "",
    name: "",
    categoryLainnya: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua");

  const sparepartCategories: string[] = useMemo(() => {
    const categories = sparepart.reduce(
      (result: string[], item: WarehouseSeal) => {
        if (item.category && !result.includes(item.category)) {
          result.push(item.category);
        }
        return result;
      },
      []
    );
    return ["Semua", ...categories.sort((a, b) => a.localeCompare(b))];
  }, [sparepart]);

  useEffect(() => {
    const initializeUser = () => {
      const token = getAuthToken();
      if (!token) {
        showSwalWarning(
          "Login Diperlukan",
          "Silakan login terlebih dahulu.",
          "/auth/login"
        );
        return;
      }

      const decoded = decodeToken(token);
      if (!decoded) {
        removeAuthToken();
        showSwalWarning(
          "Token Tidak Valid",
          "Silakan login ulang.",
          "/auth/login"
        );
        return;
      }

      setUserRole(decoded.role);

      if (decoded.role !== "GUDANG") {
        showSwalWarning(
          "Akses Ditolak",
          "Halaman ini hanya untuk GUDANG.",
          "/dashboard"
        );
        return;
      }
    };

    initializeUser();
  }, [navigate]);

  useEffect(() => {
    if (userRole === "GUDANG") {
      fetchSeals();
    }
  }, [userRole]);

  const fetchSeals = async () => {
    setLoading(true);
    try {
      const data = await getWarehouseSeals();
      const sortedData = data.sort((a, b) =>
        a.category.localeCompare(b.category)
      );
      setSparepart(sortedData);
    } catch (error: any) {
      console.error("Error fetching sparepart:", error.message);
      Swal.fire("Error", "Gagal mengambil data sparepart.", "error");
    } finally {
      setLoading(false);
    }
  };

  const showSwalWarning = (title: string, text: string, redirectTo: string) => {
    Swal.fire({
      icon: "warning",
      title,
      text,
      timer: 1500,
      showConfirmButton: false,
    }).then(() => navigate(redirectTo, { replace: true }));
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "qty" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dataToSend = {
      ...formData,
      price: Number(String(formData.price).replace(/\./g, "")),
      purchase_price: Number(
        String(formData.purchase_price).replace(/\./g, "")
      ),
      category: (formData.category === "lainnya"
        ? formData.categoryLainnya
        : formData.category
      ).toUpperCase(),
    };

    try {
      if (editId) {
        await updateWarehouseSeal(editId, dataToSend);
        Swal.fire("Berhasil", "Sparepart berhasil diperbarui.", "success");
      } else {
        if (
          !dataToSend.price ||
          !dataToSend.qty ||
          !dataToSend.name ||
          !dataToSend.category
        ) {
          Swal.fire(
            "Error",
            "Semua field harus diisi untuk menambahkan sparepart.",
            "error"
          );
          return;
        }
        await createWarehouseSeal(dataToSend);
        Swal.fire("Berhasil", "Sparepart berhasil ditambahkan.", "success");
      }
      resetForm();
      fetchSeals();
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Gagal menyimpan sparepart.";
      Swal.fire("Error", message, "error");
    }
  };

  const handleEdit = (sparepart: WarehouseSeal) => {
    setEditId(sparepart.id);
    setFormData({
      motor_id: sparepart.motor?.id || 0,
      price: formatNumber(String(sparepart.price)),
      qty: sparepart.qty,
      category: sparepart.category,
      name: sparepart.name,
      categoryLainnya: "",
      purchase_price: formatNumber(String(sparepart.purchase_price)),
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: "Apakah Anda yakin ingin menghapus sparepart ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya",
      cancelButtonText: "Tidak",
    });

    if (result.isConfirmed) {
      try {
        await deleteWarehouseSeal(id);
        setSparepart((prev) => prev.filter((s) => s.id !== id));
        Swal.fire("Berhasil", "Sparepart berhasil dihapus.", "success");
      } catch (error) {
        console.error("Error deleting sparepart:", error);
        Swal.fire("Error", "Gagal menghapus sparepart.", "error");
      }
    }
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({
      motor_id: 0,
      price: "",
      qty: 1,
      category: "",
      name: "",
      categoryLainnya: "",
      purchase_price: "",
    });
    setIsModalOpen(false);
  };

  const formatNumber = (value: string): string => {
    const numericValue = String(value).replace(/\D/g, "");
    if (!numericValue) return "";
    return new Intl.NumberFormat("id-ID").format(Number(numericValue));
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const formattedValue = formatNumber(value);
    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
  };

  const filteredSpareparts = useMemo(() => {
    return sparepart
      .filter((item) => {
        if (filterCategory === "Semua") return true;
        return item.category === filterCategory;
      })
      .filter((item) => {
        const searchTermLower = searchTerm.toLowerCase();
        return (
          item.name.toLowerCase().includes(searchTermLower) ||
          item.category.toLowerCase().includes(searchTermLower)
        );
      });
  }, [sparepart, searchTerm, filterCategory]);

  if (!userRole) return null;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <NavbarDashboard userRole={userRole} />
      <main className="mt-20 px-6 flex-1 m-2">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center m-2">
          <h2 className="text-xl font-semibold text-gray-700 mt-4">
            Manajemen Sparepart
          </h2>
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 w-full sm:w-auto"
          >
            Tambah Sparepart
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 my-4 p-4 bg-white rounded-lg shadow-md">
          <div className="w-full sm:w-1/2">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Pencarian:
            </label>
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau kategori..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-1/8 p-2 border rounded"
            />
          </div>

          <div className="w-full sm:w-1/2">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Filter Kategori:
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full p-2 border rounded"
            >
              {sparepartCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-xl text-gray-600">Memuat data...</p>
        ) : filteredSpareparts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full mt-6 bg-white rounded-lg shadow-md border-collapse">
              <thead>
                <tr className="bg-gray-200">
                  <th className="p-3 border-b">NO</th>
                  <th className="p-3 border-b">Kategori</th>
                  <th className="p-3 border-b">Nama Sparepart</th>
                  <th className="p-3 border-b">Harga Beli</th>
                  <th className="p-3 border-b">Harga Jual @pcs</th>
                  <th className="p-3 border-b">Jumlah</th>
                  <th className="p-3 border-b">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredSpareparts.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50 text-center">
                    <td className="p-3 border-b">{index + 1}</td>
                    <td className="p-3 border-b">
                      {item.category.toUpperCase()}
                    </td>
                    <td className="p-3 border-b">{item.name.toUpperCase()}</td>
                    <td className="p-3 border-b">
                      Rp {item.purchase_price.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3 border-b">
                      Rp {item.price.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3 border-b">{item.qty}</td>
                    <td className="p-3 border-b">
                      <button
                        onClick={() => handleEdit(item)}
                        className="bg-yellow-500 text-white px-2 py-1 rounded mr-2 hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-6 text-gray-600 text-center">
            Tidak ada data sparepart yang cocok dengan pencarian Anda.
          </p>
        )}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {editId ? "Edit Sparepart" : "Tambah Sparepart"}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700">
                    Kategori Sparepart
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    {sparepartCategories
                      .filter((c) => c !== "Semua")
                      .map((category, index) => (
                        <option key={index} value={category}>
                          {category}
                        </option>
                      ))}
                    <option value="lainnya">Lainnya...</option>
                  </select>
                  {formData.category === "lainnya" && (
                    <input
                      type="text"
                      name="categoryLainnya"
                      placeholder="Masukkan kategori baru"
                      value={formData.categoryLainnya}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded mt-3"
                      required
                    />
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700">Nama Sparepart</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    placeholder="Nama Sparepart"
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700">Harga Beli</label>
                  <input
                    name="purchase_price"
                    onChange={handlePriceChange}
                    placeholder="0"
                    className="w-full p-2 border rounded"
                    required
                    value={formData.purchase_price}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700">Harga Jual</label>
                  <input
                    name="price"
                    onChange={handlePriceChange}
                    placeholder="0"
                    className="w-full p-2 border rounded"
                    required
                    value={formData.price}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700">Jumlah</label>
                  <input
                    type="number"
                    name="qty"
                    value={formData.qty}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    min="1"
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-gray-500 text-white px-4 py-2 rounded mr-2 hover:bg-gray-600"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SparepartManagement;
