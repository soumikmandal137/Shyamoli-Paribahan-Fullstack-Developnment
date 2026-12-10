import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/hooks/login/Loginstore";
import registerReducer from "@/features/hooks/register/RegisterStore";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    register: registerReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
