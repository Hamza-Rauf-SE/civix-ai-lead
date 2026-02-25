"use client";
import { LeadTableRow } from "@/utils/types";
import { createSlice } from "@reduxjs/toolkit";

type LeadState = {
  leads: LeadTableRow[];
};

const initialState = {
  leads: []
} as LeadState;

export const leads = createSlice({
  name: "leads",
  initialState,
  reducers: {
    setLeads: (state, action) => {
      state.leads = action.payload;
    },
    addLead: (state, action) => {
      state.leads.push(action.payload);
    },
    removeLead: (state, action) => {
      state.leads = state.leads.filter((lead) => lead.id !== action.payload);
    },
    updateLead: (state, action) => {
      const { id, ...changes } = action.payload;
      const idx = state.leads.findIndex((lead) => lead.id === id);
      if (idx !== -1) {
        state.leads[idx] = { ...state.leads[idx], ...changes };
      }
    }
  }
});

export const { setLeads, addLead, removeLead, updateLead } = leads.actions;

export default leads.reducer;
