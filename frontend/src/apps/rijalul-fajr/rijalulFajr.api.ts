import { baseApi } from "@/redux/baseApi";
import {
  AttendanceStatus,
  IApiResponse,
  IAttendanceResultResponse,
  IDailyAttendanceSheet,
  IMasjid,
  IMusolli,
  IMusolliAttendanceHistory,
  IMusolliTrackerResponse,
  IPrize,
  IPrizeInput,
  PrayerWaqth,
} from "./rijalulFajr.types";

export const rijalulFajrApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    loginMasjid: builder.mutation<
      IApiResponse<IMasjid>,
      { id: string; password: string }
    >({
      query: (body) => ({
        url: "/rijalul-fajr/masjids/login",
        method: "POST",
        body,
      }),
    }),

    createMasjid: builder.mutation<
      IApiResponse<IMasjid>,
      {
        name: string;
        address: string;
        city: string;
        country: string;
        starting_date?: string;
        ending_date?: string;
        prayer_waqths?: PrayerWaqth[];
      }
    >({
      query: (body) => ({
        url: "/rijalul-fajr/masjids",
        method: "POST",
        body,
      }),
    }),

    getMasjidById: builder.query<IApiResponse<IMasjid>, string>({
      query: (id) => ({
        url: `/rijalul-fajr/masjids/${id}`,
      }),
      providesTags: ["settings"],
    }),

    updateMasjid: builder.mutation<
      IApiResponse<IMasjid>,
      { id: string } & Partial<{
        name: string;
        address: string;
        city: string;
        country: string;
        starting_date: string;
        ending_date: string;
        prayer_waqths: PrayerWaqth[];
        login_password: string;
      }>
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/rijalul-fajr/masjids/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["settings", "attendance"],
    }),

    getAllMusollis: builder.query<IApiResponse<IMusolli[]>, string>({
      query: (masjid_id) => ({
        url: "/admin/rijalul-fajr/musollis",
        params: { masjid_id },
      }),
      providesTags: ["musolli"],
    }),

    getMusolliById: builder.query<IApiResponse<IMusolli>, number | string>({
      query: (id) => ({
        url: `/admin/rijalul-fajr/musollis/${id}`,
      }),
      providesTags: ["musolli"],
    }),

    addMusolli: builder.mutation<
      IApiResponse<IMusolli>,
      {
        masjid_id: string;
        serial?: number;
        name: string;
        father_name: string;
        age: number | null;
      }
    >({
      query: (body) => ({
        url: "/admin/rijalul-fajr/musollis",
        method: "POST",
        body,
      }),
      invalidatesTags: ["musolli", "attendance"],
    }),

    updateMusolli: builder.mutation<
      IApiResponse<IMusolli>,
      {
        musolli_id: number;
        serial?: number;
        name?: string;
        father_name?: string;
        age?: number | null;
      }
    >({
      query: ({ musolli_id, ...body }) => ({
        url: `/admin/rijalul-fajr/musollis/${musolli_id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["musolli", "attendance"],
    }),

    deleteMusolli: builder.mutation<IApiResponse<null>, number>({
      query: (musolli_id) => ({
        url: `/admin/rijalul-fajr/musollis/${musolli_id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["musolli", "attendance"],
    }),

    reorderMusollis: builder.mutation<
      IApiResponse<IMusolli[]>,
      { masjid_id: string; ordered_musolli_ids: number[] }
    >({
      query: (body) => ({
        url: "/admin/rijalul-fajr/musollis/reorder",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["musolli", "attendance"],
    }),

    getDailyAttendanceSheet: builder.query<
      IApiResponse<IDailyAttendanceSheet>,
      { masjid_id: string; attendance_date?: string; search?: string }
    >({
      query: ({ masjid_id, attendance_date, search }) => ({
        url: "/rijalul-fajr/attendances",
        params: {
          masjid_id,
          ...(attendance_date ? { attendance_date } : {}),
          ...(search ? { search } : {}),
        },
      }),
      providesTags: ["attendance"],
    }),

    markAttendance: builder.mutation<
      IApiResponse<unknown>,
      {
        masjid_id: string;
        attendance_date: string;
        prayer_waqth: PrayerWaqth;
        musolli_id: number;
        status: AttendanceStatus;
      }
    >({
      query: (body) => ({
        url: "/admin/rijalul-fajr/attendances/mark",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["attendance"],
    }),

    bulkMarkAttendance: builder.mutation<
      IApiResponse<unknown>,
      {
        masjid_id: string;
        attendance_date: string;
        prayer_waqth?: PrayerWaqth;
        records: {
          musolli_id: number;
          status: AttendanceStatus;
          prayer_waqth?: PrayerWaqth;
        }[];
      }
    >({
      query: (body) => ({
        url: "/admin/rijalul-fajr/attendances/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["attendance"],
    }),

    getAttendanceResult: builder.query<
      IApiResponse<IAttendanceResultResponse>,
      { masjid_id: string; from_date?: string; to_date?: string }
    >({
      query: ({ masjid_id, from_date, to_date }) => ({
        url: "/rijalul-fajr/attendances/result",
        params: {
          masjid_id,
          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
        },
      }),
      providesTags: ["attendance"],
    }),

    getMusolliAttendanceHistory: builder.query<
      IApiResponse<IMusolliAttendanceHistory>,
      {
        masjid_id: string;
        musolli_id: number;
        from_date?: string;
        to_date?: string;
      }
    >({
      query: ({ masjid_id, musolli_id, from_date, to_date }) => ({
        url: `/rijalul-fajr/attendances/musollis/${musolli_id}`,
        params: {
          masjid_id,
          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
        },
      }),
      providesTags: ["attendance", "musolli"],
    }),

    getPrizesByMasjid: builder.query<IApiResponse<IPrize[]>, string>({
      query: (masjid_id) => ({
        url: `/rijalul-fajr/prizes/masjid/${masjid_id}`,
      }),
      providesTags: ["prize"],
    }),

    upsertMasjidPrizes: builder.mutation<
      IApiResponse<IPrize[]>,
      { masjid_id: string; prizes: IPrizeInput[] }
    >({
      query: (body) => ({
        url: "/admin/rijalul-fajr/prizes/bulk",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["prize", "settings"],
    }),

    createPrize: builder.mutation<
      IApiResponse<IPrize>,
      { masjid_id: string } & IPrizeInput
    >({
      query: (body) => ({
        url: "/admin/rijalul-fajr/prizes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["prize", "settings"],
    }),

    updatePrize: builder.mutation<
      IApiResponse<IPrize>,
      {
        id: string;
        position?: IPrizeInput["position"];
        title?: string;
        description?: string | null;
        winner_musolli_id?: number | null;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/rijalul-fajr/prizes/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["prize", "settings"],
    }),

    deletePrize: builder.mutation<IApiResponse<null>, string>({
      query: (id) => ({
        url: `/admin/rijalul-fajr/prizes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["prize", "settings"],
    }),

    trackMusolliById: builder.query<
      IApiResponse<IMusolliTrackerResponse>,
      {
        musolli_id: number | string;
        masjid_id?: string;
        from_date?: string;
        to_date?: string;
      }
    >({
      query: ({ musolli_id, masjid_id, from_date, to_date }) => ({
        url: `/rijalul-fajr/track/musolli/${musolli_id}`,
        params: {
          ...(masjid_id ? { masjid_id } : {}),
          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
        },
      }),
      providesTags: ["attendance", "musolli", "prize"],
    }),
  }),
});

export const {
  useLoginMasjidMutation,
  useCreateMasjidMutation,
  useGetMasjidByIdQuery,
  useUpdateMasjidMutation,
  useGetAllMusollisQuery,
  useGetMusolliByIdQuery,
  useAddMusolliMutation,
  useUpdateMusolliMutation,
  useDeleteMusolliMutation,
  useReorderMusollisMutation,
  useGetDailyAttendanceSheetQuery,
  useMarkAttendanceMutation,
  useBulkMarkAttendanceMutation,
  useGetAttendanceResultQuery,
  useGetMusolliAttendanceHistoryQuery,
  useGetPrizesByMasjidQuery,
  useUpsertMasjidPrizesMutation,
  useCreatePrizeMutation,
  useUpdatePrizeMutation,
  useDeletePrizeMutation,
  useTrackMusolliByIdQuery,
  useLazyTrackMusolliByIdQuery,
} = rijalulFajrApi;
