import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./slices/cartSlice";
import userReducer from "./slices/userSlice";
import addressReducer from "./slices/addressSlice";
import orderReducer from "./slices/orderSlice";
import favoriteReducer from "./slices/favoriteSlice";
import checkoutReducer from "./slices/checkoutSlice";
import productReducer from "./slices/productSlice";

const store = configureStore({
  reducer: {
    cart: cartReducer,
    user: userReducer,
    address: addressReducer,
    order: orderReducer,
    favorite: favoriteReducer,
    checkout: checkoutReducer,
    product: productReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
