import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import ProtectedRoute from "./components/ProtectedRoute"
import OnboardingGuard from "./components/OnboardingGuard"

import LandingPage          from "./pages/LandingPage"
import FeaturesPage         from "./pages/FeaturesPage"
import HowItWorksPage       from "./pages/HowItWorksPage"
import PricingPage          from "./pages/PricingPage"
import LoginPage            from "./pages/LoginPage"
import RegisterPage         from "./pages/RegisterPage"
import OtpVerifyPage        from "./pages/OtpVerifyPage"
import ForgotPasswordPage   from "./pages/ForgotPasswordPage"
import ResetPasswordPage    from "./pages/ResetPasswordPage"
import OnboardingPage       from "./pages/OnboardingPage"
import DashboardPage        from "./pages/DashboardPage"
import PortfolioBuilderPage from "./pages/PortfolioBuilderPage"
import PortfolioViewPage    from "./pages/PortfolioViewPage"
import DataSourcesPage      from "./pages/DataSourcesPage"
import AnalyticsPage        from "./pages/AnalyticsPage"
import SettingsPage         from "./pages/SettingsPage"

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public */}
          <Route path="/"             element={<LandingPage />} />
          <Route path="/features"     element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing"      element={<PricingPage />} />
          <Route path="/portfolio/:username" element={<PortfolioViewPage />} />

          {/* Auth */}
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/register"        element={<RegisterPage />} />
          <Route path="/verify-otp"      element={<OtpVerifyPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password"  element={<ResetPasswordPage />} />

          {/* Onboarding — protected but no onboarding check */}
          <Route path="/onboarding" element={
            <ProtectedRoute><OnboardingPage /></ProtectedRoute>
          } />

          {/* App routes — protected + onboarding must be done */}
          <Route path="/dashboard" element={
            <ProtectedRoute><OnboardingGuard><DashboardPage /></OnboardingGuard></ProtectedRoute>
          } />
          <Route path="/portfolio-builder" element={
            <ProtectedRoute><OnboardingGuard><PortfolioBuilderPage /></OnboardingGuard></ProtectedRoute>
          } />
          <Route path="/data-sources" element={
            <ProtectedRoute><OnboardingGuard><DataSourcesPage /></OnboardingGuard></ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute><OnboardingGuard><AnalyticsPage /></OnboardingGuard></ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute><OnboardingGuard><SettingsPage /></OnboardingGuard></ProtectedRoute>
          } />

          {/* Redirects */}
          <Route path="/integrations" element={<Navigate to="/data-sources" replace />} />
          <Route path="/style-guide"  element={<Navigate to="/" replace />} />
          <Route path="*"             element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
