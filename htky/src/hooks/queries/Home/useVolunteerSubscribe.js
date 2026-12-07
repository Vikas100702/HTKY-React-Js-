/**
 * @file src/hooks/queries/Home/useGetVolunteerSubscribe.js
 * @description TanStack Query hook with robust Data Adapter for Volunteer & Subscribe CTA section.
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import { ENDPOINTS } from '../../../constants/apiConstants';
import { ENV_CONFIG } from '@shared/config/envConfig';
import { buildComponentConfigPayload } from '../../../utils/apiPayloadBuilder';
import { ROUTES } from '../../../constants/routes';
import { useAuthStore } from '../../../store/useAuthStore';
import { encodeBase64, decodeBase64 } from '../../../utils/base64';
import volunteerImg from '../../../assets/DSC0114.jpg';
import subscribeImg from '../../../assets/Subscribe.jpg';

/**
 * Fallback static data in array of objects format for buttons.
 */
const VOLUNTEER_SUBSCRIBE_DATA = [
    {
        id: 'volunteerSubscribe-01',
        title: 'Volunteer Registration',
        description: 'We are excited to have you join us as a volunteer at the Hindu Temple of Kentucky (HTKY). Please complete the form below to register as a volunteer. Your participation is highly appreciated!',
        imageUrl: volunteerImg,
        buttons: [
            { label: 'Register', path: `${ROUTES.volunteerSignUp}` }
        ]
    },
    {
        id: 'volunteerSubscribe-02',
        title: 'Subscribe',
        description: 'Join our community and be the first to know about our new updates. To learn more about HTKY monthly events and special occasions, please subscribe to the HTKY mailing list.',
        imageUrl: subscribeImg,
        buttons: [
            { label: 'SUBSCRIBE', path: '' }
        ]
    }
];

/**
 * 1. Data Adapter
 */
const adaptVolunteerSubscribeData = (response) => {
    try {
        const rawItems = response?.data?.items || response?.items || response?.data || [];

        // If backend fails or returns empty, use our bulletproof static data
        if (!Array.isArray(rawItems) || rawItems.length === 0) {
            return VOLUNTEER_SUBSCRIBE_DATA;
        }

        const mappedItems = rawItems.map((item, index) => {
            let formattedButtons = VOLUNTEER_SUBSCRIBE_DATA[index]?.buttons || [];

            if (Array.isArray(item?.buttons) && item.buttons.length > 0) {
                formattedButtons = item.buttons.map((btn) => ({
                    label: btn?.label || btn?.text || '',
                    path: btn?.path || btn?.link || ''
                }));
            }

            return {
                id: item?._id || item?.id || `volunteerSubscribe-${index}`,
                title: item?.title || item?.heading || VOLUNTEER_SUBSCRIBE_DATA[index].title,
                description: item?.description || item?.content || VOLUNTEER_SUBSCRIBE_DATA[index].description,
                imageUrl: item?.imageUrl || item?.image || VOLUNTEER_SUBSCRIBE_DATA[index].imageUrl,
                buttons: formattedButtons
            };
        });

        return mappedItems.length > 0 ? mappedItems : VOLUNTEER_SUBSCRIBE_DATA;
    } catch (error) {
        console.error('[Adapter Error] Failed to map Volunteer/Subscribe Data:', error);
        return VOLUNTEER_SUBSCRIBE_DATA;
    }
};

/**
 * 2. Service Function
 */
const fetchVolunteerSubscribe = async ({ signal }) => {
    const payload = buildComponentConfigPayload({
        moduleName: 'Volunteer Subscribe',
        aspectType: 'volunteerSubscribe',
        query: {
            aspectType: 'volunteerSubscribe',
        },
    });

    const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, { signal });
    return adaptVolunteerSubscribeData(response);
};

/**
 * 3. Custom Hook
 */
export const useGetVolunteerSubscribe = () => {
    return useQuery({
        queryKey: ['volunteerSubscribe'],
        queryFn: fetchVolunteerSubscribe,
        staleTime: 15 * 60 * 1000, // 15 mins cache
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
};

/**
 * 4. Subscribe Mutation Hook (`POST /api/home/addSubscription`)
 */
export const useAddSubscription = () => {
    return useMutation({
        mutationFn: async () => {
            const { userId, user, updateUserProfile } = useAuthStore.getState();

            const rawEmail = user?.email || '';
            const plainEmail = String(decodeBase64(rawEmail) || rawEmail).trim();
            const encodedEmail = plainEmail ? encodeBase64(plainEmail) : '';

            if (!encodedEmail) {
                throw new Error('Please sign in with a valid email to subscribe.');
            }

            const payload = {
                dataJson: {
                    MemberId: userId || user?.id || '',
                    Email: encodedEmail,
                    DOB: user?.dob || '',
                    Name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
                    Mobile: user?.phone || '',
                    City: user?.city || '',
                    State: user?.state || '',
                    Nakshatram: user?.nakshatram || '',
                    gotraName: user?.gotraName || '',
                    ZipCode: user?.zipCode || '',
                    SpouseName: user?.spouseName || '',
                    ChildrenDetails: user?.childrenDetails || '',
                    recCreDate: user?.recCreDate || '',
                    menberType: 'DEVOTEE',
                },
                clientId: ENV_CONFIG.CLIENT_ID,
            };

            const res = await apiClient.post(
                ENDPOINTS.ADD_SUBSCRIPTION || 'api/home/addSubscription',
                payload,
                { pre: true }
            );

            if (String(res?.statusCode) !== '1') {
                throw new Error(res?.message || 'Unable to subscribe. Please try again.');
            }

            if (typeof updateUserProfile === 'function') {
                updateUserProfile({ email: encodedEmail });
            }

            return res;
        },
    });
};