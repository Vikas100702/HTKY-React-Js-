/**
 * @file src/hooks/queries/Profile/profileApi.js
 * @description Service layer for Devotee Profile fetch, update, and contact mutations.
 * Mirrors the complete PHP `UpdateProfile()` payload contract for `postProfileAPI`,
 * covering all Individual, Spouse, Company, Preferences, Tax/Household/Cumulative
 * indicators, full 18-field Family Member schemas, and `/api/auth/changeEmail` +
 * `/api/auth/changeMobileNumber` endpoints.
 *
 * Strict Tech Stack: Modern React JS (Pure ES6+ JavaScript, NO TypeScript).
 * Aligns strictly with Non-Negotiables #3, #4, and #5.
 */

import { apiClient } from '../../../api/client';
import { ENV_CONFIG } from '@shared/config/envConfig';
import { ENDPOINTS } from '../../../constants/apiConstants';
import { buildComponentConfigPayload } from '../../../utils/apiPayloadBuilder';
import { getDeviceIpAddress } from '../../../utils/deviceInfo';
import { decodeBase64, encodeBase64 } from '../../../utils/base64';

/**
 * Normalizes a string to uppercase safely.
 *
 * @param {string} value
 * @returns {string}
 */
const toUpperSafe = (value) =>
    typeof value === 'string' ? value.trim().toUpperCase() : '';

/**
 * Normalizes a YES/NO indicator flag.
 *
 * @param {string|boolean} value
 * @returns {'YES'|'NO'}
 */
const toYesNo = (value) =>
    value === 'YES' || value === 'on' || value === true ? 'YES' : 'NO';

/**
 * Decodes a Base64-encoded contact string via `decodeBase64` and masks the middle
 * safely without overlapping characters on short emails or phone numbers.
 *
 * @param {string} encodedValue
 * @param {'email' | 'phone'} [type='email']
 * @returns {string}
 */
const formatDecodedEdgePreview = (encodedValue, type = 'email') => {
    const decoded = String(decodeBase64(encodedValue) || '').trim();
    if (!decoded) return '';

    if (type === 'phone') {
        if (decoded.length <= 4) {
            return `${decoded.slice(0, 1)}*******${decoded.slice(-1)}`;
        }
        return `${decoded.slice(0, 1)}*******${decoded.slice(-2)}`;
    }

    const atIndex = decoded.indexOf('@');
    if (atIndex > 0) {
        const localPart = decoded.slice(0, atIndex);
        const domainPart = decoded.slice(atIndex); // e.g., "@gmail.com"

        if (localPart.length <= 3) {
            return `${localPart.slice(0, 1)}********${domainPart}`;
        }
        return `${localPart.slice(0, 3)}********${localPart.slice(-1)}${domainPart}`;
    }

    if (decoded.length <= 6) {
        return `${decoded.slice(0, 1)}*******${decoded.slice(-1)}`;
    }
    return `${decoded.slice(0, 3)}********${decoded.slice(-4)}`;
};

/**
 * Normalizes the `{ user: { statusCode, message, data } }` response envelope
 * returned by `/api/auth/changeEmail` and `/api/auth/changeMobileNumber`.
 *
 * @param {Object} rawPayload
 * @param {string} fallbackMessage
 * @returns {{ statusCode: number, message: string, data: Object|null }}
 */
const parseAuthContactEnvelope = (rawPayload, fallbackMessage) => {
    const body = rawPayload?.response?.data || rawPayload?.data || rawPayload || {};
    const userEnvelope = body?.user || body || {};

    const statusCode = Number(
        userEnvelope?.statusCode ?? body?.statusCode ?? 0
    );
    const message = String(
        userEnvelope?.message ||
        body?.message ||
        rawPayload?.errorMessage ||
        rawPayload?.message ||
        fallbackMessage
    ).trim();

    const rawConflict = userEnvelope?.data || body?.data || null;
    const normalizedConflict =
        rawConflict && typeof rawConflict === 'object'
            ? {
                ...rawConflict,
                resolvedName: String(
                    rawConflict.refDataName ||
                    `${rawConflict.firstName || ''} ${rawConflict.lastName || ''}`
                ).trim(),
                resolvedEmail: formatDecodedEdgePreview(rawConflict.email, 'email'),
                resolvedPhone: formatDecodedEdgePreview(rawConflict.phone, 'phone'),
            }
            : null;

    return {
        statusCode,
        message,
        data: normalizedConflict,
    };
};

/**
 * Builds a complete 18-field `memberDetail` entry matching the backend schema.
 *
 * @param {Object} member
 * @returns {Object}
 */
const buildMemberPayload = (member) => ({
    memberName: (member?.memberName || '').trim(),
    dob: member?.dob || '',
    nakshatra: toUpperSafe(member?.nakshatra),
    status: member?.status || 'ACTIVE',
    relationship: (member?.relationship || '').trim(),
    anniversaryDate: member?.anniversaryDate || '',
    gotraName: toUpperSafe(member?.gotraName),
    householdInd: toYesNo(member?.householdInd),
    householdIndNoReason: member?.householdIndNoReason || '',
    householdIndOtherReason: member?.householdIndOtherReason || '',
    member_email: encodeBase64(member?.member_email || member?.memberEmail),
    member_phone: encodeBase64(member?.member_phone || member?.memberPhone, true),
    isCumulativeInd: toYesNo(member?.isCumulativeInd),
    isCumulativeIndReason: member?.isCumulativeIndReason || '',
    isCumulativeIndOtherReason: member?.isCumulativeIndOtherReason || '',
    isTaxInd: toYesNo(member?.isTaxInd),
    isTaxIndNoReason: member?.isTaxIndNoReason || '',
    isTaxIndOtherReason: member?.isTaxIndOtherReason || '',
});

/**
 * Builds the `companyDetail` array and `addCompany` flag matching PHP `UpdateProfile()`.
 *
 * @param {Object} profileData
 * @param {Object} existingProfile
 * @returns {{ addCompany: 'YES'|'NO', companyDetail: Array<Object> }}
 */
const buildCompanyDetailPayload = (profileData, existingProfile = {}) => {
    if (Array.isArray(profileData?.companyDetail) && profileData.companyDetail.length > 0) {
        const validRows = profileData.companyDetail
            .filter((c) => c?.companyFirstName || c?.companyName)
            .map((c) => ({
                companyFirstName: (c.companyFirstName || c.companyName || '').trim(),
                companyLastName: (c.companyLastName || '').trim(),
                companyEmail: encodeBase64(c.companyEmail),
                companyCountryCode: c.companyCountryCode || '+1',
                companyPhone: encodeBase64(c.companyPhone, true),
                companyId: c.companyId || '',
                status: c.status || 'ACTIVE',
                isCumulativeInd: toYesNo(c.isCumulativeInd),
                isCumulativeIndReason: c.isCumulativeIndReason || '',
                isCumulativeIndOtherReason: c.isCumulativeIndOtherReason || '',
                isTaxInd: toYesNo(c.isTaxInd),
                isTaxIndNoReason: c.isTaxIndNoReason || '',
                isTaxIndOtherReason: c.isTaxIndOtherReason || '',
                companyWebsite: (c.companyWebsite || '').trim(),
                householdInd: toYesNo(c.householdInd),
                householdIndNoReason: c.householdIndNoReason || '',
                householdIndOtherReason: c.householdIndOtherReason || '',
            }));

        if (validRows.length > 0) {
            return { addCompany: 'YES', companyDetail: validRows };
        }
    }

    const hasCompany = Boolean(
        profileData?.companyName?.trim() &&
        profileData?.companyEmail?.trim() &&
        profileData?.companyPhone?.trim()
    );

    if (!hasCompany) {
        const existingList = Array.isArray(existingProfile?.companyDetail)
            ? existingProfile.companyDetail
            : [];
        return {
            addCompany: existingList.length > 0 ? 'YES' : 'NO',
            companyDetail: existingList,
        };
    }

    const prevCompany = Array.isArray(existingProfile?.companyDetail)
        ? existingProfile.companyDetail[0] || {}
        : {};

    return {
        addCompany: 'YES',
        companyDetail: [
            {
                companyFirstName: profileData.companyName.trim(),
                companyLastName: prevCompany.companyLastName || '',
                companyEmail: encodeBase64(profileData.companyEmail),
                companyCountryCode: prevCompany.companyCountryCode || '+1',
                companyPhone: encodeBase64(profileData.companyPhone, true),
                companyId: prevCompany.companyId || '',
                status: profileData.companyStatus || 'ACTIVE',
                isCumulativeInd: toYesNo(profileData.companyCumulativeInd),
                isCumulativeIndReason: prevCompany.isCumulativeIndReason || '',
                isCumulativeIndOtherReason: prevCompany.isCumulativeIndOtherReason || '',
                isTaxInd: toYesNo(prevCompany.isTaxInd),
                isTaxIndNoReason: prevCompany.isTaxIndNoReason || '',
                isTaxIndOtherReason: prevCompany.isTaxIndOtherReason || '',
                companyWebsite: (profileData.website || '').trim(),
                householdInd: toYesNo(prevCompany.householdInd),
                householdIndNoReason: prevCompany.householdIndNoReason || '',
                householdIndOtherReason: prevCompany.householdIndOtherReason || '',
            },
        ],
    };
};

/**
 * Fetches full devotee profile details from the backend.
 *
 * @param {string} memberId
 * @param {Object} [options]
 * @param {AbortSignal} [options.signal]
 * @param {string} [options.ipAddress]
 * @returns {Promise<Object|null>}
 */
export const fetchDevoteeProfile = async (memberId, { signal, ipAddress } = {}) => {
    if (!memberId) {
        return null;
    }

    const resolvedIp = ipAddress || (await getDeviceIpAddress());

    const payload = {
        dataJson: {
            memberId: String(memberId).trim(),
            ipAddress: resolvedIp,
        },
        ...buildComponentConfigPayload({
            moduleName: 'Contacts',
            aspectType: 'getDevoteeDetails',
        }),
    };

    const response = await apiClient.post(
        ENDPOINTS.GET_DEVOTEE_DETAILS_WEB,
        payload,
        { signal, pre: false }
    );

    const rawList = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
            ? response.data
            : [];

    return rawList[0] || null;
};

/**
 * Updates devotee profile details using the complete `postProfileAPI` contract.
 * Preserves existing server fields and encodes sensitive contact fields in Base64.
 *
 * @param {Object} params
 * @param {string} params.devoteeId
 * @param {Object} params.profileData - Updated form state from UI
 * @param {Object} [params.existingProfile] - Original fetched profile object to preserve untouched fields
 * @param {string} [params.userName]
 * @param {string} [params.userToken]
 * @param {AbortSignal} [params.signal]
 * @returns {Promise<Object>}
 */
export const updateDevoteeProfile = async ({
    devoteeId,
    profileData,
    existingProfile = {},
    userName = '',
    userToken = '',
    signal,
}) => {
    if (!devoteeId) {
        throw new Error('Devotee ID (_id) is required for profile updates.');
    }

    const base = existingProfile || {};
    const firstName = (profileData.firstName ?? base.firstName ?? '').trim();
    const lastName = (profileData.lastName ?? base.lastName ?? '').trim();
    const fullName = `${firstName} ${lastName}`.trim();

    const sanitizedMembers = Array.isArray(profileData.memberDetail)
        ? profileData.memberDetail
            .filter((m) => m?.memberName && m.memberName.trim().length > 0)
            .map(buildMemberPayload)
        : [];

    const { addCompany, companyDetail } = buildCompanyDetailPayload(
        profileData,
        base
    );

    const zipValue = profileData.zipCode ?? base.zipCode ?? base.zip ?? '';

    const payload = {
        _id: devoteeId,
        dataJson: {
            refDataName: fullName,
            firstName,
            lastName,
            email: encodeBase64(profileData.email) || base.email || '',
            phone: encodeBase64(profileData.phone, true) || base.phone || '',
            zip: zipValue,
            zipCode: zipValue,
            cityTypes: toUpperSafe(profileData.cityTypes ?? base.cityTypes),
            stateTypes: toUpperSafe(profileData.stateTypes ?? base.stateTypes),
            addressLine1: profileData.addressLine1 ?? base.addressLine1 ?? '',
            addressLine2: profileData.addressLine2 ?? base.addressLine2 ?? '',
            county: profileData.county ?? base.county ?? '',
            rashi: toUpperSafe(profileData.rashi ?? base.rashi),
            gotraName: toUpperSafe(profileData.gotraName ?? base.gotraName),
            Nakshtra: toUpperSafe(profileData.Nakshtra ?? base.Nakshtra),
            dob: profileData.dob ?? base.dob ?? '',

            // Spouse & Household/Cumulative/Tax Indicators
            spouseName: profileData.spouseName ?? base.spouseName ?? '',
            spouseDob: profileData.spouseDob ?? base.spouseDob ?? '',
            spousePhone: encodeBase64(profileData.spousePhone, true),
            spouseEmail: encodeBase64(profileData.spouseEmail),
            spouseGotra: toUpperSafe(profileData.spouseGotra ?? base.spouseGotra),
            spouseNakshtra: toUpperSafe(
                profileData.spouseNakshtra ?? base.spouseNakshtra
            ),
            spouseRashi: toUpperSafe(profileData.spouseRashi ?? base.spouseRashi),
            householdInd: toYesNo(profileData.householdInd ?? base.householdInd),
            householdIndNoReason:
                profileData.householdIndNoReason ?? base.householdIndNoReason ?? '',
            householdIndOtherReason:
                profileData.householdIndOtherReason ?? base.householdIndOtherReason ?? '',
            isCumulativeInd: toYesNo(
                profileData.isCumulativeInd ?? base.isCumulativeInd
            ),
            isCumulativeIndReason:
                profileData.isCumulativeIndReason ?? base.isCumulativeIndReason ?? '',
            isCumulativeIndOtherReason:
                profileData.isCumulativeIndOtherReason ??
                base.isCumulativeIndOtherReason ??
                '',
            isTaxInd: toYesNo(profileData.isTaxInd ?? base.isTaxInd),
            isTaxIndNoReason:
                profileData.isTaxIndNoReason ?? base.isTaxIndNoReason ?? '',
            isTaxIndOtherReason:
                profileData.isTaxIndOtherReason ?? base.isTaxIndOtherReason ?? '',
            noSpouse: (profileData.spouseName ?? base.spouseName ?? '').trim()
                ? ''
                : 'noSpouse',

            // Preferences & Priest Request
            languagePreferenceName:
                profileData.languagePreferenceName ?? base.languagePreferenceName ?? null,
            requestForPriestName:
                profileData.requestForPriestName ?? base.requestForPriestName ?? null,
            priestEmail: encodeBase64(profileData.priestEmail ?? base.priestEmail),
            priestPhone: encodeBase64(
                profileData.priestPhone ?? base.priestPhone,
                true
            ),
            requestedPriestId:
                profileData.requestedPriestId ?? base.requestedPriestId ?? '',
            emailPref: profileData.emailPref ?? base.emailPref ?? 'NO',
            smsPref: profileData.smsPref ?? base.smsPref ?? '',
            phoneCallPref: profileData.phoneCallPref ?? base.phoneCallPref ?? '',

            // Company Details (both top-level & companyDetail[] array)
            companyName: profileData.companyName ?? base.companyName ?? '',
            companyEmail: encodeBase64(profileData.companyEmail),
            companyPhone: encodeBase64(profileData.companyPhone, true),
            website: profileData.website ?? base.website ?? '',
            companyStatus: profileData.companyStatus ?? base.companyStatus ?? 'ACTIVE',
            companyCumulativeInd: toYesNo(
                profileData.companyCumulativeInd ?? base.companyCumulativeInd
            ),
            addCompany,
            companyDetail,

            // Family Members
            memberDetail: sanitizedMembers,
            noFamily: sanitizedMembers.length > 0 ? '' : 'noFamily',

            // Registration Type (INDIVIDUAL | COMPANY)
            registrationType:
                profileData.registrationType ?? base.registrationType ?? 'INDIVIDUAL',
        },
        ...buildComponentConfigPayload({
            moduleName: 'Contacts',
            userName: userName || fullName || 'WEBSITE_USER',
        }),
    };

    const response = await apiClient.post(
        ENDPOINTS.POST_PROFILE_API,
        payload,
        {
            signal,
            token: userToken,
            pre: true,
        }
    );

    return response?.data || response;
};

/**
 * Updates a devotee's email address via `/api/auth/changeEmail`.
 *
 * @param {Object} params
 * @param {string} params.memberId
 * @param {string} params.userName
 * @param {string} params.email
 * @param {AbortSignal} [params.signal]
 * @returns {Promise<{ statusCode: number, message: string, data?: Object }>}
 */
export const changeDevoteeEmail = async ({
    memberId,
    userName,
    email,
    signal,
}) => {
    const cleanMemberId = String(memberId || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanUserName = String(userName || 'WEBSITE_USER').trim();

    if (!cleanMemberId) {
        throw new Error('Member ID is required to update email address.');
    }
    if (!cleanEmail) {
        throw new Error('Please enter a valid email address.');
    }

    const payload = {
        clientId: ENV_CONFIG.CLIENT_ID,
        userName: cleanUserName,
        memberId: cleanMemberId,
        email: cleanEmail,
    };

    try {
        const response = await apiClient.post(
            ENDPOINTS.CHANGE_EMAIL,
            payload,
            { signal, pre: false }
        );

        const parsed = parseAuthContactEnvelope(
            response,
            'Unable to update email address.'
        );

        if (parsed.statusCode !== 1) {
            const err = new Error(parsed.message);
            err.statusCode = parsed.statusCode;
            err.conflictData = parsed.data;
            throw err;
        }

        return {
            statusCode: 1,
            message: parsed.message || 'Email Id updated successfully',
            data: parsed.data,
        };
    } catch (rawErr) {
        if (
            rawErr?.isCanceled ||
            rawErr?.name === 'CanceledError' ||
            rawErr?.name === 'AbortError' ||
            rawErr?.statusCode !== undefined
        ) {
            throw rawErr;
        }
        const parsed = parseAuthContactEnvelope(
            rawErr,
            'Unable to update email address.'
        );
        const err = new Error(parsed.message);
        err.statusCode = parsed.statusCode || -1;
        err.conflictData = parsed.data;
        throw err;
    }
};

/**
 * Updates a devotee's mobile number via `/api/auth/changeMobileNumber`.
 *
 * @param {Object} params
 * @param {string} params.memberId
 * @param {string} params.userName
 * @param {string} params.mobile
 * @param {AbortSignal} [params.signal]
 * @returns {Promise<{ statusCode: number, message: string, data?: Object }>}
 */
export const changeDevoteeMobileNumber = async ({
    memberId,
    userName,
    mobile,
    signal,
}) => {
    const cleanMemberId = String(memberId || '').trim();
    const cleanMobile = String(mobile || '').replace(/\D/g, '').trim();
    const cleanUserName = String(userName || 'WEBSITE_USER').trim();

    if (!cleanMemberId) {
        throw new Error('Member ID is required to update mobile number.');
    }
    if (!cleanMobile || cleanMobile.length < 7) {
        throw new Error('Please enter a valid mobile number.');
    }

    const payload = {
        clientId: ENV_CONFIG.CLIENT_ID,
        userName: cleanUserName,
        memberId: cleanMemberId,
        mobile: cleanMobile,
    };

    try {
        const response = await apiClient.post(
            ENDPOINTS.CHANGE_MOBILE_NUMBER,
            payload,
            { signal, pre: false }
        );

        const parsed = parseAuthContactEnvelope(
            response,
            'Unable to update mobile number.'
        );

        if (parsed.statusCode !== 1) {
            const err = new Error(parsed.message);
            err.statusCode = parsed.statusCode;
            err.conflictData = parsed.data;
            throw err;
        }

        return {
            statusCode: 1,
            message: parsed.message || 'Mobile number updated successfully',
            data: parsed.data,
        };
    } catch (rawErr) {
        if (
            rawErr?.isCanceled ||
            rawErr?.name === 'CanceledError' ||
            rawErr?.name === 'AbortError' ||
            rawErr?.statusCode !== undefined
        ) {
            throw rawErr;
        }
        const parsed = parseAuthContactEnvelope(
            rawErr,
            'Unable to update mobile number.'
        );
        const err = new Error(parsed.message);
        err.statusCode = parsed.statusCode || -1;
        err.conflictData = parsed.data;
        throw err;
    }
};

export default {
    fetchDevoteeProfile,
    updateDevoteeProfile,
    changeDevoteeEmail,
    changeDevoteeMobileNumber,
};