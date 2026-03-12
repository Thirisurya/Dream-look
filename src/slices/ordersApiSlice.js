import { ORDERS_URL, PAYPAL_URL, RAZORPAY_URL } from '../constants';
import { apiSlice } from './apiSlice';

export const ordersApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createOrder: builder.mutation({
            query: (order) => ({
                url: ORDERS_URL,
                method: 'POST',
                body: { ...order },
            }),
        }),
        getOrderDetails: builder.query({
            query: (orderId) => ({
                url: `${ORDERS_URL}/${orderId}`,
            }),
            keepUnusedDataFor: 5,
        }),
        payOrder: builder.mutation({
            query: ({ orderId, details }) => ({
                url: `${ORDERS_URL}/${orderId}/pay`,
                method: 'PUT',
                body: { ...details },
            }),
        }),
        createRazorpayOrder: builder.mutation({
            query: (orderId) => ({
                url: `${ORDERS_URL}/${orderId}/razorpay`,
                method: 'POST',
            }),
        }),
        verifyRazorpayOrder: builder.mutation({
            query: ({ orderId, paymentDetails }) => ({
                url: `${ORDERS_URL}/${orderId}/verify-payment`,
                method: 'POST',
                body: { ...paymentDetails },
            }),
        }),
        getPaypalClientId: builder.query({
            query: () => ({
                url: PAYPAL_URL,
            }),
            keepUnusedDataFor: 5,
        }),
        getRazorpayKeyId: builder.query({
            query: () => ({
                url: RAZORPAY_URL,
            }),
            keepUnusedDataFor: 5,
        }),
        getMyOrders: builder.query({
            query: () => ({
                url: `${ORDERS_URL}/myorders`,
            }),
            keepUnusedDataFor: 5,
        }),
        getOrders: builder.query({
            query: () => ({
                url: ORDERS_URL,
            }),
            keepUnusedDataFor: 5,
        }),
        getOrderStats: builder.query({
            query: () => ({
                url: `${ORDERS_URL}/stats`,
            }),
            keepUnusedDataFor: 5,
        }),
        deliverOrder: builder.mutation({
            query: (orderId) => ({
                url: `${ORDERS_URL}/${orderId}/deliver`,
                method: 'PUT',
            }),
        }),
        updateOrderStatus: builder.mutation({
            query: ({ orderId, statusData }) => ({
                url: `${ORDERS_URL}/${orderId}/status`,
                method: 'PUT',
                body: { ...statusData },
            }),
        }),
        requestOrderReturn: builder.mutation({
            query: ({ orderId, reason }) => ({
                url: `${ORDERS_URL}/${orderId}/return`,
                method: 'POST',
                body: { reason },
            }),
        }),
        checkProductPurchase: builder.query({
            query: (productId) => ({
                url: `${ORDERS_URL}/check-purchase/${productId}`,
            }),
            keepUnusedDataFor: 60,
        }),
    }),
});

export const {
    useCreateOrderMutation,
    useGetOrderDetailsQuery,
    usePayOrderMutation,
    useGetPaypalClientIdQuery,
    useGetRazorpayKeyIdQuery,
    useGetMyOrdersQuery,
    useGetOrdersQuery,
    useDeliverOrderMutation,
    useGetOrderStatsQuery,
    useCreateRazorpayOrderMutation,
    useVerifyRazorpayOrderMutation,
    useUpdateOrderStatusMutation,
    useRequestOrderReturnMutation,
    useCheckProductPurchaseQuery,
} = ordersApiSlice;
