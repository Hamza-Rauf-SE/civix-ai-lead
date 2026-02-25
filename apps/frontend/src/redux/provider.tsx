"use client";
import dynamic from "next/dynamic";
import { Provider } from "react-redux";
import { persistor, store } from "./store";
import AppInitializer from "@/components/AppInitializer";

const PersistGate = dynamic(
  () =>
    import("redux-persist/integration/react").then((mod) => mod.PersistGate),
  { ssr: false }
);

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    persistor && (
      <Provider store={store}>
        <PersistGate persistor={persistor}>
          <AppInitializer>{children}</AppInitializer>
        </PersistGate>
      </Provider>
    )
  );
}
