import { configureStore } from "@reduxjs/toolkit";
import { notifSparepartAlmostOutStockSlice } from "./slice/notifSparepartAlmostOutStockSlice";
import { useDispatch, useSelector } from "react-redux";
export const store = configureStore({
  reducer: {
    notifSparepartAlmostOutStock: notifSparepartAlmostOutStockSlice.reducer,
  },
});

// Get the type of our store variable
export type AppStore = typeof store;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore["getState"]>;
// // Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = AppStore["dispatch"];
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()