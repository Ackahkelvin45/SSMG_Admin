import { apiSlice } from "../../app/api/apiSlice";

export interface SubmissionFile {
  id: number;
  field: number;
  field_label: string;
  file: string;
  uploaded_at: string;
}

export interface Submission {
  id: number;
  campaign: number;
  campaign_name: string;
  pastor: number;
  pastor_name: string;
  service: number | null;
  submission_period: string | null; // YYYY-MM-DD
  data: Record<string, any> | null;
  uploaded_files: SubmissionFile[];
  created_at: string;
  updated_at: string;
}

export interface SubmissionsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Submission[];
}

export interface CreateSubmissionRequest {
  campaign: number;
  service?: number | null;
  submission_period?: string | null; // YYYY-MM-DD
  data?: Record<string, any>;
  uploaded_files?: File[];
}

export const submissionsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSubmissions: builder.query<SubmissionsListResponse, { page?: number; page_size?: number }>({
      query: ({ page = 1, page_size = 10 } = {}) => ({
        url: `/campaigns/submissions/?page=${page}&page_size=${page_size}`,
        method: "GET",
      }),
      providesTags: (result) =>
        result && result.results
          ? [
              ...result.results.map(({ id }) => ({ type: 'Submission' as const, id })),
              { type: 'Submission', id: 'LIST' },
            ]
          : [{ type: 'Submission', id: 'LIST' }],
    }),

    getSubmissionDetail: builder.query<Submission, number>({
      query: (id) => ({
        url: `/campaigns/submissions/${id}/`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: 'Submission', id }],
    }),

    createSubmission: builder.mutation<Submission, FormData | CreateSubmissionRequest>({
      query: (body) => {
        // Allow both JSON and multipart
        const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
        return {
          url: `/campaigns/submissions/`,
          method: "POST",
          body,
          ...(isFormData ? { formData: true as any } : {}),
        };
      },
      invalidatesTags: [{ type: 'Submission', id: 'LIST' }],
    }),

    updateSubmission: builder.mutation<Submission, { id: number; body: Partial<CreateSubmissionRequest> | FormData }>({
      query: ({ id, body }) => ({
        url: `/campaigns/submissions/${id}/`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Submission', id },
        { type: 'Submission', id: 'LIST' },
      ],
    }),

    patchSubmission: builder.mutation<Submission, { id: number; body: Partial<CreateSubmissionRequest> | FormData }>({
      query: ({ id, body }) => ({
        url: `/campaigns/submissions/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Submission', id },
        { type: 'Submission', id: 'LIST' },
      ],
    }),

    deleteSubmission: builder.mutation<void, number>({
      query: (id) => ({
        url: `/campaigns/submissions/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: 'Submission', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetSubmissionsQuery,
  useGetSubmissionDetailQuery,
  useCreateSubmissionMutation,
  useUpdateSubmissionMutation,
  usePatchSubmissionMutation,
  useDeleteSubmissionMutation,
} = submissionsApiSlice;


