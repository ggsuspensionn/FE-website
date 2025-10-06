import { Sparepart } from "@/types";
import { getWarehouseSeals } from "@/utils/ggAPI";
import { getSealsByGeraiId } from "@/utils/ggsAPI";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Define the initial state using that type
interface InitialState {
  stock: Sparepart[];
  loading: boolean;
  error: string | null;
}

const initialState: InitialState = {
  stock: [],
  loading: false,
  error: null,
};

// Create async thunk for fetching sparepart notifications
export const fetchDataPurchasingPage: any = createAsyncThunk(
  "sparepartPurchasingPageSlice/fetchDataPurchasingPage",
  async (userToken: any) => {
    try {
      const arrayPertama = await getWarehouseSeals();
      const arrayKedua = await getSealsByGeraiId(userToken?.geraiId);
      let sparepartNotif = arrayPertama.map((item: any) => {
        const itemDiArrayKedua = arrayKedua?.find(
          (itemKedua: any) => itemKedua.sparepart_id === item.id
        );
        const qtyBaru = itemDiArrayKedua ? itemDiArrayKedua.qty : 0;
        return { ...item, qty: qtyBaru };
      });
      const result = sparepartNotif.filter((item: any) => item.qty < 6);
      return result;
    } catch (error) {
      throw error;
    }
  }
);
export const historyUseSparepart: any = createAsyncThunk(
  "notifSparepartAlmostOutStock/historyUseSparepart",
  async (userToken: any) => {
    try {
      const arrayPertama = await getWarehouseSeals();
      const arrayKedua = await getSealsByGeraiId(userToken?.geraiId);
      let sparepartNotif = arrayPertama.map((item: any) => {
        const itemDiArrayKedua = arrayKedua?.find(
          (itemKedua: any) => itemKedua.sparepart_id === item.id
        );
        const qtyBaru = itemDiArrayKedua ? itemDiArrayKedua.qty : 0;
        return { ...item, qty: qtyBaru };
      });

      const result = sparepartNotif.filter((item: any) => item.qty < 6);
      return result;
    } catch (error) {
      throw error;
    }
  }
);

export const sparepartPurchasingPageSlice = createSlice({
  name: "sparepartPurchasingPageSlice",
  initialState,
  reducers: {
    // Synchronous reducers only
    clearNotifications: (state) => {
      state.stock = [];
      state.error = null;
    },
    resetError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDataPurchasingPage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDataPurchasingPage.fulfilled, (state, action) => {
        state.loading = false;
        state.stock = action.payload;
        state.error = null;
      })
      .addCase(fetchDataPurchasingPage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch notifications";
    });
  },
});

export const { clearNotifications, resetError } =
  sparepartPurchasingPageSlice.actions;

export default sparepartPurchasingPageSlice.reducer;
