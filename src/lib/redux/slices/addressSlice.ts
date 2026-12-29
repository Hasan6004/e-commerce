import { Address } from "@/types/address";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import axios from "axios";
import { userState } from "./userSlice";

interface AddressesState {
  loading: boolean;
  addresses: Address[] | null;
  error: string | null;
}

const initialState: AddressesState = {
  loading: false,
  error: null,
  addresses: null,
};

interface NewAddressPayload {
  province: string;
  city: string;
  postalCode: string;
  address: string;
}

interface UpdateAddressPayload extends NewAddressPayload {
  addressId: string;
}

export const fetchAddress = createAsyncThunk<
  Address[],
  void,
  { rejectValue: string; state: RootState }
>("address/get", async (_, { getState, rejectWithValue }) => {
  const userId = (getState() as { user: userState }).user?.user?.id;
  if (!userId) {
    return rejectWithValue("لطفا ابتدا وارد شوید");
  }
  try {
    const res = await axios.get<{ addresses: Address[] }>("/api/addresses", {
      withCredentials: true,
    });
    return res.data.addresses ?? [];
  } catch {
    return rejectWithValue("خطا در بارگذاری آدرس‌ها");
  }
});

export const addNewAddress = createAsyncThunk<
  Address,
  NewAddressPayload,
  { rejectValue: string; state: RootState }
>("address/add", async (newAddress, { getState, rejectWithValue }) => {
  const userId = (getState() as { user: userState }).user?.user?.id;
  if (!userId) {
    return rejectWithValue("لطفا ابتدا وارد شوید");
  }
  try {
    const res = await axios.post<{ addedAddress: Address }>(
      "/api/addresses",
      newAddress,
      { withCredentials: true },
    );
    return res.data.addedAddress;
  } catch {
    return rejectWithValue("خطا در ایجاد آدرس جدید");
  }
});

export const updateAddress = createAsyncThunk<
  Address,
  UpdateAddressPayload,
  { rejectValue: string; state: RootState }
>("address/update", async (addressData, { rejectWithValue }) => {
  try {
    const res = await axios.put<{ updatedAddress: Address }>(
      "/api/addresses",
      addressData,
      { withCredentials: true },
    );
    return res.data.updatedAddress;
  } catch {
    return rejectWithValue("خطا در بروزرسانی آدرس");
  }
});

export const deleteAddress = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("address/delete", async (id, { rejectWithValue }) => {
  try {
    await axios.delete("/api/addresses", {
      data: { addressId: id },
      withCredentials: true,
    });
    return id;
  } catch {
    return rejectWithValue("خطا در حذف آدرس");
  }
});

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAddress.fulfilled,
        (state, action: PayloadAction<Address[]>) => {
          state.loading = false;
          state.error = null;
          state.addresses = action.payload;
        },
      )
      .addCase(fetchAddress.rejected, (state, action) => {
        state.loading = false;
        state.addresses = null;
        state.error = action.payload ?? "خطای ناشناخته";
      })
      .addCase(addNewAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        addNewAddress.fulfilled,
        (state, action: PayloadAction<Address>) => {
          state.error = null;
          state.loading = false;
          if (state.addresses) {
            state.addresses.push(action.payload);
          } else {
            state.addresses = [action.payload];
          }
        },
      )
      .addCase(addNewAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      })
      .addCase(
        updateAddress.fulfilled,
        (state, action: PayloadAction<Address>) => {
          state.loading = false;
          state.error = null;
          if (state.addresses) {
            state.addresses = state.addresses.map((item) =>
              item.addressId === action.payload.addressId ? action.payload : item,
            );
          }
        },
      )
      .addCase(deleteAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        deleteAddress.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.error = null;
          state.addresses =
            state.addresses?.filter(
              (item) => item.addressId !== action.payload,
            ) ?? null;
        },
      )
      .addCase(deleteAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "خطای ناشناخته";
      });
  },
});

export default addressSlice.reducer;
