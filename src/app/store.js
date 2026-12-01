import {combineReducers, configureStore} from "@reduxjs/toolkit";
import {persistReducer, persistStore} from "redux-persist";
import storage from "redux-persist/lib/storage";
import authReducer from "../reducers/auth.reducer";
import palletteReducer from "../reducers/palletteReducer";
import navigationReducer from "../reducers/navigationReducer";
import pagesReducer from "../reducers/pagesReducer";

const persistConfig = {
  key: "root",
  storage,
  blacklist: ["modal", "statusModal", "records"], // Make sure you don’t persist unnecessary state
};

const rootReducer = combineReducers({
    auth: authReducer,
    basic: palletteReducer,
  navigation: navigationReducer,
  pages: pagesReducer,
});
const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
});

export const persistor = persistStore(store);
export default store;
