import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CalendarDays,
  ExternalLink,
  Landmark,
  MapPin,
  MessageCircle,
  Newspaper,
  Sprout,
  UserPlus,
  Users,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { handleStorageImageError } from '../utils/storage';

const SECTION_COPY = {
  en: {
    emptyMessage: 'Stay tuned for upcoming updates...',
    updatesKicker: 'NEWS & ANNOUNCEMENTS',
    updatesTitle: 'Agriculture Updates',
    updatesSubtitle: 'Latest farming tips, agricultural news, and important community announcements.',
    publishedOn: 'Published on',
    schemesKicker: 'FARMER SUPPORT',
    schemesTitle: 'Government Schemes',
    schemesSubtitle:
      'Central and Tamil Nadu Government agricultural schemes, subsidies, and financial assistance.',
    eligibility: 'Eligibility',
    benefits: 'Benefits',
    officialLink: 'Visit Official Website',
    schemeCategories: {
      central: 'Central Govt',
      state: 'Tamil Nadu Govt',
      welfare: 'Farmer Welfare',
      subsidy: 'Subsidy',
      financial: 'Financial Support',
    },
    eventsKicker: 'COMMUNITY GATHERINGS',
    eventsTitle: 'Events & Activities',
    eventsSubtitle:
      'Upcoming farmer meetings, awareness drives, training workshops, and completed community events.',
    allEvents: 'All Events',
    upcoming: 'Upcoming',
    completed: 'Completed',
    communityTabs: {
      events: 'Events & Training',
      stories: 'Farmer Success Stories',
      discussions: 'Discussions & Participation',
    },
    storiesEmpty: 'Verified farmer success stories will appear here once published by administrators.',
    discussionsEmpty: 'Community discussion announcements will appear here once published.',
    participationTitle: 'How Farmers & Well-Wishers Can Participate',
    participationDesc:
      'Register your district & village below to receive training alerts, connect with district coordinators, and contribute verified local farming insights.',
    participationCta: 'Join Namma Uzhavargal Community',
  },
  ta: {
    emptyMessage: 'வரவிருக்கும் புதிய தகவல்களுக்கு காத்திருங்கள்...',
    updatesKicker: 'செய்திகள் & அறிவிப்புகள்',
    updatesTitle: 'வேளாண்மைத் தகவல்கள்',
    updatesSubtitle:
      'புதிய வேளாண் செய்திகள், சாகுபடி குறிப்புகள் மற்றும் முக்கிய அறிவிப்புகள்.',
    publishedOn: 'வெளியிட்ட தேதி',
    schemesKicker: 'விவசாயிகள் நலன்',
    schemesTitle: 'அரசு நலத்திட்டங்கள்',
    schemesSubtitle:
      'மத்திய மற்றும் தமிழ்நாடு அரசு வேளாண் திட்டங்கள், மானியங்கள் மற்றும் நிதியுதவி விவரங்கள்.',
    eligibility: 'தகுதி',
    benefits: 'நன்மைகள்',
    officialLink: 'அதிகாரப்பூர்வ இணையதளம்',
    schemeCategories: {
      central: 'மத்திய அரசு',
      state: 'தமிழ்நாடு அரசு',
      welfare: 'விவசாயி நலன்',
      subsidy: 'மானியம்',
      financial: 'நிதியுதவி',
    },
    eventsKicker: 'சமூக நிகழ்வுகள்',
    eventsTitle: 'சமூகம், நிகழ்வுகள் & பயிற்சிகள்',
    eventsSubtitle:
      'வரவிருக்கும் உழவர் கூட்டங்கள், பயிற்சி அறிவிப்புகள், வெற்றிக் கதைகள் மற்றும் சமூகப் பங்கேற்பு தகவல்கள்.',
    allEvents: 'அனைத்து நிகழ்வுகள்',
    upcoming: 'வரவிருப்பவை',
    completed: 'நிறைவடைந்தவை',
    communityTabs: {
      events: 'நிகழ்வுகள் & பயிற்சிகள்',
      stories: 'உழவர் வெற்றிக் கதைகள்',
      discussions: 'கலந்துரையாடல் & பங்கேற்பு',
    },
    storiesEmpty: 'நிர்வாகத்தால் வெளியிடப்படும் சரிபார்க்கப்பட்ட உழவர் வெற்றிக் கதைகள் இங்கே காட்டப்படும்.',
    discussionsEmpty: 'சமூகக் கலந்துரையாடல் அறிவிப்புகள் வெளியிடப்பட்டதும் இங்கே தோன்றும்.',
    participationTitle: 'நம்ம உழவர்கள் சமூகத்தில் பங்கேற்பது எப்படி?',
    participationDesc:
      'உங்கள் மாவட்டம் மற்றும் கிராமத்தைப் பதிவு செய்து பயிற்சி அறிவிப்புகள், மாவட்ட ஒருங்கிணைப்பு மற்றும் விவசாயக் கலந்துரையாடல்களில் இணையலாம்.',
    participationCta: 'இப்போதே சமூகத்தில் இணையுங்கள்',
  },
};

function formatDate(dateStr, lang) {
  if (!dateStr) return '';
  try {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString(
      lang === 'ta' ? 'ta-IN' : 'en-IN',
      { day: '2-digit', month: 'short', year: 'numeric' }
    );
  } catch {
    return dateStr;
  }
}

function EmptyState({ icon: Icon, message }) {
  return (
    <div className="module-empty-card">
      <span className="module-empty-icon" aria-hidden="true">
        <Icon size={26} />
      </span>
      <p>{message}</p>
    </div>
  );
}

export default function CommunitySections({ lang = 'ta' }) {
  const t = SECTION_COPY[lang] || SECTION_COPY.ta;
  const [updates, setUpdates] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [events, setEvents] = useState([]);
  const [stories, setStories] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [communityTab, setCommunityTab] = useState('events');
  const [eventFilter, setEventFilter] = useState('all');

  async function loadPublicModules() {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const [updatesRes, schemesRes, eventsRes, storiesRes, discussionsRes] = await Promise.all([
        supabase
          .from('agriculture_updates')
          .select(
            'id, title, description, published_date, image_url, status, is_published, created_at, updated_at'
          )
          .eq('status', 'published')
          .eq('is_published', true)
          .order('published_date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('government_schemes')
          .select(
            'id, scheme_name, category, description, eligibility, benefits, official_link, image_url, created_at'
          )
          .eq('status', 'published')
          .order('created_at', { ascending: false }),
        supabase
          .from('community_events')
          .select(
            'id, event_name, event_date, location, description, image_url, event_status, created_at'
          )
          .eq('status', 'published')
          .order('event_date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('community_stories')
          .select('*')
          .eq('is_published', true)
          .order('published_date', { ascending: false })
          .then((res) => res, () => ({ data: null, error: true })),
        supabase
          .from('community_discussions')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .then((res) => res, () => ({ data: null, error: true })),
      ]);

      setUpdates(!updatesRes.error && Array.isArray(updatesRes.data) ? updatesRes.data : []);
      setSchemes(!schemesRes.error && Array.isArray(schemesRes.data) ? schemesRes.data : []);
      setEvents(!eventsRes.error && Array.isArray(eventsRes.data) ? eventsRes.data : []);
      setStories(!storiesRes?.error && Array.isArray(storiesRes?.data) ? storiesRes.data : []);
      setDiscussions(
        !discussionsRes?.error && Array.isArray(discussionsRes?.data) ? discussionsRes.data : []
      );
    } catch {
      // Never expose database errors to public visitors; show clean empty state
    }
  }

  useEffect(() => {
    loadPublicModules();
    function handleRefresh() {
      if (document.visibilityState !== 'hidden') {
        loadPublicModules();
      }
    }
    window.addEventListener('focus', handleRefresh);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      window.removeEventListener('focus', handleRefresh);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, []);

  const visibleEvents = useMemo(() => {
    if (eventFilter === 'all') return events;
    return events.filter((ev) => ev.event_status === eventFilter);
  }, [events, eventFilter]);

  return (
    <>
      {/* Module 1: Agriculture Updates */}
      <section className="community-section section alt-surface" id="updates">
        <div className="community-container">
          <div className="community-head">
            <div className="section-kicker">{t.updatesKicker}</div>
            <h2>{t.updatesTitle}</h2>
            <p className="section-intro">{t.updatesSubtitle}</p>
          </div>

          {updates.length === 0 ? (
            <EmptyState icon={Newspaper} message={t.emptyMessage} />
          ) : (
            <div className="community-grid">
              {updates.map((item) => (
                <article key={item.id} className="community-card">
                  {item.image_url && (
                    <div className="community-card-media">
                      <img src={item.image_url} alt={item.title} loading="lazy" onError={handleStorageImageError} />
                    </div>
                  )}
                  <div className="community-card-body">
                    <div className="community-card-meta">
                      <span className="community-date-pill">
                        <Calendar size={13} />
                        {t.publishedOn}: {formatDate(item.published_date, lang)}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="community-card-text">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Module 2: Government Schemes */}
      <section className="community-section section" id="schemes">
        <div className="community-container">
          <div className="community-head">
            <div className="section-kicker">{t.schemesKicker}</div>
            <h2>{t.schemesTitle}</h2>
            <p className="section-intro">{t.schemesSubtitle}</p>
          </div>

          {schemes.length === 0 ? (
            <EmptyState icon={Landmark} message={t.emptyMessage} />
          ) : (
            <div className="community-grid">
              {schemes.map((item) => (
                <article key={item.id} className="community-card">
                  {item.image_url && (
                    <div className="community-card-media">
                      <img src={item.image_url} alt={item.scheme_name} loading="lazy" onError={handleStorageImageError} />
                    </div>
                  )}
                  <div className="community-card-body">
                    <div className="community-card-meta">
                      <span className="agri-badge">
                        {t.schemeCategories[item.category] || item.category}
                      </span>
                    </div>
                    <h3>{item.scheme_name}</h3>
                    <p className="community-card-text">{item.description}</p>
                    <div className="scheme-details">
                      <div>
                        <strong>{t.eligibility}:</strong> {item.eligibility}
                      </div>
                      <div>
                        <strong>{t.benefits}:</strong> {item.benefits}
                      </div>
                    </div>
                    {item.official_link && (
                      <a
                        className="button secondary scheme-link-btn"
                        href={item.official_link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.officialLink}
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Module 3: Events, Success Stories & Community Participation */}
      <section className="community-section section alt-surface" id="events">
        <div className="community-container" id="community">
          <div className="community-head">
            <div className="section-kicker">{t.eventsKicker}</div>
            <h2>{t.eventsTitle}</h2>
            <p className="section-intro">{t.eventsSubtitle}</p>
          </div>

          <div className="nu-filter-pills" role="tablist">
            {[
              { id: 'events', label: t.communityTabs.events, icon: CalendarDays },
              { id: 'stories', label: t.communityTabs.stories, icon: Award },
              { id: 'discussions', label: t.communityTabs.discussions, icon: MessageCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={communityTab === tab.id}
                  className={communityTab === tab.id ? 'nu-filter-pill active' : 'nu-filter-pill'}
                  onClick={() => setCommunityTab(tab.id)}
                >
                  <Icon size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {communityTab === 'events' ? (
            events.length === 0 ? (
              <EmptyState icon={CalendarDays} message={t.emptyMessage} />
            ) : (
              <>
                <div className="events-filter-bar">
                  {['all', 'upcoming', 'completed'].map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      className={`season-pill ${eventFilter === filterKey ? 'active' : ''}`}
                      onClick={() => setEventFilter(filterKey)}
                    >
                      {filterKey === 'all'
                        ? t.allEvents
                        : filterKey === 'upcoming'
                          ? t.upcoming
                          : t.completed}
                    </button>
                  ))}
                </div>
                {visibleEvents.length === 0 ? (
                  <EmptyState icon={CalendarDays} message={t.emptyMessage} />
                ) : (
                  <div className="community-grid">
                    {visibleEvents.map((ev) => (
                      <article key={ev.id} className="community-card">
                        {ev.image_url && (
                          <div className="community-card-media">
                            <img src={ev.image_url} alt={ev.event_name} loading="lazy" onError={handleStorageImageError} />
                          </div>
                        )}
                        <div className="community-card-body">
                          <div className="community-card-meta">
                            <span
                              className={`event-status-badge ${
                                ev.event_status === 'completed' ? 'completed' : 'upcoming'
                              }`}
                            >
                              {ev.event_status === 'completed' ? t.completed : t.upcoming}
                            </span>
                            <span className="community-date-pill">
                              <Calendar size={13} />
                              {formatDate(ev.event_date, lang)}
                            </span>
                          </div>
                          <h3>{ev.event_name}</h3>
                          <div className="event-location-line">
                            <MapPin size={14} />
                            <span>{ev.location}</span>
                          </div>
                          <p className="community-card-text">{ev.description}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )
          ) : communityTab === 'stories' ? (
            stories.length === 0 ? (
              <EmptyState icon={Award} message={t.storiesEmpty} />
            ) : (
              <div className="community-grid">
                {stories.map((story) => (
                  <article key={story.id} className="community-card">
                    {story.image_url && (
                      <div className="community-card-media">
                        <img src={story.image_url} alt={story.title} loading="lazy" onError={handleStorageImageError} />
                      </div>
                    )}
                    <div className="community-card-body">
                      <div className="community-card-meta">
                        <span className="agri-badge">
                          <Sprout size={12} /> {story.district}
                        </span>
                        {story.published_date && (
                          <span className="community-date-pill">
                            {formatDate(story.published_date, lang)}
                          </span>
                        )}
                      </div>
                      <h3>{story.title}</h3>
                      <div className="event-location-line">
                        <Users size={14} />
                        <span>{story.farmer_name}</span>
                      </div>
                      <p className="community-card-text">{story.story_summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div style={{ display: 'grid', gap: 20 }}>
              {discussions.length === 0 ? (
                <EmptyState icon={MessageCircle} message={t.discussionsEmpty} />
              ) : (
                <div className="community-grid">
                  {discussions.map((post) => (
                    <article key={post.id} className="community-card">
                      <div className="community-card-body">
                        <div className="community-card-meta">
                          <span className="agri-badge">{post.topic_category || 'Discussion'}</span>
                          {post.district && (
                            <span className="community-date-pill">
                              <MapPin size={12} /> {post.district}
                            </span>
                          )}
                        </div>
                        <h3>{post.title}</h3>
                        <p className="community-card-text">{post.content}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="nu-participation-card">
                <div>
                  <h3>{t.participationTitle}</h3>
                  <p>{t.participationDesc}</p>
                </div>
                <a href="#join" className="nu-btn-apply-sm">
                  <UserPlus size={15} />
                  <span>{t.participationCta}</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
