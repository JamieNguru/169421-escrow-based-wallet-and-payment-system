import type { ReactNode } from 'react'

import type { MyJob } from '../api/types'
import { Chip, LinkButton } from '../components/ui'
import { formatJobPrice } from './format'

// What the client sees for a job and what they can do next (wireframe 03).
// Shared by the job card on the dashboard and the job details page.
// `actionClass` lets the card lift its button above the card-wide link.
export function describeJob(job: MyJob, actionClass?: string): { status: ReactNode; action: ReactNode; footer: ReactNode } {
  let status: ReactNode
  let action: ReactNode = null
  let footer: ReactNode = null

  if (job.status === 'open') {
    const n = job.applicantCount ?? 0
    status = <Chip>{n === 0 ? 'No applicants yet' : `${n} ${n === 1 ? 'person' : 'people'} applied`}</Chip>
    if (n > 0) action = <LinkButton to={`/client/jobs/${job.id}/applicants`} small className={actionClass}>Choose a worker</LinkButton>
  } else if (!job.escrowStatus || job.escrowStatus === 'pending') {
    status = <Chip tone="amber">Worker chosen</Chip>
    action = <LinkButton to={`/client/jobs/${job.id}/pay`} small tone="primary" className={actionClass}>Pay into escrow</LinkButton>
  } else if (job.escrowStatus === 'work_submitted') {
    status = <Chip tone="solid">Work is done</Chip>
    action = <LinkButton to={`/client/jobs/${job.id}/release`} small tone="primary" className={actionClass}>Check &amp; pay worker</LinkButton>
  } else if (job.escrowStatus === 'in_escrow') {
    status = job.refundStatus === 'pending' ? <Chip tone="amber">Refund requested</Chip> : <Chip tone="amber">In progress</Chip>
    footer = job.refundStatus === 'pending'
      ? 'An admin is reviewing your refund request. The money stays held safely.'
      : `Worker: ${job.counterpartyName ?? 'chosen'} · ${formatJobPrice(job)} held safely`
  } else if (job.escrowStatus === 'disputed') {
    status = <Chip tone="red">Under review</Chip>
    footer = 'An admin is looking at this job'
  } else if (job.escrowStatus === 'completed') {
    status = <Chip>Paid</Chip>
    footer = `Worker: ${job.counterpartyName ?? ''}`
  } else if (job.escrowStatus === 'split') {
    status = <Chip tone="grey">Settled by admin</Chip>
    footer = 'An admin split the payment between you and the worker'
  } else {
    status = <Chip tone="grey">Refunded</Chip>
  }

  return { status, action, footer }
}