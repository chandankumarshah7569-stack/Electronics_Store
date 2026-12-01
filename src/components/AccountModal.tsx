import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Package, LogOut, KeyRound, Loader2 } from "lucide-react";
import { formatINR } from "../utils/format";
import { AuthUser } from "./AuthModal";

export interface DemoOrderRecord {
  id: string;
  date: string;
  name: string;
  paymentMethod: string;
  total: number;
  itemCount: number;
}

interface AccountModalProps {
  isOpen: boolean;
  user: AuthUser | null;
  onClose: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  orders: DemoOrderRecord[];
  onShowToast: (msg: string) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  user,
  onClose,
  onOpenAuth,
  onLogout,
  orders,
  onShowToast,
}) => {
  const [showChangePw, setShowChangePw] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setPwError("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    setSavingPw(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.error || "Could not update password.");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setShowChangePw(false);
        onShowToast("Password updated in SQLite database");
      }
    } catch {
      setPwError("Unable to reach auth server.");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Account"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-800 bg-[#0d1526] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400/15 font-bold text-cyan-400">
                  {user ? user.name.slice(0, 2).toUpperCase() : <User className="h-5 w-5" />}
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {user ? user.name : "Guest Session"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {user ? user.email : "Sign in to sync orders & security"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#080d19] text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!user ? (
              <div className="mt-5 rounded-xl border border-slate-800 bg-[#080d19] p-4 text-center">
                <p className="text-xs leading-relaxed text-slate-300">
                  Create an account or sign in to store your credentials securely in the VOLTIX
                  SQLite database and track demo orders.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="mt-4 h-10 w-full rounded-lg bg-cyan-400 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                >
                  Sign In / Create Account
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowChangePw((v) => !v)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-[#080d19] py-2 text-xs font-semibold text-slate-200 hover:border-slate-700"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-cyan-400" />
                    Change Password
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>

                <AnimatePresence>
                  {showChangePw && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handlePasswordChange}
                      className="space-y-2.5 overflow-hidden rounded-xl border border-slate-800 bg-[#080d19] p-3.5"
                    >
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Current password"
                        className="h-9 w-full rounded-lg border border-slate-800 bg-[#0d1526] px-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (8+ chars, upper, lower, number)"
                        className="h-9 w-full rounded-lg border border-slate-800 bg-[#0d1526] px-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      {pwError && <p className="text-xs text-rose-400">{pwError}</p>}
                      <button
                        type="submit"
                        disabled={savingPw}
                        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-400 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                      >
                        {savingPw && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Update Password
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div className="mt-5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Package className="h-3.5 w-3.5 text-cyan-400" />
                Recent Demo Orders ({orders.length})
              </h3>

              {orders.length === 0 ? (
                <p className="mt-3 rounded-xl border border-slate-800 bg-[#080d19] p-4 text-xs text-slate-400">
                  No demo orders placed yet. Add items to your cart and submit a demo order to
                  see it recorded here.
                </p>
              ) : (
                <ul className="mt-3 max-h-56 space-y-2.5 overflow-y-auto">
                  {orders.map((ord) => (
                    <li
                      key={ord.id}
                      className="rounded-xl border border-slate-800 bg-[#080d19] p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold text-slate-200">
                        <span>{ord.id}</span>
                        <span className="text-cyan-400">{formatINR(ord.total)}</span>
                      </div>
                      <p className="mt-1 text-slate-400">
                        {ord.itemCount} item(s) · {ord.paymentMethod} · {ord.date}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
