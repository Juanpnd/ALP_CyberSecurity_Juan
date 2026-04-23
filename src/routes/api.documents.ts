import { createFileRoute } from "@tanstack/react-router";

const documents = [
  { id: 1, title: "Rencana Anggaran Q2", ownerId: "u2", department: "Finance", sensitivity: 4 },
  { id: 2, title: "Materi Kelas OAuth", ownerId: "u3", department: "Education", sensitivity: 2 },
  { id: 3, title: "Laporan Audit Sistem", ownerId: "u1", department: "IT", sensitivity: 5 },
];

export const Route = createFileRoute("/api/documents")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const role = request.headers.get("x-demo-role") ?? "user";
        const department = request.headers.get("x-demo-department") ?? "Education";
        const userId = request.headers.get("x-demo-user-id") ?? "u3";

        const allowed = documents.filter((document) => {
          if (role === "admin") return true;
          if (role === "manager") return document.department === department;
          return document.ownerId === userId;
        });

        return Response.json({
          policy: "admin: semua dokumen; manager: departemen sama; user: dokumen milik sendiri",
          documents: allowed,
        });
      },
      POST: async ({ request }) => {
        const body = await request.json().catch(() => null);
        if (!body?.title || !body?.department) {
          return Response.json({ error: "title dan department wajib diisi" }, { status: 400 });
        }

        return Response.json({
          message: "Dokumen berhasil dibuat (demo)",
          document: { id: 99, title: body.title, department: body.department },
        }, { status: 201 });
      },
    },
  },
});