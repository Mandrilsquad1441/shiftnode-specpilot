import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Database,
  FileCheck2,
  FileText,
  Gauge,
  Layers3,
  LockKeyhole,
  PackageCheck,
  PanelRightOpen,
  Radar,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  Zap,
} from 'lucide-react'
import './App.css'

type Option = {
  label: string
  value: string
  detail: string
}

type Answers = {
  role: string
  application: string
  material: string
  environment: string
  load: string
  urgency: string
  docs: string[]
}

type Product = {
  id: string
  name: string
  family: string
  description: string
  bestFor: string
  leadTime: string
  confidenceNote: string
  nextStep: string
  specCode: string
  rules: Partial<Record<keyof Omit<Answers, 'docs'>, string[]>>
  docs: string[]
  strengths: string[]
  tradeoffs: string[]
}

type Recommendation = Product & {
  score: number
  matchedSignals: string[]
}

const buyerRoles: Option[] = [
  { label: 'Contractor', value: 'contractor', detail: 'Needs fast selection and quote path.' },
  { label: 'Engineer', value: 'engineer', detail: 'Needs approvals, assumptions, and documents.' },
  { label: 'Procurement', value: 'procurement', detail: 'Needs bundles, availability, and price context.' },
  { label: 'Distributor', value: 'distributor', detail: 'Needs product fit and partner handoff.' },
  { label: 'Maintenance', value: 'maintenance', detail: 'Needs replacement, reorder, and compatibility.' },
]

const applications: Option[] = [
  { label: 'Concrete fastening', value: 'concrete-fastening', detail: 'Anchors, rails, and base plates.' },
  { label: 'Firestop sealing', value: 'firestop-sealing', detail: 'Penetration seals and compliance packs.' },
  { label: 'Electrical support', value: 'electrical-support', detail: 'Cable trays, conduits, and supports.' },
  { label: 'Facade support', value: 'facade-support', detail: 'Exterior brackets and thermal movement.' },
  { label: 'Maintenance reorder', value: 'maintenance-reorder', detail: 'Consumables, kits, and replenishment.' },
]

const materials: Option[] = [
  { label: 'Cracked concrete', value: 'cracked-concrete', detail: 'High governance and technical risk.' },
  { label: 'Uncracked concrete', value: 'uncracked-concrete', detail: 'Standard structural substrate.' },
  { label: 'Masonry', value: 'masonry', detail: 'Variable cavities and edge conditions.' },
  { label: 'Steel deck', value: 'steel-deck', detail: 'Firestop and penetration context.' },
  { label: 'Mixed substrate', value: 'mixed-substrate', detail: 'Needs product family guidance.' },
]

const environments: Option[] = [
  { label: 'Interior dry', value: 'interior-dry', detail: 'Lower corrosion exposure.' },
  { label: 'Exterior', value: 'exterior', detail: 'Weather and corrosion resistance matter.' },
  { label: 'Wet / chemical', value: 'wet-chemical', detail: 'Higher durability and documentation needs.' },
  { label: 'Fire rated', value: 'fire-rated', detail: 'Compliance and system evidence required.' },
]

const loads: Option[] = [
  { label: 'Light duty', value: 'light', detail: 'Fixtures and secondary supports.' },
  { label: 'Medium duty', value: 'medium', detail: 'Trays, rails, and repeated installs.' },
  { label: 'Heavy duty', value: 'heavy', detail: 'Structural connections and base plates.' },
  { label: 'Unknown', value: 'unknown', detail: 'Needs prequalification before quote.' },
]

const urgency: Option[] = [
  { label: 'Today', value: 'today', detail: 'Needs immediate routing.' },
  { label: 'This week', value: 'this-week', detail: 'Ready for a sales follow-up.' },
  { label: 'Planning', value: 'planning', detail: 'Still comparing options.' },
]

const documentNeeds: Option[] = [
  { label: 'ETA / approvals', value: 'approvals', detail: 'Formal product evidence.' },
  { label: 'CAD / BIM files', value: 'bim', detail: 'Design and submittal workflow.' },
  { label: 'Quote brief', value: 'quote', detail: 'Sales-ready handoff.' },
  { label: 'Install checklist', value: 'install', detail: 'Field execution guidance.' },
]

const catalog: Product[] = [
  {
    id: 'mx-500',
    name: 'MX-500 Torque Mechanical Anchor',
    family: 'Mechanical anchor',
    description: 'High-performance wedge anchor for concrete connections where installation speed and clear approval evidence matter.',
    bestFor: 'Fast, repeatable fastening into cracked or uncracked concrete with medium to heavy load assumptions.',
    leadTime: '1-3 days',
    confidenceNote: 'Best balance of speed, fit, and quote readiness for this scenario.',
    nextStep: 'Route to field sales with anchor sizing questions and approval pack attached.',
    specCode: 'SP-MX500-CONC',
    rules: {
      role: ['contractor', 'engineer', 'distributor'],
      application: ['concrete-fastening', 'electrical-support'],
      material: ['cracked-concrete', 'uncracked-concrete'],
      environment: ['interior-dry', 'exterior'],
      load: ['medium', 'heavy'],
      urgency: ['today', 'this-week'],
    },
    docs: ['approvals', 'quote', 'install'],
    strengths: ['Fast install path', 'Strong approval story', 'Good for quote-ready buyers'],
    tradeoffs: ['Needs load confirmation', 'Not ideal for aggressive chemical exposure'],
  },
  {
    id: 'cx-900',
    name: 'CX-900 Chemical Anchor System',
    family: 'Chemical anchor',
    description: 'Injection anchor system for complex loads, edge distances, and demanding exterior or chemical environments.',
    bestFor: 'Higher-risk fastening cases where the spec needs stronger assumptions, documentation, and engineering review.',
    leadTime: '2-5 days',
    confidenceNote: 'Most defensible option where substrate, exposure, or load assumptions are not simple.',
    nextStep: 'Create engineering review task and request hole depth, fixture thickness, and edge distance.',
    specCode: 'SP-CX900-ENG',
    rules: {
      role: ['engineer', 'contractor'],
      application: ['concrete-fastening', 'facade-support'],
      material: ['cracked-concrete', 'mixed-substrate'],
      environment: ['exterior', 'wet-chemical'],
      load: ['heavy', 'unknown'],
      urgency: ['this-week', 'planning'],
    },
    docs: ['approvals', 'bim', 'quote', 'install'],
    strengths: ['Handles complex constraints', 'Strong engineering pathway', 'Good for spec-led projects'],
    tradeoffs: ['Slower install workflow', 'Requires better project inputs before final recommendation'],
  },
  {
    id: 'fs-240',
    name: 'FS-240 Firestop Collar Kit',
    family: 'Firestop system',
    description: 'Fire-rated penetration sealing kit for pipe and service openings that require compliance documents and install evidence.',
    bestFor: 'Fire-rated environments where the buyer needs a compliant system pack rather than a single SKU.',
    leadTime: '2-4 days',
    confidenceNote: 'Highest fit when compliance evidence matters more than simple product selection.',
    nextStep: 'Send firestop checklist and request penetration diameter, wall type, and rating requirement.',
    specCode: 'SP-FS240-FIRE',
    rules: {
      role: ['engineer', 'contractor', 'maintenance'],
      application: ['firestop-sealing', 'electrical-support'],
      material: ['steel-deck', 'mixed-substrate', 'masonry'],
      environment: ['fire-rated'],
      load: ['light', 'unknown'],
      urgency: ['today', 'this-week', 'planning'],
    },
    docs: ['approvals', 'bim', 'install', 'quote'],
    strengths: ['Compliance-first output', 'Spec-pack ready', 'Strong for technical support deflection'],
    tradeoffs: ['Requires project fire rating details', 'Not relevant for non-fire-rated fastening'],
  },
  {
    id: 'ik-120',
    name: 'IK-120 Installer Kit and Replenishment Pack',
    family: 'Installation kit',
    description: 'Bundled consumables, drill bits, setting tools, and reorder logic for field teams managing repeated installs.',
    bestFor: 'Maintenance and procurement buyers who need standardization, repeat orders, and reduced field friction.',
    leadTime: 'Same day',
    confidenceNote: 'Best operational fit where speed, standardization, and replenishment matter most.',
    nextStep: 'Route to inside sales with kit quantity, location, and reorder cadence prompt.',
    specCode: 'SP-IK120-KIT',
    rules: {
      role: ['procurement', 'maintenance', 'distributor'],
      application: ['maintenance-reorder', 'electrical-support'],
      material: ['uncracked-concrete', 'masonry', 'mixed-substrate'],
      environment: ['interior-dry', 'exterior'],
      load: ['light', 'medium', 'unknown'],
      urgency: ['today', 'this-week'],
    },
    docs: ['quote', 'install'],
    strengths: ['Very fast handoff', 'Strong reorder signal', 'Useful for CRM enrichment'],
    tradeoffs: ['Less suitable for engineer-led specification', 'Needs SKU standardization before scale'],
  },
]

const initialAnswers: Answers = {
  role: 'contractor',
  application: 'concrete-fastening',
  material: 'cracked-concrete',
  environment: 'exterior',
  load: 'heavy',
  urgency: 'this-week',
  docs: ['approvals', 'quote'],
}

const labelFor = (options: Option[], value: string) => options.find((option) => option.value === value)?.label ?? value

function scoreProduct(product: Product, answers: Answers): Recommendation {
  const weights: Record<keyof Omit<Answers, 'docs'>, number> = {
    role: 8,
    application: 16,
    material: 13,
    environment: 11,
    load: 13,
    urgency: 5,
  }

  let score = 45
  const matchedSignals: string[] = []

  Object.entries(weights).forEach(([key, weight]) => {
    const answerKey = key as keyof Omit<Answers, 'docs'>
    if (product.rules[answerKey]?.includes(answers[answerKey])) {
      score += weight
      matchedSignals.push(labelFor(optionMap[answerKey], answers[answerKey]))
    }
  })

  const docMatches = answers.docs.filter((doc) => product.docs.includes(doc))
  score += docMatches.length * 5
  matchedSignals.push(...docMatches.map((doc) => labelFor(documentNeeds, doc)))

  if (answers.load === 'unknown' && product.id !== 'cx-900') {
    score -= 8
  }

  return {
    ...product,
    score: Math.max(42, Math.min(98, score)),
    matchedSignals: Array.from(new Set(matchedSignals)).slice(0, 6),
  }
}

const optionMap: Record<keyof Omit<Answers, 'docs'>, Option[]> = {
  role: buyerRoles,
  application: applications,
  material: materials,
  environment: environments,
  load: loads,
  urgency,
}

function App() {
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [activeProductId, setActiveProductId] = useState('mx-500')
  const [handoffStatus, setHandoffStatus] = useState('Ready to generate')

  const recommendations = useMemo(
    () => catalog.map((product) => scoreProduct(product, answers)).sort((a, b) => b.score - a.score),
    [answers],
  )

  const activeRecommendation = recommendations.find((product) => product.id === activeProductId) ?? recommendations[0]
  const leadScore = Math.min(
    96,
    52 +
      (answers.urgency === 'today' ? 18 : answers.urgency === 'this-week' ? 12 : 5) +
      (answers.docs.includes('quote') ? 10 : 0) +
      (answers.docs.includes('approvals') ? 8 : 0) +
      (answers.role === 'engineer' || answers.role === 'contractor' ? 8 : 5),
  )

  const selectedContext = {
    role: labelFor(buyerRoles, answers.role),
    application: labelFor(applications, answers.application),
    material: labelFor(materials, answers.material),
    environment: labelFor(environments, answers.environment),
    load: labelFor(loads, answers.load),
    urgency: labelFor(urgency, answers.urgency),
  }

  const applyAnswers = (nextAnswers: Answers) => {
    const topRecommendation = catalog
      .map((product) => scoreProduct(product, nextAnswers))
      .sort((a, b) => b.score - a.score)[0]

    setAnswers(nextAnswers)
    setActiveProductId(topRecommendation?.id ?? 'mx-500')
    setHandoffStatus('Recommendation refreshed')
  }

  const toggleDoc = (value: string) => {
    applyAnswers({
      ...answers,
      docs: answers.docs.includes(value)
        ? answers.docs.filter((doc) => doc !== value)
        : [...answers.docs, value],
    })
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090A] text-[#E7EDF4]">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,168,232,0.18),transparent_34%),radial-gradient(circle_at_70%_20%,rgba(237,181,74,0.08),transparent_26%),linear-gradient(120deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[length:auto,auto,72px_72px]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1560px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/10 bg-black/35 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-200/80">SpecPilot</p>
              <h1 className="text-base font-semibold text-white sm:text-lg">AI Product & Specification Co-Pilot</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <StatusPill icon={<LockKeyhole className="h-3.5 w-3.5" />} label="Deterministic demo" />
            <StatusPill icon={<Database className="h-3.5 w-3.5" />} label="PIM + CRM ready" />
            <StatusPill icon={<ShieldCheck className="h-3.5 w-3.5" />} label="No client data" />
          </div>
        </header>

        <section className="sp-rise grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[330px_minmax(360px,1fr)_340px]">
          <aside className="rounded-2xl border border-white/10 bg-[#101317]/85 p-4 shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl">
            <div className="mb-5 overflow-hidden rounded-lg border border-white/10 bg-black/30">
              <img
                src="/mechanical-anchors.jpg"
                alt="Mechanical anchors used as industrial specification reference material"
                className="h-44 w-full object-cover opacity-80"
              />
              <div className="border-t border-white/10 p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-200/80">Guided intake</p>
                <h2 className="text-2xl font-semibold leading-tight text-white">Convert catalog complexity into sales-ready intent.</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  The assistant asks the questions a sales engineer would ask, then turns the answers into a recommendation, spec pack, and CRM handoff.
                </p>
              </div>
            </div>

            <QuestionGroup title="Buyer role" icon={<Building2 />} options={buyerRoles} value={answers.role} onChange={(value) => applyAnswers({ ...answers, role: value })} />
            <QuestionGroup title="Application" icon={<Target />} options={applications} value={answers.application} onChange={(value) => applyAnswers({ ...answers, application: value })} />
            <QuestionGroup title="Base material" icon={<Layers3 />} options={materials} value={answers.material} onChange={(value) => applyAnswers({ ...answers, material: value })} />
            <QuestionGroup title="Environment" icon={<ShieldCheck />} options={environments} value={answers.environment} onChange={(value) => applyAnswers({ ...answers, environment: value })} />
            <QuestionGroup title="Load assumption" icon={<Gauge />} options={loads} value={answers.load} onChange={(value) => applyAnswers({ ...answers, load: value })} />
            <QuestionGroup title="Urgency" icon={<Clock3 />} options={urgency} value={answers.urgency} onChange={(value) => applyAnswers({ ...answers, urgency: value })} />

            <section className="mt-4">
              <QuestionHeader title="Required output" icon={<FileText className="h-4 w-4" />} />
              <div className="grid grid-cols-1 gap-2">
                {documentNeeds.map((option) => {
                  const active = answers.docs.includes(option.value)
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggleDoc(option.value)}
                      className={`rounded-md border px-3 py-2 text-left transition ${
                        active
                          ? 'border-cyan-300/45 bg-cyan-300/12 text-white shadow-[0_0_24px_rgba(0,168,232,0.12)]'
                          : 'border-white/10 bg-white/[0.025] text-slate-300 hover:border-white/20 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold">{option.label}</span>
                        {active ? <CheckCircle2 className="h-4 w-4 text-cyan-200" /> : null}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-400">{option.detail}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          </aside>

          <section className="min-w-0 rounded-2xl border border-white/10 bg-[#0E1115]/85 p-4 shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl lg:p-5">
            <div className="mb-5 grid grid-cols-1 gap-3 xl:grid-cols-3">
              <MetricCard icon={<Radar />} label="Recommendation confidence" value={`${recommendations[0].score}%`} detail="fit against role, substrate, load, environment, and output needs" />
              <MetricCard icon={<PanelRightOpen />} label="Lead qualification" value={`${leadScore}%`} detail="quote readiness and urgency translated into CRM context" />
              <MetricCard icon={<Zap />} label="Sales cycle effect" value="1 brief" detail="product fit, open risks, documents, and next action in one handoff" />
            </div>

            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200/80">Live recommendation engine</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Ranked product and spec path</h2>
              </div>
              <button
                type="button"
                onClick={() => setHandoffStatus('Spec pack generated for sales review')}
                className="inline-flex items-center gap-2 rounded-md border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/18"
              >
                Generate handoff <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {recommendations.slice(0, 4).map((product, index) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setActiveProductId(product.id)}
                  className={`group rounded-lg border p-4 text-left transition ${
                    activeRecommendation.id === product.id
                      ? 'border-cyan-300/45 bg-cyan-300/[0.085] shadow-[0_0_32px_rgba(0,168,232,0.13)]'
                      : 'border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200/70">#{index + 1} {product.family}</p>
                      <h3 className="mt-1 text-lg font-semibold leading-tight text-white">{product.name}</h3>
                    </div>
                    <ScoreRing score={product.score} />
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">{product.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.matchedSignals.map((signal) => (
                      <span key={signal} className="rounded border border-white/10 bg-black/25 px-2 py-1 text-[11px] font-semibold text-slate-300">
                        {signal}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.9fr]">
              <section className="rounded-lg border border-white/10 bg-black/25 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-200" />
                  <h3 className="font-semibold text-white">Why this recommendation wins</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{activeRecommendation.confidenceNote}</p>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <InsightList title="Strengths" tone="cyan" items={activeRecommendation.strengths} />
                  <InsightList title="Tradeoffs" tone="amber" items={activeRecommendation.tradeoffs} />
                </div>
              </section>

              <section className="rounded-lg border border-white/10 bg-black/25 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <PackageCheck className="h-4 w-4 text-amber-200" />
                  <h3 className="font-semibold text-white">Spec pack builder</h3>
                </div>
                <div className="space-y-3 text-sm text-slate-300">
                  <BriefLine label="Spec code" value={activeRecommendation.specCode} />
                  <BriefLine label="Lead time" value={activeRecommendation.leadTime} />
                  <BriefLine label="Best for" value={activeRecommendation.bestFor} />
                  <BriefLine label="Next step" value={activeRecommendation.nextStep} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {activeRecommendation.docs.map((doc) => (
                    <span key={doc} className="inline-flex items-center gap-1 rounded-md border border-cyan-300/20 bg-cyan-300/10 px-2.5 py-1 text-xs font-semibold text-cyan-100">
                      <FileCheck2 className="h-3.5 w-3.5" /> {labelFor(documentNeeds, doc)}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </section>

          <aside className="rounded-2xl border border-white/10 bg-[#101317]/85 p-4 shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl">
            <section className="rounded-lg border border-cyan-300/20 bg-cyan-300/[0.075] p-4">
              <div className="mb-3 flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-cyan-200" />
                <h2 className="font-semibold text-white">CRM-ready lead summary</h2>
              </div>
              <div className="rounded-md border border-white/10 bg-black/30 p-4">
                <p className="text-sm leading-relaxed text-slate-200">
                  {selectedContext.role} is evaluating {selectedContext.application.toLowerCase()} for {selectedContext.material.toLowerCase()} in a {selectedContext.environment.toLowerCase()} environment. Load assumption is {selectedContext.load.toLowerCase()}. Recommended path is {activeRecommendation.name}.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <BriefLine label="Lead score" value={`${leadScore}%`} compact />
                  <BriefLine label="Urgency" value={selectedContext.urgency} compact />
                  <BriefLine label="Product family" value={activeRecommendation.family} compact />
                  <BriefLine label="Owner" value={answers.role === 'engineer' ? 'Sales engineer' : 'Inside sales'} compact />
                </div>
              </div>
              <div className="mt-4 rounded-md border border-cyan-300/20 bg-black/20 px-3 py-2 text-xs font-semibold text-cyan-100">
                {handoffStatus}
              </div>
              <button
                type="button"
                onClick={() => setHandoffStatus('Queued in CRM with owner, urgency, and next action')}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-cyan-300 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-white"
              >
                Send to CRM queue <Send className="h-4 w-4" />
              </button>
            </section>

            <section className="mt-4 rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="mb-4 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-amber-200" />
                <h2 className="font-semibold text-white">Buyer context captured</h2>
              </div>
              <div className="space-y-2">
                {Object.entries(selectedContext).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-white/[0.025] px-3 py-2 text-sm">
                    <span className="capitalize text-slate-400">{key}</span>
                    <span className="text-right font-semibold text-white">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-4 rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="mb-4 flex items-center gap-2">
                <Bot className="h-4 w-4 text-cyan-200" />
                <h2 className="font-semibold text-white">Production integration path</h2>
              </div>
              <div className="space-y-3">
                {[
                  ['Catalog / PIM', 'Product data, documents, approvals, inventory'],
                  ['LLM / RAG layer', 'Grounded answers over approved technical content'],
                  ['CRM / routing', 'Lead scoring, owner assignment, follow-up tasks'],
                  ['Governance', 'Disclaimers, human review, traceable assumptions'],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-md border border-white/10 bg-white/[0.025] p-3">
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{body}</p>
                  </div>
                ))}
              </div>
            </section>

            <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
              Demo data is fictional. Mechanical anchor reference image via Wikimedia Commons, used as industrial visual context.
            </p>
          </aside>
        </section>
      </div>
    </main>
  )
}

function StatusPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-semibold">
      {icon}
      {label}
    </span>
  )
}

function QuestionHeader({ title, icon }: { title: string; icon: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="text-cyan-200 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
      <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-300">{title}</h3>
    </div>
  )
}

function QuestionGroup({
  title,
  icon,
  options,
  value,
  onChange,
}: {
  title: string
  icon: React.ReactNode
  options: Option[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <section className="mt-4">
      <QuestionHeader title={title} icon={icon} />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-md border px-3 py-2 text-left transition ${
                active
                  ? 'border-cyan-300/45 bg-cyan-300/12 text-white shadow-[0_0_24px_rgba(0,168,232,0.12)]'
                  : 'border-white/10 bg-white/[0.025] text-slate-300 hover:border-white/20 hover:bg-white/[0.05]'
              }`}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-400">{option.detail}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function MetricCard({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) {
  return (
    <section className="rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.055] to-white/[0.01] p-4 ring-1 ring-inset ring-white/[0.03]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-cyan-200 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
        <span className="ff-num text-[2rem] font-semibold text-white">{value}</span>
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">{detail}</p>
    </section>
  )
}

function ScoreRing({ score }: { score: number }) {
  return (
    <div className="ff-num flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-300/10 text-base font-semibold text-cyan-100">
      {score}%
    </div>
  )
}

function InsightList({ title, items, tone }: { title: string; items: string[]; tone: 'cyan' | 'amber' }) {
  const color = tone === 'cyan' ? 'text-cyan-200' : 'text-amber-200'
  return (
    <div>
      <p className={`mb-2 text-xs font-bold uppercase tracking-[0.16em] ${color}`}>{title}</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-300">
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function BriefLine({ label, value, compact = false }: { label: string; value: string; compact?: boolean }) {
  return (
    <div className={compact ? '' : 'border-b border-white/10 pb-2 last:border-b-0 last:pb-0'}>
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold leading-relaxed text-white">{value}</p>
    </div>
  )
}

export default App
