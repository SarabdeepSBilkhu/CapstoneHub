import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/context/toast-context';
import { useAuthStore } from '@/lib/store';
import { MOCK_PROJECTS } from '@/lib/mockData';
import { Search, Building, ShieldCheck, Users, Bookmark, BookmarkCheck, ArrowRight, Send, CheckCircle2 } from 'lucide-react';

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser } = useAuthStore();
  const [projects, setProjects] = useState(
    MOCK_PROJECTS.filter((p) => p.status === 'APPROVED' || p.status === 'COMPLETED')
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [appliedProjectIds, setAppliedProjectIds] = useState([]);

  const [applyingProjectId, setApplyingProjectId] = useState(null);
  const [teamName, setTeamName] = useState('GeoPath Innovators (Team Alpha)');
  const [proposedLeader, setProposedLeader] = useState(currentUser?.name || 'Alex Chen');
  const [skillsExperience, setSkillsExperience] = useState('React, PostgreSQL, Leaflet Maps, Graph Algorithms');
  const [proposal, setProposal] = useState(
    'Our team has strong experience building graph routing algorithms with React, PostgreSQL, and Leaflet Maps API. We propose full multi-floor SVG navigation.'
  );
  const [isApplying, setIsApplying] = useState(false);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      const q = searchTerm.toLowerCase();
      const matchQuery =
        !searchTerm ||
        p.title.toLowerCase().includes(q) ||
        p.problemStatement.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [projects, selectedCategory, searchTerm]);

  const toggleBookmark = (id) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds((prev) => prev.filter((i) => i !== id));
      toast('Removed from bookmarks', 'info');
    } else {
      setBookmarkedIds((prev) => [...prev, id]);
      toast('Project bookmarked', 'success');
    }
  };

  const handleApply = async (projectId) => {
    if (!currentUser) {
      toast('Please sign in as a Student to apply.', 'error');
      navigate('/login');
      return;
    }
    setIsApplying(true);
    // Simulate async (demonstrates React async state management)
    await new Promise((r) => setTimeout(r, 800));
    setAppliedProjectIds((prev) => (prev.includes(projectId) ? prev : [...prev, projectId]));
    toast('Application submitted successfully! (mock — no server needed)', 'success');
    setApplyingProjectId(null);
    setIsApplying(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Project Marketplace</h1>
        <p className="text-sm text-gray-500">Browse approved capstone opportunities and submit your team application.</p>
      </div>

      <div className="space-y-6">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'INDUSTRY_SPONSORED', label: 'Industry' },
              { id: 'ACADEMIC_RESEARCH', label: 'Research' },
              { id: 'ENTREPRENEURSHIP_CAPSTONE', label: 'Entrepreneurship' },
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setSelectedCategory(id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === id
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const isBookmarked = bookmarkedIds.includes(project.id);
            const hasTeam = Boolean(project.allocatedTeam);
            const isOpen = !hasTeam;

            return (
              <Card key={project.id} className="flex flex-col justify-between hover:border-gray-300 transition-all border-gray-200 shadow-none">
                <CardHeader className="space-y-2 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={project.category === 'INDUSTRY_SPONSORED' ? 'warning' : 'info'}>
                      {project.category.replace(/_/g, ' ')}
                    </Badge>
                    <button
                      onClick={() => toggleBookmark(project.id)}
                      className="p-1 rounded text-gray-400 hover:text-amber-500 transition-colors cursor-pointer"
                    >
                      {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-amber-500" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <Link to={`/workspace/${project.id}`} className="group">
                    <CardTitle className="text-base font-semibold group-hover:text-indigo-600 transition-colors line-clamp-2">
                      {project.title}
                    </CardTitle>
                  </Link>

                  <CardDescription className="line-clamp-2 text-xs text-gray-500">
                    {project.problemStatement}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {project.requiredSkills?.map((skill) => (
                      <span key={skill} className="px-2 py-0.5 rounded bg-gray-100 text-[11px] text-gray-600">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs text-gray-500">
                    {project.sponsor && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5 text-gray-400" /> Sponsor
                        </span>
                        <span className="font-medium text-gray-800">{project.sponsor.name}</span>
                      </div>
                    )}
                    {project.supervisor && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-gray-400" /> Supervisor
                        </span>
                        <span className="font-medium text-gray-800">{project.supervisor.name}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-gray-400" /> Status
                      </span>
                      <Badge variant={isOpen ? 'success' : 'default'}>
                        {isOpen ? 'Open' : 'Allocated'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>

                <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                  <Link to={`/workspace/${project.id}`} className="w-full">
                    <Button variant="outline" size="sm" className="w-full">
                      Workspace <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </Link>

                  {(!currentUser || currentUser.role === 'STUDENT') && (() => {
                    const hasApplied = appliedProjectIds.includes(project.id);
                    return (
                      <Button
                        variant={hasApplied ? 'secondary' : hasTeam ? 'secondary' : 'primary'}
                        size="sm"
                        className="w-full"
                        disabled={hasApplied}
                        onClick={() => {
                          if (!currentUser) {
                            toast('Please sign in as a Student to apply.', 'info');
                            navigate('/login');
                            return;
                          }
                          setApplyingProjectId(project.id);
                        }}
                      >
                        {hasApplied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                            Applied (PENDING)
                          </>
                        ) : hasTeam ? (
                          'Apply Anyway'
                        ) : (
                          'Apply'
                        )}
                      </Button>
                    );
                  })()}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Application Modal */}
        {applyingProjectId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-w-md w-full bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Submit Cohort Application</h3>
                <p className="text-xs text-gray-500 mt-0.5">Outline your team name and proposed technical approach</p>
              </div>
              <div className="space-y-3 text-xs">
                <Input label="Team Name / Details" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
                <Input label="Proposed Team Leader" value={proposedLeader} onChange={(e) => setProposedLeader(e.target.value)} />
                <Input label="Skills & Relevant Experience" value={skillsExperience} onChange={(e) => setSkillsExperience(e.target.value)} />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project Proposal / Motivation</label>
                  <textarea
                    rows={4}
                    value={proposal}
                    onChange={(e) => setProposal(e.target.value)}
                    className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <Button variant="ghost" size="sm" onClick={() => setApplyingProjectId(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isApplying}
                  onClick={() => handleApply(applyingProjectId)}
                >
                  <Send className="w-3.5 h-3.5 mr-1.5" /> Submit Application
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
