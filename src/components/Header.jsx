export default function Header({ email, onLogout }) {
  return (
    <header className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-vault-border">
      <div className="flex items-baseline gap-2">
        <span className="font-display text-2xl text-vault-text">Vault</span>
        <span className="text-vault-muted text-xs font-mono hidden sm:inline">
          / private storage
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-vault-muted text-sm hidden sm:inline">{email}</span>
        <button
          onClick={onLogout}
          className="text-xs px-3 py-1.5 rounded-md border border-vault-border text-vault-muted hover:text-vault-text hover:border-vault-brass/50 transition-colors"
        >
          Keluar
        </button>
      </div>
    </header>
  );
}
