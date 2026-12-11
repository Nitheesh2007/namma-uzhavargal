import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabase';
import { getDistrictLabel } from '../utils/districts';
import {
  exportRegistrationsToCsv,
  formatDateForDisplay,
  formatTimeForDisplay,
  toLocalDateKey,
} from '../utils/formatters';

const PAGE_SIZE = 10;

export default function AdminDashboard() {
  const { user, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Filter, search, sort & pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  // Delete confirmation modal state
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRegistrations = useCallback(async ({ silent = false } = {}) => {
    if (!supabase) return;
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('farmer_registrations')
        .select('id, full_name, mobile_number, district, created_at')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setRegistrations(data || []);
    } catch (err) {
      console.error('Error loading registrations:', err);
      setError(t.adminDashboard.table.errorTitle);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t.adminDashboard.table.errorTitle]);

  useEffect(() => {
    fetchRegistrations();

    if (!supabase) return undefined;

    // Subscribe to real-time changes in farmer_registrations
    const channel = supabase
      .channel('admin-farmer-registrations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'farmer_registrations' },
        () => {
          fetchRegistrations({ silent: true });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRegistrations]);

  // Real statistics computed directly from Supabase records
  const stats = useMemo(() => {
    const now = new Date();
    const todayKey = toLocalDateKey(now);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let todayCount = 0;
    let monthCount = 0;
    const districtCounts = new Map();

    for (const row of registrations) {
      const createdDate = new Date(row.created_at);
      if (!Number.isNaN(createdDate.getTime())) {
        if (toLocalDateKey(createdDate) === todayKey) {
          todayCount += 1;
        }
        if (
          createdDate.getMonth() === currentMonth &&
          createdDate.getFullYear() === currentYear
        ) {
          monthCount += 1;
        }
      }

      const districtName = (row.district || '').trim();
      if (districtName) {
        districtCounts.set(districtName, (districtCounts.get(districtName) || 0) + 1);
      }
    }

    const districtSummary = Array.from(districtCounts.entries())
      .map(([district, count]) => ({ district, count }))
      .sort((a, b) => b.count - a.count || a.district.localeCompare(b.district));

    return {
      total: registrations.length,
      today: todayCount,
      month: monthCount,
      totalDistricts: districtCounts.size,
      districtSummary,
    };
  }, [registrations]);

  const availableDistricts = useMemo(
    () => stats.districtSummary.map((d) => d.district).sort((a, b) => a.localeCompare(b)),
    [stats.districtSummary]
  );

  // Filtered and sorted records
  const filteredRegistrations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = registrations.filter((row) => {
      if (query) {
        const nameMatch = (row.full_name || '').toLowerCase().includes(query);
        const mobileMatch = (row.mobile_number || '').toLowerCase().includes(query);
        if (!nameMatch && !mobileMatch) return false;
      }

      if (districtFilter && row.district !== districtFilter) {
        return false;
      }

      if (dateFilter && toLocalDateKey(row.created_at) !== dateFilter) {
        return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === 'oldest' ? timeA - timeB : timeB - timeA;
    });

    return filtered;
  }, [registrations, searchQuery, districtFilter, dateFilter, sortOrder]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, districtFilter, dateFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredRegistrations.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRegistrations.slice(start, start + PAGE_SIZE);
  }, [filteredRegistrations, safePage]);

  const hasActiveFilters = Boolean(searchQuery || districtFilter || dateFilter || sortOrder !== 'newest');

  const handleResetFilters = () => {
    setSearchQuery('');
    setDistrictFilter('');
    setDateFilter('');
    setSortOrder('newest');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const dateSuffix = toLocalDateKey(new Date());
    exportRegistrationsToCsv(
      filteredRegistrations,
      `namma-uzhavargal-registrations-${dateSuffix}.csv`
    );
  };

  const handleDeleteRecord = async () => {
    if (!pendingDelete || !supabase) return;
    setDeleting(true);
    try {
      const { error: deleteError } = await supabase
        .from('farmer_registrations')
        .delete()
        .eq('id', pendingDelete.id);

      if (deleteError) {
        throw deleteError;
      }

      setRegistrations((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      console.error('Delete registration failed:', err);
      setError(t.adminDashboard.table.errorTitle);
    } finally {
      setDeleting(false);
    }
  };

  const maxDistrictCount = stats.districtSummary[0]?.count || 1;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <div className="hidden border-l border-slate-200 pl-4 md:block">
              <p className="text-xs font-medium text-slate-500">
                {t.adminDashboard.signedInAs}
              </p>
              <p className="text-xs font-bold text-slate-800">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Switch */}
            <div
              className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/70 p-0.5"
              role="group"
              aria-label={t.nav.languageLabel}
            >
              <span className="hidden pl-2 pr-1 text-emerald-700 sm:inline" aria-hidden="true">
                <Globe className="h-3.5 w-3.5" />
              </span>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  language === 'ta'
                    ? 'bg-emerald-800 text-white'
                    : 'text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                தமிழ்
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  language === 'en'
                    ? 'bg-emerald-800 text-white'
                    : 'text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                English
              </button>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t.adminDashboard.viewPublicSite}</span>
            </Link>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.adminDashboard.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* Page Heading + Action Buttons */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {t.adminDashboard.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{t.adminDashboard.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchRegistrations({ silent: true })}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 shadow-xs transition-colors hover:bg-emerald-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>
                {refreshing ? t.adminDashboard.refreshing : t.adminDashboard.refresh}
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRegistrations.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>{t.adminDashboard.exportCsv}</span>
            </button>
          </div>
        </div>

        {/* Overview Stat Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Statistics">
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                {t.adminDashboard.stats.totalRegistrations}
              </p>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{stats.total}</p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                {t.adminDashboard.stats.todayRegistrations}
              </p>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Calendar className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{stats.today}</p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                {t.adminDashboard.stats.monthRegistrations}
              </p>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CalendarDays className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{stats.month}</p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                {t.adminDashboard.stats.totalDistricts}
              </p>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <MapPin className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{stats.totalDistricts}</p>
          </div>
        </section>

        {/* Main Content Grid: Registrations Table + District Summary */}
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          {/* Table & Filter Panel */}
          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {/* Search & Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* Search */}
                <div className="relative sm:col-span-2 lg:col-span-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.adminDashboard.filters.searchPlaceholder}
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* District Filter */}
                <select
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  aria-label={t.adminDashboard.filters.allDistricts}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">{t.adminDashboard.filters.allDistricts}</option>
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>
                      {getDistrictLabel(dist, language)}
                    </option>
                  ))}
                </select>

                {/* Date Filter */}
                <div className="relative">
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    aria-label={t.adminDashboard.filters.dateLabel}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                  {dateFilter && (
                    <button
                      type="button"
                      onClick={() => setDateFilter('')}
                      title={t.adminDashboard.filters.clearDate}
                      className="absolute right-8 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Sort Order */}
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  aria-label={t.adminDashboard.filters.sortLabel}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="newest">{t.adminDashboard.filters.newestFirst}</option>
                  <option value="oldest">{t.adminDashboard.filters.oldestFirst}</option>
                </select>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <p>
                  {t.adminDashboard.filters.showingCount}{' '}
                  <span className="font-bold text-slate-900">
                    {filteredRegistrations.length}
                  </span>{' '}
                  {t.adminDashboard.filters.ofTotal}{' '}
                  <span className="font-bold text-slate-900">{registrations.length}</span>
                </p>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="font-semibold text-emerald-800 hover:text-emerald-950"
                  >
                    {t.adminDashboard.filters.resetFilters}
                  </button>
                )}
              </div>
            </div>

            {/* Registrations Table / States */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                  <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
                  <p className="mt-3 text-sm font-medium">{t.adminDashboard.table.loading}</p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                  <AlertCircle className="h-8 w-8 text-red-500" />
                  <p className="mt-3 text-sm font-semibold text-slate-900">{error}</p>
                  <button
                    type="button"
                    onClick={() => fetchRegistrations()}
                    className="mt-4 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                  >
                    {t.adminDashboard.table.retry}
                  </button>
                </div>
              ) : paginatedRows.length === 0 ? (
                <div className="px-4 py-16 text-center">
                  <Users className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="mt-3 text-base font-bold text-slate-800">
                    {t.adminDashboard.table.emptyTitle}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {t.adminDashboard.table.emptySubtitle}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop / Tablet Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-emerald-50/60 text-xs font-bold tracking-wide text-emerald-950 uppercase">
                          <th className="px-4 py-3.5">{t.adminDashboard.table.serial}</th>
                          <th className="px-4 py-3.5">{t.adminDashboard.table.fullName}</th>
                          <th className="px-4 py-3.5">{t.adminDashboard.table.mobileNumber}</th>
                          <th className="px-4 py-3.5">{t.adminDashboard.table.district}</th>
                          <th className="px-4 py-3.5">{t.adminDashboard.table.date}</th>
                          <th className="px-4 py-3.5">{t.adminDashboard.table.time}</th>
                          <th className="px-4 py-3.5 text-right">{t.adminDashboard.table.actions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paginatedRows.map((row, idx) => {
                          const serialNo = (safePage - 1) * PAGE_SIZE + idx + 1;
                          return (
                            <tr key={row.id} className="transition-colors hover:bg-emerald-50/30">
                              <td className="px-4 py-3.5 font-semibold text-slate-500">
                                {serialNo}
                              </td>
                              <td className="px-4 py-3.5 font-semibold text-slate-900">
                                {row.full_name}
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700">
                                {row.mobile_number}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                  {getDistrictLabel(row.district, language)}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                                {formatDateForDisplay(row.created_at, language)}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                                {formatTimeForDisplay(row.created_at, language)}
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => setPendingDelete(row)}
                                  title={t.adminDashboard.table.delete}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span className="sr-only">{t.adminDashboard.table.delete}</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="divide-y divide-slate-100 md:hidden">
                    {paginatedRows.map((row, idx) => {
                      const serialNo = (safePage - 1) * PAGE_SIZE + idx + 1;
                      return (
                        <div key={row.id} className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-slate-400">#{serialNo}</span>
                              <h3 className="text-sm font-bold text-slate-900">{row.full_name}</h3>
                              <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-800">
                                {row.mobile_number}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(row)}
                              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                              aria-label={t.adminDashboard.table.delete}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
                              {getDistrictLabel(row.district, language)}
                            </span>
                          </div>

                          <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                            <span>{formatDateForDisplay(row.created_at, language)}</span>
                            <span>•</span>
                            <span>{formatTimeForDisplay(row.created_at, language)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3.5">
                      <p className="text-xs font-medium text-slate-600">
                        {t.adminDashboard.pagination.page} {safePage}{' '}
                        {t.adminDashboard.pagination.of} {totalPages}
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={safePage <= 1}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>{t.adminDashboard.pagination.previous}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={safePage >= totalPages}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span>{t.adminDashboard.pagination.next}</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* District-Wise Summary Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                {t.adminDashboard.districtSummary.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {t.adminDashboard.districtSummary.subtitle}
              </p>

              {stats.districtSummary.length === 0 ? (
                <p className="mt-6 text-center text-xs text-slate-500">
                  {t.adminDashboard.districtSummary.empty}
                </p>
              ) : (
                <ul className="mt-5 max-h-[460px] space-y-3.5 overflow-y-auto pr-1">
                  {stats.districtSummary.map((item) => {
                    const widthPct = Math.max(8, Math.round((item.count / maxDistrictCount) * 100));
                    const isSelected = districtFilter === item.district;
                    return (
                      <li key={item.district}>
                        <button
                          type="button"
                          onClick={() =>
                            setDistrictFilter((prev) =>
                              prev === item.district ? '' : item.district
                            )
                          }
                          className={`w-full rounded-xl p-2 text-left transition-colors ${
                            isSelected
                              ? 'bg-emerald-50 ring-1 ring-emerald-300'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="truncate text-slate-800">
                              {getDistrictLabel(item.district, language)}
                            </span>
                            <span className="ml-2 shrink-0 text-emerald-800">
                              {item.count}
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                            <div
                              className="h-full rounded-full bg-emerald-700 transition-all"
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 id="delete-modal-title" className="text-lg font-bold text-slate-900">
              {t.adminDashboard.table.deleteConfirmTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t.adminDashboard.table.deleteConfirmMessage}
            </p>
            <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
              <p className="font-bold text-slate-900">{pendingDelete.full_name}</p>
              <p className="text-slate-600">{pendingDelete.mobile_number}</p>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.adminDashboard.table.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteRecord}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{t.adminDashboard.table.confirmDelete}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
