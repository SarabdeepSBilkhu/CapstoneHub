import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/context/toast-context';
import { useAuthStore } from '@/lib/store';
import { MOCK_PROJECTS, EXAMINERS } from '@/lib/mockData';
import { useSearchParams } from 'react-router-dom';
import { Scale, Lock, CheckCircle2, Eye, AlertCircle, Save, Clock } from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
} from 'recharts';

const EXAMINER_DEFAULTS = [
  { tech: 24, problem: 14.5, innov: 14, doc: 14.5, pres: 14, outcome: 14.5, comments: 'Exceptional system architecture and solid delivery.' },
  { tech: 23.5, problem: 14, innov: 14.5, doc: 14, pres: 14.5, outcome: 14, comments: 'High practical utility. Clean implementation and solid defense.' },
  { tech: 23, problem: 14.5, innov: 13.5, doc: 14.5, pres: 14, outcome: 14, comments: 'Clean code and modular architecture. Deployment verified.' },
];

export default function EvaluationPage() {
  const { toast } = useToast();
  const { currentUser } = useAuthStore();
  const [searchParams] = useSearchParams();

  const initialProjectId = searchParams.get('projectId') || MOCK_PROJECTS[0]?.id || '';
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);

  // Local evaluations state (simulates DB in memory)
  const [evaluationsMap, setEvaluationsMap] = useState(() => {
    // Pre-populate from mock data
    const map = {};
    const proj = MOCK_PROJECTS.find((p) => p.id === initialProjectId);
    if (proj?.evaluations) {
      proj.evaluations.forEach((ev) => {
        const idx = EXAMINERS.findIndex((ex) => ex.id === ev.examinerId);
        if (idx >= 0) map[idx] = { ...ev, isSubmitted: ev.isSubmitted };
      });
    }
    return map;
  });

  const myExaminerIndex = useMemo(() => {
    if (!currentUser || currentUser.role !== 'EXAMINER') return null;
    const idx = EXAMINERS.findIndex(
      (ex) => ex.email.toLowerCase() === currentUser.email?.toLowerCase()
    );
    return idx >= 0 ? idx : 0;
  }, [currentUser]);

  const [viewingIndex, setViewingIndex] = useState(myExaminerIndex ?? 0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getDefaults = (idx) => EXAMINER_DEFAULTS[idx] || EXAMINER_DEFAULTS[0];

  const existing = evaluationsMap[viewingIndex];
  const def = getDefaults(viewingIndex);

  const [techScore, setTechScore] = useState(existing?.technicalImplementationScore ?? def.tech);
  const [problemScore, setProblemScore] = useState(existing?.problemUnderstandingScore ?? def.problem);
  const [innovScore, setInnovScore] = useState(existing?.innovationScore ?? def.innov);
  const [docScore, setDocScore] = useState(existing?.documentationScore ?? def.doc);
  const [presScore, setPresScore] = useState(existing?.presentationScore ?? def.pres);
  const [outcomeScore, setOutcomeScore] = useState(existing?.projectOutcomeScore ?? def.outcome);
  const [comments, setComments] = useState(existing?.comments ?? def.comments);
  const [savedSnapshot, setSavedSnapshot] = useState(
    existing ? { tech: existing.technicalImplementationScore, problem: existing.problemUnderstandingScore,
      innov: existing.innovationScore, doc: existing.documentationScore,
      pres: existing.presentationScore, outcome: existing.projectOutcomeScore, comments: existing.comments } : null
  );
  const [isPersistedInDb, setIsPersistedInDb] = useState(Boolean(existing?.isSubmitted));
  const [lastSubmittedAt, setLastSubmittedAt] = useState(existing?.submittedAt || null);

  // Originality & IP Verification
  const activeProjObj = MOCK_PROJECTS.find((p) => p.id === selectedProjectId) || MOCK_PROJECTS[0];
  const [similarityScore, setSimilarityScore] = useState(activeProjObj?.similarityScore ?? 12);
  const [originalityReportUrl, setOriginalityReportUrl] = useState(activeProjObj?.originalityReportUrl || '');
  const [ipStatus, setIpStatus] = useState(activeProjObj?.ipStatus || 'CONFIDENTIAL');

  // Sync form when switching examiner tabs
  const switchExaminer = (idx) => {
    setViewingIndex(idx);
    const ev = evaluationsMap[idx];
    const d = getDefaults(idx);
    setTechScore(ev?.technicalImplementationScore ?? d.tech);
    setProblemScore(ev?.problemUnderstandingScore ?? d.problem);
    setInnovScore(ev?.innovationScore ?? d.innov);
    setDocScore(ev?.documentationScore ?? d.doc);
    setPresScore(ev?.presentationScore ?? d.pres);
    setOutcomeScore(ev?.projectOutcomeScore ?? d.outcome);
    setComments(ev?.comments ?? d.comments);
    setSavedSnapshot(ev ? { tech: ev.technicalImplementationScore, problem: ev.problemUnderstandingScore,
      innov: ev.innovationScore, doc: ev.documentationScore,
      pres: ev.presentationScore, outcome: ev.projectOutcomeScore, comments: ev.comments } : null);
    setIsPersistedInDb(Boolean(ev?.isSubmitted));
    setLastSubmittedAt(ev?.submittedAt || null);
  };

  const isAdmin = currentUser?.role === 'ADMIN';
  const isExaminer = currentUser?.role === 'EXAMINER';
  const isMyTab = isExaminer && myExaminerIndex === viewingIndex;
  const canEdit = isAdmin || isMyTab;
  const isReadOnly = !canEdit;

  const safeTech = Number(techScore) || 0;
  const safeProblem = Number(problemScore) || 0;
  const safeInnov = Number(innovScore) || 0;
  const safeDoc = Number(docScore) || 0;
  const safePres = Number(presScore) || 0;
  const safeOutcome = Number(outcomeScore) || 0;
  const totalScore = Number((safeTech + safeProblem + safeInnov + safeDoc + safePres + safeOutcome).toFixed(1));

  const hasUnsavedChanges = useMemo(() => {
    if (!savedSnapshot) return true;
    return (
      Number(techScore) !== Number(savedSnapshot.tech) ||
      Number(problemScore) !== Number(savedSnapshot.problem) ||
      Number(innovScore) !== Number(savedSnapshot.innov) ||
      Number(docScore) !== Number(savedSnapshot.doc) ||
      Number(presScore) !== Number(savedSnapshot.pres) ||
      Number(outcomeScore) !== Number(savedSnapshot.outcome) ||
      comments.trim() !== savedSnapshot.comments.trim()
    );
  }, [techScore, problemScore, innovScore, docScore, presScore, outcomeScore, comments, savedSnapshot]);

  const radarData = [
    { subject: 'Technical (25)', score: safeTech, fullMark: 25 },
    { subject: 'Problem (15)', score: safeProblem, fullMark: 15 },
    { subject: 'Innovation (15)', score: safeInnov, fullMark: 15 },
    { subject: 'Documentation (15)', score: safeDoc, fullMark: 15 },
    { subject: 'Presentation (15)', score: safePres, fullMark: 15 },
    { subject: 'Outcome (15)', score: safeOutcome, fullMark: 15 },
  ];

  const handleScoreChange = (setter, max) => (e) => {
    if (isReadOnly) return;
    const val = e.target.value;
    if (val === '') { setter(''); return; }
    const num = parseFloat(val);
    if (isNaN(num)) return;
    if (num < 0) setter(0);
    else if (num > max) setter(max);
    else setter(num);
  };

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    if (!canEdit) { toast('You do not have permission to submit scores for this examiner.', 'error'); return; }
    setIsSubmitting(true);
    // Simulate async (demonstrates React async state)
    await new Promise((r) => setTimeout(r, 700));
    const newEval = {
      id: `eval_mock_${viewingIndex}`,
      examinerId: EXAMINERS[viewingIndex].id,
      examinerName: EXAMINERS[viewingIndex].name,
      examinerDepartment: EXAMINERS[viewingIndex].dept,
      isSubmitted: true,
      totalScore,
      technicalImplementationScore: safeTech,
      problemUnderstandingScore: safeProblem,
      innovationScore: safeInnov,
      documentationScore: safeDoc,
      presentationScore: safePres,
      projectOutcomeScore: safeOutcome,
      comments,
      submittedAt: new Date().toISOString(),
    };
    setEvaluationsMap((prev) => ({ ...prev, [viewingIndex]: newEval }));
    setIsPersistedInDb(true);
    setLastSubmittedAt(new Date().toISOString());
    setSavedSnapshot({ tech: safeTech, problem: safeProblem, innov: safeInnov, doc: safeDoc, pres: safePres, outcome: safeOutcome, comments });
    toast('Evaluation score saved! (stored in React state)', 'success');
    setIsSubmitting(false);
  };

  const activeExaminer = EXAMINERS[viewingIndex];
  const projects = MOCK_PROJECTS;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Multi-Examiner Evaluation</h1>
            <Badge variant="purple">3 Evaluators</Badge>
            {isAdmin && <Badge variant="warning">Admin Evaluation & Override</Badge>}
            {!isAdmin && isReadOnly && (
              <Badge variant="default" className="flex items-center gap-1 text-gray-600">
                <Eye className="w-3 h-3" /> Read-Only View
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 pt-1 flex-wrap text-sm text-gray-600">
            <span>Evaluating Project:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="h-8 px-2.5 rounded-md border border-gray-300 bg-white text-xs font-semibold text-gray-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Examiner Tabs */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md border border-gray-200">
          {EXAMINERS.map((ex, idx) => {
            const isMyIdentity = isExaminer && myExaminerIndex === idx;
            const hasEntry = evaluationsMap[idx]?.isSubmitted;
            return (
              <button key={ex.id} type="button" onClick={() => switchExaminer(idx)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  viewingIndex === idx ? 'bg-white text-gray-900 shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
                }`}>
                {!isAdmin && !isMyIdentity && <Lock className="w-3 h-3 text-gray-400" />}
                {hasEntry && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                <span>Examiner {idx + 1}</span>
                {isMyIdentity && <span className="text-[10px] text-indigo-600 font-bold">(You)</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-none border-gray-200">
            <CardHeader className="pb-3 border-b border-gray-100">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-indigo-600" />
                    Marksheet: {activeExaminer.name}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {activeExaminer.title} • {activeExaminer.dept}
                  </CardDescription>
                </div>
                <div className="text-right flex flex-col items-end">
                  {isPersistedInDb ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Saved in State
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      <Clock className="w-3.5 h-3.5" /> Pending Evaluation
                    </span>
                  )}
                  {lastSubmittedAt && (
                    <span className="text-[10px] text-gray-400 mt-0.5">
                      Updated: {new Date(lastSubmittedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSubmitEvaluation} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    ['1. Technical Implementation (Max 25)', techScore, setTechScore, 25],
                    ['2. Problem Understanding (Max 15)', problemScore, setProblemScore, 15],
                    ['3. Innovation & Novelty (Max 15)', innovScore, setInnovScore, 15],
                    ['4. Documentation & Schema (Max 15)', docScore, setDocScore, 15],
                    ['5. Presentation & Viva (Max 15)', presScore, setPresScore, 15],
                    ['6. Project Deliverable (Max 15)', outcomeScore, setOutcomeScore, 15],
                  ].map(([label, val, setter, max]) => (
                    <Input key={label} label={label} type="number" step="0.5" max={max} min={0}
                      value={val} readOnly={isReadOnly}
                      onChange={handleScoreChange(setter, max)}
                      className={isReadOnly ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''} />
                  ))}
                </div>

                <div className="space-y-1 pt-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Qualitative Feedback & Comments
                  </label>
                  <textarea
                    rows={3}
                    value={comments}
                    readOnly={isReadOnly}
                    onChange={(e) => !isReadOnly && setComments(e.target.value)}
                    placeholder="Enter examiner notes, strengths, and areas of improvement..."
                    className={`w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
                      isReadOnly ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''
                    }`}
                  />
                </div>

                {canEdit && hasUnsavedChanges && (
                  <div className="flex items-center gap-2 p-2.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>You have unsaved changes. Click below to save your updated scores.</span>
                  </div>
                )}

                {canEdit ? (
                  <Button type="submit" className="w-full flex items-center justify-center gap-2" isLoading={isSubmitting}>
                    <Save className="w-4 h-4" />
                    {isPersistedInDb ? hasUnsavedChanges
                      ? `Save & Update Score as ${activeExaminer.name}`
                      : `Update Score as ${activeExaminer.name}`
                      : `Submit Score as ${activeExaminer.name}`}
                  </Button>
                ) : (
                  <div className="flex items-center gap-1.5 justify-center w-full py-2.5 rounded-md bg-gray-50 border border-gray-200 text-gray-500 text-xs">
                    <Lock className="w-3.5 h-3.5" />
                    {isExaminer
                      ? `This marksheet belongs to ${activeExaminer.name}. Switch to your tab to enter scores.`
                      : 'Logged in under read-only permissions for this marksheet.'}
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Radar & Score */}
        <div className="space-y-6">
          <Card className="shadow-none border-gray-200 text-center">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Calculated Score</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pb-5">
              <div className="text-4xl font-extrabold text-gray-900">
                {totalScore}<span className="text-xl text-gray-400 font-normal"> / 100</span>
              </div>
              <Badge variant="success" className="mt-2 text-xs px-2.5 py-0.5">
                {totalScore >= 85 ? 'Distinction (A+)' : totalScore >= 70 ? 'Merit (A)' : 'Pass'}
              </Badge>
              {hasUnsavedChanges && canEdit && (
                <span className="text-[11px] text-amber-600 font-medium mt-2">• Modified (Pending Save)</span>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-none border-gray-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Competency Radar</CardTitle>
            </CardHeader>
            <CardContent className="h-[240px] w-full pt-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" stroke="#6b7280" tick={{ fontSize: 9 }} />
                  <PolarRadiusAxis stroke="#e5e7eb" tick={{ fontSize: 8 }} domain={[0, 25]} />
                  <Radar name="Score" dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.15} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-none border-gray-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Originality &amp; IP Verification</CardTitle>
              <CardDescription className="text-xs">
                Enter Turnitin/MOSS similarity % (&lt;15% cleared) and verify IP classification
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  toast(`Originality (${Number(similarityScore).toFixed(1)}% similarity) & IP (${ipStatus}) saved!`, 'success');
                }}
                className="space-y-3 text-xs"
              >
                <Input
                  label="Similarity Index (%)"
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={similarityScore}
                  readOnly={!(isExaminer || isAdmin)}
                  onChange={(e) => setSimilarityScore(e.target.value)}
                />
                <Input
                  label="Originality Report URL"
                  type="url"
                  placeholder="https://turnitin.com/report/..."
                  value={originalityReportUrl}
                  readOnly={!(isExaminer || isAdmin)}
                  onChange={(e) => setOriginalityReportUrl(e.target.value)}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IP Classification</label>
                  <select
                    value={ipStatus}
                    disabled={!(isExaminer || isAdmin)}
                    onChange={(e) => setIpStatus(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-md border border-gray-300 bg-white text-xs text-gray-900"
                  >
                    <option value="OPEN_SOURCE">OPEN SOURCE</option>
                    <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                    <option value="PATENT_PENDING">PATENT PENDING</option>
                    <option value="SPONSOR_OWNED">SPONSOR OWNED</option>
                  </select>
                </div>
                {(isExaminer || isAdmin) && (
                  <Button type="submit" size="sm" variant="outline" className="w-full">
                    Save Originality &amp; IP Score
                  </Button>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
