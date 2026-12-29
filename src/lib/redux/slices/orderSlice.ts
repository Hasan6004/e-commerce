import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Order } from "@/types/order";
import { RootState } from "../store";
import { userState } from "./userSlice";
import axios from "axios";

interface OrdersState {
  loading: boolean;
  error: string | null;
  orders: Order[] | null;
}

const initialState: OrdersState = {
  loading: false,
  error: null,
  orders: null,
};

export const fetchOrdersByUser = createAsyncThunk<
  Order[],
  void,
  { rejectValue: string; state: RootState }
>("orders/fetch", async (_, { getState, rejectWithValue }) => {
  const userId = (getState() as { user: userState }).user?.user?.id;
  if (!userId) {
    return rejectWithValue("لطفا ابتدا وارد شوید");
  }
  try {
    const res = await axios.get<{ orders: Order[] }>("/api/orders", {
      withCredentials: true,
    });
    return res.data.orders ?? [];
  } catch {
    return rejectWithValue("خطا در بارگذاری سفارش‌ها");
  }
});

export interface CreateOrderPayload extends Order {
  couponCode?: string;
}

export const createOrder = createAsyncThunk<
  Order,
  CreateOrderPayload,
  { rejectValue: string; state: RootState }
>("orders/create", async (newOrder, { getState, rejectWithValue }) => {
  const userId = (getState() as { user: userState }).user?.user?.id;
  if (!userId) {
    return rejectWithValue("لطفا ابتدا وارد شوید");
  }
  try {
    const res = await axios.post<{ order: Order }>("/api/orders", newOrder, {
      withCredentials: true,
    });
    return res.data.order;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return rejectWithValue(String(error.response.data.error));
    }
    return rejectWithValue("خطا در ایجاد سفارش");
  }
});

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchOrdersByUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.orders = null;
      })
      .addCase(
        fetchOrdersByUser.fulfilled,
        (state, action: PayloadAction<Order[]>) => {
          state.loading = false;
          state.error = null;
          state.orders = action.payload;
        },
      )
      .addCase(fetchOrdersByUser.rejected, (state, action) => {
        state.loading = false;
        state.orders = null;
        state.error = action.payload ?? "خطای ناشناخته";
      })
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action: PayloadAction<Order>) => {
        state.loading = false;
        state.error = null;
        if (state.orders) {
          state.orders.push(action.payload);
        } else {
          state.orders = [action.payload];
        }
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      });
  },
});

export default orderSlice.reducer;
