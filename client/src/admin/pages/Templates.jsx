
import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const initialForm = {
    templateId: '',
    title: '',
    category: 'Birthday',
    description: '',
    price: '',
    thumbnail: '',
    previewPath: '',
    isActive: true,
    sortOrder: 0,
    occasion: {
        title: '',
        description: '',
        icon: '🎁',
        showDate: true,
    },
}

function Templates() {
    const [templates, setTemplates] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('')
    const [activeFilter, setActiveFilter] = useState('')
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState({
        totalTemplates: 0,
        totalPages: 1,
        currentPage: 1,
    })

    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState(initialForm)
    const [saving, setSaving] = useState(false)
    const [actionError, setActionError] = useState('')

    const fetchTemplates = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const params = { page, limit: 10 }

            if (search.trim()) params.search = search.trim()
            if (category) params.category = category
            if (activeFilter !== '') params.isActive = activeFilter

            const { data } = await api.get('/api/admin/templates', { params })

            if (!data.success) {
                throw new Error('Unable to fetch templates.')
            }

            setTemplates(data.templates || [])
            setPagination(
                data.pagination || {
                    totalTemplates: 0,
                    totalPages: 1,
                    currentPage: page,
                }
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load templates. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }, [page, search, category, activeFilter])

    useEffect(() => {
        fetchTemplates()
    }, [fetchTemplates])

    const updateField = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    const updateOccasion = (field, value) => {
        setForm((prev) => ({
            ...prev,
            occasion: {
                ...prev.occasion,
                [field]: value,
            },
        }))
    }

    const openCreateForm = () => {
        setEditingId(null)
        setForm(initialForm)
        setActionError('')
        setShowForm(true)
    }

    const openEditForm = (template) => {
        setEditingId(template._id)
        setActionError('')

        setForm({
            templateId: template.templateId || '',
            title: template.title || '',
            category: template.category || 'Birthday',
            description: template.description || '',
            price: template.price ?? '',
            thumbnail: template.thumbnail || '',
            previewPath: template.previewPath || '',
            isActive: template.isActive ?? true,
            sortOrder: template.sortOrder ?? 0,
            occasion: {
                title: template.occasion?.title || '',
                description: template.occasion?.description || '',
                icon: template.occasion?.icon || '🎁',
                showDate: template.occasion?.showDate ?? true,
            },
        })

        setShowForm(true)
    }

    const handleSearch = (e) => {
        e.preventDefault()
        setPage(1)
        setSearch(searchInput.trim())
    }


   
const handleSave = async (e) => {
    e.preventDefault()

    try {
        setSaving(true)
        setActionError('')

        const payload = {
            title: form.title.trim(),
            category: form.category.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            thumbnail: form.thumbnail.trim(),
            previewPath: form.previewPath.trim(),
            isActive: form.isActive,
            sortOrder: Number(form.sortOrder),
            occasion: form.occasion,
        }

        if (editingId) {
            // Update: templateId intentionally excluded
            await api.put(
                `/api/admin/templates/${editingId}`,
                payload
            )
        } else {
            // Create: templateId required
            await api.post('/api/admin/templates', {
                ...payload,
                templateId: form.templateId.trim(),
            })
        }

        setShowForm(false)
        setForm(initialForm)
        setEditingId(null)

        await fetchTemplates()
    } catch (err) {
        setActionError(
            err.response?.data?.message ||
            'Unable to save template. Please try again.'
        )
    } finally {
        setSaving(false)
    }
}


    const handleDelete = async (template) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${template.title}"?`
        )

        if (!confirmed) return

        try {
            setError('')
            await api.delete(`/api/admin/templates/${template._id}`)
            await fetchTemplates()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete template.'
            )
        }
    }

    const handleClear = () => {
        setSearchInput('')
        setSearch('')
        setCategory('')
        setActiveFilter('')
        setPage(1)
    }

    return (
        <div className="space-y-7">

            {/* Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-widest text-primary">
                        MANAGEMENT
                    </p>
                    <h1 className="mt-2 text-2xl font-bold text-secondary sm:text-3xl">
                        Templates
                    </h1>
                    <p className="mt-2 text-sm text-muted-text">
                        Create and manage your digital gift templates.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateForm}
                    className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                    + Add Template
                </button>
            </div>

            {/* Search and filters */}
            <section className="rounded-2xl border border-border bg-surface p-5">
                <form onSubmit={handleSearch} className="space-y-3">
                    <input
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search template ID, title or description..."
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none placeholder:text-muted-text focus:border-primary"
                    />

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <select
                            value={category}
                            onChange={(e) => {
                                setCategory(e.target.value)
                                setPage(1)
                            }}
                            className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none"
                        >
                            <option value="">All Categories</option>
                            <option value="Birthday">Birthday</option>
                            <option value="Anniversary">Anniversary</option>
                            <option value="Love">Love</option>
                            <option value="Other">Other</option>
                        </select>

                        <select
                            value={activeFilter}
                            onChange={(e) => {
                                setActiveFilter(e.target.value)
                                setPage(1)
                            }}
                            className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none"
                        >
                            <option value="">All Templates</option>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>

                        <button
                            type="submit"
                            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                        >
                            Search
                        </button>

                        {(search || category || activeFilter !== '') && (
                            <button
                                type="button"
                                onClick={handleClear}
                                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-text hover:bg-background"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </form>
            </section>

            {/* Create / Edit form */}
            {showForm && (
                <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-secondary">
                                {editingId ? 'Edit Template' : 'Create New Template'}
                            </h2>
                            <p className="mt-1 text-xs text-muted-text">
                                Enter the template information below.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="rounded-lg border border-border px-3 py-2 text-sm text-muted-text hover:bg-background"
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Template ID
                                </label>
                                <input
                                    required
                                    disabled={Boolean(editingId)}
                                    maxLength={100}
                                    value={form.templateId}
                                    onChange={(e) => updateField('templateId', e.target.value)}
                                    placeholder="birthday-premium-01"
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-60"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Template Title
                                </label>
                                <input
                                    required
                                    maxLength={100}
                                    value={form.title}
                                    onChange={(e) => updateField('title', e.target.value)}
                                    placeholder="Birthday Premium"
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Category
                                </label>
                                <input
                                    required
                                    maxLength={50}
                                    value={form.category}
                                    onChange={(e) => updateField('category', e.target.value)}
                                    placeholder="Birthday"
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Price (₹)
                                </label>
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={(e) => updateField('price', e.target.value)}
                                    placeholder="299"
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Description
                                </label>
                                <textarea
                                    required
                                    maxLength={1000}
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => updateField('description', e.target.value)}
                                    placeholder="Describe this gift template..."
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Thumbnail URL
                                </label>
                                <input
                                    required
                                    type="url"
                                    value={form.thumbnail}
                                    onChange={(e) => updateField('thumbnail', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Preview Path
                                </label>
                                <input
                                    required
                                    value={form.previewPath}
                                    onChange={(e) => updateField('previewPath', e.target.value)}
                                    placeholder="/birthday"
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>
                        </div>

                        <div className="rounded-xl border border-border bg-background p-4">
                            <h3 className="mb-4 font-semibold text-secondary">
                                Occasion Information
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-secondary">
                                        Occasion Title
                                    </label>
                                    <input
                                        value={form.occasion.title}
                                        onChange={(e) => updateOccasion('title', e.target.value)}
                                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-secondary">
                                        Occasion Icon
                                    </label>
                                    <input
                                        value={form.occasion.icon}
                                        onChange={(e) => updateOccasion('icon', e.target.value)}
                                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium text-secondary">
                                        Occasion Description
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={form.occasion.description}
                                        onChange={(e) => updateOccasion('description', e.target.value)}
                                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>
                            </div>

                            <label className="mt-4 flex items-center gap-3 text-sm text-secondary">
                                <input
                                    type="checkbox"
                                    checked={form.occasion.showDate}
                                    onChange={(e) => updateOccasion('showDate', e.target.checked)}
                                    className="h-4 w-4 accent-primary"
                                />
                                Show occasion date
                            </label>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-secondary">
                                    Sort Order
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={form.sortOrder}
                                    onChange={(e) => updateField('sortOrder', e.target.value)}
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <label className="flex items-center gap-3 self-end pb-3 text-sm font-medium text-secondary">
                                <input
                                    type="checkbox"
                                    checked={form.isActive}
                                    onChange={(e) => updateField('isActive', e.target.checked)}
                                    className="h-4 w-4 accent-primary"
                                />
                                Template is active
                            </label>
                        </div>

                        {actionError && (
                            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {actionError}
                            </p>
                        )}

                        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-text hover:bg-background"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingId
                                        ? 'Update Template'
                                        : 'Create Template'}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* Templates listing */}
            <section className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="font-semibold text-secondary">All Templates</h2>
                        <p className="mt-1 text-xs text-muted-text">
                            Your available gift designs
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchTemplates}
                        disabled={loading}
                        className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-text hover:bg-soft-rose hover:text-primary disabled:opacity-50"
                    >
                        ↻ Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="flex min-h-62.5 items-center justify-center">
                        <div className="text-center">
                            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-soft-rose border-t-primary" />
                            <p className="mt-3 text-sm text-muted-text">
                                Loading templates...
                            </p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="p-8 text-center">
                        <p className="text-sm text-red-600">{error}</p>
                        <button
                            type="button"
                            onClick={fetchTemplates}
                            className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : templates.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl">🎁</div>
                        <h3 className="mt-3 font-semibold text-secondary">
                            No templates found
                        </h3>
                        <p className="mt-1 text-sm text-muted-text">
                            Try changing your filters or create a new template.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-225 text-left">
                            <thead className="bg-background text-xs uppercase tracking-wider text-muted-text">
                                <tr>
                                    <th className="px-6 py-4">Template</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Price</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Sort Order</th>
                                    <th className="px-6 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border">
                                {templates.map((template) => (
                                    <tr key={template._id} className="hover:bg-background/70">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={template.thumbnail}
                                                    alt={template.title}
                                                    loading="lazy"
                                                    className="h-12 w-12 rounded-xl border border-border object-cover"
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-secondary">
                                                        {template.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-text">
                                                        {template.templateId}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-muted-text">
                                            {template.category}
                                        </td>

                                        <td className="px-6 py-4 text-sm font-semibold text-secondary">
                                            ₹{Number(template.price || 0).toLocaleString('en-IN')}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${template.isActive
                                                    ? 'bg-green-50 text-green-700'
                                                    : 'bg-red-50 text-red-700'
                                                    }`}
                                            >
                                                {template.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-muted-text">
                                            {template.sortOrder ?? 0}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(template)}
                                                    className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-primary hover:bg-soft-rose"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(template)}
                                                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && !error && templates.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4 sm:px-6">
                        <p className="text-xs text-muted-text">
                            Page {pagination.currentPage || page} of{' '}
                            {pagination.totalPages || 1}
                            {' '} · {pagination.totalTemplates || 0} templates
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((prev) => prev - 1)}
                                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-secondary hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="rounded-lg bg-soft-rose px-4 py-2 text-xs font-bold text-primary">
                                {page}
                            </span>

                            <button
                                type="button"
                                disabled={page >= (pagination.totalPages || 1)}
                                onClick={() => setPage((prev) => prev + 1)}
                                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-secondary hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    )
}

export default Templates
