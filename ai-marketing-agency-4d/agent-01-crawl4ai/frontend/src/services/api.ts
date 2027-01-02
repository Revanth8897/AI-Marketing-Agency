import type { AuditCreateRequest, AuditListResponse, AuditResponse } from "../types/audit";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

export async function createAudit(payload: AuditCreateRequest): Promise<AuditResponse> {
  const res = await fetch(`${API_BASE}/audits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`API error (${res.status})`);
  }
  return res.json();
}

export async function fetchAudits(limit = 20): Promise<AuditListResponse> {
  const res = await fetch(`${API_BASE}/audits?limit=${limit}`);
  if (!res.ok) {
    throw new Error(`API error (${res.status})`);
  }
  return res.json();
}

export async function deleteAudit(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/audits/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Failed to delete record ${id}`);
  }
}
