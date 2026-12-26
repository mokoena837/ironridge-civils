import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Pencil,
  Plus,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ImageUploadField } from '../components/admin/ImageUploadField.tsx';
import { usePageSeo } from '../components/SeoHead.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import {
  ALLOWED_APPLICATION_STATUSES,
  ALLOWED_CONTACT_STATUSES,
  ALLOWED_EMPLOYMENT_TYPES,
  ALLOWED_NEWS_CATEGORIES,
  ALLOWED_PROJECT_STATUSES,
  ALLOWED_QUOTE_STATUSES,
  ALLOWED_SECTORS,
} from '../lib/validation.ts';
import type {
  AdminSummaryCounts,
  ContactMessageItem,
  JobApplicationItem,
  JobItem,
  NewsArticleItem,
  ProjectItem,
  QuoteRequestItem,
  ServiceItem,
  UserAccount,
} from '../types.ts';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'services'
  | 'news'
  | 'jobs'
  | 'quotes'
  | 'applications'
  | 'contacts'
  | 'users';

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'quotes', label: 'Quote Requests', icon: ClipboardList },
  { id: 'applications', label: 'Applications', icon: FileText },
  { id: 'contacts', label: 'Messages', icon: Mail },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'services', label: 'Services', icon: Building2 },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'jobs', label: 'Careers', icon: Briefcase },
  { id: 'users', label: 'Team Access', icon: Users },
];

export function AdminPage() {
  usePageSeo({
    title: 'Admin Dashboard',
    description: 'Ironridge Civils internal content and tender management portal.',
  });

  const { firebaseUser, profile, loading, authError, signIn, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ entity: string; id: number; label: string } | null>(null);

  const [counts, setCounts] = useState<AdminSummaryCounts | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [articles, setArticles] = useState<NewsArticleItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequestItem[]>([]);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [busy, setBusy] = useState(false);

  // Modal editors
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);
  const [editingNews, setEditingNews] = useState<Partial<NewsArticleItem> | null>(null);
  const [editingJob, setEditingJob] = useState<Partial<JobItem> | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});

  const flash = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    if (!profile || profile.role !== 'admin') return;
    setBusy(true);
    try {
      const [sumRes, svcRes, prjRes, nwsRes, jobRes, qteRes, appRes, cntRes, usrRes] =
        await Promise.all([
          authFetch('/api/admin/summary'),
          authFetch('/api/admin/services'),
          authFetch('/api/admin/projects'),
          authFetch('/api/admin/news'),
          authFetch('/api/admin/jobs'),
          authFetch('/api/admin/quotes'),
          authFetch('/api/admin/applications'),
          authFetch('/api/admin/contacts'),
          authFetch('/api/admin/users'),
        ]);

      if (!sumRes.ok) throw new Error('Unable to load dashboard data.');
      const [sum, svc, prj, nws, jb, qte, app, cnt, usr] = await Promise.all([
        sumRes.json(),
        svcRes.json(),
        prjRes.json(),
        nwsRes.json(),
        jobRes.json(),
        qteRes.json(),
        appRes.json(),
        cntRes.json(),
        usrRes.json(),
      ]);
      setCounts(sum.counts);
      setServices(svc.services ?? []);
      setProjects(prj.projects ?? []);
      setArticles(nws.articles ?? []);
      setJobs(jb.jobs ?? []);
      setQuotes(qte.quotes ?? []);
      setApplications(app.applications ?? []);
      setMessages(cnt.messages ?? []);
      setUsers(usr.users ?? []);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setBusy(false);
    }
  }, [profile, flash]);

  useEffect(() => {
    if (profile?.role === 'admin') {
      void loadAll();
    }
  }, [profile, loadAll]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const { entity, id } = pendingDelete;
    setPendingDelete(null);
    try {
      const res = await authFetch(`/api/admin/${entity}/${id}`, { method: 'DELETE' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Delete failed.');
      flash('ok', 'Item deleted.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // Loading auth state
  if (loading) {
    return (
      <div className="relative min-h-screen bg-[#141619] text-white flex items-center justify-center overflow-hidden">
        <img
          src="/src/assets/images/hero_highway_bridge_1798321935534.jpg"
          alt="Ironridge Civils highway viaduct bridge"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 text-sm font-medium tracking-wide text-white/90">
          Verifying session...
        </div>
      </div>
    );
  }

  // Not signed in
  if (!firebaseUser) {
    return (
      <div className="relative min-h-screen bg-[#141619] text-white flex items-center justify-center p-5 md:p-10 overflow-hidden">
        <img
          src="/src/assets/images/hero_highway_bridge_1798321935534.jpg"
          alt="Ironridge Civils cantilevered highway viaduct bridge"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#141619]/90 via-[#141619]/78 to-[#141619]/88"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left editorial brand side */}
          <div className="lg:col-span-7 space-y-6 hidden sm:block">
            <Link
              to="/"
              className="inline-block font-display text-2xl font-bold tracking-tight text-white hover:text-[#FB923C] transition-colors"
            >
              Ironridge Civils
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.08] max-w-lg">
              Operations &amp; tender management portal.
            </h1>
            <p className="text-base text-white/75 leading-relaxed max-w-md">
              Manage active civil projects, engineering services, newsroom updates, career
              vacancies, and incoming South African quote requests in one workspace.
            </p>
            <div className="pt-2 text-xs text-white/60 tracking-wide">
              CIDB 9CE / 8GB · B-BBEE Level 1 · Midrand, Gauteng
            </div>
          </div>

          {/* Right sign-in card */}
          <div className="lg:col-span-5">
            <div className="bg-white text-[#1C1E21] rounded-md p-8 md:p-9 shadow-2xl border border-white/20 space-y-6">
              <div className="space-y-1.5">
                <div className="sm:hidden font-display text-lg font-bold tracking-tight text-[#1C1E21] mb-2">
                  Ironridge Civils
                </div>
                <p className="text-xs font-semibold text-[#EA580C]">Authorized Access</p>
                <h2 className="text-2xl font-bold tracking-tight text-[#1C1E21]">
                  Sign in to continue
                </h2>
                <p className="text-sm text-[#5E6670] leading-relaxed">
                  Use your Google account to open the Ironridge Civils admin dashboard.
                </p>
              </div>

              {authError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs rounded-md">
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={() => void signIn()}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-[#1C1E21] font-bold text-xs leading-none">
                  G
                </span>
                Sign in with Google
              </button>

              <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#5E6670]">
                <Link to="/" className="font-medium text-[#1C1E21] hover:text-[#EA580C] transition-colors">
                  Back to website
                </Link>
                <span className="font-mono tabular-nums">+27 11 462 8140</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signed in but not admin
  if (!profile || profile.role !== 'admin') {
    return (
      <div className="relative min-h-screen bg-[#141619] text-white flex items-center justify-center p-5 overflow-hidden">
        <img
          src="/src/assets/images/project_earthworks_1798321935613.jpg"
          alt="Ironridge Civils bulk earthworks site"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-[#141619]/82"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-md bg-white text-[#1C1E21] rounded-md p-8 shadow-2xl space-y-5">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#EA580C]/10 text-[#EA580C]">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">Account not authorized</h1>
            <p className="text-sm text-[#5E6670] leading-relaxed">
              Signed in as <strong className="text-[#1C1E21]">{firebaseUser.email}</strong>.
              Please sign in with the primary administrator Google account to manage the portal.
            </p>
          </div>
          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs rounded-md">
              {authError}
            </div>
          )}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOut()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors"
            >
              Switch account
            </button>
            <Link to="/" className="px-4 py-2.5 text-sm font-medium text-[#1C1E21] hover:text-[#EA580C]">
              Back to site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const isEdit = Boolean(editingProject.id);
    const payload = {
      title: editingProject.title ?? '',
      slug: editingProject.slug || undefined,
      client: editingProject.client ?? '',
      location: editingProject.location ?? '',
      sector: editingProject.sector ?? ALLOWED_SECTORS[0],
      status: editingProject.status ?? ALLOWED_PROJECT_STATUSES[0],
      contractValue: editingProject.contractValue ?? '',
      completionDate: editingProject.completionDate ?? '',
      summary: editingProject.summary ?? '',
      scope: editingProject.scope ?? '',
      outcome: editingProject.outcome ?? '',
      highlights: (editingProject.highlights ?? []).filter((x) => x.trim().length > 1),
      imageUrl: editingProject.imageUrl || null,
      featured: Boolean(editingProject.featured),
      serviceId: editingProject.serviceId ?? null,
    };

    try {
      const res = await authFetch(
        isEdit ? `/api/admin/projects/${editingProject.id}` : '/api/admin/projects',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not save project.');
      setEditingProject(null);
      flash('ok', isEdit ? 'Project updated.' : 'Project added.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const isEdit = Boolean(editingService.id);
    const payload = {
      title: editingService.title ?? '',
      slug: editingService.slug || undefined,
      summary: editingService.summary ?? '',
      description: editingService.description ?? '',
      capabilities: (editingService.capabilities ?? []).filter((x) => x.trim().length > 1),
      iconName: editingService.iconName || 'Building2',
      imageUrl: editingService.imageUrl || null,
      orderIndex: Number(editingService.orderIndex ?? 0),
      featured: Boolean(editingService.featured),
    };

    try {
      const res = await authFetch(
        isEdit ? `/api/admin/services/${editingService.id}` : '/api/admin/services',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not save service.');
      setEditingService(null);
      flash('ok', isEdit ? 'Service updated.' : 'Service added.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleSaveNews = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingNews) return;
    const isEdit = Boolean(editingNews.id);
    const payload = {
      title: editingNews.title ?? '',
      slug: editingNews.slug || undefined,
      category: editingNews.category ?? ALLOWED_NEWS_CATEGORIES[0],
      excerpt: editingNews.excerpt ?? '',
      content: editingNews.content ?? '',
      author: editingNews.author ?? '',
      publishedAt: editingNews.publishedAt ?? new Date().toISOString().slice(0, 10),
      readTime: editingNews.readTime ?? '4 min read',
      imageUrl: editingNews.imageUrl || null,
      published: editingNews.published ?? true,
    };

    try {
      const res = await authFetch(
        isEdit ? `/api/admin/news/${editingNews.id}` : '/api/admin/news',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not save article.');
      setEditingNews(null);
      flash('ok', isEdit ? 'Article updated.' : 'Article published.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleSaveJob = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;
    const isEdit = Boolean(editingJob.id);
    const payload = {
      title: editingJob.title ?? '',
      slug: editingJob.slug || undefined,
      department: editingJob.department ?? '',
      location: editingJob.location ?? '',
      employmentType: editingJob.employmentType ?? ALLOWED_EMPLOYMENT_TYPES[0],
      experience: editingJob.experience ?? '',
      salaryRange: editingJob.salaryRange || null,
      summary: editingJob.summary ?? '',
      requirements: (editingJob.requirements ?? []).filter((x) => x.trim().length > 1),
      active: editingJob.active ?? true,
      closingDate: editingJob.closingDate || null,
    };

    try {
      const res = await authFetch(
        isEdit ? `/api/admin/jobs/${editingJob.id}` : '/api/admin/jobs',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not save job.');
      setEditingJob(null);
      flash('ok', isEdit ? 'Job posting updated.' : 'Job posting added.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const updateQuote = async (id: number, status: string, internalNotes?: string | null) => {
    try {
      const res = await authFetch(`/api/admin/quotes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, internalNotes: internalNotes ?? null }),
      });
      if (!res.ok) throw new Error('Failed to update quote status.');
      flash('ok', 'Quote updated.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const updateApplicationStatus = async (id: number, status: string) => {
    try {
      const res = await authFetch(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update application.');
      flash('ok', 'Application status updated.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const updateMessageStatus = async (id: number, status: string) => {
    try {
      const res = await authFetch(`/api/admin/contacts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update message.');
      flash('ok', 'Message status updated.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const updateUserRole = async (id: number, role: 'admin' | 'viewer') => {
    try {
      const res = await authFetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not update role.');
      flash('ok', 'User role updated.');
      await loadAll();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Role update failed.');
    }
  };

  const currentLabel = TABS.find((t) => t.id === activeTab)?.label ?? 'Overview';

  return (
    <div className="min-h-screen bg-[#F4F5F6] flex flex-col lg:flex-row">
      {/* Charcoal Admin Sidebar */}
      <aside className="lg:w-64 bg-[#141619] text-white shrink-0 flex flex-col">
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="font-display text-base font-bold tracking-tight">
            Ironridge Civils
          </Link>
        </div>
        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-[#EA580C] text-white'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10 hidden lg:block space-y-3">
          <div className="text-xs text-white/60 truncate">{profile.email}</div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xs text-white/80 hover:text-white">
              View Site
            </Link>
            <span className="text-white/25">·</span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1 text-xs text-white/80 hover:text-[#FB923C]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E5E7EB] px-6 flex items-center justify-between gap-4">
          <div className="text-sm text-[#5E6670] flex items-center gap-2 truncate">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#1C1E21]">{currentLabel}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={busy}
              className="px-3 py-1.5 text-xs font-medium text-[#1C1E21] border border-[#E5E7EB] hover:bg-[#F4F5F6] rounded-md"
            >
              {busy ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="lg:hidden px-3 py-1.5 text-xs font-medium text-[#1C1E21] border border-[#E5E7EB] rounded-md"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="p-6 md:p-8 flex-1 space-y-6">
          {toast && (
            <div
              className={`p-3.5 text-sm rounded-md border ${
                toast.kind === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {toast.text}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'New Quotes', value: counts?.newQuotes ?? 0, sub: `${counts?.quotes ?? 0} total`, tab: 'quotes' as AdminTab },
                  { label: 'New Applications', value: counts?.newApplications ?? 0, sub: `${counts?.applications ?? 0} total`, tab: 'applications' as AdminTab },
                  { label: 'Projects', value: counts?.projects ?? 0, sub: `${counts?.services ?? 0} services`, tab: 'projects' as AdminTab },
                  { label: 'Unread Messages', value: counts?.newContacts ?? 0, sub: `${counts?.news ?? 0} articles`, tab: 'contacts' as AdminTab },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="text-left bg-white border border-[#E5E7EB] hover:border-[#1C1E21] rounded-md p-5 transition-colors"
                  >
                    <div className="text-xs text-[#5E6670]">{stat.label}</div>
                    <div className="mt-2 font-mono text-3xl font-medium text-[#1C1E21] tabular-nums">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs text-[#5E6670]">{stat.sub}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E5E7EB] rounded-md p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-[#1C1E21]">Recent quote requests</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('quotes')}
                      className="text-xs font-semibold text-[#EA580C] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E7EB]">
                    {quotes.slice(0, 4).map((q) => (
                      <div key={q.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <div className="font-medium text-[#1C1E21] truncate">
                            {q.fullName} {q.company ? `· ${q.company}` : ''}
                          </div>
                          <div className="text-xs text-[#5E6670]">
                            {q.serviceType} · {q.estimatedBudget}
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#5E6670] shrink-0">{q.status}</span>
                      </div>
                    ))}
                    {quotes.length === 0 && (
                      <p className="py-6 text-sm text-[#5E6670]">No quote requests yet.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-[#E5E7EB] rounded-md p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-[#1C1E21]">Recent job applications</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('applications')}
                      className="text-xs font-semibold text-[#EA580C] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E7EB]">
                    {applications.slice(0, 4).map((a) => (
                      <div key={a.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <div className="font-medium text-[#1C1E21] truncate">{a.fullName}</div>
                          <div className="text-xs text-[#5E6670] truncate">{a.jobTitle}</div>
                        </div>
                        <span className="font-mono text-xs text-[#5E6670] shrink-0">{a.status}</span>
                      </div>
                    ))}
                    {applications.length === 0 && (
                      <p className="py-6 text-sm text-[#5E6670]">No applications yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* QUOTES */}
          {activeTab === 'quotes' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-[#1C1E21]">Quote requests</h1>
              {quotes.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-md p-10 text-center text-sm text-[#5E6670]">
                  No quote requests submitted yet.
                </div>
              ) : (
                quotes.map((q) => (
                  <div key={q.id} className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#5E6670] flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-medium text-[#EA580C]">{q.referenceCode}</span>
                          <span>·</span>
                          <span>{q.serviceType}</span>
                          <span>·</span>
                          <span>{q.estimatedBudget}</span>
                          <span>·</span>
                          <span>{q.timeline}</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-[#1C1E21]">
                          {q.fullName} {q.company ? `(${q.company})` : ''}
                        </h3>
                        <p className="text-xs text-[#5E6670] mt-0.5">
                          {q.email} · {q.phone} · {q.projectLocation}
                        </p>
                      </div>
                      <select
                        value={q.status}
                        onChange={(e) => void updateQuote(q.id, e.target.value, notesDraft[q.id] ?? q.internalNotes)}
                        aria-label={`Status for ${q.referenceCode}`}
                        className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white focus:outline-none focus:border-[#EA580C]"
                      >
                        {ALLOWED_QUOTE_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-sm text-[#3B4148] leading-relaxed bg-[#F4F5F6] p-4 rounded-md">
                      {q.details}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        placeholder="Add internal estimating note..."
                        value={notesDraft[q.id] ?? q.internalNotes ?? ''}
                        onChange={(e) => setNotesDraft((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        className="flex-1 px-3 py-2 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
                      />
                      <button
                        type="button"
                        onClick={() => void updateQuote(q.id, q.status, notesDraft[q.id] ?? q.internalNotes ?? '')}
                        className="px-4 py-2 text-sm font-medium text-white bg-[#1C1E21] hover:bg-[#EA580C] rounded-md"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-[#1C1E21]">Job applications</h1>
              {applications.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-md p-10 text-center text-sm text-[#5E6670]">
                  No job applications received yet.
                </div>
              ) : (
                applications.map((a) => (
                  <div key={a.id} className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#EA580C] font-medium">{a.jobTitle}</div>
                        <h3 className="mt-1 text-lg font-bold text-[#1C1E21]">{a.fullName}</h3>
                        <p className="text-xs text-[#5E6670] mt-0.5">
                          {a.email} · {a.phone} · Experience: {a.yearsExperience}
                        </p>
                      </div>
                      <select
                        value={a.status}
                        onChange={(e) => void updateApplicationStatus(a.id, e.target.value)}
                        aria-label={`Status for ${a.fullName}`}
                        className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white"
                      >
                        {ALLOWED_APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-sm text-[#3B4148] bg-[#F4F5F6] p-4 rounded-md leading-relaxed">
                      {a.coverNote}
                    </p>
                    {a.portfolioUrl && /^https?:\/\//i.test(a.portfolioUrl) && (
                      <a
                        href={a.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-semibold text-[#EA580C] hover:underline"
                      >
                        Open CV / Profile link
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* CONTACT MESSAGES */}
          {activeTab === 'contacts' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-[#1C1E21]">Contact messages</h1>
              {messages.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-md p-10 text-center text-sm text-[#5E6670]">
                  No contact messages yet.
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-[#1C1E21]">{m.subject}</h3>
                        <p className="text-xs text-[#5E6670] mt-0.5">
                          {m.fullName} · {m.email} {m.phone ? `· ${m.phone}` : ''}
                        </p>
                      </div>
                      <select
                        value={m.status}
                        onChange={(e) => void updateMessageStatus(m.id, e.target.value)}
                        className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white"
                      >
                        {ALLOWED_CONTACT_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-sm text-[#3B4148] bg-[#F4F5F6] p-4 rounded-md">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PROJECTS CRUD */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-[#1C1E21]">Projects</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      sector: ALLOWED_SECTORS[0],
                      status: 'Completed',
                      highlights: [],
                      featured: false,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
                >
                  <Plus className="w-4 h-4" />
                  Add Project
                </button>
              </div>
              <div className="bg-white border border-[#E5E7EB] rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F4F5F6] text-xs text-[#5E6670] border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Project</th>
                      <th className="py-3 px-4 font-medium">Sector</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Value</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {projects.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F4F5F6]/50">
                        <td className="py-3 px-4 font-medium text-[#1C1E21]">{p.title}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{p.sector}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{p.status}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{p.contractValue}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingProject(p)}
                            aria-label={`Edit ${p.title}`}
                            className="p-1.5 text-[#5E6670] hover:text-[#1C1E21]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ entity: 'projects', id: p.id, label: p.title })}
                            aria-label={`Delete ${p.title}`}
                            className="p-1.5 text-[#5E6670] hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SERVICES CRUD */}
          {activeTab === 'services' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-[#1C1E21]">Services</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingService({
                      iconName: 'Building2',
                      orderIndex: services.length + 1,
                      capabilities: [],
                      featured: false,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
                >
                  <Plus className="w-4 h-4" />
                  Add Service
                </button>
              </div>
              <div className="bg-white border border-[#E5E7EB] rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F4F5F6] text-xs text-[#5E6670] border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Order</th>
                      <th className="py-3 px-4 font-medium">Service</th>
                      <th className="py-3 px-4 font-medium">Slug</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {services.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F4F5F6]/50">
                        <td className="py-3 px-4 font-mono tabular-nums text-[#5E6670]">{s.orderIndex}</td>
                        <td className="py-3 px-4 font-medium text-[#1C1E21]">{s.title}</td>
                        <td className="py-3 px-4 font-mono text-xs text-[#5E6670]">{s.slug}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button type="button" onClick={() => setEditingService(s)} className="p-1.5 text-[#5E6670] hover:text-[#1C1E21]">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => setPendingDelete({ entity: 'services', id: s.id, label: s.title })} className="p-1.5 text-[#5E6670] hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* NEWS CRUD */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-[#1C1E21]">News & Updates</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingNews({
                      category: ALLOWED_NEWS_CATEGORIES[0],
                      publishedAt: new Date().toISOString().slice(0, 10),
                      readTime: '3 min read',
                      published: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
                >
                  <Plus className="w-4 h-4" />
                  Add Article
                </button>
              </div>
              <div className="bg-white border border-[#E5E7EB] rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F4F5F6] text-xs text-[#5E6670] border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Title</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Published</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {articles.map((a) => (
                      <tr key={a.id} className="hover:bg-[#F4F5F6]/50">
                        <td className="py-3 px-4 font-medium text-[#1C1E21]">{a.title}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{a.category}</td>
                        <td className="py-3 px-4 font-mono text-xs text-[#5E6670] tabular-nums">
                          {a.published ? a.publishedAt : 'Draft'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button type="button" onClick={() => setEditingNews(a)} className="p-1.5 text-[#5E6670] hover:text-[#1C1E21]">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => setPendingDelete({ entity: 'news', id: a.id, label: a.title })} className="p-1.5 text-[#5E6670] hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* JOBS CRUD */}
          {activeTab === 'jobs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-[#1C1E21]">Career openings</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingJob({
                      employmentType: 'Full-Time',
                      requirements: [],
                      active: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
                >
                  <Plus className="w-4 h-4" />
                  Add Role
                </button>
              </div>
              <div className="bg-white border border-[#E5E7EB] rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F4F5F6] text-xs text-[#5E6670] border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Role</th>
                      <th className="py-3 px-4 font-medium">Location</th>
                      <th className="py-3 px-4 font-medium">Type</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {jobs.map((j) => (
                      <tr key={j.id} className="hover:bg-[#F4F5F6]/50">
                        <td className="py-3 px-4 font-medium text-[#1C1E21]">{j.title}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{j.location}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{j.employmentType}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{j.active ? 'Active' : 'Closed'}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button type="button" onClick={() => setEditingJob(j)} className="p-1.5 text-[#5E6670] hover:text-[#1C1E21]">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => setPendingDelete({ entity: 'jobs', id: j.id, label: j.title })} className="p-1.5 text-[#5E6670] hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TEAM ACCESS */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-[#1C1E21]">Team access</h1>
              <div className="bg-white border border-[#E5E7EB] rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F4F5F6] text-xs text-[#5E6670] border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Email</th>
                      <th className="py-3 px-4 font-medium">Name</th>
                      <th className="py-3 px-4 font-medium">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 px-4 font-mono text-xs text-[#1C1E21]">{u.email}</td>
                        <td className="py-3 px-4 text-[#5E6670]">{u.displayName || '—'}</td>
                        <td className="py-3 px-4">
                          <select
                            value={u.role}
                            disabled={u.id === profile.id}
                            onChange={(e) => void updateUserRole(u.id, e.target.value as 'admin' | 'viewer')}
                            className="px-2.5 py-1.5 text-xs border border-[#E5E7EB] rounded-md bg-white disabled:opacity-60"
                          >
                            <option value="admin">admin</option>
                            <option value="viewer">viewer</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Delete confirmation modal */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 bg-[#141619]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white w-full max-w-sm rounded-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1C1E21]">Delete record?</h2>
            <p className="text-sm text-[#5E6670]">
              Remove <strong>{pendingDelete.label}</strong> permanently? This cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setPendingDelete(null)} className="px-4 py-2 text-sm text-[#5E6670]">
                Cancel
              </button>
              <button type="button" onClick={() => void confirmDelete()} className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Editor Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-[#141619]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveProject} className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-md p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-lg font-bold">{editingProject.id ? 'Edit Project' : 'Add Project'}</h2>
              <button type="button" onClick={() => setEditingProject(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Project Title" value={editingProject.title ?? ''} onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input required placeholder="Client" value={editingProject.client ?? ''} onChange={(e) => setEditingProject({ ...editingProject, client: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input required placeholder="Location" value={editingProject.location ?? ''} onChange={(e) => setEditingProject({ ...editingProject, location: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input required placeholder="Contract Value (e.g. R210M)" value={editingProject.contractValue ?? ''} onChange={(e) => setEditingProject({ ...editingProject, contractValue: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <select value={editingProject.sector ?? ALLOWED_SECTORS[0]} onChange={(e) => setEditingProject({ ...editingProject, sector: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white">
                {ALLOWED_SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={editingProject.status ?? 'Completed'} onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white">
                {ALLOWED_PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input required placeholder="Completion Date (e.g. March 2026)" value={editingProject.completionDate ?? ''} onChange={(e) => setEditingProject({ ...editingProject, completionDate: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <select value={editingProject.serviceId ?? ''} onChange={(e) => setEditingProject({ ...editingProject, serviceId: e.target.value ? Number(e.target.value) : null })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white">
                <option value="">No linked service</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <textarea required rows={2} placeholder="Short summary" value={editingProject.summary ?? ''} onChange={(e) => setEditingProject({ ...editingProject, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={3} placeholder="Detailed engineering scope" value={editingProject.scope ?? ''} onChange={(e) => setEditingProject({ ...editingProject, scope: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={2} placeholder="Measured outcome" value={editingProject.outcome ?? ''} onChange={(e) => setEditingProject({ ...editingProject, outcome: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={3} placeholder="Highlights (one per line)" value={(editingProject.highlights ?? []).join('\n')} onChange={(e) => setEditingProject({ ...editingProject, highlights: e.target.value.split('\n') })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <ImageUploadField label="Project Image" value={editingProject.imageUrl ?? ''} onChange={(url) => setEditingProject({ ...editingProject, imageUrl: url })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(editingProject.featured)} onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })} />
              Feature on Home page
            </label>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
              <button type="button" onClick={() => setEditingProject(null)} className="px-4 py-2 text-sm text-[#5E6670]">Cancel</button>
              <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-md">Save Project</button>
            </div>
          </form>
        </div>
      )}

      {/* Service Editor Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-[#141619]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveService} className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-md p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-lg font-bold">{editingService.id ? 'Edit Service' : 'Add Service'}</h2>
              <button type="button" onClick={() => setEditingService(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Service Title" value={editingService.title ?? ''} onChange={(e) => setEditingService({ ...editingService, title: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input type="number" min={0} placeholder="Order" value={editingService.orderIndex ?? 0} onChange={(e) => setEditingService({ ...editingService, orderIndex: Number(e.target.value) })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            </div>
            <textarea required rows={2} placeholder="Short summary" value={editingService.summary ?? ''} onChange={(e) => setEditingService({ ...editingService, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={4} placeholder="Full technical description" value={editingService.description ?? ''} onChange={(e) => setEditingService({ ...editingService, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={4} placeholder="Capabilities (one per line)" value={(editingService.capabilities ?? []).join('\n')} onChange={(e) => setEditingService({ ...editingService, capabilities: e.target.value.split('\n') })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <ImageUploadField label="Service Image" value={editingService.imageUrl ?? ''} onChange={(url) => setEditingService({ ...editingService, imageUrl: url })} />
            <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
              <button type="button" onClick={() => setEditingService(null)} className="px-4 py-2 text-sm text-[#5E6670]">Cancel</button>
              <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-md">Save Service</button>
            </div>
          </form>
        </div>
      )}

      {/* News Editor Modal */}
      {editingNews && (
        <div className="fixed inset-0 z-50 bg-[#141619]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveNews} className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-md p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-lg font-bold">{editingNews.id ? 'Edit Article' : 'Add Article'}</h2>
              <button type="button" onClick={() => setEditingNews(null)}><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Headline" value={editingNews.title ?? ''} onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select value={editingNews.category ?? ALLOWED_NEWS_CATEGORIES[0]} onChange={(e) => setEditingNews({ ...editingNews, category: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white">
                {ALLOWED_NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input required placeholder="Author" value={editingNews.author ?? ''} onChange={(e) => setEditingNews({ ...editingNews, author: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input required placeholder="YYYY-MM-DD" value={editingNews.publishedAt ?? ''} onChange={(e) => setEditingNews({ ...editingNews, publishedAt: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md font-mono" />
            </div>
            <textarea required rows={2} placeholder="Short excerpt" value={editingNews.excerpt ?? ''} onChange={(e) => setEditingNews({ ...editingNews, excerpt: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={6} placeholder="Article content (separate paragraphs with a blank line)" value={editingNews.content ?? ''} onChange={(e) => setEditingNews({ ...editingNews, content: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <ImageUploadField label="Article Image" value={editingNews.imageUrl ?? ''} onChange={(url) => setEditingNews({ ...editingNews, imageUrl: url })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editingNews.published ?? true} onChange={(e) => setEditingNews({ ...editingNews, published: e.target.checked })} />
              Published
            </label>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
              <button type="button" onClick={() => setEditingNews(null)} className="px-4 py-2 text-sm text-[#5E6670]">Cancel</button>
              <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-md">Save Article</button>
            </div>
          </form>
        </div>
      )}

      {/* Job Editor Modal */}
      {editingJob && (
        <div className="fixed inset-0 z-50 bg-[#141619]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveJob} className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-md p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-lg font-bold">{editingJob.id ? 'Edit Role' : 'Add Role'}</h2>
              <button type="button" onClick={() => setEditingJob(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Job Title" value={editingJob.title ?? ''} onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input required placeholder="Department" value={editingJob.department ?? ''} onChange={(e) => setEditingJob({ ...editingJob, department: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input required placeholder="Location" value={editingJob.location ?? ''} onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <select value={editingJob.employmentType ?? 'Full-Time'} onChange={(e) => setEditingJob({ ...editingJob, employmentType: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md bg-white">
                {ALLOWED_EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input required placeholder="Experience (e.g. 5+ years)" value={editingJob.experience ?? ''} onChange={(e) => setEditingJob({ ...editingJob, experience: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
              <input placeholder="Salary Range (e.g. R680,000 – R900,000 / yr)" value={editingJob.salaryRange ?? ''} onChange={(e) => setEditingJob({ ...editingJob, salaryRange: e.target.value })} className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            </div>
            <input placeholder="Closing Date (optional, e.g. 2026-07-30)" value={editingJob.closingDate ?? ''} onChange={(e) => setEditingJob({ ...editingJob, closingDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={3} placeholder="Role summary" value={editingJob.summary ?? ''} onChange={(e) => setEditingJob({ ...editingJob, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <textarea required rows={4} placeholder="Requirements (one per line)" value={(editingJob.requirements ?? []).join('\n')} onChange={(e) => setEditingJob({ ...editingJob, requirements: e.target.value.split('\n') })} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-md" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editingJob.active ?? true} onChange={(e) => setEditingJob({ ...editingJob, active: e.target.checked })} />
              Active (visible on Careers page)
            </label>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
              <button type="button" onClick={() => setEditingJob(null)} className="px-4 py-2 text-sm text-[#5E6670]">Cancel</button>
              <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-md">Save Role</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
