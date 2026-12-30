/**
 * @file hsky/src/components/auth/AuthGuard.jsx
 * @description Reusable route guard component for HSKY (mirrored from HTKY).
 * Wrap any protected route element in `<AuthGuard>` inside `App.jsx`.
 * When an unauthenticated user visits a guarded route, `<ParentLoginModal />`
 * opens automatically; once verified, the protected page renders in place.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { ParentLoginModal } from "@/components/auth/ParentLoginModal";
import { ROUTES } from "@/constants/routes";

export const AuthGuard = ({ children, redirectTo = ROUTES.HOME }) => {
  const isAuthenticated = useAuthStore((state) =>
    Boolean(state?.isAuthenticated),
  );
  const navigate = useNavigate();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(!isAuthenticated);

  if (!isAuthenticated) {
    return (
      <ParentLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => {
          setIsLoginModalOpen(false);
          navigate(redirectTo, { replace: true });
        }}
        onSuccess={() => {
          setIsLoginModalOpen(false);
        }}
        onRegisterClick={() => {
          setIsLoginModalOpen(false);
          navigate(ROUTES.CLASS_REGISTRATION, { replace: true });
        }}
      />
    );
  }

  return children;
};

export default AuthGuard;
