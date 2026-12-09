
import { useEffect, useState, type FormEvent } from 'react'
import {
  LayoutDashboard, BriefcaseBusiness, CalendarDays,
  ChartNoAxesCombined, Settings, Bell, Search, Plus,
  MapPin, ExternalLink, Clock, CheckCircle2, TrendingUp,
  Menu, Trash2, Pencil, X, UserCircle
} from 'lucide-react'
import './App.css'

type Job = {
  id: number
  company: string
  role: string
  location: string
  status: string
  applicationDate: string
  jobUrl?: string
  notes?: string
}

type Page = 'Dashboard' | 'Applications' | 'Interviews' | 'Analytics' | 'Settings'

const API = `${import.meta.env.VITE_API_URL}/applications`

const emptyForm = {
  company: '',
  role: '',
  location: 'Hyderabad',
  status: 'APPLIED',
  applicationDate: new Date().toISOString().slice(0, 10),
  jobUrl: '',
  notes: ''
}

const statuses = [
  'APPLIED', 'ASSESSMENT', 'INTERVIEW',
  'SELECTED', 'REJECTED', 'WITHDRAWN'
]

function App() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [activePage, setActivePage] = useState<Page>('Dashboard')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState(emptyForm)

  const loadJobs = async () => {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load applications')
      setJobs(await response.json())
    } catch (error) {
      console.error(error)
      alert('Backend unavailable. Start Spring Boot on port 8081.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJobs()
  }, [])

  const openAddForm = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  const openEditForm = (job: Job) => {
    setEditingId(job.id)
    setForm({
      company: job.company,
      role: job.role,
      location: job.location,
      status: job.status,
      applicationDate: job.applicationDate,
      jobUrl: job.jobUrl || '',
      notes: job.notes || ''
    })
    setShowForm(true)
  }

  const saveJob = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const isEditing = editingId !== null
      const response = await fetch(
        isEditing ? `${API}/${editingId}` : API,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        }
      )

      if (!response.ok) {
        throw new Error('Unable to save application')
      }

      const saved: Job = await response.json()

      if (isEditing) {
        setJobs(previous =>
          previous.map(job => job.id === editingId ? saved : job)
        )
      } else {
        setJobs(previous => [...previous, saved])
      }

      setShowForm(false)
      setEditingId(null)
      setForm({ ...emptyForm })
    } catch (error) {
      console.error(error)
      alert(
        'Could not save application. Check whether your backend supports PUT updates.'
      )
    } finally {
      setSaving(false)
    }
  }

  const deleteJob = async (id: number) => {
    if (!confirm('Are you sure you want to delete this application?')) return

    try {
      const response = await fetch(`${API}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Delete failed')

      setJobs(previous => previous.filter(job => job.id !== id))
    } catch (error) {
      console.error(error)
      alert('Could not delete application.')
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      `${job.company} ${job.role}`.toLowerCase().includes(search.toLowerCase())

    return matchesSearch &&
      (filter === 'ALL' || job.status === filter)
  })

  const count = (status: string) =>
    status === 'ALL'
      ? jobs.length
      : jobs.filter(job => job.status === status).length

  const stats = [
    { label: 'Total Applications', value: jobs.length, icon: BriefcaseBusiness, color: 'purple' },
    { label: 'Applied', value: count('APPLIED'), icon: Clock, color: 'blue' },
    { label: 'Interviews', value: count('INTERVIEW'), icon: CalendarDays, color: 'orange' },
    { label: 'Offers', value: count('SELECTED'), icon: CheckCircle2, color: 'green' }
  ]

  const navigation: { label: Page; icon: typeof LayoutDashboard }[] = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Applications', icon: BriefcaseBusiness },
    { label: 'Interviews', icon: CalendarDays },
    { label: 'Analytics', icon: ChartNoAxesCombined }
  ]

  const pageDescription: Record<Page, string> = {
    Dashboard: 'Track your progress and stay ahead in your job search.',
    Applications: 'Manage and monitor all your job applications.',
    Interviews: 'Keep track of your interview opportunities.',
    Analytics: 'Understand your job search progress.',
    Settings: 'Manage your personal workspace.'
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">C</span>
          CareerTrack
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                className={`nav-link ${activePage === item.label ? 'active' : ''}`}
                onClick={() => setActivePage(item.label)}
              >
                <Icon size={19} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-link ${activePage === 'Settings' ? 'active' : ''}`}
            onClick={() => setActivePage('Settings')}
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            className="profile profile-button"
            onClick={() => {
              setActivePage('Settings')
              setProfileOpen(false)
            }}
          >
            <div className="avatar">RP</div>
            <div>
              <strong>My Workspace</strong>
              <small>Personal account</small>
            </div>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <Menu /> CareerTrack
          </div>

          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="top-actions">
            <div className="dropdown-container">
              <button
                className="icon-button"
                aria-label="Notifications"
                onClick={() => {
                  setNotificationOpen(!notificationOpen)
                  setProfileOpen(false)
                }}
              >
                <Bell size={19} />
              </button>

              {notificationOpen && (
                <div className="dropdown-card">
                  <strong>Notifications</strong>
                  <p>
                    {count('INTERVIEW') > 0
                      ? `You have ${count('INTERVIEW')} interview application(s).`
                      : 'No new notifications.'}
                  </p>
                </div>
              )}
            </div>

            <div className="dropdown-container">
              <button
                className="top-avatar"
                onClick={() => {
                  setProfileOpen(!profileOpen)
                  setNotificationOpen(false)
                }}
              >
                RP
              </button>

              {profileOpen && (
                <div className="dropdown-card profile-dropdown">
                  <strong>My Workspace</strong>
                  <p>Personal account</p>
                  <button onClick={() => {
                    setActivePage('Settings')
                    setProfileOpen(false)
                  }}>
                    <UserCircle size={16} /> Workspace settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR CAREER, ORGANIZED</p>
              <h1>{activePage}</h1>
              <p className="subtitle">{pageDescription[activePage]}</p>
            </div>

            {(activePage === 'Dashboard' || activePage === 'Applications') && (
              <button className="primary-button" onClick={openAddForm}>
                <Plus size={18} /> Add application
              </button>
            )}
          </div>

          {activePage === 'Dashboard' && (
            <>
              <StatsGrid stats={stats} />
              <ApplicationsPanel
                jobs={filteredJobs}
                total={jobs.length}
                loading={loading}
                search={search}
                setSearch={setSearch}
                filter={filter}
                setFilter={setFilter}
                deleteJob={deleteJob}
                editJob={openEditForm}
              />
            </>
          )}

          {activePage === 'Applications' && (
            <ApplicationsPanel
              jobs={filteredJobs}
              total={jobs.length}
              loading={loading}
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              deleteJob={deleteJob}
              editJob={openEditForm}
            />
          )}

          {activePage === 'Interviews' && (
            <section className="applications-panel">
              <div className="panel-heading">
                <div>
                  <h2>Interview Tracker</h2>
                  <p>Monitor your interview opportunities.</p>
                </div>
                <span className="record-count">{count('INTERVIEW')} interviews</span>
              </div>

              {loading ? (
                <p className="empty-state">Loading interviews...</p>
              ) : jobs.filter(job => job.status === 'INTERVIEW').length === 0 ? (
                <div className="empty-state">
                  No interviews yet. Edit an application and change its status to Interview.
                </div>
              ) : (
                <div className="interview-list">
                  {jobs.filter(job => job.status === 'INTERVIEW').map(job => (
                    <div className="interview-item" key={job.id}>
                      <div className="interview-icon"><CalendarDays /></div>
                      <div className="interview-info">
                        <strong>{job.company}</strong>
                        <p>{job.role} · {job.location}</p>
                        <small>Applied on {job.applicationDate}</small>
                      </div>
                      <button className="edit-button" onClick={() => openEditForm(job)}>
                        <Pencil size={16} /> Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activePage === 'Analytics' && (
            <section className="applications-panel">
              <div className="panel-heading">
                <div>
                  <h2>Career Analytics</h2>
                  <p>Your job search performance overview.</p>
                </div>
              </div>

              <StatsGrid stats={stats} />

              <div className="analytics-details">
                <h3>Application status breakdown</h3>
                {statuses.map(status => (
                  <div className="analytics-row" key={status}>
                    <strong>{status.charAt(0) + status.slice(1).toLowerCase()}</strong>
                    <span>{count(status)}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activePage === 'Settings' && (
            <section className="applications-panel">
              <div className="panel-heading">
                <div>
                  <h2>Workspace Settings</h2>
                  <p>Manage your CareerTrack workspace.</p>
                </div>
              </div>

              <div className="settings-details">
                <div><strong>Workspace name</strong><p>My Workspace</p></div>
                <div><strong>Account type</strong><p>Personal account</p></div>
                <div><strong>Application records</strong><p>{jobs.length} saved applications</p></div>
                <div><strong>Application status</strong><p>Connected to Spring Boot and MySQL</p></div>
              </div>
            </section>
          )}

          <footer>
            © 2026 CareerTrack · Built to organize your next opportunity.
          </footer>
        </section>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="application-form" onSubmit={saveJob} onClick={e => e.stopPropagation()}>
            <div className="form-heading">
              <div>
                <h2>{editingId !== null ? 'Edit application' : 'New application'}</h2>
                <p>{editingId !== null ? 'Update your job application details.' : 'Add a job opportunity to your tracker.'}</p>
              </div>
              <button type="button" className="icon-button" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <label>Company name
              <input required value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="e.g. Google" />
            </label>

            <label>Job role
              <input required value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="e.g. Java Developer" />
            </label>

            <label>Location
              <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            </label>

            <div className="form-row">
              <label>Status
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </label>

              <label>Application date
                <input type="date" required value={form.applicationDate} onChange={e => setForm({ ...form, applicationDate: e.target.value })} />
              </label>
            </div>

            <label>Job URL
              <input type="url" value={form.jobUrl} onChange={e => setForm({ ...form, jobUrl: e.target.value })} placeholder="https://..." />
            </label>

            <label>Notes
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Any additional details..." />
            </label>

            <button className="primary-button submit-button" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId !== null ? 'Save changes' : 'Add application'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

type Stat = {
  label: string
  value: number
  icon: typeof BriefcaseBusiness
  color: string
}

function StatsGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="stats-grid">
      {stats.map(stat => {
        const Icon = stat.icon
        return (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}><Icon size={21} /></div>
            <p>{stat.label}</p>
            <h2>{stat.value}</h2>
            <small><TrendingUp size={13} /> Live application data</small>
          </div>
        )
      })}
    </div>
  )
}

type ApplicationsPanelProps = {
  jobs: Job[]
  total: number
  loading: boolean
  search: string
  setSearch: (value: string) => void
  filter: string
  setFilter: (value: string) => void
  deleteJob: (id: number) => void
  editJob: (job: Job) => void
}

function ApplicationsPanel({
  jobs, total, loading, search, setSearch,
  filter, setFilter, deleteJob, editJob
}: ApplicationsPanelProps) {
  return (
    <section className="applications-panel">
      <div className="panel-heading">
        <div>
          <h2>Recent applications</h2>
          <p>Manage and monitor your opportunities.</p>
        </div>
        <span className="record-count">{total} records</span>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search company or role..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="ALL">All statuses</option>
          {statuses.map(status => (
            <option key={status} value={status}>
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>COMPANY & ROLE</th>
              <th>LOCATION</th>
              <th>APPLIED ON</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="empty-state">Loading applications...</td></tr>
            ) : jobs.length === 0 ? (
              <tr><td colSpan={5} className="empty-state">No applications found.</td></tr>
            ) : jobs.map(job => (
              <tr key={job.id}>
                <td><strong>{job.company}</strong><small>{job.role}</small></td>
                <td><MapPin size={14} className="inline-icon" />{job.location}</td>
                <td>{job.applicationDate}</td>
                <td><span className={`status ${job.status.toLowerCase()}`}>{job.status}</span></td>
                <td className="action-cell">
                  {job.jobUrl && (
                    <a className="action-link" href={job.jobUrl} target="_blank" rel="noreferrer" aria-label="Open job link">
                      <ExternalLink size={16} />
                    </a>
                  )}
                  <button className="edit-button" onClick={() => editJob(job)} aria-label="Edit application">
                    <Pencil size={16} />
                  </button>
                  <button className="delete-button" onClick={() => deleteJob(job.id)} aria-label="Delete application">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default App
