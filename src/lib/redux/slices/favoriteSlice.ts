import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { productType } from "@/types/poductType";

interface favoriteState {
  loading: boolean;
  error: string | null;
  favorites: productType[] | null;
}

const initialState: favoriteState = {
  loading: false,
  error: null,
  favorites: null,
};

export const addFavorite = createAsyncThunk<
  productType | null,
  { productId: string },
  { rejectValue: string }
>("favorite/add", async (newFavorite, { rejectWithValue }) => {
  try {
    const res = await axios.post("/api/favorites", newFavorite, {
      withCredentials: true,
    });
    return res.data.favorite ?? null;
  } catch {
    return rejectWithValue("خطا در افزودن به علاقه‌مندی‌ها");
  }
});

export const fetchFavorites = createAsyncThunk<
  productType[],
  void,
  { rejectValue: string }
>("favorite/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get<{ favorites: productType[] }>(
      "/api/favorites",
      {
        withCredentials: true,
      },
    );
    return res.data.favorites ?? [];
  } catch {
    return rejectWithValue("خطا در بارگذاری محصولات موردعلاقه");
  }
});

export const removeFromFavorites = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("favorite/delete", async (id, { rejectWithValue }) => {
  try {
    const res = await axios.delete("/api/favorites", {
      data: { productId: id },
      withCredentials: true,
    });
    return String(res.data.productId ?? id);
  } catch {
    return rejectWithValue("خطا در حذف محصول موردنظر");
  }
});

const favoriteSlice = createSlice({
  name: "favorite",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(addFavorite.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addFavorite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      })
      .addCase(
        addFavorite.fulfilled,
        (state, action: PayloadAction<productType | null>) => {
          state.error = null;
          state.loading = false;
          if (action.payload) {
            state.favorites = state.favorites
              ? [...state.favorites, action.payload]
              : [action.payload];
          }
        },
      )
      .addCase(fetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      })
      .addCase(
        fetchFavorites.fulfilled,
        (state, action: PayloadAction<productType[]>) => {
          state.loading = false;
          state.error = null;
          state.favorites = action.payload;
        },
      )
      .addCase(removeFromFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      })
      .addCase(
        removeFromFavorites.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.error = null;
          state.favorites =
            state.favorites?.filter((item) => item.id !== action.payload) ??
            null;
        },
      );
  },
});

export default favoriteSlice.reducer;
