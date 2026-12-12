import { useState } from 'react'
import { Mail, Send } from 'lucide-react'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Container from '../../components/common/Container'
import PageHeader from '../../components/common/PageHeader'
import SocialLinks from '../../components/common/SocialLinks'
import TextArea from '../../components/forms/TextArea'
import TextInput from '../../components/forms/TextInput'
import { FOUNDER } from '../../config/founder'
import AuthNotice from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { usePageTitle } from '../../hooks/usePageTitle'
import { validateContactForm } from '../../utils/validation'

/** Builds the mailto: link. Everything typed is URL-encoded so that line breaks and symbols survive. */
function buildMailto({ name, email, subject, message }) {
  const body = `${message}\n\n— ${name} (${email})`
  return `mailto:${FOUNDER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function Contact() {
  usePageTitle('Contact')
  const [mailto, setMailto] = useState('')
  const { errors, submitted, handleSubmit } = useFormValidation(validateContactForm, (values) => {
    const link = buildMailto(values)
    setMailto(link)
    window.location.href = link
  })

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="Questions, corrections, or a file that should not be public? Write to us."
        breadcrumbs={[{ label: 'Contact' }]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="font-display text-xl font-semibold text-navy">Send a message</h2>
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput name="name" label="Your name" autoComplete="name" error={errors.name} required />
              <TextInput name="email" type="email" label="Your email" autoComplete="email" error={errors.email} required />
            </div>
            <TextInput name="subject" label="Subject" error={errors.subject} required />
            <TextArea name="message" label="Message" rows={6} error={errors.message} required />
            <Button type="submit" leftIcon={Send}>
              Write the email
            </Button>
          </form>

          {submitted && (
            <AuthNotice>
              Your email app should open with the message ready to send. FreeNotesforU does not store it.{' '}
              <a href={mailto} className="font-semibold underline">
                Nothing opened? Click here.
              </a>
            </AuthNotice>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-xl font-semibold text-navy">Email</h2>
            <a
              href={`mailto:${FOUNDER.email}`}
              className="mt-3 inline-flex items-center gap-2 font-semibold break-all text-primary hover:underline"
            >
              <Mail aria-hidden className="size-5 shrink-0" />
              {FOUNDER.email}
            </a>
          </Card>
          <Card>
            <h2 className="font-display text-xl font-semibold text-navy">Elsewhere</h2>
            <SocialLinks links={FOUNDER.links} className="mt-4" />
          </Card>
        </div>
      </div>
    </Container>
  )
}
