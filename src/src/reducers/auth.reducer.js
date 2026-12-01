import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isLoggedIn: false,
    token: null,
    expiry: null,
    userData: null,
  },
  reducers: {
    loginAction: (state, action) => {
      state.isLoggedIn = true;
      state.token = action.payload.token;
      state.expiry = action.payload.expiry; // Set expiry if it exists
      state.userData = action.payload.userData;
    },
    logoutAction: (state) => {
      state.isLoggedIn = false;
      state.token = null;
      state.expiry = null;
      state.userData = null;
    },
  },
});

export const { loginAction, logoutAction } = authSlice.actions;
export const selectToken = (state) => state.auth.token;
export const selectUserData = (state) => state.auth.userData;

export default authSlice.reducer;
