import {createSlice} from "@reduxjs/toolkit";

const initialState = {
  navItems: [],
  loading: false,
  error: null,
};

const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    // Add a new navigation item
    addNavItem: (state, action) => {
        state.navItems.push(action.payload);
    },

      setNavItems: (state, action) => {
          state.navItems = action.payload;
      },

    // Remove a navigation item
    removeNavItem: (state, action) => {
      const itemId = action.payload;
      state.navItems = state.navItems.filter((item) => item.id !== itemId);
    },

    // Update a navigation item
    updateNavItem: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.navItems.findIndex((item) => item.id === id);
      if (index !== -1) {
        state.navItems[index] = { ...state.navItems[index], ...updates };
      }
    },

    // Toggle visibility of a navigation item
    toggleNavItemVisibility: (state, action) => {
      const itemId = action.payload;
      const item = state.navItems.find((item) => item.id === itemId);
      if (item) {
        item.visible = !item.visible;
      }
    },

    // Reorder navigation items
    reorderNavItems: (state, action) => {
      const { dragIndex, hoverIndex } = action.payload;
      const dragItem = state.navItems[dragIndex];
      state.navItems.splice(dragIndex, 1);
      state.navItems.splice(hoverIndex, 0, dragItem);
    },

    // Set loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Set error state
    setError: (state, action) => {
      state.error = action.payload;
    },

    // Reset navigation to default
    resetNavigation: (state) => {
      state.navItems = initialState.navItems;
      state.error = null;
    },

    // Load navigation items (for persistence)
    loadNavItems: (state, action) => {
      state.navItems = action.payload;
    },
  },
});

export const {
  addNavItem,
    setNavItems,
  removeNavItem,
  updateNavItem,
  toggleNavItemVisibility,
  reorderNavItems,
  setLoading,
  setError,
  resetNavigation,
  loadNavItems,
} = navigationSlice.actions;

// Selectors
export const selectNavItems = (state) => state.navigation.navItems;
export const selectVisibleNavItems = (state) =>
  state.navigation.navItems.filter((item) => item.visible);
export const selectCustomNavItems = (state) =>
  state.navigation.navItems.filter((item) => item.isCustomPage);
export const selectNavigationLoading = (state) => state.navigation.loading;
export const selectNavigationError = (state) => state.navigation.error;

export default navigationSlice.reducer;
