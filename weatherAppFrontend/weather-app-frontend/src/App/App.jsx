import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Login from "../user/Login";
import ResetEmailLink from "../user/ResetEmailLink";
import ResetPassword from "../user/ResetPassword";
import Signup from "../user/SignUp";
import VerifyEmail from "../user/VerifyEmail";

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/resetEmailLink" element={<ResetEmailLink />} />
      <Route path="/reset/:verificationToken" element={<ResetPassword />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify/:verificationCode" element={<VerifyEmail />} />
      <Route exact path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App;