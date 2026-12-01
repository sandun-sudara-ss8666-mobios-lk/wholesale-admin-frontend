import {createSlice} from "@reduxjs/toolkit";

const initialState = {
  items: [], // custom pages only
};

const pagesSlice = createSlice({
  name: "pages",
  initialState,
  reducers: {
      setPages: (state, action) => {
          state.items = action.payload;
      },
    addPage: (state, action) => {
      const { path } = action.payload;
      if (!state.items.find((p) => p.path === path)) {
        state.items.push(action.payload);
      }
    },
    removePage: (state, action) => {
      state.items = state.items.filter((p) => p.id !== action.payload);
    },
    updatePage: (state, action) => {
      const { id, updates } = action.payload;
      const idx = state.items.findIndex((p) => p.id === id);
      if (idx !== -1) state.items[idx] = { ...state.items[idx], ...updates };
    },
  },
});

export const { addPage, removePage, updatePage,setPages } = pagesSlice.actions;
export const selectCustomPages = (state) => state.pages.items;
export default pagesSlice.reducer;
