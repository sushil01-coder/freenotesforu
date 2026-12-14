import Button from '../../components/common/Button'
import Card from '../../components/common/Card'

/** Full-width message shown instead of a protected page: "sign in first", "no access", "not connected"… */
export default function GuardScreen({ icon: Icon, title, children, actions = [] }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-4 py-12">
      <Card className="w-full text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-100 text-primary">
          <Icon aria-hidden className="size-7" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy">{title}</h1>
        <div className="mt-2 space-y-2 text-sm text-body">{children}</div>
        {actions.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {actions.map(({ label, ...props }, index) => (
              <Button key={label} variant={index === 0 ? 'primary' : 'secondary'} {...props}>
                {label}
              </Button>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
