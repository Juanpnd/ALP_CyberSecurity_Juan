import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CheckCircle2, FileText, KeyRound, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";

type Role = "admin" | "manager" | "user";

type DemoUser = {
  id: string;
  name: string;
  role: Role;
  department: string;
  clearance: number;
  login: "JWT" | "Google OAuth 2.0";
};

type DemoDocument = {
  id: number;
  title: string;
  ownerId: string;
  department: string;
  sensitivity: number;
};

const users: DemoUser[] = [
  { id: "u1", name: "Alya", role: "admin", department: "IT", clearance: 5, login: "JWT" },
  { id: "u2", name: "Bima", role: "manager", department: "Finance", clearance: 4, login: "JWT" },
  { id: "u3", name: "Citra", role: "user", department: "Education", clearance: 2, login: "Google OAuth 2.0" },
];

const documents: DemoDocument[] = [
  { id: 1, title: "Rencana Anggaran Q2", ownerId: "u2", department: "Finance", sensitivity: 4 },
  { id: 2, title: "Materi Kelas OAuth", ownerId: "u3", department: "Education", sensitivity: 2 },
  { id: 3, title: "Laporan Audit Sistem", ownerId: "u1", department: "IT", sensitivity: 5 },
  { id: 4, title: "Catatan Workshop JWT", ownerId: "u3", department: "Education", sensitivity: 1 },
];

const policies = [
  "Access token dibuat setelah login JWT username/password atau Google OAuth 2.0.",
  "Admin dapat membaca, membuat, mengubah, dan menghapus semua dokumen.",
  "Manager hanya dapat membaca dan menghapus dokumen dari departemen yang sama.",
  "User hanya dapat membaca dokumen miliknya sendiri.",
  "Dokumen sensitif hanya bisa dibuka jika clearance pengguna >= sensitivity dokumen.",
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Demo Otorisasi RBAC ABAC" },
      { name: "description", content: "Aplikasi demo sederhana untuk JWT, OAuth, RBAC, ABAC, dan REST API." },
      { property: "og:title", content: "Demo Otorisasi RBAC ABAC" },
      { property: "og:description", content: "Simulasi kontrol akses dokumen berbasis role dan atribut." },
    ],
  }),
  component: Index,
});

function canRead(user: DemoUser, document: DemoDocument) {
  const rbac = user.role === "admin" || user.role === "manager" || document.ownerId === user.id;
  const abac = user.role === "admin" || document.ownerId === user.id || document.department === user.department;
  const clearance = user.clearance >= document.sensitivity;
  return rbac && abac && clearance;
}

function canDelete(user: DemoUser, document: DemoDocument) {
  return user.role === "admin" || (user.role === "manager" && document.department === user.department);
}

function Index() {
  const [selectedUserId, setSelectedUserId] = useState(users[0].id);
  const [apiResult, setApiResult] = useState("Klik tombol API untuk melihat response JSON.");
  const activeUser = users.find((user) => user.id === selectedUserId) ?? users[0];
  const token = `jwt.demo.${btoa(`${activeUser.id}:${activeUser.role}:${activeUser.department}`).slice(0, 18)}`;
  const readableDocs = useMemo(
    () => documents.map((document) => ({ ...document, read: canRead(activeUser, document), remove: canDelete(activeUser, document) })),
    [activeUser],
  );

  async function callApi() {
    const response = await fetch("/api/documents", {
      headers: {
        "x-demo-user-id": activeUser.id,
        "x-demo-role": activeUser.role,
        "x-demo-department": activeUser.department,
      },
    });
    const data = await response.json();
    setApiResult(JSON.stringify(data, null, 2));
  }

  return (
    <main
      className="auth-grid min-h-screen overflow-hidden px-5 py-6 text-foreground md:px-8"
      onPointerMove={(event) => {
        event.currentTarget.style.setProperty("--pointer-x", `${event.clientX}px`);
        event.currentTarget.style.setProperty("--pointer-y", `${event.clientY}px`);
      }}
    >
      <section className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.95fr_1.35fr]">
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card/90 p-6 shadow-soft backdrop-blur md:p-8">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">
              <ShieldCheck className="size-4" /> ALP Sistem Otorisasi
            </div>
            <h1 className="max-w-xl text-4xl font-black leading-tight md:text-6xl">
              Demo Manajemen Dokumen dengan RBAC + ABAC
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
              Aplikasi sederhana ini menunjukkan login berbasis access token, tiga role pengguna, kontrol atribut, gabungan role + atribut, dan REST API.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => setSelectedUserId(user.id)}
                className={`rounded-xl border p-4 text-left transition duration-200 hover:-translate-y-1 ${selectedUserId === user.id ? "border-primary bg-panel shadow-glow" : "border-border bg-card"}`}
              >
                <UserRound className="mb-3 size-5 text-primary" />
                <p className="font-bold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.role} · {user.department}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="mb-4 flex items-center gap-2 font-bold"><KeyRound className="size-5 text-primary" /> Access Token</div>
              <p className="text-sm text-muted-foreground">Login aktif: {activeUser.login}</p>
              <div className="token-gradient mt-4 overflow-hidden rounded-xl p-4 font-mono text-sm text-token-foreground">
                {token}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="mb-4 flex items-center gap-2 font-bold"><LockKeyhole className="size-5 text-primary" /> Atribut User</div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Role" value={activeUser.role} />
                <Info label="Departemen" value={activeUser.department} />
                <Info label="Clearance" value={String(activeUser.clearance)} />
                <Info label="User ID" value={activeUser.id} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-2xl font-black">Dokumen & Keputusan Akses</h2>
              <Button variant="command" onClick={callApi}>Tes REST API</Button>
            </div>
            <div className="grid gap-3">
              {readableDocs.map((document) => (
                <article key={document.id} className="grid gap-3 rounded-xl border border-border bg-background/70 p-4 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="flex gap-3">
                    <FileText className="mt-1 size-5 text-primary" />
                    <div>
                      <h3 className="font-bold">{document.title}</h3>
                      <p className="text-sm text-muted-foreground">{document.department} · owner {document.ownerId} · sensitivity {document.sensitivity}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm font-semibold">
                    <Badge ok={document.read} text={document.read ? "READ allowed" : "READ denied"} />
                    <Badge ok={document.remove} text={document.remove ? "DELETE allowed" : "DELETE denied"} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-6 grid max-w-7xl gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="mb-4 text-2xl font-black">Daftar Access Policy</h2>
          <div className="space-y-3">
            {policies.map((policy) => (
              <div key={policy} className="flex gap-3 text-sm leading-6">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
                <span>{policy}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-token p-5 text-token-foreground shadow-glow">
          <h2 className="mb-4 text-2xl font-black">Response REST API</h2>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-background/10 p-4 text-xs leading-5">{apiResult}</pre>
        </div>
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-bold capitalize">{value}</p>
    </div>
  );
}

function Badge({ ok, text }: { ok: boolean; text: string }) {
  return <span className={`rounded-full px-3 py-1 ${ok ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}>{text}</span>;
}