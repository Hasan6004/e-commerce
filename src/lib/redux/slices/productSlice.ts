import { productType } from "@/types/poductType";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { RootState } from "../store";
import axios from "axios";

interface ProductState {
  products: productType[];
  loading: boolean;
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  loading: false,
  error: null,
};

export const fetchProducts = createAsyncThunk<
  productType[],
  void,
  { rejectValue: string; state: RootState }
>("products/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get<{ products: productType[] }>("/api/products");
    return res.data.products ?? [];
  } catch {
    return rejectWithValue("خطا در بارگذاری محصولات");
  }
});

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      });
  },
});

export default productsSlice.reducer;
