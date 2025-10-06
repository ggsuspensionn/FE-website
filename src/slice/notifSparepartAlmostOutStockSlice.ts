import { Sparepart } from "@/types";
import { getWarehouseSeals } from "@/utils/ggAPI";
import { getSealsByGeraiId } from "@/utils/ggsAPI";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Define the initial state using that type
interface InitialState {
  value: Sparepart[];
  loading: boolean;
  error: string | null;
}

const initialState: InitialState = {
  value: [],
  loading: false,
  error: null,
};

// Create async thunk for fetching sparepart notifications
export const fetchSparepartNotifications: any = createAsyncThunk(
  "notifSparepartAlmostOutStock/fetchNotifications",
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

export const notifSparepartAlmostOutStockSlice = createSlice({
  name: "notifSparepartAlmostOutStock",
  initialState,
  reducers: {
    // Synchronous reducers onlyp
    clearNotifications: (state) => {
      state.value = [];
      state.error = null;
    },
    resetError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSparepartNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSparepartNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.value = action.payload;
        state.error = null;
      })
      .addCase(fetchSparepartNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch notifications";
      });
  },
});

export const { clearNotifications, resetError } =
  notifSparepartAlmostOutStockSlice.actions;

export default notifSparepartAlmostOutStockSlice.reducer;
