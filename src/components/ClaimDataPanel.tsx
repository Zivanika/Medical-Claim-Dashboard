import { AlertCircle, AlertTriangle, Edit3, ShieldOff, FileCheck, Building2, Stethoscope, Scale, FileText } from 'lucide-react';
import type { ClaimData } from '../types/index';

interface ClaimDataPanelProps {
  data: ClaimData;
  currentPdfPage: number;
  onPageJump: (page: number) => void;
}

export function ClaimDataPanel({ data, onPageJump }: ClaimDataPanelProps) {
  const bills = data.bills ?? [];
  const billsTotal = bills.reduce((sum, bill) => sum + bill.total, 0);
  const claimedAmount = data.claim_summary?.claimed_amount ?? 0;
  const discrepancy = claimedAmount - billsTotal;
  const discrepancyAmount = data.claim_summary?.discrepancy_amount;
  const displayDiscrepancy = discrepancyAmount != null ? discrepancyAmount : discrepancy;
  const nmeItems = bills.flatMap((bill) => (bill.items ?? []).filter((item) => item.is_nme));
  const auditCount = (data.audit_findings || []).length;

  return (
    <section className="w-1/2 bg-white flex flex-col overflow-scroll max-h-screen">
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-900">Claim Summary</h2>
            <div className="flex items-center gap-2">
              {data.claim_type && (
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-600 uppercase">
                  {data.claim_type}
                </span>
              )}
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                  (data.claim_summary?.status ?? '').includes('UNDER') || displayDiscrepancy < 0
                    ? 'bg-amber-100 text-amber-700'
                    : (data.claim_summary?.status ?? '').includes('OVER') || displayDiscrepancy > 0
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-green-100 text-green-700'
                }`}
              >
                {data.claim_summary?.status ?? 'Under Review'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Claimed Amount</p>
              <p className="text-2xl font-bold text-slate-900">${claimedAmount.toFixed(2)}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Actual Bills Total</p>
              <p className="text-2xl font-bold text-slate-900">${billsTotal.toFixed(2)}</p>
            </div>
            <div
              className={`rounded-xl p-4 border ${
                displayDiscrepancy > 0 ? 'bg-rose-50 border-rose-100' : displayDiscrepancy < 0 ? 'bg-amber-50 border-amber-100' : 'bg-green-50 border-green-100'
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-wider mb-1 ${
                  displayDiscrepancy > 0 ? 'text-rose-500' : displayDiscrepancy < 0 ? 'text-amber-600' : 'text-green-500'
                }`}
              >
                Discrepancy
              </p>
              <p
                className={`text-2xl font-bold ${
                  displayDiscrepancy > 0 ? 'text-rose-600' : displayDiscrepancy < 0 ? 'text-amber-700' : 'text-green-600'
                }`}
              >
                ${Math.abs(displayDiscrepancy).toFixed(2)}
              </p>
            </div>
          </div>

          {data.claim_summary?.discrepancy_reason && (
            <div className="mt-4 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <p className="text-sm text-indigo-900 leading-snug">{data.claim_summary.discrepancy_reason}</p>
            </div>
          )}

          {data.claim_summary?.discrepancy_reason == null && discrepancy > 0 && (
            <div className="mt-4 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <p className="text-sm text-indigo-900 leading-snug">
                <span className="font-bold">Reason:</span> {nmeItems.length} NME (Non-Medical Expenditure) items detected
              </p>
            </div>
          )}

          {(data.claim_summary?.bills_analyzed ?? 0) > 0 && (
            <p className="mt-2 text-xs text-slate-500">
              {data.claim_summary.bills_analyzed} bill(s) analyzed
              {data.validation_scores?.claimed_amount_score != null && (
                <> • Claim amount score: {data.validation_scores.claimed_amount_score}%</>
              )}
            </p>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Patient Information</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Full Name</p>
                <p className="text-sm font-semibold text-slate-900">{data.patient?.name ?? '—'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date of Birth</p>
                <p className="text-sm font-semibold text-slate-900">
                  {data.patient?.dob
                    ? `${new Date(data.patient.dob).toLocaleDateString()} (${data.patient.age != null ? data.patient.age : Math.floor((Date.now() - new Date(data.patient.dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))}y)`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Policy Number</p>
                <p className="text-sm font-semibold text-indigo-600">{data.patient?.policy_number ?? '—'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contact</p>
                <p className="text-sm font-semibold text-slate-900">
                  {data.patient ? [data.patient.phone, data.patient.email].filter(Boolean).join(' • ') || '—' : '—'}
                </p>
              </div>
            </div>
            {(data.patient?.bank_account_no || data.patient?.bank_name) && (
              <div className="col-span-2 pt-4 border-t border-slate-200 space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Bank Details
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {data.patient.bank_name && (
                    <div>
                      <span className="text-slate-500">Bank:</span> {data.patient.bank_name}
                    </div>
                  )}
                  {data.patient.bank_branch && (
                    <div>
                      <span className="text-slate-500">Branch:</span> {data.patient.bank_branch}
                    </div>
                  )}
                  {data.patient.bank_account_no && (
                    <div>
                      <span className="text-slate-500">Account:</span> {data.patient.bank_account_no}
                    </div>
                  )}
                  {data.patient.bank_account_type && (
                    <div>
                      <span className="text-slate-500">Type:</span> {data.patient.bank_account_type}
                    </div>
                  )}
                  {data.patient.bank_ifsc_code && (
                    <div>
                      <span className="text-slate-500">IFSC:</span> {data.patient.bank_ifsc_code}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {(data.hospitalization || data.clinical) && (
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Hospitalization & Clinical</h2>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
              {data.hospitalization && (
                <div className="grid grid-cols-2 gap-4">
                  {data.hospitalization.doa && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date of Admission</p>
                      <p className="text-sm font-semibold text-slate-900">{new Date(data.hospitalization.doa).toLocaleDateString()}</p>
                    </div>
                  )}
                  {data.hospitalization.dod && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date of Discharge</p>
                      <p className="text-sm font-semibold text-slate-900">{new Date(data.hospitalization.dod).toLocaleDateString()}</p>
                    </div>
                  )}
                  {data.hospitalization.diagnosis && (
                    <div className="col-span-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Diagnosis</p>
                      <p className="text-sm font-semibold text-slate-900">{data.hospitalization.diagnosis}</p>
                    </div>
                  )}
                  {data.hospitalization.treating_doctor && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Treating Doctor</p>
                      <p className="text-sm font-semibold text-slate-900">
                        {data.hospitalization.treating_doctor}
                        {data.hospitalization.doctor_registration && (
                          <span className="text-slate-500 font-normal"> ({data.hospitalization.doctor_registration})</span>
                        )}
                      </p>
                    </div>
                  )}
                  {data.hospitalization.nature_of_treatment && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nature of Treatment</p>
                      <p className="text-sm font-semibold text-slate-900">{data.hospitalization.nature_of_treatment}</p>
                    </div>
                  )}
                  {data.hospitalization.sum_insured != null && data.hospitalization.sum_insured > 0 && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sum Insured</p>
                      <p className="text-sm font-semibold text-slate-900">${data.hospitalization.sum_insured.toFixed(2)}</p>
                    </div>
                  )}
                </div>
              )}
              {data.clinical && (data.clinical.line_of_treatment || data.clinical.physician_name) && (
                <div className="pt-4 border-t border-slate-200 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-slate-400" />
                  <div className="grid grid-cols-2 gap-4">
                    {data.clinical.line_of_treatment && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Line of Treatment</p>
                        <p className="text-sm font-semibold text-slate-900">{data.clinical.line_of_treatment}</p>
                      </div>
                    )}
                    {data.clinical.physician_name && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Physician</p>
                        <p className="text-sm font-semibold text-slate-900">{data.clinical.physician_name}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Bill Breakdown</h2>
          <div className="space-y-6">
            {bills.map((bill, billIdx) => (
              <div key={billIdx} className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm shadow-slate-200/50">
                <div className="bg-slate-50 px-5 py-3 flex items-center justify-between border-b border-slate-200 flex-wrap gap-2">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-sm font-black text-slate-900">#{bill.invoice_number}</span>
                    <span className="text-xs font-medium text-slate-500">{new Date(bill.date).toLocaleDateString()}</span>
                    {bill.bill_type && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-medium">
                        {bill.bill_type}
                      </span>
                    )}
                    {bill.facility_name && (
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {bill.facility_name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900">${bill.total.toFixed(2)}</span>
                      {bill.total_discount != null && bill.total_discount > 0 && (
                        <p className="text-[10px] text-slate-500">Discount: ${bill.total_discount.toFixed(2)}</p>
                      )}
                    </div>
                    <button
                      onClick={() => onPageJump(bill.page_number)}
                      className="flex items-center gap-1 text-[10px] font-bold bg-white border border-slate-300 px-2 py-1 rounded hover:bg-slate-50 transition-colors"
                    >
                      <FileCheck className="w-3 h-3 text-indigo-500" />
                      PAGE {bill.page_number}
                    </button>
                  </div>
                </div>

                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-white border-b border-slate-100">
                      <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider w-8">#</th>
                      <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider w-1/3">Service Name</th>
                      <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider">Category</th>
                      <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                      <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider">Status/Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(bill.items ?? []).map((item, itemIdx) => (
                      <tr
                        key={itemIdx}
                        className={item.is_nme ? 'bg-rose-50/50 hover:bg-rose-50 border-y border-rose-100/50' : 'hover:bg-slate-50/50'}
                      >
                        <td className="px-5 py-3 text-slate-500">{item.s_no ?? itemIdx + 1}</td>
                        <td className={`px-5 py-3 font-medium ${item.is_nme ? 'text-rose-700 font-bold' : 'text-slate-900'}`}>
                          <div className="flex items-center gap-2">
                            {item.is_nme && <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />}
                            {item.name}
                          </div>
                        </td>
                        <td className={`px-5 py-3 italic ${item.is_nme ? 'text-rose-600' : 'text-slate-500'}`}>{item.category}</td>
                        <td className={`px-5 py-3 text-right font-bold ${item.is_nme ? 'text-rose-700 font-black' : ''}`}>
                          ${item.amount.toFixed(2)}
                        </td>
                        <td className={item.is_nme ? 'px-5 py-3 text-rose-600' : 'px-5 py-3'}>
                          <div className="flex flex-col">
                            <span className={`font-black uppercase text-[9px] ${item.is_nme ? 'text-rose-600' : 'text-green-600'}`}>
                              {item.is_nme ? 'Denied (NME)' : 'Approved'}
                            </span>
                            {item.is_nme && <span className="text-[9px] opacity-75">{item.denial_reason || 'Plan exclusion'}</span>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>

        {(data.policy_violations ?? []).length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl font-bold text-slate-900">Policy Violations</h2>
              <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                {(data.policy_violations ?? []).length} VIOLATIONS
              </span>
            </div>
            <div className="space-y-3">
              {data.policy_violations?.map((pv, idx) => (
                <div key={idx} className="flex items-center gap-4 p-4 rounded-xl border border-rose-200 bg-rose-50/30">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-rose-100 text-rose-600">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">{pv.rule_name}</p>
                    <p className="text-xs text-slate-600">{pv.item_name}: {pv.violation_details}</p>
                    {pv.amount_impacted != null && pv.amount_impacted > 0 && (
                      <p className="text-xs text-rose-600 font-medium mt-1">Amount impacted: ${pv.amount_impacted.toFixed(2)}</p>
                    )}
                    {pv.recommendation && (
                      <p className="text-xs text-slate-500 mt-1 italic">→ {pv.recommendation}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.medical_legibility && (data.medical_legibility.flagged_items?.length || data.medical_legibility.summary) && (
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Medical Legibility</h2>
            {data.medical_legibility.summary && (
              <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200 text-sm text-amber-900">
                {data.medical_legibility.summary}
              </div>
            )}
            <div className="space-y-2">
              {data.medical_legibility.flagged_items?.map((fi, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border border-amber-200 bg-amber-50/30">
                  <Edit3 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{fi.item_name}</p>
                    <p className="text-xs text-slate-600">{fi.flag_reason}</p>
                    {fi.recommendation && <p className="text-xs text-amber-700 mt-1">→ {fi.recommendation}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.policy_remarks && (
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/30">
            <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Policy Remarks</p>
            <p className="text-sm text-slate-800">{data.policy_remarks}</p>
          </div>
        )}

        {(data.audit_findings ?? []).length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl font-bold text-slate-900">Audit Findings</h2>
              <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">{auditCount} ALERTS</span>
            </div>
            <div className="space-y-3">
              {data.audit_findings?.map((finding, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-4 p-4 rounded-xl border ${
                    finding.severity === 'critical' ? 'border-rose-200 bg-rose-50/30' : 'border-amber-200 bg-amber-50/30'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      finding.severity === 'critical' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {finding.severity === 'critical' ? <ShieldOff className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{finding.title}</p>
                    <p className="text-xs text-slate-600">{finding.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(data.icd_codes ?? []).length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">ICD Codes</h2>
            <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-white border-b border-slate-100">
                    <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider text-left">Code</th>
                    <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider text-left">Description</th>
                    <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider">Type</th>
                    <th className="px-5 py-3 font-bold text-slate-500 uppercase tracking-wider text-left">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {data.icd_codes?.map((ic, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                      <td className="px-5 py-3 font-mono font-bold text-indigo-600">{ic.code}</td>
                      <td className="px-5 py-3 text-slate-700">{ic.description}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${ic.type === 'primary' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                          {ic.type ?? '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-[10px]">{ic.source ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="pb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Document Segments</h2>
          <div className="grid grid-cols-2 gap-3">
            {(data.document_segments ?? []).map((segment, idx) => (
              <button
                key={idx}
                onClick={() => onPageJump(segment.page_start)}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group text-left"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                  <span className="text-sm font-medium text-slate-700">{segment.name}</span>
                </div>
                <span className="text-xs font-bold text-slate-400">
                  {segment.page_end ? `PP. ${segment.page_start}-${segment.page_end}` : `P. ${segment.page_start}`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
