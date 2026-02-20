export interface ClaimData {
  claim_id: string;
  claim_summary: {
    claimed_amount: number;
    status: string;
    discrepancy_amount?: number;
    discrepancy_reason?: string;
    original_total_of_bills?: number;
    updated_claimed_amount?: number;
    true_total_of_bills?: number;
    bills_analyzed?: number;
    claimed_amount_score?: number;
  };
  patient: {
    name: string;
    dob: string;
    policy_number: string;
    phone: string;
    email: string;
    age?: number;
    bank_account_no?: string;
    bank_name?: string;
    bank_branch?: string;
    bank_account_type?: string;
    bank_ifsc_code?: string;
  };
  hospitalization?: {
    doa: string;
    dod: string;
    claimed_amount: number;
    patient_paid_amount?: number;
    diagnosis?: string;
    treating_doctor?: string;
    doctor_registration?: string;
    nature_of_treatment?: string;
    sum_insured?: number;
  };
  clinical?: {
    line_of_treatment?: string;
    physician_name?: string;
  };
  bills: {
    invoice_number: string;
    date: string;
    total: number;
    page_number: number;
    bill_type?: string;
    bill_id?: string;
    facility_name?: string;
    total_discount?: number;
    items: {
      name: string;
      category: string;
      amount: number;
      is_nme: boolean;
      denial_reason?: string;
      s_no?: number;
    }[];
  }[];
  audit_findings?: {
    title: string;
    description: string;
    severity: 'warning' | 'critical';
  }[];
  policy_violations?: {
    rule_name: string;
    item_name: string;
    bill_id?: string;
    violation_details: string;
    amount_impacted?: number;
    recommendation?: string;
  }[];
  medical_legibility?: {
    prescription_bill_match?: boolean;
    diagnosis_treatment_consistent?: boolean;
    summary?: string;
    flagged_items?: {
      item_name: string;
      bill_id?: string;
      flag_reason: string;
      recommendation?: string;
    }[];
  };
  icd_codes?: {
    code: string;
    description: string;
    source?: string;
    type?: string;
  }[];
  policy_remarks?: string;
  document_segments: {
    name: string;
    page_start: number;
    page_end?: number;
  }[];
  validation_scores?: {
    bills_score?: number;
    claimed_amount_score?: number;
    categorization_score?: number;
    amount_score?: number;
  };
  claim_type?: string;
  created_at?: string;
  session_id?: string;
  review_notes?: string;
}