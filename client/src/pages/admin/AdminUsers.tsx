import { useState } from "react";
import { Check, Copy, KeyRound, Users } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { useAdminUsers, useCreateResetLink } from "@/hooks/useAdmin";

type GeneratedLink = { userId: string; email: string; url: string; expiresAt: string };

export function AdminUsers() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useAdminUsers(search.trim());
  const createLink = useCreateResetLink();
  const [link, setLink] = useState<GeneratedLink | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate(userId: string, email: string) {
    const result = await createLink.mutateAsync(userId);
    setLink({ userId, email, ...result });
    setCopied(false);
  }

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AdminLayout>
      <h1 className="mb-2 font-heading text-3xl tracking-wide text-ink">Usuarios</h1>
      <p className="mb-10 max-w-2xl text-sm text-ink-muted">
        Si un cliente no puede entrar a su cuenta, generá un link para que elija una contraseña nueva y mandáselo por
        WhatsApp o email. El link sirve una sola vez y vence en 24 horas. Generar uno nuevo anula el anterior.
      </p>

      {link && (
        <div className="mb-10 max-w-3xl border border-border-strong bg-surface p-5">
          <p className="text-xs uppercase tracking-widest2 text-ink-dim">Link para {link.email}</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              readOnly
              value={link.url}
              onFocus={(e) => e.currentTarget.select()}
              className="h-11 flex-1 border border-border bg-bg px-3 font-mono text-xs text-ink"
            />
            <Button type="button" onClick={copy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copiado" : "Copiar link"}
            </Button>
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Vence el {new Date(link.expiresAt).toLocaleString("es-AR")}. No lo compartas con nadie más que el dueño de
            la cuenta: con este link se puede cambiar la contraseña.
          </p>
        </div>
      )}

      <div className="mb-6 max-w-md">
        <Input
          label="Buscar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Email o nombre"
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon={Users} title="Sin usuarios" description="No hay usuarios que coincidan con la búsqueda." />
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-widest2 text-ink-dim">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Pedidos</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.items.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3 text-ink">{user.name}</td>
                  <td className="px-4 py-3 text-ink-muted">{user.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={user.role === "ADMIN" ? "success" : "neutral"}>
                      {user.role === "ADMIN" ? "Admin" : "Cliente"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{user.ordersCount}</td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      loading={createLink.isPending && createLink.variables === user.id}
                      onClick={() => generate(user.id, user.email)}
                    >
                      <KeyRound className="h-4 w-4" />
                      Link de contraseña
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
