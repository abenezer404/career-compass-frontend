// src/layouts/MainLayout.jsx
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const HIDE_FOOTER_ROUTES = ['/login', '/register'];

const MainLayout = () => {
  const { pathname } = useLocation();
  const showFooter = !HIDE_FOOTER_ROUTES.includes(pathname);

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-white to-blue-50">
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="grow container mx-auto px-4 py-8">
          <Outlet />
        </main>
        {showFooter && <Footer />}
      </div>
    </div>
  );
};

export default MainLayout;