/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PhoneNumberRow, TwilioSubaccount } from "@/utils/types";

type SubaccountState = {
  subaccount: TwilioSubaccount | null;
};

const initialState = {
  subaccount: null
} as SubaccountState;

export const subaccount = createSlice({
  name: "subaccount",
  initialState,
  reducers: {
    setSubAccount: (state, action: PayloadAction<TwilioSubaccount>) => {
      state.subaccount = action.payload;
    },
    setPhoneNumbers: (state, action: PayloadAction<PhoneNumberRow[]>) => {
      if (state.subaccount) {
        state.subaccount.phoneNumbers = action.payload ?? [];
      }
    },
    resetPhoneNumbers: () => initialState
  }
});

export const { setSubAccount, setPhoneNumbers, resetPhoneNumbers } = subaccount.actions;

export const selectPhoneNumbers = (s: any) => s.phoneNumbers.items as PhoneNumberRow[];
export const selectPhoneNumbersLoading = (s: any) => s.phoneNumbers.loading as boolean;

export default subaccount.reducer;
