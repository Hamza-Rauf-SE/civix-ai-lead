"use client";
import agentsSlice from "./aiAgents";
import authSlice from "./authSlice";
import twilioSubaccountSlice from "./twilioSubaccountSlice";
import leadsSlice from "./leads";
import dispositionTagsSlice from "./dispositionTags";
import automatedActionsSlice from "./automatedActions";
import { createAction } from "@reduxjs/toolkit";
import { AnyAction, combineReducers, Reducer } from "redux";

export const logoutUser = createAction("auth/logout");

const applicationReducer = combineReducers({
  authReducer: authSlice,
  twilioSubaccountReducer: twilioSubaccountSlice,
  aiAgentsReducer: agentsSlice,
  leadsReducer: leadsSlice,
  dispositionTagsReducer: dispositionTagsSlice,
  automatedActionsReducer: automatedActionsSlice
});

const rootReducer: Reducer = (state: RootState, action: AnyAction) => {
  if (logoutUser.type === action.type) {
    return applicationReducer(undefined, action);
  }
  return applicationReducer(state, action);
};

export default rootReducer;
export type RootState = ReturnType<typeof applicationReducer>;
