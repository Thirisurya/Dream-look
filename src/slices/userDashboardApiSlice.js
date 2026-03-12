import { USERS_URL, UPLOAD_URL } from '../constants';
import { apiSlice } from './apiSlice';

export const userDashboardApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getUserInsights: builder.query({
            query: () => ({
                url: `${USERS_URL}/insights`,
            }),
            keepUnusedDataFor: 5,
        }),
        addUserAddress: builder.mutation({
            query: (data) => ({
                url: `${USERS_URL}/addresses`,
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['User'],
        }),
        deleteUserAccount: builder.mutation({
            query: () => ({
                url: `${USERS_URL}/account`,
                method: 'DELETE',
            }),
        }),
        uploadAvatar: builder.mutation({
            query: (data) => ({
                url: UPLOAD_URL,
                method: 'POST',
                body: data,
            }),
        }),
    }),
});

export const {
    useGetUserInsightsQuery,
    useAddUserAddressMutation,
    useDeleteUserAccountMutation,
    useUploadAvatarMutation,
} = userDashboardApiSlice;
