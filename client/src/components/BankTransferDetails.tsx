import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

// Datos de la cuenta para transferencias. Para cambiarlos, editá esta lista.
export const BANK_ACCOUNT = [
  { label: "Banco", value: "Banco Galicia" },
  { label: "Titular", value: "Franco Chamorro" },
  { label: "Cuenta", value: "4089966-6 267-4" },
  { label: "CBU", value: "0070267830004089966643", display: "00702678-30004089966643", copy: true },
  { label: "Alias", value: "fchamorro9.gal", copy: true },
  { label: "CUIL", value: "20470769530" },
] as const;

// WhatsApp al que se manda el comprobante de la transferencia.
export const RECEIPT_WHATSAPP = { number: "5493413750548", display: "+54 9 341 375-0548" };

export function receiptWhatsAppUrl(orderId?: string, totalLabel?: string) {
  const text = orderId
    ? `Hola! Te mando el comprobante de la transferencia del pedido #${orderId.slice(-8).toUpperCase()}${totalLabel ? ` por ${totalLabel}` : ""}.`
    : "Hola! Te mando el comprobante de mi transferencia.";
  return `https://wa.me/${RECEIPT_WHATSAPP.number}?text=${encodeURIComponent(text)}`;
}

/** Botón para mandar el comprobante por WhatsApp. */
export function SendReceiptButton({ orderId, totalLabel }: { orderId?: string; totalLabel?: string }) {
  return (
    <a
      href={receiptWhatsAppUrl(orderId, totalLabel)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 items-center justify-center gap-2 border border-border-strong px-6 text-sm font-medium uppercase tracking-widest2 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
    >
      <MessageCircle className="h-4 w-4" />
      Enviar comprobante
    </a>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      aria-label={`Copiar ${label}`}
      className="inline-flex items-center gap-1 text-xs uppercase tracking-widest2 text-ink-muted transition-colors hover:text-ink"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copiado" : "Copiar"}
    </button>
  );
}

export function BankTransferDetails() {
  return (
    <dl className="divide-y divide-border border border-border text-sm">
      {BANK_ACCOUNT.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-2.5">
          <dt className="text-ink-muted">{row.label}</dt>
          <dd className="flex items-center gap-3 text-right text-ink">
            <span className="break-all">{"display" in row ? row.display : row.value}</span>
            {"copy" in row && <CopyButton value={row.value} label={row.label} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}
