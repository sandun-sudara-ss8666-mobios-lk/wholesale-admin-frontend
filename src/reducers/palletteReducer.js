import {createSlice} from "@reduxjs/toolkit";

const basicSlice = createSlice({
    name: "basic",
  initialState: {
    selectedPalette: null,
    fontSettings: null,
    headerData: null,
    bannerData: null,
    buttonSettings: null,
    footerData: null,
    captchaSettings: null,
    logoSettings: null,
    promotionSettings: null,
    whatsAppFloatingSettings: null,
  },
  reducers: {
    setSelectedPalette: (state, action) => {
      state.selectedPalette = action.payload;
    },
    setAllThemeData: (state, action) => {
      const {
        selectedPalette,
        fontSettings,
        headerData,
        bannerData,
        buttonSettings,
        footerData,
        captchaSettings,
        logoSettings,
        promotionSettings,
        whatsAppFloatingSettings,
      } = action.payload;
      state.selectedPalette = selectedPalette;
      state.fontSettings = fontSettings;
      state.headerData = headerData;
      state.bannerData = bannerData;
      state.buttonSettings = buttonSettings;
      state.footerData = footerData;
      state.captchaSettings = captchaSettings;
      state.logoSettings = logoSettings;
      state.promotionSettings = promotionSettings;
      state.whatsAppFloatingSettings = whatsAppFloatingSettings || null;
    },
    updateHeaderData: (state, action) => {
      state.headerData = {
        ...state.headerData,
        ...action.payload,
      };
    },
    updateBannerData: (state, action) => {
      state.bannerData = {
        ...state.bannerData,
        ...action.payload,
      };
    },
    updatePromotionSettings: (state, action) => {
      state.promotionSettings = {
        ...state.promotionSettings,
        ...action.payload,
      };
    },
    updateWhatsAppFloatingSettings: (state, action) => {
      state.whatsAppFloatingSettings = {
        ...state.whatsAppFloatingSettings,
        ...action.payload,
      };
    },
    clearSelectedPalette: (state) => {
      state.selectedPalette = null;
    },
    clearAllThemeData: (state) => {
      state.selectedPalette = null;
      state.fontSettings = null;
      state.headerData = null;
      state.bannerData = null;
      state.buttonSettings = null;
      state.footerData = null;
      state.captchaSettings = null;
      state.logoSettings = null;
      state.promotionSettings = null;
      state.whatsAppFloatingSettings = null;
    },
  },
});

export const {
  setSelectedPalette,
  setAllThemeData,
  updateHeaderData,
  updateBannerData,
  updatePromotionSettings,
  updateWhatsAppFloatingSettings,
  clearSelectedPalette,
  clearAllThemeData,
} = basicSlice.actions;
export const selectSelectedPalette = (state) => state.basic.selectedPalette;
export const selectAllThemeData = (state) => state.basic;
export const selectPromotionSettings = (state) => state.basic.promotionSettings;
export const selectWhatsAppFloatingSettings = (state) => state.basic.whatsAppFloatingSettings;
export default basicSlice.reducer;
