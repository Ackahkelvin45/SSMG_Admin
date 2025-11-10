import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  access: string | null;
  refresh: string | null;
  password_set: string | null;
  user_id: string | null;
}

const initialState: AuthState = {
  access: localStorage.getItem("access"),
  refresh: localStorage.getItem("refresh"),
  password_set: localStorage.getItem("password_set"),
  user_id: localStorage.getItem("user_id"),
};


interface CredentialsPayload {
  access: string;
  refresh: string;
  password_set: string;
  user_id: string;
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    updateAccessToken: (state, action: PayloadAction<string>) => {
      state.access = action.payload;
    },
    setCredentials: (state, action: PayloadAction<CredentialsPayload>) => {
      const { access, refresh, password_set, user_id } = action.payload;

      state.access = access;
      state.refresh = refresh;
      state.password_set = password_set;
      state.user_id = user_id;

    
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("password_set", password_set);
      localStorage.setItem("user_id", user_id);
      localStorage.setItem("access", access);
    },

    logOut: (state) => {
      
      localStorage.removeItem("refresh");
      localStorage.removeItem("password_set");
      localStorage.removeItem("user_id");

      
      state.access = null;
      state.refresh = null;
      state.password_set = null;
      state.user_id = null;
    },
  },
});

export const { updateAccessToken, setCredentials, logOut } = authSlice.actions;
export default authSlice.reducer;


export const selectCurrentToken = (state: { auth: AuthState }) => state.auth.access;
export const selectCurrentRefreshToken = (state: { auth: AuthState }) => state.auth.refresh;
export const selectPasswordSet = (state: { auth: AuthState }) => state.auth.password_set;
export const selectUserId = (state: { auth: AuthState }) => state.auth.user_id;
