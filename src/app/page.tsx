'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Navbar } from '@/components/Navbar';
import { StudentPortal } from '@/components/StudentPortal';
import { MessInchargePortal } from '@/components/MessInchargePortal';
import { CleaningInchargePortal } from '@/components/CleaningInchargePortal';
import { MaintenanceInchargePortal } from '@/components/MaintenanceInchargePortal';
import { SecurityGuardPortal } from '@/components/SecurityGuardPortal';
import { FeeInchargePortal } from '@/components/FeeInchargePortal';
import { WardenPortal } from '@/components/WardenPortal';
import { LoginModal } from '@/components/LoginModal';
import { CreateHostelModal } from '@/components/CreateHostelModal';
import { PermissionsBanner } from '@/components/PermissionsBanner';
import { GlobalUtilities } from '@/components/GlobalUtilities';
import { SettingsModal } from '@/components/SettingsModal';
import { OnlineAdmissionModal } from '@/components/OnlineAdmissionModal';
import { 
  Building2, 
  Utensils, 
  Sparkles, 
  Wrench, 
  ShieldCheck, 
  Crown, 
  GraduationCap, 
  Info,
  X,
  Plus
} from 'lucide-react';

export default function Home() {
  const { currentUser, isAuthenticated, hostel } = useApp();
  const [showCreateHostelModal, setShowCreateHostelModal] = useState(false);
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);
  const [showInfoBanner, setShowInfoBanner] = useState(true);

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

  // Render the portal corresponding to the logged-in role
  const renderRolePortal = () => {
    switch (currentUser.role) {
      case 'chief_warden':
        return <WardenPortal />;
      case 'student':
        return <StudentPortal />;
      case 'mess_incharge':
        return <MessInchargePortal />;
      case 'fees_incharge':
        return <FeeInchargePortal />;
      case 'cleaning_incharge':
        return <CleaningInchargePortal />;
      case 'maintenance_incharge':
        return <MaintenanceInchargePortal />;
      case 'security_guard':
        return <SecurityGuardPortal />;
      default:
        return <StudentPortal />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] font-apple text-[#1D1D1F]">
      <Navbar 
        onOpenCreateHostel={() => setShowCreateHostelModal(true)} 
        onOpenAdmission={() => setShowAdmissionModal(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Anti-Neglect & Direct Routing Guidance Callout (Apple HIG Inset Card) */}
        {showInfoBanner && (
          <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-5 shadow-apple relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#007AFF]" />
            
            <button
              onClick={() => setShowInfoBanner(false)}
              className="absolute right-3.5 top-3.5 text-[#86868B] hover:text-[#1D1D1F] p-1.5 rounded-full hover:bg-[#E8E8ED] apple-press transition-colors"
              title="Dismiss"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <div className="flex items-start gap-4 pr-8">
              <div className="w-9 h-9 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center shrink-0 border border-[#007AFF]/15">
                <Info className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div className="space-y-1.5 text-xs sm:text-[13px]">
                <p className="font-semibold text-[#1D1D1F] text-[15px] tracking-tight">
                  Hostel Management Architecture (Role-Based Logins with Password = Date of Birth)
                </p>
                <p className="text-[#86868B] leading-relaxed">
                  • <strong className="text-[#1D1D1F]">Warden creates Hostel:</strong> Configures <strong>1. Units & Rooms</strong>, <strong>2. Mess</strong>, <strong>3. Incharges</strong> (Mess, Water, Cleaning), <strong>4. Student Allocations</strong>, <strong>5. Fees</strong>, <strong>6. Complaints Oversight</strong>.
                  <br />
                  • <strong className="text-[#1D1D1F]">Student Login:</strong> Enters Student ID (e.g. <code className="bg-[#E8E8ED] px-1.5 py-0.5 rounded text-[#1D1D1F] font-mono text-[11px]">STU-304</code>) and password = <strong>Date of Birth</strong> (<code className="bg-[#E8E8ED] px-1.5 py-0.5 rounded text-[#1D1D1F] font-mono text-[11px]">2005-04-12</code>). Views Room details, Mess menu, Fees, Instant 21+ Gate pass, and raises direct complaints.
                  <br />
                  • <strong className="text-[#1D1D1F]">Incharge Login:</strong> Enters Incharge ID (e.g. <code className="bg-[#E8E8ED] px-1.5 py-0.5 rounded text-[#1D1D1F] font-mono text-[11px]">INC-MESS</code>) and password = <strong>Date of Birth</strong> (<code className="bg-[#E8E8ED] px-1.5 py-0.5 rounded text-[#1D1D1F] font-mono text-[11px]">1982-08-14</code>). Resolves food grievances, updates menus, requests grocery permissions from Warden, and logs food inspections!
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-2 text-[12px]">
                  <span className="font-medium text-[#007AFF] bg-[#007AFF]/10 border border-[#007AFF]/20 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF]" />
                    Logged in as: <strong className="font-semibold text-[#1D1D1F]">{currentUser.name}</strong> ({currentUser.roleTitle})
                  </span>
                  <span className="font-mono text-[#86868B] bg-[#E8E8ED] px-2.5 py-1 rounded-full text-[11px] tabular-nums">
                    Login ID: <strong className="text-[#1D1D1F]">{currentUser.loginId}</strong> • Password (DOB): <strong className="text-[#1D1D1F]">{currentUser.dateOfBirth}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Device Permissions Status (Camera & Geolocation Access) */}
        <PermissionsBanner />

        {/* Dynamic Portal Content */}
        {renderRolePortal()}
      </main>

      {/* Footer (Apple Clean Hairline) */}
      <footer className="border-t border-[rgba(0,0,0,0.06)] bg-white/70 backdrop-blur-md mt-12 py-6 text-[13px] text-[#86868B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />
            <span className="font-semibold text-[#1D1D1F]">{hostel.name}</span>
            <span>• Direct Incharge Routing & Transparent Grievance Resolution</span>
          </div>
          <div className="flex items-center gap-4 text-[12px]">
            <span>Units & Rooms • Mess Groceries • Duty Rosters • Instant 21+ Gate Pass</span>
          </div>
        </div>
      </footer>

      {/* CREATE HOSTEL MODAL */}
      <CreateHostelModal 
        isOpen={showCreateHostelModal} 
        onClose={() => setShowCreateHostelModal(false)} 
      />

      {/* GLOBAL BASIC UTILITIES: SCROLLING, SEARCH CTRL+K */}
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
