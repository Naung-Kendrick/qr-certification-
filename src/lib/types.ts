export type ApprovalStatus = "approved" | "pending" | "revoked";

export type CertificateRank =
  | ""
  | "A+"
  | "A"
  | "B+"
  | "B"
  | "C+"
  | "C"
  | "D+"
  | "D";

export const RANK_OPTIONS: Exclude<CertificateRank, "">[] = [
  "A+",
  "A",
  "B+",
  "B",
  "C+",
  "C",
  "D+",
  "D",
];

export interface Certificate {
  id: string;
  code: string;
  studentName: string;
  studentId: string;
  program: string;
  institution: string;
  issueDate: string;
  rank: CertificateRank;
  photoUrl: string;
  approvalStatus: ApprovalStatus;
  approvedBy: string;
  approvedAt: string;
  evidenceNote: string;
  evidenceImageUrl: string;
  createdAt: string;
  updatedAt: string;
  verifyToken?: string;
}

export type CertificateInput = Omit<Certificate, "id" | "createdAt" | "updatedAt">;
