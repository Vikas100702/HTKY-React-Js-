import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    useCheckDevoteeExist,
    useCustomerLogin,
    useSendEmailCode,
    useVerifyEmailCode,
} from './useAuthQueries';
import {
    renderAndVerifyVisibleRecaptcha,
    requestPhoneOtp,
    confirmPhoneOtp,
    cleanupRecaptchaVerifier,
} from '../../../services/firebaseAuthService';
import { useAuthStore } from '../../../store/useAuthStore';
import { useModalStore } from '../../../store/useModalStore';

export const useSignInController = ({ requireOtp = true, redirectTo = '' } = {}) => {
    const navigate = useNavigate();
    const abortControllerRef = useRef(null);
    const isMountedRef = useRef(true);
    const flowGenerationRef = useRef(0);

    // Server State Mutations (Backend API)
    const { mutateAsync: checkExist, isPending: isChecking } = useCheckDevoteeExist();
    const { mutateAsync: sendEmailOtp, isPending: isSendingEmailOtp } = useSendEmailCode();
    const { mutateAsync: verifyEmailOtp, isPending: isVerifyingEmailOtp } = useVerifyEmailCode();
    const { mutateAsync: login, isPending: isLoggingIn } = useCustomerLogin();

    // Global State Controllers
    const authLogin = useAuthStore((state) => state.login);
    const closeModal = useModalStore((state) => state.closeModal);

    // Local Controller State
    const [error, setError] = useState('');
    const [registrationMsg, setRegistrationMsg] = useState('');

    // Auth Channel State: null | 'email' | 'phone'
    const [otpChannel, setOtpChannel] = useState(null);
    const [otpTarget, setOtpTarget] = useState('');
    const [countryCode, setCountryCode] = useState('+1');

    // Visible reCAPTCHA & Firebase Phone Auth State
    const [isCaptchaStep, setIsCaptchaStep] = useState(false);
    const [pendingPhoneDisplay, setPendingPhoneDisplay] = useState('');
    const [phoneConfirmationResult, setPhoneConfirmationResult] = useState(null);
    const [isSendingPhoneOtp, setIsSendingPhoneOtp] = useState(false);
    const [isVerifyingPhoneOtp, setIsVerifyingPhoneOtp] = useState(false);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            flowGenerationRef.current += 1;
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            cleanupRecaptchaVerifier();
        };
    }, []);

    const createAbortSignal = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
        return abortControllerRef.current.signal;
    };

    const handlePostLoginNavigation = (userData) => {
        if (redirectTo) {
            navigate(redirectTo);
            return;
        }

        const isProfileIncomplete = !userData?.firstName || !userData?.addressLine1;

        if (isProfileIncomplete) {
            const wantToCompleteProfile = window.confirm(
                'Welcome! It looks like your profile is incomplete. Would you like to complete it now?'
            );
            navigate(wantToCompleteProfile ? '/profile' : '/dashboard');
        } else {
            navigate('/dashboard');
        }
    };

    const handleSendEmailOtp = async (email) => {
        try {
            setError('');
            setRegistrationMsg('');
            const cleanEmail = typeof email === 'string' ? email.trim() : '';

            if (!cleanEmail) {
                setError('Please enter a valid email address.');
                return false;
            }

            const signal = createAbortSignal();

            const existRes = await checkExist({
                credentials: { email: cleanEmail, phone: '' },
                signal,
            });

            const userExists =
                (existRes?.statusCode === 1 || existRes?.statusCode === '1') &&
                Array.isArray(existRes?.data) &&
                existRes.data.length > 0;

            if (!userExists) {
                setRegistrationMsg('Account not found. Please register as a new devotee.');
                return false;
            }

            const response = await sendEmailOtp({ emailID: cleanEmail, signal });
            const payloadUser = response?.user || response?.data?.user || response?.data;
            const isSuccess =
                payloadUser?.statusCode === 1 ||
                payloadUser?.statusCode === '1' ||
                response?.statusCode === 1;

            if (isSuccess) {
                setOtpTarget(cleanEmail);
                setOtpChannel('email');
                return true;
            }

            setError(payloadUser?.message || 'Failed to send OTP code. Please try again.');
            return false;
        } catch (err) {
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') return false;
            console.error(`[HTKY_APM][SIGNIN_EMAIL_OTP_ERROR] ${new Date().toISOString()}`, {
                message: err?.message || err,
            });
            setError(err?.response?.data?.message || err?.message || 'Failed to process request.');
            return false;
        }
    };

    const handleVerifyEmailOtp = async (code, overrideEmail = '') => {
        try {
            setError('');
            setRegistrationMsg('');
            const targetEmail = (overrideEmail || otpTarget || '').trim();
            const cleanCode = code != null ? String(code).trim() : '';

            if (!targetEmail) {
                setError('Email address is missing. Please re-enter your email.');
                setOtpChannel(null);
                return;
            }

            if (!cleanCode || cleanCode.length < 4) {
                setError('Please enter a valid verification code.');
                return;
            }

            const signal = createAbortSignal();

            const response = await verifyEmailOtp({
                emailID: targetEmail,
                code: cleanCode,
                signal,
            });

            const payloadUser = response?.user || response?.data?.user || response?.data;
            const isSuccess =
                payloadUser?.statusCode === 1 ||
                payloadUser?.statusCode === '1' ||
                response?.statusCode === 1;

            if (isSuccess) {
                const loginRes = await login({
                    credentials: { email: targetEmail, phone: '' },
                    signal,
                });

                const userData = loginRes?.data?.[0];
                if (userData && (loginRes?.statusCode === 1 || loginRes?.statusCode === '1')) {
                    const sessionUserData = {
                        ...userData,
                        _id: userData._id,
                        email: targetEmail,
                        token: userData.token || payloadUser?.token || 'verified_member_token',
                        countryCode: countryCode || userData.contryCode || '+1',
                        contryCode: countryCode || userData.contryCode || '+1',
                    };

                    authLogin(sessionUserData);
                    closeModal();
                    handlePostLoginNavigation(sessionUserData);
                } else {
                    setError('Login failed after OTP verification. Please try again.');
                }
            } else {
                setError(payloadUser?.message || 'Invalid or expired OTP. Please verify and try again.');
            }
        } catch (err) {
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
            console.error(`[HTKY_APM][SIGNIN_VERIFY_EMAIL_ERROR] ${new Date().toISOString()}`, {
                message: err?.message || err,
            });
            setError(err?.response?.data?.message || err?.message || 'OTP verification failed. Please try again.');
        }
    };

    /**
     * Step 1 & 2 of Phone Sign-In:
     * - Checks devotee existence
     * - Reveals the visible reCAPTCHA v2 widget (`isCaptchaStep = true`)
     * - Awaits user solving "I'm not a robot"
     * - Automatically dispatches Firebase SMS OTP and advances to `otpChannel = 'phone'`
     */
    const handleSendPhoneOtp = async (
        rawPhone,
        dialCode = '+1',
        containerId = 'recaptcha-container'
    ) => {
        const currentGen = ++flowGenerationRef.current;

        try {
            setError('');
            setRegistrationMsg('');

            const cleanPhone = String(rawPhone || '').replace(/[^0-9]/g, '');
            if (!cleanPhone || cleanPhone.length < 6) {
                setError('Please enter a valid phone number.');
                return false;
            }

            setIsSendingPhoneOtp(true);

            // Step 1: Check if devotee exists before rendering Captcha / consuming SMS quota
            const signal = createAbortSignal();
            const existRes = await checkExist({
                credentials: { email: '', phone: cleanPhone },
                signal,
            });

            if (!isMountedRef.current || currentGen !== flowGenerationRef.current) {
                return false;
            }

            const userExists =
                Array.isArray(existRes?.data) &&
                existRes.data.length > 0 &&
                (existRes?.statusCode === 1 || existRes?.statusCode === '1');

            if (!userExists) {
                setRegistrationMsg('Account not found. Please register as a new devotee.');
                setIsSendingPhoneOtp(false);
                return false;
            }

            // Step 2: Reveal visible reCAPTCHA ("I'm not a robot") and await user completion
            const normalizedDial = String(dialCode || '+1').startsWith('+')
                ? String(dialCode || '+1')
                : `+${dialCode}`;

            setPendingPhoneDisplay(`${normalizedDial} ${cleanPhone}`);
            setCountryCode(normalizedDial);
            setIsCaptchaStep(true);
            setIsSendingPhoneOtp(false);

            // Wait one paint frame so `#recaptcha-container` is visible in the DOM
            await new Promise((resolve) => setTimeout(resolve, 60));

            if (!isMountedRef.current || currentGen !== flowGenerationRef.current) {
                return false;
            }

            const verifiedVerifier = await renderAndVerifyVisibleRecaptcha(containerId);

            if (!isMountedRef.current || currentGen !== flowGenerationRef.current) {
                cleanupRecaptchaVerifier(containerId);
                return false;
            }

            // Step 3: Captcha solved -> Automatically dispatch Firebase SMS OTP
            setIsSendingPhoneOtp(true);
            const confirmation = await requestPhoneOtp(
                cleanPhone,
                normalizedDial,
                containerId,
                verifiedVerifier
            );

            if (!isMountedRef.current || currentGen !== flowGenerationRef.current) {
                return false;
            }

            setPhoneConfirmationResult(confirmation);
            setOtpTarget(cleanPhone);
            setIsCaptchaStep(false);
            setOtpChannel('phone');
            setIsSendingPhoneOtp(false);
            return true;
        } catch (err) {
            if (!isMountedRef.current || currentGen !== flowGenerationRef.current) {
                return false;
            }
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') {
                setIsSendingPhoneOtp(false);
                return false;
            }
            console.error(`[HTKY_APM][SIGNIN_PHONE_OTP_ERROR] ${new Date().toISOString()}`, {
                code: err?.code || '',
                message: err?.message || err,
            });
            setIsCaptchaStep(false);
            setIsSendingPhoneOtp(false);
            setError(err?.message || 'Failed to verify security check or send OTP.');
            return false;
        }
    };

    const handleVerifyPhoneOtp = async (otpCode) => {
        try {
            setError('');
            setRegistrationMsg('');
            setIsVerifyingPhoneOtp(true);

            if (!phoneConfirmationResult) {
                setError('OTP session expired. Please request a new OTP.');
                setIsVerifyingPhoneOtp(false);
                return;
            }

            // Verify OTP with Firebase
            await confirmPhoneOtp(phoneConfirmationResult, otpCode);

            // Login to fetch user session data
            const signal = createAbortSignal();
            const loginRes = await login({
                credentials: { email: '', phone: otpTarget },
                signal,
            });

            const userData = loginRes?.data?.[0];
            if (userData && (loginRes?.statusCode === 1 || loginRes?.statusCode === '1')) {
                const sessionUserData = {
                    ...userData,
                    countryCode: countryCode || userData.contryCode || '+1',
                    contryCode: countryCode || userData.contryCode || '+1',
                };

                authLogin(sessionUserData);
                closeModal();
                handlePostLoginNavigation(sessionUserData);
            } else {
                setError('Login failed after OTP verification. Please try again.');
            }

            setIsVerifyingPhoneOtp(false);
        } catch (err) {
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') {
                setIsVerifyingPhoneOtp(false);
                return;
            }
            console.error(`[HTKY_APM][SIGNIN_VERIFY_PHONE_ERROR] ${new Date().toISOString()}`, {
                code: err?.code || '',
                message: err?.message || err,
            });
            setIsVerifyingPhoneOtp(false);
            setError(err?.message || 'Phone OTP verification failed.');
        }
    };

    const handleDirectLoginWithoutOtp = async ({ email = '', phone = '', dialCode = '' }) => {
        try {
            setError('');
            setRegistrationMsg('');

            const cleanEmail = String(email || '').trim();
            const cleanPhone = String(phone || '').replace(/[^0-9]/g, '');

            if (!cleanEmail && (!cleanPhone || cleanPhone.length < 6)) {
                setError('Please enter either a valid Email Id or Phone number.');
                return false;
            }

            const signal = createAbortSignal();
            const credentials = cleanEmail
                ? { email: cleanEmail, phone: '' }
                : { email: '', phone: cleanPhone };

            const existRes = await checkExist({ credentials, signal });
            const userExists =
                (existRes?.statusCode === 1 || existRes?.statusCode === '1') &&
                Array.isArray(existRes?.data) &&
                existRes.data.length > 0;

            if (!userExists) {
                setRegistrationMsg('Account not found. Please register as a new devotee.');
                return false;
            }

            const loginRes = await login({ credentials, signal });
            const userData = loginRes?.data?.[0];

            if (userData && (loginRes?.statusCode === 1 || loginRes?.statusCode === '1')) {
                const sessionUserData = {
                    ...userData,
                    _id: userData._id,
                    email: cleanEmail || userData.email || '',
                    token: userData.token || 'verified_member_token',
                    countryCode: dialCode || userData.contryCode || '+1',
                    contryCode: dialCode || userData.contryCode || '+1',
                };

                authLogin(sessionUserData);
                closeModal();
                handlePostLoginNavigation(sessionUserData);
                return true;
            }

            setError(loginRes?.message || 'Login failed. Please try again.');
            return false;
        } catch (err) {
            if (err?.name === 'CanceledError' || err?.name === 'AbortError') return false;
            setError(err?.response?.data?.message || err?.message || 'Failed to sign in. Please try again.');
            return false;
        }
    };

    const handleSignInSequence = async (formData) => {
        setError('');
        setRegistrationMsg('');

        if (otpChannel === 'email') {
            await handleVerifyEmailOtp(formData.code, formData.email || otpTarget);
            return;
        }
        if (otpChannel === 'phone') {
            await handleVerifyPhoneOtp(formData.code);
            return;
        }

        const cleanEmail = formData?.email ? String(formData.email).trim() : '';
        const cleanPhone = formData?.phone ? String(formData.phone).replace(/[^0-9]/g, '') : '';

        if (!requireOtp) {
            await handleDirectLoginWithoutOtp({
                email: cleanEmail,
                phone: cleanPhone,
                dialCode: formData.countryCode || '+1',
            });
            return;
        }

        if (cleanEmail) {
            await handleSendEmailOtp(cleanEmail);
            return;
        }

        if (cleanPhone) {
            await handleSendPhoneOtp(cleanPhone, formData.countryCode || '+1');
            return;
        }

        setError('Please enter either a valid Email Id or Phone number.');
    };

    const resetOtpFlow = useCallback(() => {
        flowGenerationRef.current += 1;
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        setOtpChannel(null);
        setOtpTarget('');
        setIsCaptchaStep(false);
        setPendingPhoneDisplay('');
        setPhoneConfirmationResult(null);
        setIsSendingPhoneOtp(false);
        setError('');
        setRegistrationMsg('');
        cleanupRecaptchaVerifier();
    }, []);

    return {
        handleSignInSequence,
        handleSendEmailOtp,
        handleVerifyEmailOtp,
        handleSendPhoneOtp,
        handleVerifyPhoneOtp,
        resetOtpFlow,
        otpChannel,
        isOtpSent: Boolean(otpChannel),
        isCaptchaStep,
        pendingPhoneDisplay,
        otpTarget,
        countryCode,
        isLoading:
            isSendingEmailOtp ||
            isVerifyingEmailOtp ||
            isChecking ||
            isLoggingIn ||
            isSendingPhoneOtp ||
            isVerifyingPhoneOtp,
        isSendingOtp: isSendingEmailOtp || isSendingPhoneOtp,
        isVerifyingOtp: isVerifyingEmailOtp || isVerifyingPhoneOtp,
        error,
        registrationMsg,
    };
};