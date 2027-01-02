export interface AuditCreateRequest {
  target_input: string;
  location: string;
}

export interface AuditResponse {
  id: number;
  target_input: string;
  location: string | null;
  status: string;
  summary: string | null;
  created_at: string;
}

export interface AuditListResponse {
  total: number;
  items: AuditResponse[];
}
