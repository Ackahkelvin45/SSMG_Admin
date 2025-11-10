import { apiSlice } from "../../app/api/apiSlice";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: {
    id: number;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    [key: string]: any; 
  };
}

export type UserRole = "ADMIN" | "PASTOR" | "HELPER" | "CAMPAIGN_MANAGER";

export interface ServiceNested {
  id: number;
  name: string;
  location: string;
  total_members: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  service?: ServiceNested | null;
  role: UserRole;
  phone_number?: string | null;
  profile_picture?: string | null;
  password_changed?: boolean;
  created_at: string;
  [key: string]: any;
}

export interface UsersListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: User[];
}

export interface CreateUserRequest {
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  service?: number | null;
  role: UserRole;
  phone_number?: string | null;
  profile_picture?: File | null;
}

export interface UpdateUserRequest {
  id: number;
  body: Partial<CreateUserRequest>;
}

export interface CampaignAssignmentRequest {
  campaign_name: string;
}

export interface CreateCampaignManagerRequest {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone_number: string;
  service?: number | null;
  profile_picture?: File | null;
  campaign_assignments: CampaignAssignmentRequest[];
}

export const authAPISlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    loginUser: builder.mutation<LoginResponse, LoginCredentials>({
      query: (credentials) => ({
        url: "/auth/login/",
        method: "POST",
        body: credentials,
      }),
    }),

    createUser: builder.mutation<User, FormData>({
      query: (formData) => ({
        url: "/auth/users/",
        method: "POST",
        body: formData,
        formData: true,
      }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // POST /users/create-campaign-manager/
    createCampaignManager: builder.mutation<User, FormData | CreateCampaignManagerRequest>({
      query: (body) => {
        const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
        return {
          url: "/auth/users/create-campaign-manager/",
          method: "POST",
          body,
          ...(isFormData ? { formData: true as any } : {}),
        };
      },
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    editUser: builder.mutation<User, { id: number; formData: FormData }>({
      query: ({ formData, id }) => ({
        url: `/auth/users/${id}/`,
        method: "PATCH",
        body: formData,
        formData: true,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' }
      ],
    }),

    deleteUser: builder.mutation<void, number>({
      query: (id) => ({
        url: `/auth/users/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    getUsers: builder.query<UsersListResponse, { page?: number; page_size?: number }>({
      query: ({ page = 1, page_size = 10 } = {}) => ({
        url: `/auth/users/?page=${page}&page_size=${page_size}`,
        method: "GET",
      }),
      providesTags: (result) =>
        result && result.results
          ? [
              ...result.results.map(({ id }) => ({ type: 'User' as const, id })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),

    getUserDetail: builder.query<User, number>({
      query: (id) => ({
        url: `/auth/users/${id}/`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),
  }),
});

export const { 
  useLoginUserMutation,
  useCreateUserMutation,
  useCreateCampaignManagerMutation,
  useEditUserMutation,
  useDeleteUserMutation,
  useGetUsersQuery,
  useGetUserDetailQuery,
} = authAPISlice;
