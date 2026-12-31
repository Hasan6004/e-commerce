import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

export interface cartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  discountPercent: number;
  inStock?: number;
  selectedSize?: string;
}

export interface CartItemTarget {
  id: string;
  selectedSize?: string;
  inStock?: number;
}

function matchesItem(
  item: cartItem,
  targetId: string,
  selectedSize?: string,
): boolean {
  return (
    item.id === targetId && (item.selectedSize ?? "") === (selectedSize ?? "")
  );
}

const initialState: cartItem[] = [];

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart: (_state, action: PayloadAction<cartItem[]>) => {
      return action.payload;
    },
    addToCart: (state, action: PayloadAction<cartItem>) => {
      const existing = state.find((item) =>
        matchesItem(item, action.payload.id, action.payload.selectedSize),
      );
      if (existing) {
        const stockLimit = action.payload.inStock ?? existing.inStock;
        if (stockLimit === undefined || stockLimit - existing.quantity > 0) {
          existing.quantity += action.payload.quantity || 1;
          if (action.payload.inStock !== undefined) {
            existing.inStock = action.payload.inStock;
          }
        } else {
          toast.error("موجودی محصول موردنظر کافی نیست", {
            className: "font-vazir text-[16px] mt-10",
          });
        }
      } else {
        state.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<string | CartItemTarget>) => {
      const targetId =
        typeof action.payload === "string" ? action.payload : action.payload.id;
      const targetSize =
        typeof action.payload === "string"
          ? undefined
          : action.payload.selectedSize;

      toast.success("محصول موردنظر از سبد خرید حذف شد", {
        className: "font-vazir text-[16px] mt-10",
      });
      return state.filter((item) => !matchesItem(item, targetId, targetSize));
    },
    incrementQuantity: (
      state,
      action: PayloadAction<string | CartItemTarget>,
    ) => {
      const targetId =
        typeof action.payload === "string" ? action.payload : action.payload.id;
      const targetSize =
        typeof action.payload === "string"
          ? undefined
          : action.payload.selectedSize;
      const providedStock =
        typeof action.payload === "string" ? undefined : action.payload.inStock;

      const product = state.find((item) =>
        matchesItem(item, targetId, targetSize),
      );
      if (!product) return;

      const stockLimit = providedStock ?? product.inStock;
      if (stockLimit === undefined || stockLimit - product.quantity > 0) {
        product.quantity += 1;
      } else {
        toast.error("موجودی محصول موردنظر کافی نیست", {
          className: "font-vazir text-[16px] mt-10",
        });
      }
    },
    decrementQuantity: (
      state,
      action: PayloadAction<string | CartItemTarget>,
    ) => {
      const targetId =
        typeof action.payload === "string" ? action.payload : action.payload.id;
      const targetSize =
        typeof action.payload === "string"
          ? undefined
          : action.payload.selectedSize;

      const product = state.find((item) =>
        matchesItem(item, targetId, targetSize),
      );
      if (product && product.quantity > 1) {
        product.quantity -= 1;
      }
    },
    clearCart: () => [],
  },
});

export const {
  hydrateCart,
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
