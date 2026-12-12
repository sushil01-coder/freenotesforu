import { Link } from 'react-router'
import { BadgeCheck, Gift, Layers, Users } from 'lucide-react'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Container from '../../components/common/Container'
import PageHeader from '../../components/common/PageHeader'
import Reveal from '../../components/common/Reveal'
import { usePageTitle } from '../../hooks/usePageTitle'

const PRINCIPLES = [
  {
    icon: Gift,
    title: 'Free for every student',
    text: 'Browsing and downloading published resources costs nothing and needs no account.',
  },
  {
    icon: Layers,
    title: 'Organized the way you study',
    text: 'Everything is sorted by university, faculty, program, semester or year, and subject, so you find your own course material.',
  },
  {
    icon: BadgeCheck,
    title: 'Reviewed before it is public',
    text: 'Files that students submit are checked before they are published. Pending files stay private.',
  },
  {
    icon: Users,
    title: 'Built with students',
    text: 'Students can share their own notes and questions to help the next batch.',
  },
]

export default function About() {
  usePageTitle('About')
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        eyebrow="About"
        title="About FreeNotesforU"
        description="A free place for students across Nepal to find notes and exam questions for their own university, program and semester."
        breadcrumbs={[{ label: 'About' }]}
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-5 text-lg text-body">
          <h2 className="font-display text-2xl font-bold text-navy">Our purpose</h2>
          <p>
            Good study material exists, but it is scattered across chat groups, drives and personal collections, and it
            is hard to know which file belongs to which course.
          </p>
          <p>
            FreeNotesforU brings it together in one organized, searchable library so that a student can go from their
            university to the right semester and subject in a few clicks, and open the PDF straight away.
          </p>
          <p>
            FreeNotesforU is an independent project. It is not affiliated with any university, and it does not replace
            your official course material.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button to="/universities">Browse universities</Button>
            <Button to="/about/founder" variant="secondary">
              Meet the founder
            </Button>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {PRINCIPLES.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 80}>
                <Card className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-primary">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-navy">{title}</h3>
                    <p className="mt-1 text-sm text-body">{text}</p>
                  </div>
                </Card>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-12 text-sm text-muted">
        Read our <Link to="/privacy" className="font-semibold text-primary underline">Privacy Policy</Link> and{' '}
        <Link to="/terms" className="font-semibold text-primary underline">Terms of Use</Link>.
      </p>
    </Container>
  )
}
