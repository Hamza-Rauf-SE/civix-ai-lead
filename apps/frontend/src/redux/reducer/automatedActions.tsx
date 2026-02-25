"use client";
import { createSlice } from "@reduxjs/toolkit";

interface AutomatedAction {
  id: string;
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: 'immediately' | 'scheduled';
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
  createdAt: Date;
  updatedAt: Date;
}

type AutomatedActionsState = {
  automatedActions: AutomatedAction[];
  loading: boolean;
  error: string | null;
};

const initialState = {
  automatedActions: [],
  loading: false,
  error: null
} as AutomatedActionsState;

export const automatedActions = createSlice({
  name: "automatedActions",
  initialState,
  reducers: {
    setAutomatedActions: (state, action) => {
      state.automatedActions = action.payload;
      state.loading = false;
      state.error = null;
    },
    addAutomatedAction: (state, action) => {
      state.automatedActions.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateAutomatedAction: (state, action) => {
      const { id, ...changes } = action.payload;
      const idx = state.automatedActions.findIndex((automatedAction) => automatedAction.id === id);
      if (idx !== -1) {
        state.automatedActions[idx] = { ...state.automatedActions[idx], ...changes };
      }
      state.loading = false;
      state.error = null;
    },
    removeAutomatedAction: (state, action) => {
      state.automatedActions = state.automatedActions.filter((automatedAction) => automatedAction.id !== action.payload);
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
  setAutomatedActions, 
  addAutomatedAction, 
  updateAutomatedAction, 
  removeAutomatedAction,
  setLoading,
  setError,
  clearError
} = automatedActions.actions;

export default automatedActions.reducer;
