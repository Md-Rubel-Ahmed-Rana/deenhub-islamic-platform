import { baseApi } from "@/redux/baseApi";

export const rijalulFazrApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAttendanceByDate: builder.query({
      query: ({ date, syncId = "mohammadia-masjid-2026" }) => ({
        url: "/rijalul-fazr/attendance",
        params: { date, syncId },
      }),
      providesTags: ["attendance"],
    }),
    getRijalulFazrResult: builder.query({
      query: (arg) => ({
        url: "/rijalul-fazr/result",
        params: { syncId: arg?.syncId || "mohammadia-masjid-2026" },
      }),
      providesTags: ["attendance"],
    }),
    addMusolli: builder.mutation({
      query: (body) => ({
        url: "/admin/rijalul-fazr/musolli",
        method: "POST",
        body,
      }),
      invalidatesTags: ["attendance"],
    }),
    updateMusolli: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/admin/rijalul-fazr/musolli/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["attendance"],
    }),
    removeMusolli: builder.mutation({
      query: ({ id, syncId = "mohammadia-masjid-2026" }) => ({
        url: `/admin/rijalul-fazr/musolli/${id}`,
        method: "DELETE",
        params: { syncId },
      }),
      invalidatesTags: ["attendance"],
    }),
    updateSingleAttendance: builder.mutation({
      query: (body) => ({
        url: "/admin/rijalul-fazr/attendance",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["attendance"],
    }),
    bulkUpdateAttendance: builder.mutation({
      query: (body) => ({
        url: "/admin/rijalul-fazr/attendance/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["attendance"],
    }),
  }),
});

export const {
  useGetAttendanceByDateQuery,
  useGetRijalulFazrResultQuery,
  useAddMusolliMutation,
  useUpdateMusolliMutation,
  useRemoveMusolliMutation,
  useUpdateSingleAttendanceMutation,
  useBulkUpdateAttendanceMutation,
} = rijalulFazrApi;
