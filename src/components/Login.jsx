export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-vault-brass/40 mb-5 relative overflow-hidden">
            <span className="text-vault-brass text-2xl">🔒</span>
          </div>
          <h1 className="font-display text-4xl text-vault-text tracking-tight">
            Vault
          </h1>
          <p className="text-vault-muted text-sm mt-2">
            Penyimpanan pribadi, tersimpan di Google Drive-mu sendiri.
          </p>
        </div>

        <a
          href="/api/auth/login"
          className="group relative flex items-center justify-center gap-3 w-full py-3.5 rounded-lg bg-vault-panel border border-vault-border hover:border-vault-brass/60 transition-colors overflow-hidden"
        >
          <span className="absolute inset-0 unlock-sweep bg-gradient-to-r from-transparent via-vault-brass/10 to-transparent pointer-events-none" />
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path
              fill="#FFC107"
              d="M43.6 20.5H42V20.5H24v7h11.3c-1.6 4.7-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5-5C34.9 6.1 29.7 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.3-3.5z"
            />
            <path
              fill="#FF3D00"
              d="M6.3 14.7l5.7 4.2C13.6 15.1 18.4 12 24 12c3.1 0 5.9 1.2 8 3.1l5-5C34.9 6.1 29.7 4 24 4c-7.6 0-14.2 4.3-17.7 10.7z"
            />
            <path
              fill="#4CAF50"
              d="M24 44c5.6 0 10.7-2.1 14.5-5.6l-6.7-5.6C29.6 34.6 26.9 35.5 24 35.5c-5.3 0-9.7-3.3-11.3-8l-6.6 5.1C9.6 39.7 16.3 44 24 44z"
            />
            <path
              fill="#1976D2"
              d="M43.6 20.5H42V20.5H24v7h11.3c-.8 2.3-2.2 4.2-4 5.6l6.7 5.6C41.7 35.9 44 30.5 44 24c0-1.2-.1-2.3-.3-3.5z"
            />
          </svg>
          <span className="text-sm font-medium text-vault-text">
            Masuk dengan Google
          </span>
        </a>

        <p className="text-center text-xs text-vault-muted mt-6 leading-relaxed">
          Hanya akun yang terdaftar sebagai pemilik yang bisa masuk.
          File tetap tersimpan di Google Drive pribadimu — situs ini hanya
          jadi tampilan aksesnya.
        </p>
      </div>
    </div>
  );
}
