import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { SERVICES, serviceById, type ServiceId } from "@/data/catalog";
import { useLibrary } from "@/lib/library";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/cards";
import { ServiceLogo } from "@/components/service-logo";
import { armFocus } from "@/components/remote";

type Step = "welcome" | "plans" | "signin";

function resumeStep(services: ServiceId[], signedIn: ServiceId[], signinOpened: ServiceId[]): Step {
  if (services.length === 0) return "welcome";
  const started =
    signedIn.some((id) => services.includes(id)) || signinOpened.some((id) => services.includes(id));
  return started ? "signin" : "plans";
}

function isBackKey(event: KeyboardEvent) {
  return (
    event.key === "Escape" ||
    event.key === "Backspace" ||
    event.key === "GoBack" ||
    event.key === "BrowserBack" ||
    event.keyCode === 461 ||
    event.keyCode === 10009
  );
}

export function Onboarding() {
  const services = useLibrary((state) => state.services);
  const signedIn = useLibrary((state) => state.signedIn ?? []);
  const signinOpened = useLibrary((state) => state.signinOpened ?? []);
  const [step, setStep] = useState<Step>(() => resumeStep(services, signedIn, signinOpened));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (!isBackKey(event) || typing) return;
      if (step === "welcome") return;
      event.preventDefault();
      event.stopPropagation();
      setStep(step === "signin" ? "plans" : "welcome");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [step]);

  if (step === "welcome") return <Welcome onNext={() => setStep("plans")} />;
  if (step === "plans") return <ServicePicker mode="setup" onDone={() => setStep("signin")} />;
  return <SignInFlow />;
}

function Welcome({ onNext }: { onNext: () => void }) {
  useEffect(() => {
    armFocus(document.querySelector<HTMLElement>("[data-start]"));
  }, []);

  return (
    <main className="page-pad mx-auto flex min-h-dvh max-w-4xl flex-col justify-center gap-8 py-16">
      <Wordmark large />
      <h1 className="font-display text-5xl leading-[1.05] text-fg md:text-6xl">
        <span className="block">Sign in.</span>
        <span className="block">Watch on one screen.</span>
      </h1>
      <ul className="welcome-logos flex list-none flex-wrap gap-3 p-0" aria-label="Apps you can sign in to">
        {SERVICES.map((service) => (
          <li key={service.id}>
            <ServiceLogo id={service.id} />
          </li>
        ))}
      </ul>
      <div>
        <button type="button" data-focus data-start className="btn btn-primary" onClick={onNext}>
          Choose your services
        </button>
      </div>
    </main>
  );
}

export function SignInFlow() {
  const services = useLibrary((state) => state.services);
  const signedIn = useLibrary((state) => state.signedIn ?? []);
  const signinOpened = useLibrary((state) => state.signinOpened ?? []);
  const confirm = useLibrary((state) => state.confirmSignedIn);
  const markOpened = useLibrary((state) => state.markSigninOpened);
  const finish = useLibrary((state) => state.finishSetup);
  const ready = useLibrary((state) => state.ready);
  const pending = services.filter((id) => !signedIn.includes(id));
  const currentId = pending[0];
  const service = currentId ? serviceById(currentId) : null;
  const opened = currentId ? signinOpened.includes(currentId) : false;
  const place = signedIn.filter((id) => services.includes(id)).length + 1;

  useEffect(() => {
    if (!currentId && !ready) finish();
  }, [currentId, ready, finish]);

  useEffect(() => {
    if (!currentId) return;
    armFocus(document.querySelector<HTMLElement>(opened ? "[data-confirm]" : "[data-open-service]"));
  }, [currentId, opened]);

  if (!service || !currentId) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Wordmark large />
      </div>
    );
  }

  const confirmCurrent = () => {
    confirm(currentId, pending.length === 1 && !ready);
  };

  return (
    <main className="page-pad mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-8 py-16">
      <p className="text-sm font-medium tabular-nums tracking-widest text-accent uppercase">
        {place} of {services.length}
      </p>
      <div className="flex items-center gap-4">
        <ServiceLogo id={service.id} className="shrink-0" />
        <h1 className="font-display text-4xl text-fg md:text-6xl">Sign in to {service.name}</h1>
      </div>
      <p className="max-w-xl text-lg text-muted">Sign in on their site, then come back.</p>
      <div className="flex flex-wrap gap-3">
        <a
          data-focus
          data-open-service
          href={service.signin}
          target="_blank"
          rel="noreferrer"
          className={opened ? "btn btn-line" : "btn btn-primary"}
          onClick={() => markOpened(currentId)}
        >
          Open {service.name}
        </a>
        {opened ? (
          <button type="button" data-focus data-confirm className="btn btn-primary" onClick={confirmCurrent}>
            <Check className="size-4" aria-hidden="true" />
            I'm signed in
          </button>
        ) : null}
      </div>
      <p className="text-sm text-muted">AllenTV does not see your password.</p>
    </main>
  );
}

export function ServicePicker({ mode, onDone }: { mode: "setup" | "edit"; onDone?: () => void }) {
  const services = useLibrary((state) => state.services);
  const toggle = useLibrary((state) => state.toggleService);
  const reset = useLibrary((state) => state.reset);
  const [armReset, setArmReset] = useState(false);

  useEffect(() => {
    if (mode !== "setup") return;
    const selector = services.length > 0 ? "[data-continue]" : "[data-service]";
    armFocus(document.querySelector<HTMLElement>(selector));
    // Focus once when this step opens. Do not steal focus on every toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return (
    <main className="picker-main page-pad mx-auto max-w-5xl py-8">
      <h1 className="max-w-2xl font-display text-4xl text-fg md:text-5xl">
        {mode === "setup" ? "Which services do you already pay for?" : "Your services"}
      </h1>
      <p className="mt-4 max-w-2xl text-muted">We do not store passwords, and we cannot see your login.</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {SERVICES.map((service) => {
          const on = services.includes(service.id);
          return (
            <article
              key={service.id}
              className={cn("service-card border", on ? "border-accent bg-surface" : "border-line bg-bg-elev")}
            >
              <button
                type="button"
                data-focus
                data-service
                aria-pressed={on}
                onClick={() => toggle(service.id as ServiceId)}
                className="flex w-full items-center gap-4 text-left"
              >
                <ServiceLogo id={service.id} className="shrink-0" />
                <span className="min-w-0 flex-1 text-lg font-medium text-fg">{service.name}</span>
                {on ? <Check className="size-5 shrink-0 text-accent" aria-hidden="true" /> : null}
              </button>
            </article>
          );
        })}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur-md">
        <div className="page-pad flex flex-wrap items-center justify-end gap-3 py-4">
          {mode === "edit" ? (
            <button
              type="button"
              data-focus
              className="btn btn-line"
              onClick={() => {
                if (!armReset) {
                  setArmReset(true);
                  return;
                }
                reset();
              }}
            >
              {armReset ? "Confirm reset" : "Start over"}
            </button>
          ) : null}
          {mode === "setup" ? (
            <button type="button" data-focus data-continue className="btn btn-primary" disabled={services.length === 0} onClick={onDone}>
              Continue
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}

export function WhosWatching({ framed = false }: { framed?: boolean }) {
  const profiles = useLibrary((state) => state.profiles);
  const choose = useLibrary((state) => state.chooseProfile);
  const add = useLibrary((state) => state.addProfile);
  const remove = useLibrary((state) => state.removeProfile);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [familyOnly, setFamilyOnly] = useState(true);

  useEffect(() => {
    if (framed) return;
    armFocus(document.querySelector<HTMLElement>("[data-profile]"));
  }, [framed]);

  const enter = (id: string) => {
    choose(id);
    void navigate({ to: "/" });
  };

  return (
    <main className={cn("page-pad mx-auto flex min-h-dvh max-w-4xl flex-col justify-center py-16", framed && "min-h-0 py-10")}>
      <h1 className="mt-3 font-display text-4xl text-fg md:text-5xl">Who's watching</h1>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {profiles.map((profile) => (
            <div key={profile.id} className="service-card border border-line bg-bg-elev">
              <button type="button" data-focus data-profile onClick={() => enter(profile.id)} className="w-full text-left">
                <span className="grid size-16 place-items-center rounded-lg bg-surface font-display text-3xl text-accent">
                  {profile.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="mt-4 block text-xl font-medium text-fg">{profile.name}</span>
                <span className="mt-1 block text-sm text-muted">
                  {profile.familyOnly ? "PG-13 and under" : "Everything you signed in to"}
                </span>
              </button>
              {profiles.length > 1 ? (
                <button
                  type="button"
                  data-focus
                  className="mt-4 text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
                  onClick={() => remove(profile.id)}
                >
                  Remove
                </button>
              ) : null}
            </div>
          ))}
      </div>
      <form
        className="mt-8 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          add(name, familyOnly);
          setName("");
        }}
      >
        <label className="flex-1 text-sm text-muted">
          Add someone
          <input
            data-focus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Name"
            className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-3 text-base text-fg outline-none"
          />
        </label>
        <button
          type="button"
          data-focus
          aria-pressed={familyOnly}
          className={cn("btn min-h-12", familyOnly ? "btn-primary" : "btn-line")}
          onClick={() => setFamilyOnly((value) => !value)}
        >
          {familyOnly ? "Family shelf" : "Full shelf"}
        </button>
        <button type="submit" data-focus className="btn btn-ghost min-h-12" disabled={!name.trim()}>
          <Plus className="size-4" aria-hidden="true" />
          Add
        </button>
      </form>
    </main>
  );
}
