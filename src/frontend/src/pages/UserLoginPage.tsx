import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface UserLoginPageProps {
  onLogin: () => void;
  onNavigate: (page: string) => void;
}

export function UserLoginPage({ onLogin, onNavigate }: UserLoginPageProps) {
  return (
    <div
      className="dark min-h-screen bg-background text-foreground flex flex-col items-center justify-center relative overflow-hidden"
      data-ocid="user_login.page"
    >
      {/* Ambient glow background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, oklch(0.78 0.11 82 / 0.06) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: "oklch(0.78 0.11 82 / 0.15)" }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative z-10 flex flex-col items-center max-w-sm w-full mx-auto px-8"
      >
        {/* Logo / wordmark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-3 flex items-center gap-2"
        >
          <Sparkles size={16} className="text-gold opacity-70" />
        </motion.div>

        <h1
          className="font-display text-4xl tracking-[0.3em] text-foreground mb-2"
          style={{ letterSpacing: "0.3em" }}
        >
          LUMIÈRE
        </h1>

        <p
          className="font-body text-[10px] tracking-[0.25em] text-muted-foreground mb-12 text-center"
          style={{ letterSpacing: "0.25em" }}
        >
          YOUR EXCLUSIVE FASHION DESTINATION
        </p>

        {/* Thin gold divider */}
        <div className="w-12 h-px bg-gold opacity-40 mb-12" />

        {/* Login card */}
        <div
          className="w-full border border-border bg-card/60 p-8 flex flex-col items-center gap-6"
          style={{ backdropFilter: "blur(24px)" }}
        >
          <div className="text-center">
            <p className="font-body text-xs tracking-[0.15em] text-muted-foreground">
              SIGN IN TO YOUR ACCOUNT
            </p>
          </div>

          <button
            type="button"
            onClick={onLogin}
            className="w-full py-3.5 bg-gold text-primary-foreground font-body text-xs tracking-[0.2em] hover:opacity-90 active:scale-[0.98] transition-all duration-200"
            data-ocid="user_login.primary_button"
          >
            CONTINUE WITH INTERNET IDENTITY
          </button>

          <p className="font-body text-[10px] text-muted-foreground text-center leading-relaxed">
            Supports passkeys, Google, Apple &amp; Microsoft accounts.
            <br />
            No password required.
          </p>
        </div>

        {/* Back link */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="mt-8 font-body text-[10px] tracking-[0.15em] text-muted-foreground hover:text-gold transition-colors gold-underline"
          data-ocid="user_login.link"
        >
          BACK TO STORE
        </button>
      </motion.div>

      {/* Admin login link */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center">
        <button
          type="button"
          onClick={() => onNavigate("admin-login")}
          className="font-body text-[9px] tracking-[0.12em] text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors"
          data-ocid="user_login.link"
        >
          ADMIN ACCESS →
        </button>
      </div>
    </div>
  );
}
