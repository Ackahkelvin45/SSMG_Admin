import { apiSlice } from "../../app/api/apiSlice";

// Core Campaign types
export type CampaignStatus = "Active" | "Inactive";

export interface Campaign {
  id: number;
  name: string | null;
  description: string | null;
  icon: string | null;
  status: CampaignStatus | null;
  campaign_id: string | null; // slug/identifier
  created_at: string;
  updated_at: string;
}

// Submissions are dynamic per campaign; use a generic record
export type Submission = Record<string, any> & { id: number };

// New endpoints inject
export const campaignsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /campaigns/all/
    getAllCampaigns: builder.query<Campaign[] | { results: Campaign[] }, void>({
      query: () => ({ url: "/campaigns/all/", method: "GET" }),
      transformResponse: (response: any): Campaign[] => {
        if (Array.isArray(response)) return response as Campaign[];
        if (response && Array.isArray(response.results)) return response.results as Campaign[];
        return [];
      },
      providesTags: (result) =>
        Array.isArray(result)
          ? [
              ...result.map(({ id }) => ({ type: "Campaign" as const, id })),
              { type: "Campaign", id: "LIST" },
            ]
          : [{ type: "Campaign", id: "LIST" }],
    }),

    // Submissions per campaign slug
    // GET /campaigns/:slug/submissions/
    getCampaignSubmissions: builder.query<Submission[], { slug: string }>({
      query: ({ slug }) => ({
        url: `/campaigns/${slug}/submissions/`,
        method: "GET",
      }),
      providesTags: (_result, _e, { slug }) => [{ type: "Submission", id: `${slug}-LIST` }],
    }),

    // POST /campaigns/:slug/submissions/
    createCampaignSubmission: builder.mutation<Submission, { slug: string; body: FormData | Record<string, any> }>({
      query: ({ slug, body }) => ({
        url: `/campaigns/${slug}/submissions/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { slug }) => [{ type: "Submission", id: `${slug}-LIST` }],
    }),

    // GET /campaigns/:slug/submissions/:id/
    getCampaignSubmissionById: builder.query<Submission, { slug: string; id: number }>({
      query: ({ slug, id }) => ({
        url: `/campaigns/${slug}/submissions/${id}/`,
        method: "GET",
      }),
      providesTags: (_r, _e, { slug, id }) => [
        { type: "Submission", id: `${slug}-${id}` },
      ],
    }),

    // PUT /campaigns/:slug/submissions/:id/
    replaceCampaignSubmission: builder.mutation<Submission, { slug: string; id: number; body: FormData | Record<string, any> }>({
      query: ({ slug, id, body }) => ({
        url: `/campaigns/${slug}/submissions/${id}/`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { slug, id }) => [
        { type: "Submission", id: `${slug}-${id}` },
        { type: "Submission", id: `${slug}-LIST` },
      ],
    }),

    // PATCH /campaigns/:slug/submissions/:id/
    updateCampaignSubmission: builder.mutation<Submission, { slug: string; id: number; body: FormData | Record<string, any> }>({
      query: ({ slug, id, body }) => ({
        url: `/campaigns/${slug}/submissions/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { slug, id }) => [
        { type: "Submission", id: `${slug}-${id}` },
        { type: "Submission", id: `${slug}-LIST` },
      ],
    }),

    // DELETE /campaigns/:slug/submissions/:id/
    deleteCampaignSubmission: builder.mutation<void, { slug: string; id: number }>({
      query: ({ slug, id }) => ({
        url: `/campaigns/${slug}/submissions/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { slug, id }) => [
        { type: "Submission", id: `${slug}-${id}` },
        { type: "Submission", id: `${slug}-LIST` },
      ],
    }),
  }),
});

export const {
  useGetAllCampaignsQuery,
  useGetCampaignSubmissionsQuery,
  useCreateCampaignSubmissionMutation,
  useGetCampaignSubmissionByIdQuery,
  useReplaceCampaignSubmissionMutation,
  useUpdateCampaignSubmissionMutation,
  useDeleteCampaignSubmissionMutation,
} = campaignsApiSlice;

