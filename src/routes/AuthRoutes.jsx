import React from 'react';
import { Routes, Route } from 'react-router';
import Login from '../pages/common/Auth/Login';
import ForgotPassword from '../pages/common/Auth/ForgotPassword';
import ResetPassword from '../pages/common/Auth/ResetPassword';
import Onboarding from '../pages/onboarding/Onboarding';

const AuthRoutes = () => {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="onboarding" element={<Onboarding />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password" element={<ResetPassword />} />
    </Routes>
  );
};

export default AuthRoutes;
