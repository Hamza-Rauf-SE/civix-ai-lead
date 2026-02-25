"use client";
import { AgentAI } from "@/utils/types";
import { createSlice } from "@reduxjs/toolkit";

type AgentState = {
  agents: AgentAI[];
};

const initialState = {
  agents: []
} as AgentState;

export const agents = createSlice({
  name: "agents",
  initialState,
  reducers: {
    setAgents: (state, action) => {
      state.agents = action.payload;
    },
    addAgent: (state, action) => {
      state.agents.push(action.payload);
    },
    removeAgent: (state, action) => {
      state.agents = state.agents.filter((a) => a.id !== action.payload);
    },
    updateAgent: (state, action) => {
      const { id, ...changes } = action.payload;
      const idx = state.agents.findIndex((a) => a.id === id);
      if (idx !== -1) {
        state.agents[idx] = { ...state.agents[idx], ...changes };
      }
    }
  }
});

export const { setAgents, addAgent, removeAgent, updateAgent } = agents.actions;

export default agents.reducer;
