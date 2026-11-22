
function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <div className="group rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-text">
            {title}
          </p>

          <h3 className="mt-4 text-2xl font-bold tracking-tight text-secondary">
            {value}
          </h3>

          {subtitle && (
            <p className="mt-2 text-xs text-muted-text">
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl transition-transform duration-300 group-hover:scale-110 ${color}`}
        >
          {icon}
        </div>
      </div>
    </div>
  )
}

export default StatCard
