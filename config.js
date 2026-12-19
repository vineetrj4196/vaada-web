// Login is off while these are empty.
// url: your Supabase project URL. key: the PUBLISHABLE (anon) key, which is safe to publish.
// Never put a secret or service_role key here.
window.VAADA_CONFIG = {
  url: "https://rdlyrubykdyavzjkjtmd.supabase.co",
  key: "sb_publishable_lyQYrwtgx0cwG7j7Ru5zYQ_gs3qXrhr",
  // Digits in the sign-in code. Must match Supabase: Authentication > Sign In / Providers > Email > Email OTP Length.
  otpLength: 6,
  // Public half of the phone-reminder keys. Safe to publish; the private half stays in Supabase.
  push: "BI7Nl4Q_yxRTE0oLN6r7aX7KalbKpTb0rH2miLrVZUx6sy57MpiBp8L35l-Uu3idYstsl0fVFhp4mNKoMhUNyEw"
};
