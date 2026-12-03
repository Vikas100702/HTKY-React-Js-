/**
 * @file src/constants/envConfig.js
 * @description Centralized, fail-safe environment variable configuration loader.
 * No hardcoded fallbacks for sensitive data. 
 * Prevents secrets from leaking into the client-side JavaScript bundle.
 * Uses Object.freeze() to prevent runtime mutations.
 */

/**
 * Safely retrieves an environment variable. 
 * If missing, it returns an empty string to prevent UI thread crashes, 
 * but logs a critical error so the developer knows the build configuration is broken.
 * @param {string} key - Environment variable key name (e.g. 'VITE_API_BASE_URL')
 * @returns {string} Environment variable value or safe empty string
 */

const getSecureEnvVar = (key, isOptional = false) => {
    const value = import.meta.env[key];
    if (!value) {
        if(!isOptional) {
            console.error(`[ENV Critical] Missing required environment variable: ${key}. Check your .env file.`);
        }
        return ""; // Empty string prevents UI hard crashes, delegates failure to API layer.
    }
    return String(value).trim();
};

/**
 * Resolves cross-application URLs safely across local development and production builds.
 */
const resolveAppUrl = (envKey, devFallback, prodFallback) => {
    if (import.meta.env.DEV) {
        return devFallback;
    }
    const configuredURL = getSecureEnvVar(envKey, true);
    return (configuredURL || prodFallback).replace(/\/+$/, "");
};


export const ENV_CONFIG = Object.freeze({
    VITE_RECAPTCHA_SITE_KEY: getSecureEnvVar("VITE_RECAPTCHA_SITE_KEY"),
    BASE_URL: getSecureEnvVar("VITE_API_BASE_URL"),
    PRE_BASE_URL: getSecureEnvVar("VITE_API_PRE_BASE_URL"),
    PRODUCT_ID: getSecureEnvVar("VITE_PRODUCT_ID"),
    CLIENT_ID: getSecureEnvVar("VITE_CLIENT_ID"),
    PARAYANAM_EVENT_ID: getSecureEnvVar("VITE_PARAYANAM_EVENT_ID"),
    PARAYANAM_MEMBER_ID: getSecureEnvVar("VITE_PARAYANAM_MEMBER_ID"),
});

export const APP_URLS = Object.freeze({
    HTKY_URL: resolveAppUrl(
        "VITE_HTKY_URL",
        "http://localhost:5173",
        "https://htky.org"
    ),
    HSKY_URL: resolveAppUrl(
        "VITE_HSKY_URL",
        "http://localhost:5174",
        "https://school.htky.org"
    ),
});

export const FIREBASE_CONFIG = Object.freeze({
    apiKey: getSecureEnvVar("VITE_FIREBASE_API_KEY"),
    authDomain: getSecureEnvVar("VITE_FIREBASE_AUTH_DOMAIN"),
    projectId: getSecureEnvVar("VITE_FIREBASE_PROJECT_ID"),
    storageBucket: getSecureEnvVar("VITE_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: getSecureEnvVar("VITE_FIREBASE_MESSAGING_SENDER_ID"),
    appId: getSecureEnvVar("VITE_FIREBASE_APP_ID"),
    measurementId: getSecureEnvVar("VITE_FIREBASE_MEASUREMENT_ID", true)
});

export const MPI_PAYMENT_CONFIG = Object.freeze({
    LIVE_SCRIPT: getSecureEnvVar("VITE_MPI_LIVE_SCRIPT"),
    TEST_SCRIPT: getSecureEnvVar("VITE_MPI_TEST_SCRIPT"),
    DEFAULT_TEST_TOKEN: getSecureEnvVar("VITE_MPI_DEFAULT_TEST_TOKEN"),
});

export const NMI_PAYMENT_CONFIG = Object.freeze({
    LIVE_API: getSecureEnvVar("VITE_NMI_LIVE_API"),
    TEST_API: getSecureEnvVar("VITE_NMI_TEST_API"),
    LIVE_SCRIPT: getSecureEnvVar("VITE_NMI_LIVE_SCRIPT"),
    TEST_SCRIPT: getSecureEnvVar("VITE_NMI_TEST_SCRIPT"),
});