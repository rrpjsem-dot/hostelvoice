'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { normalizeRole } from '@/lib/rbac';
import { CleanWardenDashboard } from '@/components/CleanWardenDashboard';
import { CleanStudentDashboard } from '@/components/CleanStudentDashboard';
import { CleanInchargeDashboard } from '@/components/CleanInchargeDashboard';
import { LoginModal } from '@/components/LoginModal';
import { CreateHostelModal } from '@/components/CreateHostelModal';
import { GlobalUtilities } from '@/components/GlobalUtilities';
import { SettingsModal } from '@/components/SettingsModal';
import { OnlineAdmissionModal } from '@/components/OnlineAdmissionModal';

export default function Home() {
  const { currentUser, isAuthenticated, hostel } = useApp();
  const [showCreateHostelModal, setShowCreateHostelModal] = useState(false);
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);

  // If user is not authenticated, show Login Screen (with Create Hostel option)
  if (!isAuthenticated) {
    return (
      <>
        <LoginModal 
          onOpenCreateHostel={() => setShowCreateHostelModal(true)} 
          onOpenAdmission={() => setShowAdmissionModal(true)}
        />
        <CreateHostelModal 
          isOpen={showCreateHostelModal} 
          onClose={() => setShowCreateHostelModal(false)} 
        />
        <OnlineAdmissionModal
          isOpen={showAdmissionModal}
          onClose={() => setShowAdmissionModal(false)}
        />
        <GlobalUtilities />
        <SettingsModal />
      </>
    );
  }

  // Render the portal corresponding to the logged-in role (normalized for WARDEN / FEE_STAFF / legacy roles)
  const renderRolePortal = () => {
    const normalized = normalizeRole(currentUser.role, currentUser.loginId);
    switch (normalized) {
      case 'WARDEN':
        return (
          <CleanWardenDashboard 
            onOpenCreateHostel={() => setShowCreateHostelModal(true)}
            onOpenAdmission={() => setShowAdmissionModal(true)}
          />
        );
      case 'STUDENT':
        return (
          <CleanStudentDashboard 
            onOpenAdmission={() => setShowAdmissionModal(true)}
          />
        );
      case 'FEE_STAFF':
      case 'MESS_INCHARGE':
      case 'CLEANING_INCHARGE':
      case 'MAINTENANCE_INCHARGE':
      case 'SECURITY_GUARD':
        return <CleanInchargeDashboard />;
      default:
        return (
          <CleanStudentDashboard 
            onOpenAdmission={() => setShowAdmissionModal(true)}
          />
        );
    }
  };

  // Render the full-screen clean dashboard layout matching reference UI for all authenticated roles
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-apple text-[#1D1D1F]">
      {renderRolePortal()}

      {/* CREATE HOSTEL MODAL */}
      <CreateHostelModal 
        isOpen={showCreateHostelModal} 
        onClose={() => setShowCreateHostelModal(false)} 
      />

      {/* GLOBAL BASIC UTILITIES: SEARCH CTRL+K */}
      <GlobalUtilities />

      {/* ONLINE ADMISSION MODAL */}
      <OnlineAdmissionModal
        isOpen={showAdmissionModal}
        onClose={() => setShowAdmissionModal(false)}
      />

      {/* SYSTEM SETTINGS & PREFERENCES MODAL */}
      <SettingsModal />
    </div>
  );
}
