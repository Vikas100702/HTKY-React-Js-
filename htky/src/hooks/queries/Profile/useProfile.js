/**
 * @file src/hooks/queries/Profile/useProfile.js
 * @description Centralized TanStack Query hooks, form validation, and sanitization
 * controller for Devotee Profile viewing, editing, email/mobile contact updates,
 * and dynamic Master Data dropdowns.
 *
 * Strict Tech Stack: Modern React JS (Pure ES6+ JavaScript, NO TypeScript).
 * Aligns strictly with Non-Negotiables #2, #3, #4, and #5.
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import { ENDPOINTS } from '../../../constants/apiConstants';
import { buildComponentConfigPayload } from '../../../utils/apiPayloadBuilder';
import { useAuthStore } from '../../../store/useAuthStore';
import {
    fetchDevoteeProfile,
    updateDevoteeProfile,
    changeDevoteeEmail,
    changeDevoteeMobileNumber,
} from './profileApi';
import {
    useGetGotras,
    useGetNakshatras,
    useGetRashis,
} from './useDevoteeProfile';
import { useGetCompanyDetails } from '../Auth/useRegisterQueries';
import { encodeBase64 } from '../../../utils/base64';

/**
 * Sanitizes a Zip Code input to digits only, capped at 5 characters.
 *
 * @param {string} rawZip
 * @returns {string}
 */
export const sanitizeZipDigits = (rawZip) =>
    String(rawZip || '').replace(/\D/g, '').slice(0, 5);

/**
 * Validates a 5-digit numeric Zip Code.
 *
 * @param {string} zipValue
 * @returns {string} Error message or empty string when valid
 */
export const validateZipCode = (zipValue) => {
    const cleaned = String(zipValue || '').trim();
    if (!cleaned) {
        return 'Zip Code is required.';
    }
    if (!/^\d{5}$/.test(cleaned)) {
        return 'Zip Code must be exactly 5 digits.';
    }
    return '';
};

const normalizeMasterOptions = (response) => {
    const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
            ? response.data
            : [];

    const uniqueNames = new Set();

    list.forEach((item) => {
        const isInactive =
            item?.status && String(item.status).trim().toUpperCase() === 'INACTIVE';
        if (isInactive) return;

        const name = item?.refDataName
            ? String(item.refDataName).trim().toUpperCase()
            : '';
        if (name) {
            uniqueNames.add(name);
        }
    });

    return Array.from(uniqueNames)
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ label: name, value: name }));
};

export const useGetStates = () => {
    return useQuery({
        queryKey: ['masterData', 'states'],
        queryFn: async ({ signal }) => {
            const payload = buildComponentConfigPayload({
                moduleName: 'Master Data Management',
                aspectType: 'stateTypes',
                query: {
                    aspectType: 'stateTypes',
                },
                skip: 0,
                next: 700,
            });

            const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
                signal,
                pre: true,
            });

            return normalizeMasterOptions(response);
        },
        staleTime: 1000 * 60 * 60,
        refetchOnWindowFocus: false,
    });
};

export const useGetCitiesByState = (selectedState) => {
    const normalizedState = selectedState
        ? String(selectedState).trim().toUpperCase()
        : '';

    return useQuery({
        queryKey: ['masterData', 'cities', normalizedState],
        queryFn: async ({ signal }) => {
            if (!normalizedState) return [];

            const payload = buildComponentConfigPayload({
                moduleName: 'Master Data Management',
                aspectType: 'cityTypes',
                query: {
                    aspectType: 'cityTypes',
                    refDataCode: normalizedState,
                },
                skip: 0,
                next: 700,
            });

            const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
                signal,
                pre: true,
            });

            return normalizeMasterOptions(response);
        },
        enabled: Boolean(normalizedState),
        staleTime: 1000 * 60 * 60,
        refetchOnWindowFocus: false,
    });
};

export const useGetProfile = (memberId, options = {}) => {
    return useQuery({
        queryKey: ['devoteeDetails', memberId],
        queryFn: async ({ signal }) => {
            if (!memberId) return null;
            return await fetchDevoteeProfile(memberId, {
                signal,
                ipAddress: options.ipAddress,
            });
        },
        enabled: Boolean(memberId),
        staleTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
    });
};

export const useUpdateProfile = () => {
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);
    const token = useAuthStore((state) => state.token || state.user?.token);

    return useMutation({
        mutationFn: async ({
            devoteeId,
            profileData,
            existingProfile,
            userName,
            userToken,
        }) => {
            const activeToken = userToken || token || user?.token || '';
            const activeUserName =
                userName ||
                user?.name ||
                user?.firstName ||
                profileData?.refDataName ||
                'WEBSITE_USER';

            return await updateDevoteeProfile({
                devoteeId,
                profileData,
                existingProfile,
                userName: activeUserName,
                userToken: activeToken,
            });
        },
        onSuccess: (_, variables) => {
            if (variables?.devoteeId) {
                queryClient.invalidateQueries({
                    queryKey: ['devoteeDetails', variables.devoteeId],
                });
            }
            queryClient.invalidateQueries({ queryKey: ['devoteeDetails'] });
        },
    });
};

export const useChangeDevoteeEmail = () => {
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);

    return useMutation({
        mutationFn: async ({ memberId, userName, email, signal }) => {
            return await changeDevoteeEmail({
                memberId,
                userName,
                email,
                signal,
            });
        },
        onSuccess: (_, variables) => {
            if (user && typeof setUser === 'function') {
                setUser({
                    ...user,
                    email: encodeBase64(variables.email),
                });
            }
            if (variables?.memberId) {
                queryClient.invalidateQueries({
                    queryKey: ['devoteeDetails', variables.memberId],
                });
            }
            queryClient.invalidateQueries({ queryKey: ['devoteeDetails'] });
        },
    });
};

export const useChangeDevoteeMobileNumber = () => {
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);

    return useMutation({
        mutationFn: async ({ memberId, userName, mobile, signal }) => {
            return await changeDevoteeMobileNumber({
                memberId,
                userName,
                mobile,
                signal,
            });
        },
        onSuccess: (_, variables) => {
            const cleanDigits = String(variables.mobile || '').replace(/\D/g, '').trim();
            if (user && typeof setUser === 'function') {
                setUser({
                    ...user,
                    phone: encodeBase64(cleanDigits),
                });
            }
            if (variables?.memberId) {
                queryClient.invalidateQueries({
                    queryKey: ['devoteeDetails', variables.memberId],
                });
            }
            queryClient.invalidateQueries({ queryKey: ['devoteeDetails'] });
        },
    });
};

export const useProfile = (selectedState) => {
    const user = useAuthStore((state) => state.user);
    const memberId = user?._id || user?.id || user?.memberId || '';

    const [zipError, setZipError] = useState('');

    const {
        data: profileData,
        isLoading: isProfileLoading,
        isError: isProfileError,
        error: profileError,
        refetch: refetchProfile,
    } = useGetProfile(memberId);

    const activeState =
        selectedState !== undefined
            ? selectedState
            : profileData?.stateTypes || user?.stateTypes || 'VIRGINIA';

    const { data: gotras = [], isLoading: isGotrasLoading } = useGetGotras();
    const { data: nakshatras = [], isLoading: isNakshatrasLoading } =
        useGetNakshatras();
    const { data: rashis = [], isLoading: isRashisLoading } = useGetRashis();
    const { data: states = [], isLoading: isStatesLoading } = useGetStates();
    const { data: cities = [], isFetching: isCitiesFetching } =
        useGetCitiesByState(activeState);

    const updateProfileMutation = useUpdateProfile();
    const changeEmailMutation = useChangeDevoteeEmail();
    const changeMobileMutation = useChangeDevoteeMobileNumber();
    const companyLookupMutation = useGetCompanyDetails();

    const resolvedMemberId = profileData?._id || memberId;
    const resolvedUserName =
        profileData?.refDataName ||
        `${profileData?.firstName || user?.firstName || ''} ${profileData?.lastName || user?.lastName || ''}`.trim() ||
        'WEBSITE_USER';

    const handleZipInput = useCallback(
        (rawValue) => {
            const sanitized = sanitizeZipDigits(rawValue);
            if (zipError) {
                setZipError(validateZipCode(sanitized));
            }
            return sanitized;
        },
        [zipError]
    );

    const clearZipError = useCallback(() => {
        setZipError('');
    }, []);

    const handleSaveProfile = async (
        updatedForm,
        { isEditingEmail = false, isEditingMobile = false } = {}
    ) => {
        if (isEditingEmail) {
            throw new Error(
                "Please click 'Update Email' or 'Cancel' on your email edit before saving the profile."
            );
        }
        if (isEditingMobile) {
            throw new Error(
                "Please click 'Update Phone' or 'Cancel' on your phone edit before saving the profile."
            );
        }
        if (!String(updatedForm?.firstName || '').trim()) {
            throw new Error('First Name is required.');
        }
        if (!String(updatedForm?.lastName || '').trim()) {
            throw new Error('Last Name is required.');
        }

        const sanitizedZip = sanitizeZipDigits(updatedForm?.zipCode);
        const zipValidationMsg = validateZipCode(sanitizedZip);
        if (zipValidationMsg) {
            setZipError(zipValidationMsg);
            throw new Error(zipValidationMsg);
        }

        setZipError('');

        return await updateProfileMutation.mutateAsync({
            devoteeId: resolvedMemberId,
            profileData: {
                ...updatedForm,
                zipCode: sanitizedZip,
            },
            existingProfile: profileData || user || {},
        });
    };

    const handleChangeEmail = async (newEmail, { signal } = {}) => {
        return await changeEmailMutation.mutateAsync({
            memberId: resolvedMemberId,
            userName: resolvedUserName,
            email: newEmail,
            signal,
        });
    };

    const handleChangeMobileNumber = async (newMobile, { signal } = {}) => {
        return await changeMobileMutation.mutateAsync({
            memberId: resolvedMemberId,
            userName: resolvedUserName,
            mobile: newMobile,
            signal,
        });
    };

    const handleCheckCompanyDetails = async (email) => {
        if (!email || !String(email).trim()) return null;
        return await companyLookupMutation.mutateAsync({
            email: String(email).trim(),
        });
    };

    return {
        memberId: resolvedMemberId,
        profileData: profileData || user,
        gotras,
        nakshatras,
        rashis,
        states,
        cities,
        zipError,
        handleZipInput,
        clearZipError,
        isCitiesLoading: isCitiesFetching,
        isCheckingCompany: companyLookupMutation.isPending,
        checkCompanyDetails: handleCheckCompanyDetails,
        isLoading:
            isProfileLoading ||
            isGotrasLoading ||
            isNakshatrasLoading ||
            isRashisLoading ||
            isStatesLoading,
        isSaving: updateProfileMutation.isPending,
        isUpdatingEmail: changeEmailMutation.isPending,
        isUpdatingMobile: changeMobileMutation.isPending,
        isError: isProfileError,
        errorMessage: profileError?.message || '',
        saveProfile: handleSaveProfile,
        changeEmail: handleChangeEmail,
        changeMobileNumber: handleChangeMobileNumber,
        refetchProfile,
    };
};

export default useProfile;