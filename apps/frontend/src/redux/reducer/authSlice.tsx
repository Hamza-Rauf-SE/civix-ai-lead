"use client";
import { InitialUserValues } from "@/utils/constants";
import { User } from "@/utils/types";
import { createSlice } from "@reduxjs/toolkit";

type AuthState = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

const initialState = {
  accessToken: "",
  refreshToken: "",
  user: InitialUserValues,
} as AuthState;

export const auth = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
    },
    setRefreshToken: (state, action) => {
      state.refreshToken = action.payload;
    },
    setUser: (state, action) => {
      state.user = action.payload;
    },
    logout: () => {
      return initialState;
    },
  },
});

export const { setUser, setAccessToken, setRefreshToken, logout } =
  auth.actions;

export default auth.reducer;
