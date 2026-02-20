import type { ClaimData } from '../types';

function isApiFormat(data: unknown): data is Record<string, unknown> {
  const d = data as Record<string, unknown>;
  return (
    d &&
    typeof d === 'object' &&
    ('edited_data' in d || 'audit_analysis' in d || 'segments' in d) &&
    !('patient' in d && 'bills' in d && Array.isArray(d.bills))
  );
}

function formatSegmentName(key: string): string {
  return key
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function transformToClaimData(raw: unknown): ClaimData {
  if (!raw || typeof raw !== 'object') {
    return createEmptyClaimData();
  }

  const d = raw as Record<string, unknown>;
  if (d.patient && d.bills && Array.isArray(d.bills)) {
    return raw as unknown as ClaimData;
  }

  if (!isApiFormat(raw)) {
    return createEmptyClaimData();
  }

  const api = raw as Record<string, unknown>;
  const editedData = (api.edited_data as Record<string, unknown>) ?? {};
  const nmeAnalysis = (editedData.nme_analysis as Record<string, unknown>) ?? {};
  const patientSummary = (editedData.patient_summary as Record<string, unknown>) ?? {};
  const patientDetails = (patientSummary.patient_details as Record<string, unknown>) ?? {};
  const hospitalizationDetails = (patientSummary.hospitalization_details as Record<string, unknown>) ?? {};
  const clinicalDetails = (patientSummary.clinical_details as Record<string, unknown>) ?? {};
  const auditAnalysis = (api.audit_analysis as Record<string, unknown>) ?? {};
  const segmentsObj = (api.segments as Record<string, unknown>)?.aggregated_segments as Record<string, unknown> | undefined;

  // Parse bills - handle { bill, items } structure
  const rawBills = (nmeAnalysis.bills as Array<{ bill?: Record<string, unknown>; items?: Array<Record<string, unknown>> }>) ?? [];
  const bills = rawBills.map((entry) => {
    const bill = entry.bill ?? {};
    const items = (entry.items ?? []).map((item) => ({
      name: (item.item_name ?? item.name ?? '') as string,
      category: (item.category ?? '') as string,
      amount: Number(item.final_amount ?? item.amount ?? 0),
      is_nme: Boolean(item.is_nme),
      denial_reason: (item.deduction_reason ?? item.denial_reason) as string | undefined,
      s_no: item['s.no.'] as number | undefined,
    }));
    const netAmount = Number(bill.net_amount ?? 0);
    const facilityName = (bill.facility_details as Record<string, unknown>)?.name as string | undefined;
    return {
      invoice_number: (bill.invoice_number ?? '') as string,
      date: (bill.bill_date ?? bill.date ?? new Date().toISOString().slice(0, 10)) as string,
      total: netAmount,
      page_number: Number(bill.page_number ?? 1),
      bill_type: (bill.bill_type as string)?.replace(/_/g, ' '),
      bill_id: bill.bill_id as string | undefined,
      facility_name: facilityName,
      total_discount: Number(bill.total_discount ?? 0),
      items,
    };
  });

  // Build document segments from aggregated_segments object
  const documentSegments: { name: string; page_start: number; page_end?: number }[] = [];
  if (segmentsObj && typeof segmentsObj === 'object') {
    for (const [key, val] of Object.entries(segmentsObj)) {
      const pageRanges = (val as Record<string, unknown>)?.page_ranges as Array<{ start: number; end?: number }> | undefined;
      if (Array.isArray(pageRanges)) {
        for (const pr of pageRanges) {
          documentSegments.push({
            name: formatSegmentName(key),
            page_start: Number(pr.start ?? 1),
            page_end: pr.end != null ? Number(pr.end) : undefined,
          });
        }
      }
    }
  }

  // Build audit findings from multiple sources
  const auditFindings: { title: string; description: string; severity: 'warning' | 'critical' }[] = [];

  const policyViolations = (auditAnalysis.policy_violations as Array<Record<string, unknown>>) ?? [];
  for (const pv of policyViolations) {
    auditFindings.push({
      title: (pv.rule_name ?? 'Policy Violation') as string,
      description: `${pv.item_name ?? ''}: ${pv.violation_details ?? ''}${pv.recommendation ? ` — ${pv.recommendation}` : ''}`,
      severity: 'critical',
    });
  }

  const medicalLegibility = auditAnalysis.medical_legibility as Record<string, unknown> | undefined;
  const flaggedItems = (medicalLegibility?.flagged_items as Array<Record<string, unknown>>) ?? [];
  for (const fi of flaggedItems) {
    auditFindings.push({
      title: 'Medical Legibility',
      description: `${fi.item_name ?? ''}: ${fi.flag_reason ?? ''}${fi.recommendation ? ` — ${fi.recommendation}` : ''}`,
      severity: 'warning',
    });
  }

  const discrepancyReason = auditAnalysis.discrepancy_reason as string | undefined;
  if (discrepancyReason) {
    auditFindings.push({
      title: 'Discrepancy',
      description: discrepancyReason,
      severity: 'critical',
    });
  }

  const reviewNotes = api.review_notes as string | undefined;
  if (auditFindings.length === 0 && reviewNotes) {
    auditFindings.push({ title: 'Review Note', description: reviewNotes, severity: 'warning' });
  } else if (reviewNotes) {
    auditFindings.push({ title: 'Review Note', description: reviewNotes, severity: 'warning' });
  }

  const icdCodes = (auditAnalysis.icd_codes as Array<Record<string, unknown>>) ?? [];

  return {
    claim_id: (api.claim_id ?? '') as string,
    claim_summary: {
      claimed_amount: Number(auditAnalysis.original_claimed_amount ?? auditAnalysis.updated_claimed_amount ?? hospitalizationDetails.claimed_amount ?? 0),
      status: (api.status ?? auditAnalysis.status ?? 'Under Review') as string,
      discrepancy_amount: Number(auditAnalysis.discrepancy_amount ?? 0),
      discrepancy_reason: discrepancyReason,
      original_total_of_bills: Number(auditAnalysis.original_total_of_bills ?? 0),
      updated_claimed_amount: Number(auditAnalysis.updated_claimed_amount ?? 0),
      true_total_of_bills: Number(auditAnalysis.true_total_of_bills ?? 0),
      bills_analyzed: Number(auditAnalysis.bills_analyzed ?? 0),
      claimed_amount_score: Number((api.validation_scores as Record<string, unknown>)?.claimed_amount_score ?? 0),
    },
    patient: {
      name: (patientDetails.patient_name ?? patientDetails.name ?? '') as string,
      dob: (patientDetails.patient_dob ?? patientDetails.dob ?? patientDetails.date_of_birth ?? '') as string,
      policy_number: (patientDetails.patient_policy_no ?? patientDetails.policy_number ?? patientDetails.policy_no ?? '') as string,
      phone: (patientDetails.patient_mobile ?? patientDetails.phone ?? '') as string,
      email: (patientDetails.patient_email ?? patientDetails.email ?? '') as string,
      age: patientDetails.patient_age as number | undefined,
      bank_account_no: patientDetails.patient_bank_account_no as string | undefined,
      bank_name: patientDetails.patient_bank_name as string | undefined,
      bank_branch: patientDetails.patient_bank_branch_name as string | undefined,
      bank_account_type: patientDetails.patient_bank_account_type as string | undefined,
      bank_ifsc_code: patientDetails.patient_bank_ifsc_code as string | undefined,
    },
    hospitalization: hospitalizationDetails && Object.keys(hospitalizationDetails).length > 0
      ? {
          doa: (hospitalizationDetails.doa ?? '') as string,
          dod: (hospitalizationDetails.dod ?? '') as string,
          claimed_amount: Number(hospitalizationDetails.claimed_amount ?? 0),
          patient_paid_amount: Number(hospitalizationDetails.patient_paid_amount ?? 0),
          diagnosis: (hospitalizationDetails.provisional_final_diagnosis ?? hospitalizationDetails.diagnosis) as string | undefined,
          treating_doctor: (hospitalizationDetails.treating_doctor_name ?? hospitalizationDetails.treating_doctor) as string | undefined,
          doctor_registration: hospitalizationDetails.treating_doctor_registration_number as string | undefined,
          nature_of_treatment: (hospitalizationDetails.nature_of_treatment ?? hospitalizationDetails.type_of_nature_of_treatment) as string | undefined,
          sum_insured: Number(hospitalizationDetails.sum_insured ?? 0),
        }
      : undefined,
    clinical: clinicalDetails && Object.keys(clinicalDetails).length > 0
      ? {
          line_of_treatment: clinicalDetails.probable_line_of_treatment as string | undefined,
          physician_name: clinicalDetails.physician_name as string | undefined,
        }
      : undefined,
    bills,
    audit_findings: auditFindings.length > 0 ? auditFindings : undefined,
    policy_violations: policyViolations.map((pv) => ({
      rule_name: (pv.rule_name ?? '') as string,
      item_name: (pv.item_name ?? '') as string,
      bill_id: pv.bill_id as string | undefined,
      violation_details: (pv.violation_details ?? '') as string,
      amount_impacted: Number(pv.amount_impacted ?? 0),
      recommendation: pv.recommendation as string | undefined,
    })),
    medical_legibility: medicalLegibility
      ? {
          prescription_bill_match: medicalLegibility.prescription_bill_match as boolean | undefined,
          diagnosis_treatment_consistent: medicalLegibility.diagnosis_treatment_consistent as boolean | undefined,
          summary: medicalLegibility.summary as string | undefined,
          flagged_items: flaggedItems.map((fi) => ({
            item_name: (fi.item_name ?? '') as string,
            bill_id: fi.bill_id as string | undefined,
            flag_reason: (fi.flag_reason ?? '') as string,
            recommendation: fi.recommendation as string | undefined,
          })),
        }
      : undefined,
    icd_codes: icdCodes.map((ic) => ({
      code: (ic.code ?? '') as string,
      description: (ic.description ?? '') as string,
      source: ic.source as string | undefined,
      type: ic.type as string | undefined,
    })),
    policy_remarks: auditAnalysis.policy_remarks as string | undefined,
    document_segments: documentSegments.length > 0 ? documentSegments : [],
    validation_scores: api.validation_scores as ClaimData['validation_scores'],
    claim_type: api.claim_type as string | undefined,
    created_at: api.created_at as string | undefined,
    session_id: api.session_id as string | undefined,
    review_notes: reviewNotes,
  };
}

function createEmptyClaimData(): ClaimData {
  return {
    claim_id: '',
    claim_summary: { claimed_amount: 0, status: 'Under Review' },
    patient: { name: '', dob: '', policy_number: '', phone: '', email: '' },
    bills: [],
    document_segments: [],
  };
}
