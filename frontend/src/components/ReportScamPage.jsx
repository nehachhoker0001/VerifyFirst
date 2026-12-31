import { useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Building2, CheckCircle2, Eye, FileText,
  LockKeyhole, MessageCircle, ShieldAlert, Upload, Wallet,
} from 'lucide-react'

const steps = [
  { title: 'Scam Information', icon: ShieldAlert, accent: '#3568C8' },
  { title: 'Company / Organisation', icon: Building2, accent: '#8060B5' },
  { title: 'Financial Information', icon: Wallet, accent: '#C8793D' },
  { title: "Your Experience", icon: MessageCircle, accent: '#27866F' },
  { title: 'Additional Evidence', icon: Upload, accent: '#3568C8' },
  { title: 'Review', icon: Eye, accent: '#101D3A' },
]

const scamTypes = [
  'Fake Job / Internship',
  'Phishing Website',
  'Email Scam',
  'WhatsApp Scam',
  'Investment Scam',
  'Payment Fraud',
  'Social Media Scam',
  'Other',
]
const encounterChannels = ['WhatsApp', 'Email', 'Instagram', 'Website', 'Telegram', 'Phone Call', 'Other']
const yesNo = ['Yes', 'No']
const yesNoUnsure = ['Yes', 'No', 'Not sure']
const paymentPurposes = ['Registration fee', 'Training fee', 'Security deposit', 'Course fee', 'Application fee', 'Other']
const paymentMethods = ['UPI', 'Bank Transfer', 'Card', 'Wallet', 'Other']
const assessments = ['Confirmed scam (according to my experience)', 'Suspected scam', 'Unsure', 'Verified genuine']
const reportStatuses = ['Pending', 'Under Review', 'Verified Scam', 'Unverified']

const initialReport = {
  scamType: '',
  encounterChannel: '',
  suspiciousUrl: '',
  messageReceived: '',
  incidentDate: '',
  organizationName: '',
  companyWebsite: '',
  recruiterName: '',
  recruiterEmail: '',
  phoneContact: '',
  jobTitle: '',
  organizationContactMethod: '',
  verifiedOfficialWebsite: '',
  moneyRequested: '',
  moneyPaid: '',
  amountRequested: '',
  amountPaid: '',
  paymentPurpose: '',
  paymentMethod: '',
  refundOrPlacementPromised: '',
  suspiciousReason: '',
  responseOutcome: '',
  additionalPaymentsRequested: '',
  documentationReceived: '',
  assessment: '',
  evidenceLinks: '',
  evidenceFiles: [],
  modelImprovementConsent: false,
}

const controlClass = 'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#1F2937] shadow-sm placeholder:text-slate-500 focus:border-[#2457D6] focus:outline-none focus:ring-2 focus:ring-blue-100'

function FieldLabel({ htmlFor, children, optional }) {
  return (
    <span className="block text-sm font-semibold text-[#101D3A]">
      {children}
      {optional
        ? <span className="ml-1 font-normal text-slate-500">(optional)</span>
        : <span className="ml-1 text-red-600" aria-hidden="true">*</span>}
    </span>
  )
}

function TextField({ id, label, value, onChange, optional = false, type = 'text', ...inputProps }) {
  return (
    <label htmlFor={id} className="block">
      <FieldLabel htmlFor={id} optional={optional}>{label}</FieldLabel>
      <input
        {...inputProps}
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        required={!optional}
        className={controlClass}
      />
    </label>
  )
}

function SelectField({ id, label, value, onChange, options, optional = false }) {
  return (
    <label htmlFor={id} className="block">
      <FieldLabel htmlFor={id} optional={optional}>{label}</FieldLabel>
      <select id={id} name={id} value={value} onChange={onChange} required={!optional} className={controlClass}>
        <option value="">Select an option</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

function TextAreaField({ id, label, value, onChange, optional = false, rows = 4 }) {
  return (
    <label htmlFor={id} className="block">
      <FieldLabel htmlFor={id} optional={optional}>{label}</FieldLabel>
      <textarea
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={!optional}
        rows={rows}
        className={`${controlClass} resize-y`}
      />
    </label>
  )
}

function SectionHeading({ title, icon: Icon, accent }) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}18`, color: accent }}>
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="text-lg font-bold text-[#101D3A]">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-500"><span className="text-red-600">*</span> Required fields</p>
      </div>
    </div>
  )
}

function ReviewSection({ title, entries }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold text-[#101D3A]">{title}</h3>
      <dl className="grid gap-3 sm:grid-cols-2">
        {entries.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-semibold text-slate-500">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-[#1F2937]">{value || 'Not provided'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function buildReportRecord(report) {
  return {
    schemaVersion: 1,
    reportStatus: reportStatuses[0],
    preparedAt: new Date().toISOString(),
    consent: {
      modelImprovement: report.modelImprovementConsent,
    },
    anonymizedDataset: {
      scamType: report.scamType,
      encounterChannel: report.encounterChannel,
      organizationContactMethod: report.organizationContactMethod,
      verifiedOfficialWebsite: report.verifiedOfficialWebsite,
      moneyRequested: report.moneyRequested,
      moneyPaid: report.moneyPaid,
      amountRequested: report.amountRequested || null,
      amountPaid: report.amountPaid || null,
      paymentPurpose: report.paymentPurpose || null,
      paymentMethod: report.paymentMethod || null,
      refundOrPlacementPromised: report.refundOrPlacementPromised,
      additionalPaymentsRequested: report.additionalPaymentsRequested,
      documentationReceived: report.documentationReceived,
      assessment: report.assessment,
    },
    restrictedDetails: {
      incident: {
        suspiciousUrl: report.suspiciousUrl,
        messageReceived: report.messageReceived,
        incidentDate: report.incidentDate || null,
      },
      organization: {
        name: report.organizationName,
        website: report.companyWebsite,
        recruiterName: report.recruiterName,
        recruiterEmail: report.recruiterEmail,
        phoneContact: report.phoneContact,
        jobTitle: report.jobTitle,
      },
      experience: {
        suspiciousReason: report.suspiciousReason,
        responseOutcome: report.responseOutcome,
      },
      evidence: {
        links: report.evidenceLinks,
        files: report.evidenceFiles.map((file) => ({
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        })),
      },
    },
  }
}

export default function ReportScamPage({ onClose }) {
  const [report, setReport] = useState(initialReport)
  const [step, setStep] = useState(0)
  const [submittedRecord, setSubmittedRecord] = useState(null)
  const formRef = useRef(null)
  const currentStep = steps[step]
  const StepIcon = currentStep.icon

  function update(field, value) {
    setReport((previous) => ({ ...previous, [field]: value }))
  }

  function goNext() {
    if (!formRef.current?.reportValidity()) return
    setStep((previous) => Math.min(previous + 1, steps.length - 1))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmittedRecord(buildReportRecord(report))
  }

  function renderReview() {
    const fileNames = report.evidenceFiles.map((file) => file.name).join(', ')
    return (
      <div className="space-y-4">
        <p className="text-sm leading-6 text-slate-600">Review your entries before preparing the report. You can go back to edit any section.</p>
        <ReviewSection title="A. Scam Information" entries={[
          ['Type of scam', report.scamType],
          ['Encountered via', report.encounterChannel],
          ['Suspicious website URL', report.suspiciousUrl],
          ['Message or offer received', report.messageReceived],
          ['Date of incident', report.incidentDate],
        ]} />
        <ReviewSection title="B. Company / Organisation Details" entries={[
          ['Company or organisation', report.organizationName],
          ['Company website', report.companyWebsite],
          ["Recruiter's name", report.recruiterName],
          ["Recruiter's email", report.recruiterEmail],
          ['Phone or contact details', report.phoneContact],
          ['Job or internship title', report.jobTitle],
          ['How they contacted you', report.organizationContactMethod],
          ['Verified via official website', report.verifiedOfficialWebsite],
        ]} />
        <ReviewSection title="C. Financial Information" entries={[
          ['Money requested', report.moneyRequested],
          ['Money paid', report.moneyPaid],
          ['Amount requested', report.amountRequested],
          ['Amount paid', report.amountPaid],
          ['Payment purpose', report.paymentPurpose],
          ['Payment method', report.paymentMethod],
          ['Refund or guaranteed placement promised', report.refundOrPlacementPromised],
        ]} />
        <ReviewSection title="D. Your Experience" entries={[
          ['How you identified it as suspicious', report.suspiciousReason],
          ['What happened after responding', report.responseOutcome],
          ['Additional payments requested', report.additionalPaymentsRequested],
          ['Offer letter or official documentation received', report.documentationReceived],
          ['Your assessment', report.assessment],
        ]} />
        <ReviewSection title="E. Additional Evidence" entries={[
          ['Evidence links', report.evidenceLinks],
          ['Attached file names', fileNames],
          ['Model improvement consent', report.modelImprovementConsent ? 'Yes — anonymised report only' : 'No'],
        ]} />
      </div>
    )
  }

  if (submittedRecord) {
    return (
      <div className="w-full min-h-screen overflow-x-hidden bg-[var(--bg-page)]">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-5xl items-center px-4">
            <span className="flex items-center gap-2 font-bold text-[#101D3A]"><ShieldAlert className="h-5 w-5 text-[#2457D6]" /> VerifyFirst</span>
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
          <section className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-10">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="mt-4 text-2xl font-bold text-[#101D3A]">Report prepared successfully</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your report is ready for submission. VerifyFirst does not yet have a reporting server, so this report has not been sent or saved.
            </p>
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              Initial review status: <strong>{submittedRecord.reportStatus}</strong>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Model-improvement consent: {submittedRecord.consent.modelImprovement ? 'Granted for an anonymised report' : 'Not granted'}.
              {' '}No report data was transmitted or stored.
            </p>
            <button type="button" onClick={onClose} className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-[#2457D6] px-5 text-sm font-bold text-white transition hover:bg-[#1D46B8]">
              Return to VerifyFirst
            </button>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen overflow-x-hidden bg-[var(--bg-page)] text-[#1F2937]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <span className="flex items-center gap-2 font-bold text-[#101D3A]"><ShieldAlert className="h-5 w-5 text-[#2457D6]" /> VerifyFirst</span>
          <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#101D3A]">
            <ArrowLeft className="h-4 w-4" /> Back to scanner
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#2457D6]">Community safety report</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#101D3A]">Report a Scam</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Share what happened to help build a clearer picture of scam activity. Required fields are marked with *.
          </p>
        </div>

        <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-[#101D3A]">Step {step + 1} of {steps.length}: {currentStep.title}</span>
            <span className="text-slate-500">{Math.round(((step + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Report form progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((step + 1) / steps.length) * 100}%`, backgroundColor: currentStep.accent }} />
          </div>
          <div className="mt-3 hidden grid-cols-6 gap-2 md:grid">
            {steps.map((item, index) => {
              const Icon = item.icon
              const complete = index < step
              const active = index === step
              return (
                <div key={item.title} className={`flex min-w-0 items-center gap-1.5 text-[10px] font-semibold ${active ? 'text-[#101D3A]' : complete ? 'text-slate-600' : 'text-slate-400'}`}>
                  <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: active || complete ? item.accent : undefined }} />
                  <span className="truncate">{item.title}</span>
                </div>
              )
            })}
          </div>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <SectionHeading title={currentStep.title} icon={StepIcon} accent={currentStep.accent} />

          {step === 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              <SelectField id="scamType" label="Type of scam" value={report.scamType} onChange={(event) => update('scamType', event.target.value)} options={scamTypes} />
              <SelectField id="encounterChannel" label="Where did you encounter it?" value={report.encounterChannel} onChange={(event) => update('encounterChannel', event.target.value)} options={encounterChannels} />
              <TextField id="suspiciousUrl" label="Suspicious website URL" value={report.suspiciousUrl} onChange={(event) => update('suspiciousUrl', event.target.value)} type="url" optional placeholder="https://example.com" />
              <TextField id="incidentDate" label="Date of incident" value={report.incidentDate} onChange={(event) => update('incidentDate', event.target.value)} type="date" optional />
              <div className="md:col-span-2">
                <TextAreaField id="messageReceived" label="Message or offer received" value={report.messageReceived} onChange={(event) => update('messageReceived', event.target.value)} optional />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-5 md:grid-cols-2">
              <TextField id="organizationName" label="Company or organisation name" value={report.organizationName} onChange={(event) => update('organizationName', event.target.value)} />
              <TextField id="companyWebsite" label="Company website URL" value={report.companyWebsite} onChange={(event) => update('companyWebsite', event.target.value)} type="url" optional placeholder="https://example.com" />
              <TextField id="recruiterName" label="Recruiter's name" value={report.recruiterName} onChange={(event) => update('recruiterName', event.target.value)} optional />
              <TextField id="recruiterEmail" label="Recruiter's email address" value={report.recruiterEmail} onChange={(event) => update('recruiterEmail', event.target.value)} type="email" optional />
              <TextField id="phoneContact" label="Phone number or contact details" value={report.phoneContact} onChange={(event) => update('phoneContact', event.target.value)} type="tel" optional />
              <TextField id="jobTitle" label="Job or internship title" value={report.jobTitle} onChange={(event) => update('jobTitle', event.target.value)} optional />
              <SelectField id="organizationContactMethod" label="How did the organisation contact you?" value={report.organizationContactMethod} onChange={(event) => update('organizationContactMethod', event.target.value)} options={encounterChannels} />
              <SelectField id="verifiedOfficialWebsite" label="Did you verify it through its official website?" value={report.verifiedOfficialWebsite} onChange={(event) => update('verifiedOfficialWebsite', event.target.value)} options={yesNoUnsure} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <SelectField id="moneyRequested" label="Was any money requested?" value={report.moneyRequested} onChange={(event) => update('moneyRequested', event.target.value)} options={yesNo} />
                <SelectField id="moneyPaid" label="Was any money actually paid?" value={report.moneyPaid} onChange={(event) => update('moneyPaid', event.target.value)} options={yesNo} />
                <TextField id="amountRequested" label="Amount requested" value={report.amountRequested} onChange={(event) => update('amountRequested', event.target.value)} type="number" optional min="0" step="0.01" />
                <TextField id="amountPaid" label="Amount paid" value={report.amountPaid} onChange={(event) => update('amountPaid', event.target.value)} type="number" optional min="0" step="0.01" />
                <SelectField id="paymentPurpose" label="Payment purpose" value={report.paymentPurpose} onChange={(event) => update('paymentPurpose', event.target.value)} options={paymentPurposes} optional />
                <SelectField id="paymentMethod" label="Payment method" value={report.paymentMethod} onChange={(event) => update('paymentMethod', event.target.value)} options={paymentMethods} optional />
                <div className="md:col-span-2">
                  <SelectField id="refundOrPlacementPromised" label="Did they promise a refund or guaranteed placement?" value={report.refundOrPlacementPromised} onChange={(event) => update('refundOrPlacementPromised', event.target.value)} options={yesNoUnsure} />
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
                Never enter bank account numbers, card details, UPI PINs, OTPs, or passwords.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <TextAreaField id="suspiciousReason" label="How did you identify the activity as suspicious?" value={report.suspiciousReason} onChange={(event) => update('suspiciousReason', event.target.value)} />
              <TextAreaField id="responseOutcome" label="What happened after you responded?" value={report.responseOutcome} onChange={(event) => update('responseOutcome', event.target.value)} optional />
              <div className="grid gap-5 md:grid-cols-2">
                <SelectField id="additionalPaymentsRequested" label="Did the organisation ask for additional payments?" value={report.additionalPaymentsRequested} onChange={(event) => update('additionalPaymentsRequested', event.target.value)} options={yesNoUnsure} />
                <SelectField id="documentationReceived" label="Did you receive an offer letter or official documentation?" value={report.documentationReceived} onChange={(event) => update('documentationReceived', event.target.value)} options={yesNoUnsure} />
                <div className="md:col-span-2">
                  <SelectField id="assessment" label="Your assessment" value={report.assessment} onChange={(event) => update('assessment', event.target.value)} options={assessments} />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                <p>Before uploading, remove personal information, OTPs, passwords, bank or card details, UPI PINs, and other financial credentials. Redact sensitive details from payment screenshots.</p>
              </div>
              <label className="block">
                <FieldLabel htmlFor="evidenceFiles" optional>Attach screenshots, offer letters, recruitment documents, or redacted payment request images</FieldLabel>
                <input
                  id="evidenceFiles"
                  name="evidenceFiles"
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={(event) => update('evidenceFiles', Array.from(event.target.files || []))}
                  className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white p-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#2457D6] hover:file:bg-blue-100"
                />
              </label>
              {report.evidenceFiles.length > 0 && (
                <ul className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-600" aria-label="Selected evidence files">
                  {report.evidenceFiles.map((file) => <li key={`${file.name}-${file.lastModified}`}>{file.name}</li>)}
                </ul>
              )}
              <TextAreaField id="evidenceLinks" label="Relevant website links" value={report.evidenceLinks} onChange={(event) => update('evidenceLinks', event.target.value)} optional rows={3} />
              <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
                <input
                  type="checkbox"
                  checked={report.modelImprovementConsent}
                  onChange={(event) => update('modelImprovementConsent', event.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2457D6] focus:ring-[#2457D6]"
                />
                <span className="text-sm leading-5 text-[#1F2937]">
                  I consent to an anonymised version of this report being used to improve scam detection models.
                  <span className="mt-1 block text-xs text-slate-500">Optional. If you do not consent, this report must not be used for model improvement.</span>
                </span>
              </label>
            </div>
          )}

          {step === 5 && renderReview()}

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" onClick={step === 0 ? onClose : () => setStep((previous) => previous - 1)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" /> {step === 0 ? 'Cancel' : 'Back'}
            </button>
            {step < steps.length - 1
              ? <button type="button" onClick={goNext} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2457D6] px-5 text-sm font-bold text-white transition hover:bg-[#1D46B8]">
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              : <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2457D6] px-5 text-sm font-bold text-white transition hover:bg-[#1D46B8]">
                  <FileText className="h-4 w-4" /> Submit Report
                </button>}
          </div>
        </form>

        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
          <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#087F70]" />
          This form is a frontend prototype. Information is not transmitted or stored. Reports are not automatically treated as confirmed scams.
        </p>
      </main>
    </div>
  )
}
