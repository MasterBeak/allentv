import { Outlet } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useLibrary } from "@/lib/library";
import { useRemoteNav } from "@/components/remote";
import { SearchOverlay, TopBar } from "@/components/chrome";
import { Onboarding, SignInFlow, WhosWatching } from "@/components/setup";
import { Wordmark } from "@/components/cards";

function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const finish = () => setHydrated(true);
    const unsub = useLibrary.persist.onFinishHydration(finish);
    if (useLibrary.persist.hasHydrated()) finish();
    return unsub;
  }, []);
  return hydrated;
}

export function Shell({ children }: { children?: ReactNode }) {
  const hydrated = useHydrated();
  const ready = useLibrary((state) => state.ready);
  const services = useLibrary((state) => state.services);
  const signedIn = useLibrary((state) => state.signedIn ?? []);
  const active = useLibrary((state) => state.activeProfileId);
  const pendingSignIn = services.some((id) => !signedIn.includes(id));
  useRemoteNav(hydrated);

  if (!hydrated) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Wordmark large />
      </div>
    );
  }
  if (!ready) return <Onboarding />;
  if (pendingSignIn) return <SignInFlow />;
  if (!active) return <WhosWatching />;

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <TopBar />
      <SearchOverlay />
      {children ?? <Outlet />}
    </div>
  );
}
