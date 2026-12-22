import React, { Suspense, lazy, useState } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import { Skeleton, UiHost } from './components/ui';
import SiteLayout from './public/SiteLayout';
import HomePage from './public/HomePage';
import { CheckoutPage, ProductPage, ShopPage, TrackOrderPage, WishlistPage } from './public/ShopPages';
import {
  AboutPage, BlogPage, ContactPage, FaqPage, LegalPage, NotFoundPage, PostPage, PricingPage, ProgramPage, ProgramsPage, TrainersPage,
} from './public/InfoPages';
import LoginPage from './pages/LoginPage';
import RegisterMemberPage from './pages/RegisterMemberPage';
import BmiCalculatorPage from './pages/BmiCalculatorPage';
import CalorieScannerPage from './pages/CalorieScannerPage';
import FoodDiaryPage from './pages/FoodDiaryPage';
import EditProfilePage from './pages/EditProfilePage';
import AdminSetupPage from './pages/AdminSetupPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminManagementPage from './pages/admin/AdminManagementPage';
import MembersPage from './pages/admin/MembersPage';
import PaymentsPage from './pages/admin/PaymentsPage';
import RedListPage from './pages/admin/RedListPage';

import MemberHomePage from './pages/member/MemberHomePage';
import AttendanceHistoryPage from './pages/member/AttendanceHistoryPage';
import RenewalPage from './pages/member/RenewalPage';
import AddonsPage from './pages/member/AddonsPage';
import AskCoachPage from './pages/member/AskCoachPage';
import AchievementsPage from './pages/member/AchievementsPage';
import PaymentHistoryPage from './pages/member/PaymentHistoryPage';
import ShopOrdersPage from './pages/admin/ShopOrdersPage';
import MessagesPage from './pages/admin/MessagesPage';
import { ActivityLogPage, WhatsAppLogPage } from './pages/admin/LogsPage';

const RepCounterPage = lazy(() => import('./pages/member/RepCounterPage'));
const InsightsPage = lazy(() => import('./pages/admin/InsightsPage'));
const GateScreenPage = lazy(() => import('./pages/admin/GateScreenPage'));

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        isSidebarOpen={sidebarOpen}
      />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main key={pathname} className="app-main animate-page lg:ml-64 p-4 lg:p-8">
        <Suspense fallback={<Skeleton className="h-64" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

function ProtectedRoute({ role, bare = false }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="min-h-screen bg-slate-100 p-8"><Skeleton className="h-64" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'admin' && !isAdmin) return <Navigate to="/member/home" replace />;
  if (role === 'member' && isAdmin) return <Navigate to="/admin/dashboard" replace />;
  return bare ? <Suspense fallback={null}><Outlet /></Suspense> : <AppLayout />;
}

export default function App() {
  return (
    <>
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:id" element={<ProductPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/trainers" element={<TrainersPage />} />
        <Route path="/programs" element={<ProgramsPage />} />
        <Route path="/programs/:slug" element={<ProgramPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<PostPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy" element={<LegalPage page="privacy" />} />
        <Route path="/terms" element={<LegalPage page="terms" />} />
        <Route path="/shipping-returns" element={<LegalPage page="shipping" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin-setup" element={<AdminSetupPage />} />
      <Route path="/register-member" element={<RegisterMemberPage />} />

      <Route element={<ProtectedRoute role="admin" bare />}>
        <Route path="/admin/gate" element={<GateScreenPage />} />
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin/insights" element={<InsightsPage />} />
        <Route path="/admin/orders" element={<ShopOrdersPage />} />
        <Route path="/admin/messages" element={<MessagesPage />} />
        <Route path="/admin/whatsapp-log" element={<WhatsAppLogPage />} />
        <Route path="/admin/activity" element={<ActivityLogPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/members" element={<MembersPage />} />
        <Route path="/admin/red-list" element={<RedListPage />} />
        <Route path="/admin/payments" element={<PaymentsPage />} />
        <Route path="/admin/admins" element={<AdminManagementPage />} />
      </Route>

      <Route element={<ProtectedRoute role="member" />}>
        <Route path="/member/home" element={<MemberHomePage />} />
        <Route path="/member/rep-counter" element={<RepCounterPage />} />
        <Route path="/member/achievements" element={<AchievementsPage />} />
        <Route path="/member/payments" element={<PaymentHistoryPage />} />
        <Route path="/member/attendance" element={<AttendanceHistoryPage />} />
        <Route path="/member/renew" element={<RenewalPage />} />
        <Route path="/member/addons" element={<AddonsPage />} />
        <Route path="/member/coach" element={<AskCoachPage />} />
        <Route path="/calorie-scanner" element={<CalorieScannerPage />} />
        <Route path="/food-diary" element={<FoodDiaryPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/bmi-calculator" element={<BmiCalculatorPage />} />
        <Route path="/edit-profile" element={<EditProfilePage />} />
      </Route>

    </Routes>
    <UiHost />
    </>
  );
}
