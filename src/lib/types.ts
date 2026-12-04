export type ApprovalStatus = "approved" | "pending" | "revoked";

export interface Certificate {
  id: string;
  code: string;
  studentName: string;
  studentId: string;
  program: string;
  institution: string;
  issueDate: string;
  photoUrl: string;
  approvalStatus: ApprovalStatus;
  approvedBy: string;
  approvedAt: string;
  evidenceNote: string;
  evidenceImageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export type CertificateInput = Omit<Certificate, "id" | "createdAt" | "updatedAt">;
