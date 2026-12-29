"use client";

import { ThemeProvider } from "@/components/ui/theme/ThemeProvider";
import store from "@/lib/redux/store";
import { Provider } from "react-redux";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeProvider>{children}</ThemeProvider>
    </Provider>
  );
}
