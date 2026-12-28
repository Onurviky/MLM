import { useSettings } from "@/hooks/useSettings";

/** Boton flotante de WhatsApp. Usa el numero que el admin carga en Configuracion; si no hay numero, no se muestra. */
export function WhatsAppButton() {
  const { data } = useSettings();
  const phone = data?.whatsappPhone?.replace(/\D/g, "");
  if (!phone) return null;

  const text = encodeURIComponent("Hola! Quería hacer una consulta.");
  return (
    <a
      href={`https://wa.me/${phone}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:bottom-6 sm:right-6"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-7 w-7 fill-current">
        <path d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.3.66 4.54 1.9 6.47L4 29l7.78-2.03a12.1 12.1 0 0 0 4.26.78h.01C22.68 27.75 28 22.39 28 15.78 28 9.17 22.68 3 16.04 3zm0 22.73h-.01a10.1 10.1 0 0 1-5.14-1.4l-.37-.22-4.62 1.2 1.23-4.48-.24-.38a9.9 9.9 0 0 1-1.53-5.3c0-5.5 4.5-9.97 10.04-9.97 5.53 0 9.96 4.62 9.96 10.12 0 5.5-4.47 10.43-9.32 10.43zm5.5-7.44c-.3-.15-1.78-.88-2.06-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.17-1.43-.07-.12-.27-.2-.57-.35z" />
      </svg>
    </a>
  );
}
