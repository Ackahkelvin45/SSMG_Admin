import { apiSlice } from "../../app/api/apiSlice";

// Service Types
export interface Service {
  id?: number;
  name: string | null;
  location: string | null;
  total_members: number | null;
  created_at?: string;
}

export interface CreateServiceRequest {
  name: string;
  location: string;
  total_members: number;
}

export interface UpdateServiceRequest {
  id: number;
  body: Partial<CreateServiceRequest>;
}

export interface ServiceResponse {
  id: number;
  name: string;
  location: string;
  total_members: number;
  created_at: string;
}

export interface ServicesListResponse {
  count: number;
  results: ServiceResponse[];
}

// Inject endpoints into the API slice
export const servicesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createService: builder.mutation<ServiceResponse, CreateServiceRequest>({
      query: (body) => ({
        url: "/auth/services/",
        method: "POST",
        body: body,
      }),
      invalidatesTags: [{ type: 'Service', id: 'LIST' }],
    }),

    editService: builder.mutation<ServiceResponse, UpdateServiceRequest>({
      query: ({ body, id }) => ({
        url: `/auth/services/${id}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Service', id },
        { type: 'Service', id: 'LIST' }
      ],
    }),

    deleteService: builder.mutation<void, number>({
      query: (id) => ({
        url: `/auth/services/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: 'Service', id: 'LIST' }],
    }),

    getAllServices: builder.query<ServicesListResponse, void>({
      query: () => ({
        url: "/auth/services/",
        method: "GET",
      }),
      providesTags: (result) =>
        result && result.results
          ? [
              ...result.results.map(({ id }) => ({ type: 'Service' as const, id })),
              { type: 'Service', id: 'LIST' },
            ]
          : [{ type: 'Service', id: 'LIST' }],
    }),

    getServiceDetail: builder.query<ServiceResponse, number>({
      query: (id) => ({
        url: `/auth/services/${id}/`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: 'Service', id }],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useCreateServiceMutation,
  useEditServiceMutation,
  useDeleteServiceMutation,
  useGetAllServicesQuery,
  useGetServiceDetailQuery,
} = servicesApiSlice;