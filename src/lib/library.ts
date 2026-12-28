import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CATALOG, isFamily, type ServiceId, type Title } from "@/data/catalog";
import { useMemo } from "react";

export type Profile = {
  id: string;
  name: string;
  familyOnly: boolean;
  list: string[];
  opened: { id: string; at: number }[];
};

type LibraryState = {
  ready: boolean;
  services: ServiceId[];
  signedIn: ServiceId[];
  signinOpened: ServiceId[];
  profiles: Profile[];
  activeProfileId: string | null;
  toggleService: (id: ServiceId) => void;
  confirmSignedIn: (id: ServiceId, finish?: boolean) => void;
  markSigninOpened: (id: ServiceId) => void;
  finishSetup: () => void;
  chooseProfile: (id: string) => void;
  addProfile: (name: string, familyOnly: boolean) => void;
  removeProfile: (id: string) => void;
  toggleList: (titleId: string) => void;
  markOpened: (titleId: string) => void;
  reset: () => void;
};

const blank = {
  ready: false,
  services: [] as ServiceId[],
  signedIn: [] as ServiceId[],
  signinOpened: [] as ServiceId[],
  profiles: [] as Profile[],
  activeProfileId: null as string | null,
};

function defaultProfiles(): Profile[] {
  return [
    { id: "family", name: "Family", familyOnly: true, list: [], opened: [] },
    { id: "after-dark", name: "After dark", familyOnly: false, list: [], opened: [] },
  ];
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set) => ({
      ...blank,
      toggleService: (id) =>
        set((state) => {
          const on = state.services.includes(id);
          return {
            services: on ? state.services.filter((service) => service !== id) : [...state.services, id],
            signedIn: on ? state.signedIn.filter((service) => service !== id) : state.signedIn,
            signinOpened: on ? state.signinOpened.filter((service) => service !== id) : state.signinOpened,
          };
        }),
      confirmSignedIn: (id, finish) =>
        set((state) => {
          const signedIn = state.signedIn.includes(id) ? state.signedIn : [...state.signedIn, id];
          if (!finish || state.ready) return { signedIn };
          return {
            signedIn,
            ready: true,
            profiles: state.profiles.length > 0 ? state.profiles : defaultProfiles(),
            activeProfileId: null,
          };
        }),
      markSigninOpened: (id) =>
        set((state) => ({
          signinOpened: state.signinOpened.includes(id) ? state.signinOpened : [...state.signinOpened, id],
        })),
      finishSetup: () =>
        set((state) => ({
          ready: true,
          profiles: state.profiles.length > 0 ? state.profiles : defaultProfiles(),
          activeProfileId: null,
        })),
      chooseProfile: (id) => set({ activeProfileId: id }),
      addProfile: (name, familyOnly) =>
        set((state) => {
          const slug = name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 24);
          const id = `${slug || "person"}-${Math.random().toString(36).slice(2, 6)}`;
          return {
            profiles: [
              ...state.profiles,
              { id, name: name.trim() || "Someone", familyOnly, list: [], opened: [] },
            ],
          };
        }),
      removeProfile: (id) =>
        set((state) => {
          const profiles = state.profiles.filter((profile) => profile.id !== id);
          const activeProfileId =
            state.activeProfileId === id ? (profiles[0]?.id ?? null) : state.activeProfileId;
          return { profiles, activeProfileId };
        }),
      toggleList: (titleId) =>
        set((state) => ({
          profiles: state.profiles.map((profile) => {
            if (profile.id !== state.activeProfileId) return profile;
            const list = profile.list.includes(titleId)
              ? profile.list.filter((id) => id !== titleId)
              : [titleId, ...profile.list];
            return { ...profile, list };
          }),
        })),
      markOpened: (titleId) =>
        set((state) => ({
          profiles: state.profiles.map((profile) => {
            if (profile.id !== state.activeProfileId) return profile;
            const opened = [
              { id: titleId, at: Date.now() },
              ...profile.opened.filter((item) => item.id !== titleId),
            ].slice(0, 18);
            return { ...profile, opened };
          }),
        })),
      reset: () => set(blank),
    }),
    {
      name: "allentv",
      partialize: (state) => ({
        ready: state.ready,
        services: state.services,
        signedIn: state.signedIn,
        signinOpened: state.signinOpened,
        profiles: state.profiles,
        activeProfileId: state.activeProfileId,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<typeof blank>;
        return {
          ...current,
          ...saved,
          services: saved.services ?? [],
          signedIn: saved.signedIn ?? [],
          signinOpened: saved.signinOpened ?? [],
          profiles: saved.profiles ?? [],
        };
      },
    },
  ),
);

export function useActiveProfile() {
  return useLibrary((state) => state.profiles.find((profile) => profile.id === state.activeProfileId) ?? null);
}

export function useVisible(): Title[] {
  const services = useLibrary((state) => state.services);
  const familyOnly = useLibrary(
    (state) => state.profiles.find((profile) => profile.id === state.activeProfileId)?.familyOnly ?? false,
  );
  return useMemo(
    () => CATALOG.filter((title) => services.includes(title.service) && (!familyOnly || isFamily(title))),
    [services, familyOnly],
  );
}
