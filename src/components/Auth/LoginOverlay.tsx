import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Login from '../../pages/Login'; // ✅ FIXED (correct lowercase)

const LoginOverlay: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setShowModal(false)
    // If logged in → hide modal
    if (isAuthenticated) {
      return;
    }

    // If user is on login/register or guide flows → don't show modal
    if (
      location.pathname==='/saved' || location.pathname==='/safety' ||
      location.pathname.startsWith('/track/') || location.pathname.startsWith('/reset-password') || location.pathname === '/forgot-password' || location.pathname.toLowerCase() === '/login' ||
      location.pathname.toLowerCase() === '/register' ||
      location.pathname.toLowerCase().includes('guide')
    ) {
      return;
    }

    // Check if dismissed in this session
    const dismissed = sessionStorage.getItem('loginModalDismissed');

    if (!dismissed) {
      const timer = setTimeout(() => {
        // The email field takes focus when the prompt opens. Don't redirect
        // keystrokes from an active booking form, chat or reservation dialog.
        if (document.activeElement?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
        if (document.querySelector('[role="dialog"], dialog[open]')) return;
        setShowModal(true);
      }, 5000);
      // Once a guest starts using the page, leave the manual login action available.
      const cancelPrompt = () => clearTimeout(timer);
      window.addEventListener('pointerdown', cancelPrompt, { capture: true, once: true });
      window.addEventListener('keydown', cancelPrompt, { capture: true, once: true });
      return () => {
        cancelPrompt();
        window.removeEventListener('pointerdown', cancelPrompt, true);
        window.removeEventListener('keydown', cancelPrompt, true);
      };
    }
  }, [isAuthenticated, location.pathname]);

  const handleClose = () => {
    setShowModal(false);
    sessionStorage.setItem('loginModalDismissed', 'true');
  };

  if (!showModal) return null;

  return <Login isModal={true} onClose={handleClose} />;
};

export default LoginOverlay;
