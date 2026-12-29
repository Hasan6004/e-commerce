import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface checkoutNumbers {
  prices: number;
  discounts: number;
  quantities: number;
  couponCode?: string;
  couponDiscount?: number;
}

const initialState: checkoutNumbers = {
  prices: 0,
  discounts: 0,
  quantities: 0,
  couponCode: "",
  couponDiscount: 0,
};

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setNumbers: (state, action: PayloadAction<checkoutNumbers>) => {
      state.prices = action.payload.prices;
      state.discounts = action.payload.discounts;
      state.quantities = action.payload.quantities;
      if (action.payload.couponCode !== undefined) {
        state.couponCode = action.payload.couponCode;
      }
      if (action.payload.couponDiscount !== undefined) {
        state.couponDiscount = action.payload.couponDiscount;
      }
    },
    setCoupon: (
      state,
      action: PayloadAction<{ couponCode: string; couponDiscount: number }>,
    ) => {
      state.couponCode = action.payload.couponCode;
      state.couponDiscount = action.payload.couponDiscount;
    },
    clearCheckout: () => initialState,
  },
});

export const { setNumbers, setCoupon, clearCheckout } = checkoutSlice.actions;
export default checkoutSlice.reducer;
