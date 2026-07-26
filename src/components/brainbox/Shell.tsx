import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Command,
  Cog,
  Compass,
  History,
  Home,
  LogOut,
  Search,
  Star,
} from "lucide-react";
import { selectSpaces, useBrainBox } from "@/lib/brainbox-store";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/brainbox-logo.png.asset.json";


function NavItem({
  to,
  active,
  icon,
  label,
  params,
}: {
  to: string;
  active: boolean;
  icon: ReactNode;
  label: string;
  params?: Record<string, string>;
}) {
  return (
    <Link
      to={to as never}
      params={params as never}
      className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
      }`}
    >
      <span className="grid h-5 w-5 place-items-center text-muted-foreground">
        {icon}
      </span>
      {label}
    </Link>
  );
}

function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const state = useBrainBox();
  const spaces = selectSpaces(state);

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-border bg-sidebar">
      <Link to="/" className="flex h-14 items-center border-b border-sidebar-border px-4">
        <img
          src={logoAsset.url}
          alt="BrainBox"
          className="h-7 w-auto object-contain"
        />
      </Link>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        <nav className="flex flex-col gap-0.5">
          <NavItem to="/" active={pathname === "/"} icon={<Home className="h-3.5 w-3.5" />} label="Home" />
          <NavItem to="/spaces" active={pathname === "/spaces"} icon={<Compass className="h-3.5 w-3.5" />} label="Spaces" />
          <NavItem to="/notifications" active={pathname === "/notifications"} icon={<Bell className="h-3.5 w-3.5" />} label="Notificações" />
          <NavItem to="/favorites" active={pathname === "/favorites"} icon={<Star className="h-3.5 w-3.5" />} label="Favoritos" />
          <NavItem to="/history" active={pathname === "/history"} icon={<History className="h-3.5 w-3.5" />} label="Histórico" />
          <NavItem to="/search" active={pathname === "/search"} icon={<Search className="h-3.5 w-3.5" />} label="Busca Global" />
        </nav>

        <div className="mt-6 px-2 pb-2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Spaces
        </div>
        <nav className="flex flex-col gap-0.5">
          {spaces.length === 0 && (
            <div className="rounded-md border border-dashed border-sidebar-border px-2 py-2 text-[11px] text-muted-foreground">
              Nenhum Space criado
            </div>
          )}
          {spaces.map((s) => {
            const active = pathname.startsWith(`/s/${s.id}`);
            return (
              <Link
                key={s.id}
                to="/s/$spaceId"
                params={{ spaceId: s.id }}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: s.accent }}
                />
                <span className="truncate">{s.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-sidebar-border p-3">
        <NavItem
          to="/settings"
          active={pathname === "/settings"}
          icon={<Cog className="h-3.5 w-3.5" />}
          label="Configurações"
        />
        <div className="mt-2 px-2 text-[10px] text-muted-foreground">Workspace OS · v0.1</div>
      </div>
    </aside>
  );
}

interface Crumb {
  label: string;
  to?: string;
  params?: Record<string, string>;
}

function Header({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/80 px-6 backdrop-blur">
      <nav className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1.5 min-w-0">
            {i > 0 && <span className="text-muted-foreground/60">/</span>}
            {c.to ? (
              <Link
                to={c.to as never}
                params={c.params as never}
                className="truncate text-muted-foreground hover:text-foreground"
              >
                {c.label}
              </Link>
            ) : (
              <span className="truncate text-foreground">{c.label}</span>
            )}
          </span>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <Link
          to="/search"
          className="hidden sm:flex h-8 items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Buscar em todo o BrainBox…</span>
          <span className="ml-4 flex items-center gap-0.5 rounded border border-border bg-surface-2 px-1 py-0.5 text-[10px]">
            <Command className="h-2.5 w-2.5" /> K
          </span>
        </Link>
        <Link
          to="/notifications"
          aria-label="Notificações"
          className="grid h-8 w-8 place-items-center rounded-md border border-border bg-surface text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
        </Link>
        <AccountMenu />

      </div>
    </header>
  );
}

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (cancelled) return;
      const user = data.user;
      setEmail(user?.email ?? null);
      if (!user) {
        setAvatarUrl(null);
        return;
      }
      const { data: prof } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (!cancelled) setAvatarUrl(prof?.avatar_url ?? null);
    };
    load();
    const onUpdate = () => load();
    window.addEventListener("brainbox:profile-updated", onUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener("brainbox:profile-updated", onUpdate);
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const initials = (email ?? "??").slice(0, 2).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Conta"
        className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent text-[11px] font-semibold text-background"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-20 w-56 rounded-md border border-border bg-surface p-1 shadow-lg">
            {email && (
              <div className="border-b border-border px-3 py-2 text-xs text-muted-foreground">
                {email}
              </div>
            )}
            <Link
              to="/settings"
              className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-sidebar-accent"
              onClick={() => setOpen(false)}
            >
              <Cog className="h-3.5 w-3.5" /> Configurações
            </Link>
            <button
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-left hover:bg-sidebar-accent"
            >
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          </div>
        </>
      )}
    </div>
  );
}


export function Shell({
  crumbs,
  children,
}: {
  crumbs: Crumb[];
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header crumbs={crumbs} />
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        {eyebrow && (
          <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
