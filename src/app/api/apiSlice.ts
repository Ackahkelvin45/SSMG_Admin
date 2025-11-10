import { createApi, fetchBaseQuery, FetchBaseQueryError, BaseQueryFn } from "@reduxjs/toolkit/query/react";
import { updateAccessToken, logOut } from "../../features/auth/authSlice";
import type { RootState } from "../store"; // 👈 for proper typing with prepareHeaders

// ---------------------------------
// Base Query Configuration
// ---------------------------------
const baseQuery = fetchBaseQuery({
  baseUrl: "/api", // API base URL
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as RootState;
    const token = state.auth.access;

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

  

    return headers;
  },
});

// ---------------------------------
// Extended Base Query with Reauth
// ---------------------------------
const baseQueryWithReauth: BaseQueryFn<
  string | { url: string; method?: string; body?: unknown },
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Handle unauthorized responses
  if (result?.error?.status === 401) {
    const refreshToken = sessionStorage.getItem("refresh");

    if (!refreshToken) {
      api.dispatch(logOut());
      return result;
    }

    try {
      const refreshResult = await baseQuery(
        {
          url: "auth/token/refresh/",
          method: "POST",
          body: { refresh: refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult?.data && (refreshResult.data as any).access) {
        api.dispatch(updateAccessToken((refreshResult.data as any).access));

        // Retry original request
        result = await baseQuery(args, api, extraOptions);
      } else {
        console.warn("Refresh token failed:", refreshResult);
        api.dispatch(logOut());
      }
    } catch (error) {
      console.error("Reauthentication failed:", error);
      api.dispatch(logOut());
    }
  }

  return result;
};

// ---------------------------------
// Create API Slice
// ---------------------------------
export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Service', 'User', 'Campaign', 'CampaignField', 'Submission'],
  endpoints: (builder) => ({}),
});
