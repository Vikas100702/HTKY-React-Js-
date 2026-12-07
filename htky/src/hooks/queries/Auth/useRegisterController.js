// import { useState, useRef, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAddCustomerDetail, useGetCompanyDetails } from './useRegisterQueries';
// import { useAuthStore } from '../../../store/useAuthStore';
// import { useModalStore } from '../../../store/useModalStore';

// export const useRegisterController = ({ redirectTo = "" } = {}) => {
//     const navigate = useNavigate();
//     const abortControllerRef = useRef(null);
//     const isAutoFillingRef = useRef(false);

//     const { mutateAsync: addCustomerDetail, isPending: isRegistering } = useAddCustomerDetail();
//     const { mutateAsync: fetchCompanyDetails, isPending: isFetchingCompany } = useGetCompanyDetails();

//     const authLogin = useAuthStore((state) => state.login);
//     const closeModal = useModalStore((state) => state.closeModal);

//     const [registrationType, setRegistrationType] = useState('INDIVIDUAL');
//     const [addCompany, setAddCompany] = useState(false);

//     // User Personal Details
//     const [email, setEmail] = useState('');
//     const [firstName, setFirstName] = useState('');
//     const [lastName, setLastName] = useState('');
//     const [phone, setPhone] = useState('');
//     const [countryCode, setCountryCode] = useState('+1');

//     // Company Details
//     const [companyEmail, setCompanyEmail] = useState('');
//     const [companyFirstName, setCompanyFirstName] = useState('');
//     const [companyLastName, setCompanyLastName] = useState('');
//     const [companyPhone, setCompanyPhone] = useState('');
//     const [companyCountryCode, setCompanyCountryCode] = useState('+1');
//     const [companyId, setCompanyId] = useState('');

//     const [error, setError] = useState('');
//     const [successMessage, setSuccessMessage] = useState('');
//     const [companyEmailError, setCompanyEmailError] = useState('');

//     useEffect(() => {
//         return () => {
//             if (abortControllerRef.current) {
//                 abortControllerRef.current.abort();
//             }
//         };
//     }, []);

//     const createAbortSignal = () => {
//         if (abortControllerRef.current) {
//             abortControllerRef.current.abort();
//         }
//         abortControllerRef.current = new AbortController();
//         return abortControllerRef.current.signal;
//     };

//     const handleRegistrationTypeChange = (type) => {
//         setRegistrationType(type);
//         setError('');
//         setCompanyEmailError('');
//         if (type === 'COMPANY') {
//             setAddCompany(false);
//         }
//     };

//     const handleAddCompanyToggle = (checked) => {
//         setAddCompany(checked);
//         setError('');
//         setCompanyEmailError('');
//         if (!checked) {
//             setCompanyEmail('');
//             setCompanyFirstName('');
//             setCompanyLastName('');
//             setCompanyPhone('');
//             setCompanyId('');
//         }
//     };

//     const handleLookupCompanyDetails = async (targetEmail) => {
//         if (isAutoFillingRef.current) return;

//         try {
//             setError('');
//             setCompanyEmailError('');

//             const cleanEmail = targetEmail ? targetEmail.trim() : '';
//             if (!cleanEmail || !cleanEmail.includes('@')) return;

//             const signal = createAbortSignal();
//             const response = await fetchCompanyDetails({
//                 email: cleanEmail,
//                 signal
//             });

//             const isSuccess = response?.statusCode === 1 || response?.statusCode === '1';
//             const companyDataList = response?.data;

//             if (isSuccess && Array.isArray(companyDataList) && companyDataList.length > 0) {
//                 const matchedCompany = companyDataList[0];
//                 const compDetails = matchedCompany?.companyDetail?.[0];

//                 isAutoFillingRef.current = true;

//                 setCompanyFirstName(matchedCompany.firstName || compDetails?.companyFirstName || '');
//                 setCompanyLastName(matchedCompany.lastName || compDetails?.companyLastName || '');
//                 setCompanyEmail(matchedCompany.email || compDetails?.companyEmail || cleanEmail);

//                 const resolvedPhone = matchedCompany.phone || compDetails?.companyPhone || '';
//                 setCompanyPhone(resolvedPhone);

//                 if (matchedCompany.contryCode) {
//                     setCompanyCountryCode(matchedCompany.contryCode);
//                 }
//                 setCompanyId(matchedCompany._id || compDetails?.companyId || '');

//                 setTimeout(() => {
//                     isAutoFillingRef.current = false;
//                 }, 150);
//             } else {
//                 setCompanyEmailError('Company not found with this email.');
//                 setCompanyFirstName('');
//                 setCompanyLastName('');
//                 setCompanyPhone('');
//                 setCompanyId('');
//             }
//         } catch (err) {
//             isAutoFillingRef.current = false;
//             if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
//             setCompanyEmailError('Unable to fetch company details. Please try again.');
//         }
//     };

//     const handleRegisterSubmit = async (e) => {
//         if (e) e.preventDefault();
//         setError('');   
//         setSuccessMessage('');

//         const isCompanyType = registrationType === 'COMPANY';
//         const isIndividualWithCompany = registrationType === 'INDIVIDUAL' && addCompany;

//         if (registrationType === 'INDIVIDUAL') {
//             if (!email.trim()) {
//                 setError('Please enter your Email.');
//                 return;
//             }
//             if (!firstName.trim()) {
//                 setError('Please enter your First Name.');
//                 return;
//             }
//             if (!lastName.trim()) {
//                 setError('Please enter your Last Name.');
//                 return;
//             }
//             if (!phone || !phone.trim()) {
//                 setError('Please enter your Phone Number.');
//                 return;
//             }
//         }

//         if (isCompanyType || isIndividualWithCompany) {
//             if (!companyEmail.trim()) {
//                 setError('Please enter Company Email.');
//                 return;
//             }
//             if (!companyFirstName.trim()) {
//                 setError('Please enter Company First Name.');
//                 return;
//             }
//             if (!companyLastName.trim()) {
//                 setError('Please enter Company Last Name.');
//                 return;
//             }

//             if (isIndividualWithCompany && (!companyId && companyEmailError)) {
//                 setError('Cannot register: Company details could not be verified.');
//                 return;
//             }
//         }

//         const payloadData = {
//             registrationType,
//             addCompany: isCompanyType ? 'NO' : (addCompany ? 'YES' : 'NO'),
//             firstName: firstName.trim(),
//             lastName: lastName.trim(),
//             email: email.trim(),
//             phone: phone.trim(),
//             countryCode,
//             companyEmail: (isCompanyType || isIndividualWithCompany) ? companyEmail.trim() : '',
//             companyFirstName: (isCompanyType || isIndividualWithCompany) ? companyFirstName.trim() : '',
//             companyLastName: (isCompanyType || isIndividualWithCompany) ? companyLastName.trim() : '',
//             companyPhone: (isCompanyType || isIndividualWithCompany) ? companyPhone.trim() : '',
//             companyCountryCode: (isCompanyType || isIndividualWithCompany) ? companyCountryCode : '+1',
//             companyId: companyId.trim(),
//         };

//         try {
//             const signal = createAbortSignal();
//             const response = await addCustomerDetail({ formData: payloadData, signal });

//             const isSuccess = response?.statusCode === 1 || response?.statusCode === '1';

//             if (isSuccess) {
//                 setSuccessMessage('Registration successful! Logging you in...');

//                 authLogin({
//                     firstName: payloadData.firstName,
//                     lastName: payloadData.lastName,
//                     email: payloadData.email,
//                     phone: payloadData.phone,
//                     countryCode: payloadData.countryCode,
//                     token: response?.token || 'registered_member_token',
//                 });

//                 setTimeout(() => {
//                     closeModal();
//                     navigate(redirectTo || '/dashboard');
//                 }, 1000);
//             } else {
//                 setError(response?.message || 'Registration failed. Please try again.');
//             }
//         } catch (err) {
//             if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
//             setError(err?.response?.data?.message || err?.message || 'An error occurred during registration.');
//         }
//     };

//     return {
//         registrationType,
//         handleRegistrationTypeChange,
//         addCompany,
//         handleAddCompanyToggle,
//         email,
//         setEmail,
//         firstName,
//         setFirstName,
//         lastName,
//         setLastName,
//         phone,
//         setPhone,
//         countryCode,
//         setCountryCode,
//         companyEmail,
//         setCompanyEmail: (val) => {
//             setCompanyEmail(val);
//             if (!isAutoFillingRef.current && registrationType === 'INDIVIDUAL' && addCompany && val && val.includes('@')) {
//                 handleLookupCompanyDetails(val);
//             }
//         },
//         companyFirstName,
//         setCompanyFirstName,
//         companyLastName,
//         setCompanyLastName,
//         companyPhone,
//         setCompanyPhone,
//         companyCountryCode,
//         setCompanyCountryCode,
//         companyId,
//         handleRegisterSubmit,
//         isLoading: isRegistering || isFetchingCompany,
//         error,
//         successMessage,
//         companyEmailError,
//     };
// };



/**
 * @file htky/src/hooks/queries/Auth/useRegisterController.js
 * @description Headless business logic controller for Devotee & Company Registration.
 * Handles duplicate account verification (masking exposed phone numbers),
 * Firebase Phone OTP dispatch/confirmation with 90s resend cooldown,
 * AbortController lifecycle safety, and final customer registration.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAddCustomerDetail, useGetCompanyDetails } from './useRegisterQueries';
import { useCheckDevoteeExist } from './useAuthQueries';
import {
    requestPhoneOtp,
    confirmPhoneOtp,
    cleanupRecaptchaVerifier,
} from '../../../services/firebaseAuthService';
import { useAuthStore } from '../../../store/useAuthStore';
import { useModalStore } from '../../../store/useModalStore';

const OTP_RESEND_SECONDS = 90;

/**
 * Sanitizes backend duplicate-check messages so raw phone digits are never leaked in the UI.
 *
 * @param {string} rawMessage - Raw message returned by CHECK_USER_EXIST API.
 * @param {'email' | 'phone'} channel - Channel being checked.
 * @returns {string} Privacy-safe user-facing message.
 */
const sanitizeDuplicateMessage = (rawMessage = '', channel = 'email') => {
    const msg = String(rawMessage || '').trim();
    const lower = msg.toLowerCase();

    if (channel === 'email') {
        if (/\d{7,}/.test(msg) || lower.includes('already registered') || lower.includes('already exist')) {
            return 'This email ID is already registered with another phone number. Please sign in or use a different email.';
        }
        return msg || 'This email ID is already registered. Please sign in.';
    }

    if (lower.includes('already registered') || lower.includes('already exist') || /\d{7,}/.test(msg)) {
        return 'This phone number is already registered. Please sign in or use a different phone number.';
    }
    return msg || 'This phone number is already registered. Please sign in.';
};

/**
 * Evaluates whether the CHECK_USER_EXIST API response indicates an existing account.
 *
 * @param {Object} response - API response envelope.
 * @returns {boolean} True if user already exists.
 */
const isExistingAccountResponse = (response) => {
    if (!response) return false;
    const status = response?.statusCode;
    const msg = String(response?.message || '').toLowerCase();

    if (status === 1 || status === '1') {
        if (Array.isArray(response?.data) && response.data.length > 0) return true;
        if (response?.data && !Array.isArray(response.data) && Object.keys(response.data).length > 0) return true;
    }

    if (
        msg.includes('already exist') ||
        msg.includes('already registered') ||
        msg.includes('registered with')
    ) {
        return true;
    }

    return false;
};

/**
 * Formats remaining cooldown seconds into M:SS (e.g., 90 -> "1:30").
 *
 * @param {number} totalSeconds - Remaining seconds.
 * @returns {string} Formatted countdown string.
 */
export const formatOtpCooldown = (totalSeconds) => {
    const safe = Math.max(0, Number(totalSeconds) || 0);
    const mins = Math.floor(safe / 60);
    const secs = String(safe % 60).padStart(2, '0');
    return `${mins}:${secs}`;
};

export const useRegisterController = ({ redirectTo = '' } = {}) => {
    const navigate = useNavigate();
    const abortControllerRef = useRef(null);
    const companyAbortControllerRef = useRef(null);
    const isAutoFillingRef = useRef(false);
    const confirmationResultRef = useRef(null);
    const redirectTimerRef = useRef(null);

    const { mutateAsync: addCustomerDetail, isPending: isRegistering } = useAddCustomerDetail();
    const { mutateAsync: fetchCompanyDetails, isPending: isFetchingCompany } = useGetCompanyDetails();
    const { mutateAsync: checkDevoteeExist, isPending: isCheckingExistence } = useCheckDevoteeExist();

    const authLogin = useAuthStore((state) => state.login);
    const closeModal = useModalStore((state) => state.closeModal);

    const [registrationType, setRegistrationType] = useState('INDIVIDUAL');
    const [addCompany, setAddCompany] = useState(false);

    // Individual Personal Details
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [countryCode, setCountryCode] = useState('+1');

    // Company Details
    const [companyEmail, setCompanyEmail] = useState('');
    const [companyFirstName, setCompanyFirstName] = useState('');
    const [companyLastName, setCompanyLastName] = useState('');
    const [companyPhone, setCompanyPhone] = useState('');
    const [companyCountryCode, setCompanyCountryCode] = useState('+1');
    const [companyId, setCompanyId] = useState('');

    // Phone OTP Verification States
    const [otpCode, setOtpCode] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [verifiedPhoneKey, setVerifiedPhoneKey] = useState('');
    const [otpTimerSeconds, setOtpTimerSeconds] = useState(0);

    // Feedback States
    const [error, setError] = useState('');
    const [otpError, setOtpError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [companyEmailError, setCompanyEmailError] = useState('');

    const resetOtpState = useCallback(() => {
        confirmationResultRef.current = null;
        setOtpCode('');
        setIsOtpSent(false);
        setIsPhoneVerified(false);
        setVerifiedPhoneKey('');
        setOtpTimerSeconds(0);
        setOtpError('');
        cleanupRecaptchaVerifier();
    }, []);

    // Unmount cleanup for AbortControllers, reCAPTCHA DOM instance, and redirect timeout
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            if (companyAbortControllerRef.current) {
                companyAbortControllerRef.current.abort();
            }
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
            cleanupRecaptchaVerifier();
        };
    }, []);

    // Resend OTP countdown interval with deterministic cleanup
    useEffect(() => {
        if (otpTimerSeconds <= 0) return undefined;

        const intervalId = setInterval(() => {
            setOtpTimerSeconds((prev) => (prev > 1 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(intervalId);
    }, [otpTimerSeconds]);

    const createAbortSignal = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
        return abortControllerRef.current.signal;
    };

    const handleRegistrationTypeChange = (type) => {
        if (type === registrationType) return;
        setRegistrationType(type);
        setError('');
        setCompanyEmailError('');
        resetOtpState();
        if (type === 'COMPANY') {
            setAddCompany(false);
        }
    };

    const handleAddCompanyToggle = (checked) => {
        setAddCompany(checked);
        setError('');
        setCompanyEmailError('');
        if (!checked) {
            setCompanyEmail('');
            setCompanyFirstName('');
            setCompanyLastName('');
            setCompanyPhone('');
            setCompanyId('');
        }
    };

    const handlePhoneValueChange = (val) => {
        setPhone(val);
        if (registrationType === 'INDIVIDUAL') {
            const nextKey = `${countryCode}:${String(val || '').trim()}`;
            if (isPhoneVerified || isOtpSent) {
                if (nextKey !== verifiedPhoneKey) {
                    resetOtpState();
                }
            }
        }
    };

    const handleCountryCodeValueChange = (code) => {
        setCountryCode(code);
        if (registrationType === 'INDIVIDUAL' && (isPhoneVerified || isOtpSent)) {
            const nextKey = `${code}:${String(phone || '').trim()}`;
            if (nextKey !== verifiedPhoneKey) {
                resetOtpState();
            }
        }
    };

    const handleCompanyPhoneValueChange = (val) => {
        setCompanyPhone(val);
        if (registrationType === 'COMPANY') {
            const nextKey = `${companyCountryCode}:${String(val || '').trim()}`;
            if ((isPhoneVerified || isOtpSent) && nextKey !== verifiedPhoneKey) {
                resetOtpState();
            }
        }
    };

    const handleCompanyCountryCodeValueChange = (code) => {
        setCompanyCountryCode(code);
        if (registrationType === 'COMPANY' && (isPhoneVerified || isOtpSent)) {
            const nextKey = `${code}:${String(companyPhone || '').trim()}`;
            if (nextKey !== verifiedPhoneKey) {
                resetOtpState();
            }
        }
    };

    const handleLookupCompanyDetails = async (targetEmail) => {
        if (isAutoFillingRef.current) return;

        try {
            setError('');
            setCompanyEmailError('');

            const cleanEmail = targetEmail ? targetEmail.trim() : '';
            if (!cleanEmail || !cleanEmail.includes('@')) return;

            if (companyAbortControllerRef.current) {
                companyAbortControllerRef.current.abort();
            }
            companyAbortControllerRef.current = new AbortController();

            const response = await fetchCompanyDetails({
                email: cleanEmail,
                signal: companyAbortControllerRef.current.signal,
            });

            const isSuccess = response?.statusCode === 1 || response?.statusCode === '1';
            const companyDataList = response?.data;

            if (isSuccess && Array.isArray(companyDataList) && companyDataList.length > 0) {
                const matchedCompany = companyDataList[0];
                const compDetails = matchedCompany?.companyDetail?.[0];

                isAutoFillingRef.current = true;

                setCompanyFirstName(matchedCompany.firstName || compDetails?.companyFirstName || '');
                setCompanyLastName(matchedCompany.lastName || compDetails?.companyLastName || '');
                setCompanyEmail(matchedCompany.email || compDetails?.companyEmail || cleanEmail);

                const resolvedPhone = matchedCompany.phone || compDetails?.companyPhone || '';
                setCompanyPhone(resolvedPhone);

                if (matchedCompany.contryCode) {
                    setCompanyCountryCode(matchedCompany.contryCode);
                }
                setCompanyId(matchedCompany._id || compDetails?.companyId || '');

                setTimeout(() => {
                    isAutoFillingRef.current = false;
                }, 150);
            } else {
                setCompanyEmailError('Company not found with this email.');
                setCompanyFirstName('');
                setCompanyLastName('');
                setCompanyPhone('');
                setCompanyId('');
            }
        } catch (err) {
            isAutoFillingRef.current = false;
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
            setCompanyEmailError('Unable to fetch company details. Please try again.');
        }
    };

    /**
     * Validates duplicate email & phone via CHECK_USER_EXIST before dispatching Firebase SMS OTP.
     * Enforces Rule #1: INDIVIDUAL verifies personal `phone`; COMPANY verifies `companyPhone`.
     */
    const handleSendRegistrationOtp = async () => {
        if (isSendingOtp || isCheckingExistence) return;

        setError('');
        setOtpError('');
        setSuccessMessage('');

        const isCompany = registrationType === 'COMPANY';
        const targetEmail = isCompany ? companyEmail.trim() : email.trim();
        const targetPhone = isCompany ? companyPhone.trim() : phone.trim();
        const targetCountryCode = isCompany ? companyCountryCode : countryCode;

        if (!targetEmail || !targetEmail.includes('@')) {
            setError(isCompany ? 'Please enter a valid Company Email before requesting OTP.' : 'Please enter a valid Email before requesting OTP.');
            return;
        }

        if (!targetPhone || targetPhone.replace(/\D/g, '').length < 6) {
            setError(isCompany ? 'Please enter a valid Company Phone Number.' : 'Please enter a valid Phone Number.');
            return;
        }

        const signal = createAbortSignal();

        try {
            // Step 1: Verify Email is not already registered (masking any leaked phone number)
            const emailCheckRes = await checkDevoteeExist({
                credentials: { email: targetEmail },
                signal,
            });

            if (isExistingAccountResponse(emailCheckRes)) {
                setError(sanitizeDuplicateMessage(emailCheckRes?.message, 'email'));
                return;
            }

            // Step 2: Verify Phone Number is not already registered before consuming SMS quota
            const phoneCheckRes = await checkDevoteeExist({
                credentials: { phone: targetPhone },
                signal,
            });

            if (isExistingAccountResponse(phoneCheckRes)) {
                setError(sanitizeDuplicateMessage(phoneCheckRes?.message, 'phone'));
                return;
            }

            // Step 3: Dispatch Firebase SMS OTP
            setIsSendingOtp(true);
            const confirmationResult = await requestPhoneOtp(
                targetPhone,
                targetCountryCode,
                'register-recaptcha-container'
            );

            confirmationResultRef.current = confirmationResult;
            setVerifiedPhoneKey(`${targetCountryCode}:${targetPhone}`);
            setOtpCode('');
            setIsOtpSent(true);
            setOtpTimerSeconds(OTP_RESEND_SECONDS);
        } catch (err) {
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
            console.error(`[HTKY_APM][REGISTER_SEND_OTP_ERROR] ${new Date().toISOString()}`, {
                registrationType,
                message: err?.message || err,
            });
            setOtpError(err?.message || 'Unable to send OTP. Please verify your phone number and try again.');
        } finally {
            setIsSendingOtp(false);
        }
    };

    /**
     * Confirms the 6-digit SMS OTP entered inline by the user.
     */
    const handleVerifyRegistrationOtp = async () => {
        if (isVerifyingOtp || isPhoneVerified) return;

        setError('');
        setOtpError('');

        const cleanOtp = String(otpCode || '').replace(/\D/g, '');
        if (cleanOtp.length !== 6) {
            setOtpError('Please enter the complete 6-digit OTP code.');
            return;
        }

        try {
            setIsVerifyingOtp(true);
            await confirmPhoneOtp(confirmationResultRef.current, cleanOtp);
            setIsPhoneVerified(true);
            setIsOtpSent(false);
            setOtpTimerSeconds(0);
            setOtpError('');
        } catch (err) {
            console.error(`[HTKY_APM][REGISTER_VERIFY_OTP_ERROR] ${new Date().toISOString()}`, {
                registrationType,
                message: err?.message || err,
            });
            setOtpError(err?.message || 'Invalid OTP. Please check the code and try again.');
        } finally {
            setIsVerifyingOtp(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        if (e) e.preventDefault();
        setError('');
        setOtpError('');
        setSuccessMessage('');

        const isCompanyType = registrationType === 'COMPANY';
        const isIndividualWithCompany = registrationType === 'INDIVIDUAL' && addCompany;

        if (registrationType === 'INDIVIDUAL') {
            if (!email.trim()) {
                setError('Please enter your Email.');
                return;
            }
            if (!firstName.trim()) {
                setError('Please enter your First Name.');
                return;
            }
            if (!lastName.trim()) {
                setError('Please enter your Last Name.');
                return;
            }
            if (!phone || !phone.trim()) {
                setError('Please enter your Phone Number.');
                return;
            }
        }

        if (isCompanyType || isIndividualWithCompany) {
            if (!companyEmail.trim()) {
                setError('Please enter Company Email.');
                return;
            }
            if (!companyFirstName.trim()) {
                setError('Please enter Company First Name.');
                return;
            }
            if (!companyLastName.trim()) {
                setError('Please enter Company Last Name.');
                return;
            }
            if (isCompanyType && (!companyPhone || !companyPhone.trim())) {
                setError('Please enter Company Phone Number.');
                return;
            }
            if (isIndividualWithCompany && (!companyId && companyEmailError)) {
                setError('Cannot register: Company details could not be verified.');
                return;
            }
        }

        // Enforce mandatory Phone OTP verification before registration
        if (!isPhoneVerified) {
            setError(
                isCompanyType
                    ? 'Please verify your Company Phone Number via OTP before registering.'
                    : 'Please verify your Phone Number via OTP before registering.'
            );
            return;
        }

        const payloadData = {
            registrationType,
            addCompany: isCompanyType ? 'NO' : (addCompany ? 'YES' : 'NO'),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            countryCode,
            companyEmail: (isCompanyType || isIndividualWithCompany) ? companyEmail.trim() : '',
            companyFirstName: (isCompanyType || isIndividualWithCompany) ? companyFirstName.trim() : '',
            companyLastName: (isCompanyType || isIndividualWithCompany) ? companyLastName.trim() : '',
            companyPhone: (isCompanyType || isIndividualWithCompany) ? companyPhone.trim() : '',
            companyCountryCode: (isCompanyType || isIndividualWithCompany) ? companyCountryCode : '+1',
            companyId: companyId.trim(),
        };

        try {
            const signal = createAbortSignal();
            const response = await addCustomerDetail({ formData: payloadData, signal });

            const isSuccess = response?.statusCode === 1 || response?.statusCode === '1';

            if (isSuccess) {
                setSuccessMessage('Registration successful! Logging you in...');

                authLogin({
                    firstName: isCompanyType ? payloadData.companyFirstName : payloadData.firstName,
                    lastName: isCompanyType ? payloadData.companyLastName : payloadData.lastName,
                    email: isCompanyType ? payloadData.companyEmail : payloadData.email,
                    phone: isCompanyType ? payloadData.companyPhone : payloadData.phone,
                    countryCode: isCompanyType ? payloadData.companyCountryCode : payloadData.countryCode,
                    token: response?.token || 'registered_member_token',
                });

                redirectTimerRef.current = setTimeout(() => {
                    closeModal();
                    navigate(redirectTo || '/dashboard');
                }, 1000);
            } else {
                setError(response?.message || 'Registration failed. Please try again.');
            }
        } catch (err) {
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
            console.error(`[HTKY_APM][REGISTER_SUBMIT_ERROR] ${new Date().toISOString()}`, {
                registrationType,
                message: err?.message || err,
            });
            setError(err?.response?.data?.message || err?.message || 'An error occurred during registration.');
        }
    };

    return {
        registrationType,
        handleRegistrationTypeChange,
        addCompany,
        handleAddCompanyToggle,
        email,
        setEmail,
        firstName,
        setFirstName,
        lastName,
        setLastName,
        phone,
        setPhone: handlePhoneValueChange,
        countryCode,
        setCountryCode: handleCountryCodeValueChange,
        companyEmail,
        setCompanyEmail: (val) => {
            setCompanyEmail(val);
            if (!isAutoFillingRef.current && registrationType === 'INDIVIDUAL' && addCompany && val && val.includes('@')) {
                handleLookupCompanyDetails(val);
            }
        },
        companyFirstName,
        setCompanyFirstName,
        companyLastName,
        setCompanyLastName,
        companyPhone,
        setCompanyPhone: handleCompanyPhoneValueChange,
        companyCountryCode,
        setCompanyCountryCode: handleCompanyCountryCodeValueChange,
        companyId,
        // Inline Phone OTP controls
        otpCode,
        setOtpCode,
        isOtpSent,
        isSendingOtp: isSendingOtp || isCheckingExistence,
        isVerifyingOtp,
        isPhoneVerified,
        otpTimerSeconds,
        formattedOtpTimer: formatOtpCooldown(otpTimerSeconds),
        otpError,
        handleSendRegistrationOtp,
        handleVerifyRegistrationOtp,
        resetOtpState,
        handleRegisterSubmit,
        isLoading: isRegistering || isFetchingCompany || isSendingOtp || isCheckingExistence || isVerifyingOtp,
        error,
        successMessage,
        companyEmailError,
    };
};
