"use client";
import { createSlice } from "@reduxjs/toolkit";
import { DispositionTag } from "@/utils/types";

type DispositionTagState = {
  dispositionTags: DispositionTag[];
  loading: boolean;
  error: string | null;
};

const initialState = {
  dispositionTags: [],
  loading: false,
  error: null
} as DispositionTagState;

export const dispositionTags = createSlice({
  name: "dispositionTags",
  initialState,
  reducers: {
    setDispositionTags: (state, action) => {
      state.dispositionTags = action.payload;
      state.loading = false;
      state.error = null;
    },
    addDispositionTag: (state, action) => {
      state.dispositionTags.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateDispositionTag: (state, action) => {
      const { id, ...changes } = action.payload;
      const idx = state.dispositionTags.findIndex((tag) => tag.id === id);
      if (idx !== -1) {
        state.dispositionTags[idx] = { ...state.dispositionTags[idx], ...changes };
      }
      state.loading = false;
      state.error = null;
    },
    removeDispositionTag: (state, action) => {
      state.dispositionTags = state.dispositionTags.filter((tag) => tag.id !== action.payload);
      state.loading = false;
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const { 
  setDispositionTags, 
  addDispositionTag, 
  updateDispositionTag, 
  removeDispositionTag,
  setLoading,
  setError,
  clearError
} = dispositionTags.actions;

export default dispositionTags.reducer;
