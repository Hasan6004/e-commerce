"use client";

import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import store, { AppDispatch, RootState } from "@/lib/redux/store";
import { fetchUser } from "@/lib/redux/slices/userSlice";
import { cartItem, clearCart, hydrateCart } from "@/lib/redux/slices/cartSlice";

const LEGACY_CART_KEY = "zoodbuy_cart";
const getCartKey = (userId: string) => `zoodbuy_cart_${userId}`;

export default function AuthInitializer() {
  const dispatch = useDispatch<AppDispatch>();
  const { authchecked, isAuthenticated, user } = useSelector(
    (state: RootState) => state.user,
  );
  const hydratedForUserRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_CART_KEY);
    } catch {
      // Ignore storage access errors
    }
    dispatch(fetchUser());
  }, [dispatch]);

  useEffect(() => {
    if (!authchecked) return;

    if (!isAuthenticated || !user?.id) {
      hydratedForUserRef.current = null;
      dispatch(clearCart());
      return;
    }

    if (hydratedForUserRef.current !== user.id) {
      hydratedForUserRef.current = user.id;
      try {
        const saved = localStorage.getItem(getCartKey(user.id));
        if (saved) {
          const parsed = JSON.parse(saved) as cartItem[];
          if (Array.isArray(parsed)) {
            dispatch(hydrateCart(parsed));
            return;
          }
        }
      } catch {
        // Ignore malformed storage
      }
      dispatch(clearCart());
    }
  }, [authchecked, isAuthenticated, user?.id, dispatch]);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      const currentUser = state.user.user;
      if (
        state.user.authchecked &&
        state.user.isAuthenticated &&
        currentUser?.id &&
        hydratedForUserRef.current === currentUser.id
      ) {
        try {
          localStorage.setItem(
            getCartKey(currentUser.id),
            JSON.stringify(state.cart),
          );
        } catch {
          // Ignore storage quota errors
        }
      }
    });

    return () => unsubscribe();
  }, []);

  return null;
}
