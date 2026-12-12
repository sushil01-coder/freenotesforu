import { FOUNDER } from './founder'

/**
 * DRAFT legal text. It describes how FreeNotesforU is PLANNED to work and has not been reviewed by the owner
 * or a lawyer. [Square brackets] mark facts the owner must supply. Keep these in sync with what the platform
 * really does before launch.
 */
export const PRIVACY_POLICY = {
  title: 'Privacy Policy',
  intro: 'How FreeNotesforU is planned to handle personal information. Effective date: [date to be set].',
  sections: [
    {
      id: 'summary',
      heading: 'Summary',
      paragraphs: [
        'FreeNotesforU is a free platform for sharing study notes and exam questions. Anyone can browse and download published resources without an account.',
        'At the moment this website is a preview: it has no accounts, collects no personal information and sets no tracking cookies.',
      ],
    },
    {
      id: 'collect',
      heading: 'Information we plan to collect',
      paragraphs: ['When accounts are introduced, we plan to collect only what the service needs:'],
      items: [
        'Account details: your name, email address and a password (stored only as a secure hash, never in plain text).',
        'Content you submit: the PDF files you upload and the academic details you choose for them.',
        'Messages you send us through the contact page or a report form.',
        'Basic technical logs needed to keep the service secure, such as error and abuse logs.',
      ],
    },
    {
      id: 'use',
      heading: 'How we use it',
      items: [
        'To run your account and show your own submissions to you.',
        'To review submissions before they are published.',
        'To answer messages and handle reports.',
        'To protect the platform from abuse.',
      ],
    },
    {
      id: 'sharing',
      heading: 'Sharing',
      paragraphs: [
        'We do not plan to sell your personal information. Resources that are approved for publication are public, including their file. Providers that host the platform process data on our behalf: [list hosting and storage providers before launch].',
      ],
    },
    {
      id: 'cookies',
      heading: 'Cookies and local storage',
      paragraphs: [
        'Signing in will use a session stored in your browser. We do not plan to use advertising cookies. [Confirm before launch whether any analytics will be used.]',
      ],
    },
    {
      id: 'rights',
      heading: 'Your choices',
      paragraphs: [
        'You will be able to ask us to correct or delete your account information. Contact us using the details below. [Describe the exact process and timelines before launch.]',
      ],
    },
    {
      id: 'children',
      heading: 'Students and age',
      paragraphs: ['The platform is intended for students. [State the minimum age for creating an account before launch.]'],
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      paragraphs: ['If we change this policy we will update the date at the top of this page.'],
    },
    {
      id: 'contact',
      heading: 'Contact',
      paragraphs: [`Questions about privacy: ${FOUNDER.email}. [Add a postal address or other contact details if needed.]`],
    },
  ],
}

export const TERMS_OF_USE = {
  title: 'Terms of Use',
  intro: 'The rules for using FreeNotesforU. Effective date: [date to be set].',
  sections: [
    {
      id: 'about',
      heading: 'About FreeNotesforU',
      paragraphs: [
        'FreeNotesforU is an independent, free platform where students share study notes and exam questions.',
        'FreeNotesforU is not affiliated with, endorsed by or officially connected to any university, college or examination body. University names appear only to help students find material for their own courses.',
      ],
    },
    {
      id: 'use',
      heading: 'Using the platform',
      items: [
        'Browsing and downloading published resources is free and does not need an account.',
        'You agree not to misuse the platform, attack it, or try to access things you are not allowed to.',
        'Resources are study aids. They may contain mistakes, so check important details against your official course material.',
      ],
    },
    {
      id: 'uploads',
      heading: 'Sharing your own material',
      paragraphs: ['When uploads are available, you may only submit material that you created or have the right to share. You must not upload:'],
      items: [
        'Copyrighted books or papers that you do not have permission to distribute.',
        'Files that contain personal information about other people, or anything unlawful or harmful.',
        'Files that are not what you describe them to be.',
      ],
    },
    {
      id: 'review',
      heading: 'Review and removal',
      paragraphs: [
        'Every submission is reviewed before it is published. We may reject, unpublish or remove any resource, and suspend accounts that break these terms.',
        'If you believe a resource infringes your rights, contact us with the details so that we can review it. [Describe the takedown process before launch.]',
      ],
    },
    {
      id: 'warranty',
      heading: 'No guarantees',
      paragraphs: [
        'The platform is provided "as is". We try to keep it available and accurate, but we cannot promise that it will always be available or that every resource is correct or complete. [Have a legal professional review this section.]',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes',
      paragraphs: ['We may update these terms. The date at the top of the page shows when they last changed.'],
    },
    {
      id: 'contact',
      heading: 'Contact',
      paragraphs: [`Questions about these terms: ${FOUNDER.email}.`],
    },
  ],
}
