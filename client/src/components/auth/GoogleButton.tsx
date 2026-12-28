import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { api, ApiClientError } from "@/lib/api";

type GoogleIdApi = {
  initialize: (config: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise: Promise<void> | null = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("No se pudo cargar Google"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Boton "Continuar con Google". Solo aparece si el servidor tiene GOOGLE_CLIENT_ID.
 * Sirve tanto para entrar como para crear la cuenta.
 */
export function GoogleButton({
  onSuccess,
  text = "continue_with",
}: {
  onSuccess: () => void;
  text?: "continue_with" | "signup_with";
}) {
  const { loginWithGoogle } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const { data } = useQuery({
    queryKey: ["google-config"],
    queryFn: () => api.get<{ clientId: string | null }>("/auth/google/config"),
    staleTime: Infinity,
  });
  const clientId = data?.clientId;

  // Refs para que el callback de Google use siempre la ultima version sin volver a dibujar el boton.
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const loginRef = useRef(loginWithGoogle);
  loginRef.current = loginWithGoogle;

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            setError(null);
            try {
              await loginRef.current(credential);
              onSuccessRef.current();
            } catch (e) {
              setError(e instanceof ApiClientError ? e.message : "No se pudo entrar con Google");
            }
          },
        });
        window.google.accounts.id.renderButton(ref.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "rectangular",
          logo_alignment: "center",
          width: Math.min(ref.current.offsetWidth || 320, 400),
        });
      })
      .catch(() => setError("No se pudo cargar el botón de Google"));
    return () => {
      cancelled = true;
    };
  }, [clientId, text]);

  if (!clientId) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest2 text-ink-dim">
        <span className="h-px flex-1 bg-border" />o<span className="h-px flex-1 bg-border" />
      </div>
      <div ref={ref} className="mt-6 flex min-h-[44px] w-full justify-center" />
      {error && <p className="mt-3 text-sm text-accent-hover">{error}</p>}
    </div>
  );
}
