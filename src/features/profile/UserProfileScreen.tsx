import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, Landmark, Users, ShieldCheck, LogOut } from 'lucide-react';
import type { RootState } from '../../store/store';
import { logout } from '../../store/slices/authSlice';
import { addToast } from '../../store/slices/notificationSlice';

const UserProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(addToast({ message: 'Logged out successfully.', type: 'info' }));
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Your Profile</h1>
        <p className="text-sm text-brand-textSecondary mt-1">
          Verify your personal info, registered nominees, and verified banking details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* PERSONAL DETAILS (COL 1 & 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel space-y-6">
            <div className="flex items-center space-x-3 text-brand-accent">
              <User size={20} className="cyber-glow" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-brand-textPrimary">Personal Details</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Full Name</span>
                <span className="text-sm font-bold text-brand-textPrimary block">{user.name}</span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">PAN Number</span>
                <span className="text-sm font-bold text-brand-textPrimary block flex items-center space-x-2">
                  <span className="uppercase">{user.pan}</span>
                  <span className="px-2 py-0.5 bg-brand-accent/10 border border-brand-accent/20 rounded text-[9px] font-bold text-brand-accent">
                    VERIFIED
                  </span>
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Mobile Number</span>
                <span className="text-sm font-bold text-brand-textPrimary block">{user.mobile}</span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Email Address</span>
                <span className="text-sm font-bold text-brand-textPrimary block truncate">{user.email}</span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Date of Birth</span>
                <span className="text-sm font-bold text-brand-textPrimary block">{user.dob}</span>
              </div>
            </div>
          </div>

          {/* BANK ACCOUNT (PENNY DROP RESULT) */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel space-y-6">
            <div className="flex items-center space-x-3 text-brand-accent">
              <Landmark size={20} className="cyber-glow" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-brand-textPrimary">Verified Source Account</h3>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-brand-border bg-brand-card/30">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-brand-border flex items-center justify-center text-brand-textSecondary">
                  <Landmark size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-brand-textPrimary">SBI Savings Account</h4>
                  <p className="text-[10px] text-brand-textSecondary mt-0.5">Acc: •••• {user.accountNo.slice(-4)} | IFSC: {user.ifsc}</p>
                </div>
              </div>

              <span className="px-3 py-1 bg-[#10b981]/10 border border-[#10b981]/20 rounded-lg text-xs font-bold text-[#10b981] flex items-center space-x-1.5 self-start sm:self-auto">
                <ShieldCheck size={14} />
                <span>Penny Drop Verified</span>
              </span>
            </div>
          </div>
        </div>

        {/* NOMINEE SUMMARY & LOGOUT (COL 3) */}
        <div className="space-y-6">
          {/* Nominee Summary */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel space-y-4">
            <div className="flex items-center space-x-3 text-brand-accent">
              <Users size={18} />
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textPrimary">Active Nominees</h3>
            </div>
            
            <div className="p-4 rounded-xl border border-brand-border bg-brand-card/30 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-brand-textSecondary">Name</span>
                <span className="font-bold text-brand-textPrimary">PRIYA GARG</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-brand-textSecondary">Relationship</span>
                <span className="font-bold text-brand-textPrimary">Spouse</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-brand-textSecondary">Nominated Shares</span>
                <span className="font-bold text-brand-accent">100% Allocation</span>
              </div>
            </div>
          </div>

          {/* Logout Trigger Card */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel text-center">
            <button
              onClick={handleLogout}
              className="w-full py-3 bg-brand-red/10 hover:bg-brand-red/20 text-brand-red font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition-colors border border-brand-red/25"
            >
              <LogOut size={16} />
              <span>Logout Securely</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileScreen;
