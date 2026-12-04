import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/context/toast-context';
import { useAuthStore } from '@/lib/store';
import { MOCK_PROJECTS } from '@/lib/mockData';
import { formatDate } from '@/lib/utils';
import {
  FolderGit2, CheckCircle2, FileCheck2, Upload, PlusCircle, Trash2,
  Calendar, ExternalLink, Users, Building, ShieldCheck, Eye, X,
} from 'lucide-react';

export default function DashboardPage() {
  const { currentUser } = useAuthStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [allProjects, setAllProjects] = useState(MOCK_PROJECTS);
  const [project, setProject] = useState(() => {
    // Pick a contextually relevant project for the logged-in role
    const role = currentUser?.role;
    if (role === 'STUDENT') return MOCK_PROJECTS.find((p) => p.id === 'smart-campus-nav') || MOCK_PROJECTS[0];
    if (role === 'SPONSOR') return MOCK_PROJECTS.find((p) => p.sponsor) || MOCK_PROJECTS[0];
    if (role === 'EXAMINER') return MOCK_PROJECTS.find((p) => p.evaluations?.length) || MOCK_PROJECTS[0];
    return MOCK_PROJECTS[0];
  });

  // Sponsor: Create Opportunity Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('AI Autonomous Campus Delivery Rover');
  const [newDesc, setNewDesc] = useState('Autonomous robotic payload delivery across university pedestrian networks.');
  const [newProblem, setNewProblem] = useState('Inter-departmental mail and lab specimen logistics encounter delays.');
  const [newSkills, setNewSkills] = useState('ROS2, Python, React, WebSockets, Embedded C++');
  const [newOutcomes, setNewOutcomes] = useState('Working prototype rover with GPS path-following web control dashboard.');
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  // Student: Submit Deliverable Modal
  const [studentSubmitMilestone, setStudentSubmitMilestone] = useState(null);
  const [deliverableUrl, setDeliverableUrl] = useState('https://github.com/capstonehub-demo/smart-campus-navigation/releases/tag/v1.0.0');
  const [isSubmittingDeliverable, setIsSubmittingDeliverable] = useState(false);

  // Supervisor: Record Meeting Modal
  const [meetingModalProject, setMeetingModalProject] = useState(null);
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().split('T')[0]);
  const [discussionPoints, setDiscussionPoints] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [satisfactionRating, setSatisfactionRating] = useState(5);
  const [isRecordingMeeting, setIsRecordingMeeting] = useState(false);

  // Supervisor: Review Modal
  const [reviewModalProject, setReviewModalProject] = useState(null);
  const [supervisorFeedback, setSupervisorFeedback] = useState('Approved. Architecture and test benchmarks meet requirements.');
  const [isReviewingMilestone, setIsReviewingMilestone] = useState(false);

  // Admin & Lifecycle state
  const [processingApprovalKey, setProcessingApprovalKey] = useState(null);
  const [allocatingAppId, setAllocatingAppId] = useState(null);
  const [rejectingAppId, setRejectingAppId] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [sponsorReviewKey, setSponsorReviewKey] = useState(null);
  const [supervisorReviewKey, setSupervisorReviewKey] = useState(null);
  const [publishModalProject, setPublishModalProject] = useState(null);
  const [showcaseSummary, setShowcaseSummary] = useState('');
  const [publishGithubUrl, setPublishGithubUrl] = useState('');
  const [publishDemoUrl, setPublishDemoUrl] = useState('');

  const role = currentUser?.role || 'STUDENT';

  const totalMilestones = project.milestones?.length || 0;
  const approvedMilestones = project.milestones?.filter((m) => m.status === 'APPROVED').length || 0;
  const progressPercent = totalMilestones > 0 ? Math.round((approvedMilestones / totalMilestones) * 100) : 0;

  const pendingApprovalsCount = allProjects.filter((p) => p.status === 'PENDING_APPROVAL').length;
  const activeProjectsCount = allProjects.filter((p) =>
    ['APPROVED', 'ALLOCATED', 'IN_PROGRESS', 'COMPLETED'].includes(p.status)
  ).length;
  const uniqueSponsorsCount = new Set(allProjects.map((p) => p.sponsor?.name).filter(Boolean)).size;
  const totalStudentsCount = allProjects.reduce((acc, p) => acc + (p.allocatedTeam?.members?.length || 0), 0);

  const allEvals = project.evaluations || [];
  const submittedEvals = allEvals.filter((e) => e.isSubmitted);
  const calculatedExaminerAvg = submittedEvals.length > 0
    ? (submittedEvals.reduce((s, e) => s + (e.totalScore || 0), 0) / submittedEvals.length).toFixed(1)
    : '0.0';

  const handleSelectProject = (projectId) => {
    const found = allProjects.find((p) => p.id === projectId);
    if (found) setProject(found);
  };

  // === Actions ===
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newProblem.trim() || !newDesc.trim()) {
      toast('Please fill in the project title, problem statement, and description.', 'error');
      return;
    }
    setIsCreatingProject(true);
    await new Promise((r) => setTimeout(r, 700));
    const newProject = {
      id: `proj_${Date.now()}`,
      title: newTitle,
      category: 'INDUSTRY_SPONSORED',
      status: 'PENDING_APPROVAL',
      ipStatus: 'CONFIDENTIAL',
      description: newDesc,
      problemStatement: newProblem,
      requiredSkills: newSkills.split(',').map((s) => s.trim()),
      expectedOutcomes: newOutcomes,
      tags: ['Autonomous Rover', 'React', 'Robotics'],
      maxTeamSize: 4,
      isPublicShowcase: false,
      sponsor: { id: currentUser.id, name: currentUser.name },
      supervisor: null,
      allocatedTeam: null,
      milestones: [],
      supervisorLogs: [],
      evaluations: [],
      applications: [],
    };
    setAllProjects((prev) => [newProject, ...prev]);
    toast('Project opportunity created and pending Admin approval!', 'success');
    setShowCreateModal(false);
    setIsCreatingProject(false);
  };

  const handleStudentSubmitDeliverable = async (e) => {
    e.preventDefault();
    if (!studentSubmitMilestone || !deliverableUrl) { toast('Please enter a deliverable URL', 'error'); return; }
    setIsSubmittingDeliverable(true);
    await new Promise((r) => setTimeout(r, 600));
    const updatedMilestones = project.milestones.map((m) =>
      m.id === studentSubmitMilestone.id ? { ...m, status: 'SUBMITTED', deliverableUrl } : m
    );
    setProject((prev) => ({ ...prev, milestones: updatedMilestones }));
    setAllProjects((prev) => prev.map((p) => p.id === project.id ? { ...p, milestones: updatedMilestones } : p));
    toast('Deliverable submitted successfully!', 'success');
    setStudentSubmitMilestone(null);
    setIsSubmittingDeliverable(false);
  };

  const handleSupervisorRecordMeeting = async (e) => {
    e.preventDefault();
    if (!meetingModalProject || !discussionPoints || !actionItems) {
      toast('Please fill in discussion points and action items', 'error'); return;
    }
    setIsRecordingMeeting(true);
    await new Promise((r) => setTimeout(r, 600));
    const newLog = {
      id: `log_${Date.now()}`,
      meetingDate: new Date(meetingDate).toISOString(),
      attendees: `${currentUser.name}, Team members`,
      discussionPoints,
      actionItems,
      satisfactionRating,
    };
    const appendLog = (logs) => [newLog, ...(logs || [])];
    setProject((prev) => prev.id === meetingModalProject.id ? { ...prev, supervisorLogs: appendLog(prev.supervisorLogs) } : prev);
    setAllProjects((prev) => prev.map((p) => p.id === meetingModalProject.id ? { ...p, supervisorLogs: appendLog(p.supervisorLogs) } : p));
    toast('Meeting minutes recorded successfully!', 'success');
    setMeetingModalProject(null);
    setDiscussionPoints('');
    setActionItems('');
    setIsRecordingMeeting(false);
  };

  const handleSupervisorReviewMilestone = async (milestoneId, status) => {
    if (!reviewModalProject) return;
    setIsReviewingMilestone(true);
    await new Promise((r) => setTimeout(r, 500));
    const updateMilestones = (milestones) => milestones?.map((m) =>
      m.id === milestoneId ? { ...m, status, feedback: supervisorFeedback || 'Reviewed by supervisor.' } : m
    );
    setReviewModalProject((prev) => prev ? { ...prev, milestones: updateMilestones(prev.milestones) } : null);
    setProject((prev) => prev.id === reviewModalProject.id ? { ...prev, milestones: updateMilestones(prev.milestones) } : prev);
    setAllProjects((prev) => prev.map((p) => p.id === reviewModalProject.id ? { ...p, milestones: updateMilestones(p.milestones) } : p));
    toast(`Milestone ${status === 'APPROVED' ? 'approved' : 'revision requested'}!`, 'success');
    setIsReviewingMilestone(false);
  };

  const handleApproveProject = async (pId, action) => {
    setProcessingApprovalKey(`${pId}:${action}`);
    await new Promise((r) => setTimeout(r, 600));
    const statusMap = {
      APPROVE: 'APPROVED',
      REQUEST_MODIFICATIONS: 'CHANGES_REQUESTED',
      REJECT: 'ARCHIVED',
      FINAL_APPROVE: 'IN_PROGRESS',
    };
    const newStatus = statusMap[action] || 'ARCHIVED';
    const defaultMilestones = [
      { id: `ms_${Date.now()}_1`, title: 'Project Proposal & Architecture', description: 'System architecture and implementation plan.', dueDate: new Date(Date.now() + 14 * 86400000).toISOString(), weightage: 20, status: 'PENDING', deliverableUrl: null, feedback: null },
      { id: `ms_${Date.now()}_2`, title: 'Core Prototype Development', description: 'Working core features and integration deliverables.', dueDate: new Date(Date.now() + 35 * 86400000).toISOString(), weightage: 30, status: 'PENDING', deliverableUrl: null, feedback: null },
      { id: `ms_${Date.now()}_3`, title: 'Testing & Integration', description: 'End-to-end testing and performance validation.', dueDate: new Date(Date.now() + 56 * 86400000).toISOString(), weightage: 25, status: 'PENDING', deliverableUrl: null, feedback: null },
      { id: `ms_${Date.now()}_4`, title: 'Final Submission & Viva Defense', description: 'Final report, deployment, and viva defense.', dueDate: new Date(Date.now() + 75 * 86400000).toISOString(), weightage: 25, status: 'PENDING', deliverableUrl: null, feedback: null },
    ];
    const applyUpdate = (p) => ({
      ...p,
      status: newStatus,
      ...(action === 'FINAL_APPROVE' && (!p.milestones || p.milestones.length === 0)
        ? { milestones: defaultMilestones }
        : {}),
    });
    setAllProjects((prev) => prev.map((p) => (p.id === pId ? applyUpdate(p) : p)));
    if (project.id === pId) setProject((prev) => applyUpdate(prev));
    toast(`Project updated to ${newStatus.replace(/_/g, ' ')}!`, 'success');
    setProcessingApprovalKey(null);
  };

  const handleSponsorReviewApplication = async (pId, appId, action) => {
    setSponsorReviewKey(`${appId}:${action}`);
    await new Promise((r) => setTimeout(r, 500));
    const updateProject = (p) => {
      if (p.id !== pId) return p;
      if (action === 'SELECT') {
        return {
          ...p,
          status: 'ALLOCATED',
          applications: p.applications.map((a) => ({ ...a, status: a.id === appId ? 'ACCEPTED' : 'REJECTED' })),
        };
      }
      const nextAppStatus = action === 'SHORTLIST' ? 'SHORTLISTED' : 'REJECTED';
      return { ...p, applications: p.applications.map((a) => a.id === appId ? { ...a, status: nextAppStatus } : a) };
    };
    setProject((prev) => updateProject(prev));
    setAllProjects((prev) => prev.map(updateProject));
    toast(`Application ${action.toLowerCase()}ed!`, 'success');
    setSponsorReviewKey(null);
  };

  const handleAssignSupervisor = async (pId) => {
    await new Promise((r) => setTimeout(r, 400));
    const sup = { id: 'usr_supervisor_1', name: 'Dr. Robert Martinez' };
    const updateProject = (p) => (p.id === pId ? { ...p, supervisor: sup, status: 'SUPERVISOR_REVIEW' } : p);
    setProject((prev) => updateProject(prev));
    setAllProjects((prev) => prev.map(updateProject));
    toast(`Assigned ${sup.name} — awaiting supervisor review.`, 'success');
  };

  const handleSupervisorProjectReview = async (pId, action) => {
    setSupervisorReviewKey(`${pId}:${action}`);
    await new Promise((r) => setTimeout(r, 500));
    const statusMap = { APPROVE: 'SUPERVISOR_APPROVED', REQUEST_MODIFICATIONS: 'CHANGES_REQUESTED', REJECT: 'ARCHIVED' };
    const newStatus = statusMap[action];
    const updateProject = (p) => (p.id === pId ? { ...p, status: newStatus } : p);
    setProject((prev) => updateProject(prev));
    setAllProjects((prev) => prev.map(updateProject));
    toast(`Supervisor review: ${newStatus.replace(/_/g, ' ')}`, 'success');
    setSupervisorReviewKey(null);
  };

  const handleAllocateTeam = async (pId, appId) => {
    setAllocatingAppId(appId);
    await new Promise((r) => setTimeout(r, 600));
    const updateProject = (p) => {
      if (p.id !== pId) return p;
      return {
        ...p, status: 'ALLOCATED',
        applications: p.applications.map((a) => ({ ...a, status: a.id === appId ? 'ACCEPTED' : 'REJECTED' })),
      };
    };
    setProject((prev) => updateProject(prev));
    setAllProjects((prev) => prev.map(updateProject));
    toast('Team successfully allocated!', 'success');
    setAllocatingAppId(null);
  };

  const handleRejectApplication = async (pId, appId) => {
    setRejectingAppId(appId);
    await new Promise((r) => setTimeout(r, 400));
    const updateProject = (p) => {
      if (p.id !== pId) return p;
      return { ...p, applications: p.applications.map((a) => a.id === appId ? { ...a, status: 'REJECTED' } : a) };
    };
    setProject((prev) => updateProject(prev));
    setAllProjects((prev) => prev.map(updateProject));
    toast('Application rejected.', 'success');
    setRejectingAppId(null);
  };

  const handleDeleteProject = async (projectId, projectTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${projectTitle}"? This cannot be undone.`)) return;
    setDeletingProjectId(projectId);
    await new Promise((r) => setTimeout(r, 400));
    setAllProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (project.id === projectId) {
      const remaining = allProjects.filter((p) => p.id !== projectId);
      if (remaining.length > 0) setProject(remaining[0]);
    }
    toast(`Project "${projectTitle}" deleted permanently`, 'success');
    setDeletingProjectId(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Welcome back, {currentUser?.name}
            </h1>
            <Badge variant={role === 'STUDENT' ? 'purple' : role === 'SUPERVISOR' ? 'info' : role === 'EXAMINER' ? 'warning' : role === 'SPONSOR' ? 'default' : 'danger'}>
              {role}
            </Badge>

            {role !== 'ADMIN' && allProjects.length > 1 && (
              <div className="flex items-center gap-1.5 ml-2">
                <span className="text-xs text-gray-500 font-medium">Viewing Project:</span>
                <select
                  value={project.id}
                  onChange={(e) => handleSelectProject(e.target.value)}
                  className="h-7 px-2 rounded-md border border-gray-300 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  {allProjects.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500">
            {currentUser?.department} •{' '}
            {role === 'STUDENT' && 'Capstone Deliverables & Team Workspace'}
            {role === 'SUPERVISOR' && 'Project Supervision, Bi-Weekly Logs & Approvals'}
            {role === 'EXAMINER' && 'Rubric Assessment & Viva Grading'}
            {role === 'SPONSOR' && 'Industry Challenge Portfolio & IP Oversight'}
            {role === 'ADMIN' && 'Capstone Program Administration & Analytics'}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {role === 'SPONSOR' && (
            <Button variant="primary" size="md" onClick={() => setShowCreateModal(true)}>
              <PlusCircle className="w-4 h-4 mr-1.5" /> Post Problem Statement
            </Button>
          )}
          <Link to={`/workspace/${project.id}`}>
            <Button variant="outline" size="md">
              <FolderGit2 className="w-4 h-4 mr-1.5" /> Open Full Workspace
            </Button>
          </Link>
        </div>
      </div>

      {/* ==================== STUDENT VIEW ==================== */}
      {role === 'STUDENT' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="shadow-none border-gray-200">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-500">Allocated Capstone</p>
                <h4 className="mt-1 text-base font-bold text-gray-900 truncate">{project.title}</h4>
                <div className="mt-2.5"><Badge variant="info">{project.category.replace(/_/g, ' ')}</Badge></div>
              </CardContent>
            </Card>
            <Card className="shadow-none border-gray-200">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-500">Milestone Progress</p>
                <h4 className="mt-1 text-2xl font-bold text-gray-900">{progressPercent}%</h4>
                <div className="mt-3 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${progressPercent}%` }} />
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-none border-gray-200">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-500">Originality Report</p>
                <h4 className="mt-1 text-2xl font-bold text-gray-900">{project.similarityScore || 12.0}%</h4>
                <p className="mt-2 text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Similarity Verified (&lt;15%)
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-none border-gray-200">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-500">Supervisor Meeting</p>
                <h4 className="mt-1 text-base font-bold text-gray-900">{project.supervisorLogs?.length || 0} Recorded</h4>
                <p className="mt-2 text-xs text-amber-600">Action Items Synced</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div>
                    <CardTitle>Milestone Deliverables</CardTitle>
                    <CardDescription>Directly submit URLs and review feedback</CardDescription>
                  </div>
                  {project.milestones?.length > 0 && (
                    <Button variant="primary" size="sm" onClick={() => {
                      const first = project.milestones.find((m) => m.status !== 'APPROVED') || project.milestones[0];
                      setStudentSubmitMilestone(first);
                      if (first.deliverableUrl) setDeliverableUrl(first.deliverableUrl);
                    }}>
                      <Upload className="w-3.5 h-3.5 mr-1.5" /> Submit Deliverable
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  {project.milestones?.map((m, idx) => (
                    <div key={m.id} className="p-3.5 rounded-lg border border-gray-200 bg-gray-50/50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900 text-sm">{idx + 1}. {m.title}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant={m.status === 'APPROVED' ? 'success' : m.status === 'SUBMITTED' ? 'info' : m.status === 'REVISION_REQUESTED' ? 'danger' : 'warning'}>
                            {m.status.replace(/_/g, ' ')}
                          </Badge>
                          <Button size="sm" variant="outline" onClick={() => { setStudentSubmitMilestone(m); if (m.deliverableUrl) setDeliverableUrl(m.deliverableUrl); }}>
                            <Upload className="w-3 h-3 mr-1" /> {m.deliverableUrl ? 'Update' : 'Submit'}
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">{m.description}</p>
                      {m.deliverableUrl && (
                        <div className="pt-1 text-xs">
                          <span className="text-gray-400">Submitted: </span>
                          <a href={m.deliverableUrl} target="_blank" rel="noopener noreferrer"
                            className="text-indigo-600 hover:underline font-medium inline-flex items-center gap-1">
                            <ExternalLink className="w-3 h-3" /> {m.deliverableUrl}
                          </a>
                        </div>
                      )}
                      {m.feedback && (
                        <div className="text-xs text-indigo-700 bg-indigo-50 p-2.5 rounded border border-indigo-100">
                          <strong>Supervisor Feedback:</strong> {m.feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle>Team Roster</CardTitle>
                  <CardDescription className="truncate">{project.allocatedTeam?.name || 'GeoPath Innovators'}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {project.allocatedTeam?.members?.map((m, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded border border-gray-100 bg-gray-50">
                      <div className="text-xs">
                        <p className="font-semibold text-gray-900">{m.user.name}</p>
                        <p className="text-[11px] text-gray-500">{m.user.email}</p>
                      </div>
                      <Badge variant={i === 0 ? 'purple' : 'default'}>{i === 0 ? 'Leader' : 'Member'}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUPERVISOR VIEW ==================== */}
      {role === 'SUPERVISOR' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Supervised Cohorts', value: `${allProjects.length} Teams`, sub: 'Smart Campus IoT Track', color: 'text-blue-600' },
              { label: 'Milestones Reviewed', value: `${approvedMilestones} / ${totalMilestones}`, sub: 'On Track', color: 'text-emerald-600' },
              { label: 'Meeting Logs Recorded', value: project.supervisorLogs?.length || 0, sub: 'Audits Complete', color: 'text-emerald-600' },
              { label: 'Avg Satisfaction Rating', value: '5.0 / 5', sub: 'Exemplary Progress', color: 'text-amber-600' },
            ].map(({ label, value, sub, color }) => (
              <Card key={label} className="shadow-none border-gray-200">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium text-gray-500">{label}</p>
                  <h4 className="mt-1 text-2xl font-bold text-gray-900">{value}</h4>
                  <p className={`mt-2 text-xs ${color}`}>{sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="shadow-none border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle>Supervised Project Portfolio</CardTitle>
              <CardDescription>Click to record meeting minutes or review student deliverables directly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {allProjects.map((p) => (
                <div key={p.id} className="p-4 rounded-lg border border-gray-200 bg-white space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-semibold text-gray-900">{p.title}</h4>
                      <Badge variant="success">{p.status}</Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {p.milestones?.length || 0} Milestones • {p.supervisorLogs?.length || 0} Logs
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{p.problemStatement}</p>
                  <div className="border-t border-gray-100 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-gray-500">Allocated Team: {p.allocatedTeam?.name || 'Unassigned'}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {p.status === 'SUPERVISOR_REVIEW' && (
                        <>
                          <Button variant="primary" size="sm" isLoading={supervisorReviewKey === `${p.id}:APPROVE`} onClick={() => handleSupervisorProjectReview(p.id, 'APPROVE')}>
                            Approve Proposal
                          </Button>
                          <Button variant="outline" size="sm" isLoading={supervisorReviewKey === `${p.id}:REQUEST_MODIFICATIONS`} onClick={() => handleSupervisorProjectReview(p.id, 'REQUEST_MODIFICATIONS')}>
                            Request Modifications
                          </Button>
                          <Button variant="danger" size="sm" isLoading={supervisorReviewKey === `${p.id}:REJECT`} onClick={() => handleSupervisorProjectReview(p.id, 'REJECT')}>
                            Reject
                          </Button>
                        </>
                      )}
                      <Button variant="primary" size="sm" onClick={() => setMeetingModalProject(p)}>
                        <PlusCircle className="w-3.5 h-3.5 mr-1" /> Record Meeting Minutes
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setReviewModalProject(p)}>
                        <FileCheck2 className="w-3.5 h-3.5 mr-1" /> Review Submissions
                      </Button>
                      <Link to={`/workspace/${p.id}`}>
                        <Button variant="outline" size="sm">Workspace</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== EXAMINER VIEW ==================== */}
      {role === 'EXAMINER' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Assigned Defenses', value: allProjects.length, sub: 'Assessment Track', color: 'text-indigo-600' },
              { label: 'Evaluations Submitted', value: `${submittedEvals.length} / 3`, sub: 'Panel Members', color: 'text-emerald-600' },
              { label: 'Calculated Final Score', value: `${calculatedExaminerAvg} / 100`, sub: 'Composite Average', color: 'text-amber-600' },
              { label: 'Originality Clearance', value: `${project.similarityScore ?? 12.0}%`, sub: 'Verified', color: 'text-emerald-600' },
            ].map(({ label, value, sub, color }) => (
              <Card key={label} className="shadow-none border-gray-200">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium text-gray-500">{label}</p>
                  <h4 className="mt-1 text-2xl font-bold text-gray-900">{value}</h4>
                  <p className={`mt-2 text-xs ${color}`}>{sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="shadow-none border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>Examiner Rubrics Sheet</CardTitle>
                <CardDescription>Open the 6-criteria marksheet and enter viva scores for {project.title}</CardDescription>
              </div>
              <Link to={`/evaluation?projectId=${project.id}`}>
                <Button variant="primary" size="sm">
                  <FileCheck2 className="w-4 h-4 mr-1.5" /> Open Rubric Grading Tool
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="p-3.5 rounded-lg border border-gray-200 bg-gray-50 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900 text-sm">{project.title}</h4>
                  <Badge variant="purple">Average: {calculatedExaminerAvg} / 100</Badge>
                </div>
                <p className="text-xs text-gray-500">
                  Team: {project.allocatedTeam?.name || 'Unassigned'} • Supervisor: {project.supervisor?.name || 'Assigned Faculty'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== SPONSOR VIEW ==================== */}
      {role === 'SPONSOR' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Organization', value: project.sponsor?.name || 'Steerpath Smart IoT', sub: 'Industry Partner', color: 'text-amber-600' },
              { label: 'Active Challenge Statements', value: allProjects.filter((p) => p.sponsor).length, sub: 'Capstone Portfolio', color: 'text-gray-500' },
              { label: 'NDA Governance', value: project.ipStatus || 'CONFIDENTIAL', sub: 'IP Agreement Enforced', color: 'text-emerald-600' },
              { label: 'Allocated Cohort', value: project.allocatedTeam?.name || 'Pending Allocation', sub: 'Deliverables In Progress', color: 'text-indigo-600' },
            ].map(({ label, value, sub, color }) => (
              <Card key={label} className="shadow-none border-gray-200">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium text-gray-500">{label}</p>
                  <h4 className="mt-1 text-lg font-bold text-gray-900 truncate">{value}</h4>
                  <p className={`mt-2 text-xs ${color}`}>{sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="shadow-none border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle>Your Sponsored Projects</CardTitle>
              <CardDescription>Track team progress and milestone deliverables</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {allProjects.filter((p) => p.sponsor).map((p) => (
                <div key={p.id} className="p-3.5 rounded-lg border border-gray-200 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-gray-900 text-sm">{p.title}</h4>
                    <Badge variant={p.status === 'PENDING_APPROVAL' ? 'warning' : 'success'}>{p.status.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="text-xs text-gray-500">{p.problemStatement}</p>
                  {p.applications?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <p className="text-xs font-semibold text-gray-700">Student Applications ({p.applications.length})</p>
                      {p.applications.map((app) => (
                        <div key={app.id} className="flex items-center justify-between flex-wrap gap-2 p-2.5 rounded bg-gray-50 border border-gray-200 text-xs">
                          <div>
                            <p className="font-semibold text-gray-900">{app.teamName}</p>
                            <p className="text-gray-500">{app.proposal}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={app.status === 'ACCEPTED' ? 'success' : app.status === 'SHORTLISTED' ? 'info' : app.status === 'REJECTED' ? 'danger' : 'warning'}>
                              {app.status}
                            </Badge>
                            {app.status !== 'ACCEPTED' && app.status !== 'REJECTED' && (
                              <>
                                {app.status !== 'SHORTLISTED' && (
                                  <Button size="sm" variant="outline" isLoading={sponsorReviewKey === `${app.id}:SHORTLIST`} onClick={() => handleSponsorReviewApplication(p.id, app.id, 'SHORTLIST')}>
                                    Shortlist
                                  </Button>
                                )}
                                <Button size="sm" variant="primary" isLoading={sponsorReviewKey === `${app.id}:SELECT`} onClick={() => handleSponsorReviewApplication(p.id, app.id, 'SELECT')}>
                                  Select Team
                                </Button>
                                <Button size="sm" variant="danger" isLoading={sponsorReviewKey === `${app.id}:REJECT`} onClick={() => handleSponsorReviewApplication(p.id, app.id, 'REJECT')}>
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <Link to={`/workspace/${p.id}`}>
                      <Button variant="outline" size="sm">View Workspace</Button>
                    </Link>
                    <Badge variant="default">{p.ipStatus?.replace(/_/g, ' ')}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== ADMIN VIEW ==================== */}
      {role === 'ADMIN' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Pending Approvals', value: pendingApprovalsCount, sub: 'Awaiting Review', color: 'text-amber-600' },
              { label: 'Active Projects', value: activeProjectsCount, sub: 'In Pipeline', color: 'text-emerald-600' },
              { label: 'Industry Partners', value: uniqueSponsorsCount, sub: 'Sponsors', color: 'text-blue-600' },
              { label: 'Students Enrolled', value: totalStudentsCount, sub: 'Current Cohort', color: 'text-indigo-600' },
            ].map(({ label, value, sub, color }) => (
              <Card key={label} className="shadow-none border-gray-200">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium text-gray-500">{label}</p>
                  <h4 className="mt-1 text-2xl font-bold text-gray-900">{value}</h4>
                  <p className={`mt-2 text-xs ${color}`}>{sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Project Management Table */}
          <Card className="shadow-none border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle>All Projects — Admin Control Panel</CardTitle>
              <CardDescription>Approve, reject, allocate teams, or delete projects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {allProjects.map((p) => (
                <div key={p.id} className="p-4 rounded-lg border border-gray-200 bg-white space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-gray-900">{p.title}</h4>
                      <Badge variant={p.status === 'PENDING_APPROVAL' ? 'warning' : p.status === 'ARCHIVED' ? 'danger' : 'success'}>
                        {p.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {(p.status === 'PENDING_APPROVAL' || p.status === 'CHANGES_REQUESTED') && (
                        <>
                          <Button size="sm" variant="primary" isLoading={processingApprovalKey === `${p.id}:APPROVE`} disabled={Boolean(processingApprovalKey)} onClick={() => handleApproveProject(p.id, 'APPROVE')}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" isLoading={processingApprovalKey === `${p.id}:REQUEST_MODIFICATIONS`} disabled={Boolean(processingApprovalKey)} onClick={() => handleApproveProject(p.id, 'REQUEST_MODIFICATIONS')}>
                            Request Modifications
                          </Button>
                          <Button size="sm" variant="danger" isLoading={processingApprovalKey === `${p.id}:REJECT`} disabled={Boolean(processingApprovalKey)} onClick={() => handleApproveProject(p.id, 'REJECT')}>
                            Reject
                          </Button>
                        </>
                      )}
                      {p.status === 'ALLOCATED' && (
                        <Button size="sm" variant="primary" onClick={() => handleAssignSupervisor(p.id)}>
                          Assign Supervisor
                        </Button>
                      )}
                      {p.status === 'SUPERVISOR_APPROVED' && (
                        <Button size="sm" variant="primary" isLoading={processingApprovalKey === `${p.id}:FINAL_APPROVE`} onClick={() => handleApproveProject(p.id, 'FINAL_APPROVE')}>
                          Final Approve &amp; Start
                        </Button>
                      )}
                      {(p.status === 'IN_PROGRESS' || p.status === 'UNDER_REVIEW' || (p.status === 'COMPLETED' && !p.isPublicShowcase)) && (
                        <Button size="sm" variant="primary" onClick={() => {
                          setPublishModalProject(p);
                          setShowcaseSummary(p.showcaseSummary || p.description || '');
                          setPublishGithubUrl(p.githubUrl || '');
                          setPublishDemoUrl(p.demoUrl || '');
                        }}>
                          Complete &amp; Publish
                        </Button>
                      )}
                      <Link to={`/workspace/${p.id}`}>
                        <Button size="sm" variant="outline"><Eye className="w-3.5 h-3.5 mr-1" /> View</Button>
                      </Link>
                      <Button size="sm" variant="ghost" isLoading={deletingProjectId === p.id}
                        onClick={() => handleDeleteProject(p.id, p.title)}>
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  {/* Applications — allocate team */}
                  {p.applications?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-700">Applications ({p.applications.length})</p>
                      {p.applications.map((app) => (
                        <div key={app.id} className="flex items-center justify-between p-2.5 rounded bg-gray-50 border border-gray-200 text-xs">
                          <div>
                            <p className="font-semibold text-gray-900">{app.teamName}</p>
                            <p className="text-gray-500">{app.applicant?.email}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={app.status === 'ACCEPTED' ? 'success' : app.status === 'REJECTED' ? 'danger' : 'warning'}>
                              {app.status}
                            </Badge>
                            {app.status === 'PENDING' && (
                              <>
                                <Button size="sm" variant="primary" isLoading={allocatingAppId === app.id} disabled={Boolean(allocatingAppId || rejectingAppId)} onClick={() => handleAllocateTeam(p.id, app.id)}>
                                  Allocate Team
                                </Button>
                                <Button size="sm" variant="danger" isLoading={rejectingAppId === app.id} disabled={Boolean(allocatingAppId || rejectingAppId)} onClick={() => handleRejectApplication(p.id, app.id)}>
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      {/* Sponsor: Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-lg w-full bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Post Problem Statement</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleCreateProject} noValidate className="space-y-3">
              <Input label="Project Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
              <Input label="Short Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} required />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Problem Statement</label>
                <textarea rows={3} value={newProblem} onChange={(e) => setNewProblem(e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
              </div>
              <Input label="Required Skills (comma-separated)" value={newSkills} onChange={(e) => setNewSkills(e.target.value)} />
              <Input label="Expected Outcomes" value={newOutcomes} onChange={(e) => setNewOutcomes(e.target.value)} />
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary" size="sm" isLoading={isCreatingProject}>Submit for Approval</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student: Submit Deliverable Modal */}
      {studentSubmitMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-md w-full bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Submit Deliverable</h3>
              <button onClick={() => setStudentSubmitMilestone(null)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-500">{studentSubmitMilestone.title}</p>
            <form onSubmit={handleStudentSubmitDeliverable} className="space-y-3">
              <Input label="Deliverable URL (GitHub, Drive, etc.)" type="url" value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)} required />
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <Button type="button" variant="ghost" size="sm" onClick={() => setStudentSubmitMilestone(null)}>Cancel</Button>
                <Button type="submit" variant="primary" size="sm" isLoading={isSubmittingDeliverable}>
                  <Upload className="w-3.5 h-3.5 mr-1" /> Submit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supervisor: Record Meeting Modal */}
      {meetingModalProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-md w-full bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Record Meeting Minutes</h3>
              <button onClick={() => setMeetingModalProject(null)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-500 font-medium">{meetingModalProject.title}</p>
            <form onSubmit={handleSupervisorRecordMeeting} className="space-y-3">
              <Input label="Meeting Date" type="date" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discussion Points</label>
                <textarea rows={3} value={discussionPoints} onChange={(e) => setDiscussionPoints(e.target.value)} required
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Agreed Action Items</label>
                <textarea rows={3} value={actionItems} onChange={(e) => setActionItems(e.target.value)} required
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <Button type="button" variant="ghost" size="sm" onClick={() => setMeetingModalProject(null)}>Cancel</Button>
                <Button type="submit" variant="primary" size="sm" isLoading={isRecordingMeeting}>Save Meeting Log</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supervisor: Review Submissions Modal */}
      {reviewModalProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-lg w-full bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Review Submissions</h3>
              <button onClick={() => setReviewModalProject(null)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-500 font-medium">{reviewModalProject.title}</p>
            <Input label="Feedback / Notes" value={supervisorFeedback} onChange={(e) => setSupervisorFeedback(e.target.value)} />
            <div className="space-y-3">
              {reviewModalProject.milestones?.map((m) => (
                <div key={m.id} className="p-3 rounded border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">{m.title}</span>
                    <Badge variant={m.status === 'APPROVED' ? 'success' : m.status === 'SUBMITTED' ? 'info' : 'warning'}>{m.status}</Badge>
                  </div>
                  {m.deliverableUrl && (
                    <a href={m.deliverableUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> Submitted Link
                    </a>
                  )}
                  {m.status === 'APPROVED' ? (
                    <div className="text-xs text-emerald-700 font-medium flex items-center gap-1 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Deliverable Approved
                    </div>
                  ) : m.status === 'PENDING' ? (
                    <p className="text-xs text-gray-400 italic">Awaiting student submission.</p>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="primary" isLoading={isReviewingMilestone}
                        onClick={() => handleSupervisorReviewMilestone(m.id, 'APPROVED')}>Approve</Button>
                      <Button size="sm" variant="danger" isLoading={isReviewingMilestone}
                        onClick={() => handleSupervisorReviewMilestone(m.id, 'REVISION_REQUESTED')}>Request Revision</Button>
                    </div>
                  )}
                </div>
              ))}
              {(!reviewModalProject.milestones || reviewModalProject.milestones.length === 0) && (
                <p className="text-xs text-gray-400 text-center py-4">No milestones found on this project.</p>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Admin: Complete & Publish to Showcase Modal */}
      {publishModalProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-lg w-full bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Complete &amp; Publish to Showcase</h3>
              <button onClick={() => setPublishModalProject(null)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-500">{publishModalProject.title}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const updateP = (p) =>
                  p.id === publishModalProject.id
                    ? { ...p, status: 'COMPLETED', isPublicShowcase: true, showcaseSummary, githubUrl: publishGithubUrl, demoUrl: publishDemoUrl }
                    : p;
                setAllProjects((prev) => prev.map(updateP));
                setProject((prev) => updateP(prev));
                toast('Project completed and published to Showcase!', 'success');
                setPublishModalProject(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Public Showcase Summary</label>
                <textarea rows={3} value={showcaseSummary} onChange={(e) => setShowcaseSummary(e.target.value)} required
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
              </div>
              <Input label="GitHub URL (optional)" value={publishGithubUrl} onChange={(e) => setPublishGithubUrl(e.target.value)} />
              <Input label="Live Demo URL (optional)" value={publishDemoUrl} onChange={(e) => setPublishDemoUrl(e.target.value)} />
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <Button type="button" variant="ghost" size="sm" onClick={() => setPublishModalProject(null)}>Cancel</Button>
                <Button type="submit" variant="primary" size="sm">Complete &amp; Publish</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
