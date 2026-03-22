import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface AdminLoginPageProps {
  onLogin: () => void;
  onNavigate: (page: string) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export function AdminLoginPage({
  onLogin,
  onNavigate,
  isAuthenticated,
  isAdmin,
}: AdminLoginPageProps) {
  const [attempted, setAttempted] = useState(false);

  const handleAuthenticate = () => {
    if (isAuthenticated) {
      setAttempted(true);
    } else {
      onLogin();
    }
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.color = "oklch(0.55 0.008 240)";
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.color = "oklch(0.35 0.008 240)";
  };

  const showDenied = attempted && isAuthenticated && !isAdmin;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        background: "oklch(0.08 0.008 240)",
        color: "oklch(0.90 0.005 240)",
      }}
      data-ocid="admin_login.page"
    >
      {/* Scanline texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, oklch(0.90 0 0) 2px, oklch(0.90 0 0) 3px)",
        }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.5 0 240) 1px, transparent 1px), linear-gradient(90deg, oklch(0.5 0 240) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: "oklch(0.60 0.01 240)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm mx-auto px-8 flex flex-col items-center"
      >
        {/* Lock icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-6 w-14 h-14 flex items-center justify-center border"
          style={{
            borderColor: "oklch(0.35 0.01 240)",
            background: "oklch(0.11 0.008 240)",
          }}
        >
          <Lock
            size={22}
            style={{ color: "oklch(0.65 0.01 240)" }}
            strokeWidth={1.5}
          />
        </motion.div>

        {/* Header */}
        <p
          className="font-body text-[9px] tracking-[0.35em] mb-2"
          style={{ color: "oklch(0.45 0.008 240)" }}
        >
          LUMIÈRE
        </p>
        <h1
          className="font-body text-xl tracking-[0.25em] font-semibold mb-1"
          style={{
            color: "oklch(0.90 0.005 240)",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          ADMIN PORTAL
        </h1>
        <p
          className="font-body text-[10px] tracking-[0.15em] mb-10"
          style={{ color: "oklch(0.40 0.008 240)" }}
        >
          SECURE ACCESS ONLY
        </p>

        {/* Form card */}
        <div
          className="w-full p-8 flex flex-col gap-5"
          style={{
            border: "1px solid oklch(0.20 0.008 240)",
            background: "oklch(0.10 0.008 240)",
          }}
        >
          {/* Access denied state */}
          {showDenied && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 p-3"
              style={{
                border: "1px solid oklch(0.45 0.18 25)",
                background: "oklch(0.14 0.05 25)",
              }}
              data-ocid="admin_login.error_state"
            >
              <ShieldAlert size={14} style={{ color: "oklch(0.70 0.18 25)" }} />
              <p
                className="font-body text-[10px] tracking-[0.08em]"
                style={{ color: "oklch(0.70 0.18 25)" }}
              >
                ACCESS DENIED — Insufficient privileges
              </p>
            </motion.div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="admin-id"
              className="font-body text-[9px] tracking-[0.2em]"
              style={{ color: "oklch(0.45 0.008 240)" }}
            >
              ADMINISTRATOR ID
            </Label>
            <Input
              id="admin-id"
              type="text"
              placeholder="Enter admin ID"
              className="font-body text-xs tracking-wide"
              style={{
                background: "oklch(0.07 0.006 240)",
                border: "1px solid oklch(0.25 0.008 240)",
                color: "oklch(0.80 0.005 240)",
              }}
              data-ocid="admin_login.input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="admin-pass"
              className="font-body text-[9px] tracking-[0.2em]"
              style={{ color: "oklch(0.45 0.008 240)" }}
            >
              PASSPHRASE
            </Label>
            <Input
              id="admin-pass"
              type="password"
              placeholder="••••••••"
              className="font-body text-xs"
              style={{
                background: "oklch(0.07 0.006 240)",
                border: "1px solid oklch(0.25 0.008 240)",
                color: "oklch(0.80 0.005 240)",
              }}
              data-ocid="admin_login.input"
            />
          </div>

          <button
            type="button"
            onClick={handleAuthenticate}
            className="w-full py-3 font-body text-[11px] tracking-[0.2em] transition-all duration-200 hover:opacity-80 active:scale-[0.98] mt-1"
            style={{
              background: "oklch(0.22 0.008 240)",
              border: "1px solid oklch(0.35 0.01 240)",
              color: "oklch(0.82 0.005 240)",
            }}
            data-ocid="admin_login.primary_button"
          >
            AUTHENTICATE VIA INTERNET IDENTITY
          </button>

          <p
            className="font-body text-[9px] text-center leading-relaxed"
            style={{ color: "oklch(0.35 0.008 240)" }}
          >
            Admin access requires a verified Internet Computer identity with
            elevated privileges.
          </p>
        </div>

        {/* Back link */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="mt-8 font-body text-[10px] tracking-[0.15em] transition-colors"
          style={{ color: "oklch(0.35 0.008 240)" }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          data-ocid="admin_login.link"
        >
          ← RETURN TO STORE
        </button>
      </motion.div>

      {/* Bottom corner label */}
      <div
        className="absolute bottom-6 right-8 font-body text-[8px] tracking-[0.2em]"
        style={{ color: "oklch(0.25 0.008 240)" }}
      >
        LUMIÈRE ADMIN v2.0
      </div>
    </div>
  );
}
