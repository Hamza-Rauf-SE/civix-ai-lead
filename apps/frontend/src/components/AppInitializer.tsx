"use client";
import { useEffect } from "react";
import { useAppSelector } from "@/redux/hooks";
import { useDispositionTags } from "@/hooks/useDispositionTags";

interface AppInitializerProps {
  children: React.ReactNode;
}

const AppInitializer = ({ children }: AppInitializerProps) => {
  const dispositionTags = useAppSelector((state) => state.dispositionTagsReducer.dispositionTags);
  const { fetchDispositionTags } = useDispositionTags();

  useEffect(() => {
    if (dispositionTags.length === 0) {
      fetchDispositionTags();
    }
  }, [fetchDispositionTags, dispositionTags.length]);

  return <>{children}</>;
};

export default AppInitializer;
