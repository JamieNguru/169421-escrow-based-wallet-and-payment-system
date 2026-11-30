import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'

import { jobsApi } from '../../api/api'
import type { Application, Job, MyJob } from '../../api/types'
import { Page } from '../../components/AppShell'
import Icon from '../../components/Icon'
import { VerifiedBadge } from '../../components/KycSummary'
import { PhotoGallery } from '../../components/Photos'
import { Async, Card, Chip, Empty, ErrorNote, PageHead, SectionTitle, Skeleton, Small, TrustBadge } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import type { AsyncState } from '../../hooks/useAsync'
import { formatDate, formatHours, formatJobPrice, formatMoney } from '../../lib/format'
import { describeJob } from '../../lib/jobStatus'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Small>{label}</Small>
      <div className="mt-0.5 font-bold">{children}</div>
    </div>
  )
}

// One worker's quote on an open job. Choosing a worker happens on the applicants page.
function Applicant({ application, job }: { application: Application; job: MyJob }) {
  const { worker } = application
  const price = application.price ?? job.budget
  const currency = application.currency ?? job.currency

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-tint text-lg font-extrabold text-brand-ink">
            {worker.name.slice(0, 1)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[17px] font-bold">
              {worker.name}
              {worker.kyc && <VerifiedBadge />}
            </div>
            <Small className="mt-0.5">{application.message || 'No message'}</Small>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div className="text-[17px] font-bold">{formatMoney(price, currency)}</div>
          {application.deliveryHours !== undefined && <Chip tone="grey">Delivers in {formatHours(application.deliveryHours)}</Chip>}
          {worker.trustLevel && <TrustBadge level={worker.trustLevel} />}
        </div>
      </div>
    </Card>
  )
}

function Applicants({ job }: { job: MyJob }) {
  const applicants = useAsync(() => jobsApi.applications(job.id), [job.id])

  return (
    <>
      <SectionTitle>Applicants</SectionTitle>
      <Async state={applicants}>
        {(list) =>
          list.length === 0 ? (
            <Empty icon="users">Nobody has applied yet. Workers near you can see this job and send a quote.</Empty>
          ) : (
            <div className="flex flex-col gap-3">
              {list.map((application) => (
                <Applicant key={application.id} application={application} job={job} />
              ))}
            </div>
          )
        }
      </Async>
    </>
  )
}

function Body({ job, detail }: { job: MyJob; detail: AsyncState<Job> }) {
  const { status, action, footer } = describeJob(job)
  const place = job.location?.label
  const photoCount = job.photoCount ?? 0
  const photos = detail.data?.photos ?? []

  return (
    <>
      <Card>
        <div className="flex flex-wrap items-center gap-2">{status}</div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Fact label={job.status === 'open' ? 'Budget' : 'Agreed price'}>{formatJobPrice(job)}</Fact>
          <Fact label="Location">
            {place ? (
              <span className="inline-flex items-center gap-1">
                <Icon name="pin" size={16} />
                {place}
              </span>
            ) : (
              'Not given'
            )}
          </Fact>
          <Fact label="Posted">{formatDate(job.createdAt)}</Fact>
          {job.status !== 'open' && <Fact label="Worker">{job.counterpartyName ?? 'Chosen worker'}</Fact>}
        </div>
        {action && <div className="mt-4">{action}</div>}
        {footer && <Small className="mt-3">{footer}</Small>}
      </Card>

      <SectionTitle>About this job</SectionTitle>
      <Card>
        <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed">{detail.data?.description ?? job.description}</p>
      </Card>

      {photoCount > 0 && (
        <>
          <SectionTitle>Photos</SectionTitle>
          {detail.error ? (
            <ErrorNote message={detail.error} />
          ) : detail.data ? (
            <PhotoGallery photos={photos} />
          ) : (
            <Skeleton className="h-24 w-24" />
          )}
        </>
      )}

      {job.status === 'open' && <Applicants job={job} />}
    </>
  )
}

// Everything about one job the client posted: its details, photos, status and next step,
// and, while it is open, the workers who have applied.
export default function JobDetails() {
  const { jobId = '' } = useParams()
  const mine = useAsync(jobsApi.mine)
  const detail = useAsync(() => jobsApi.get(jobId), [jobId])
  const job = mine.data?.find((j) => j.id === jobId)

  return (
    <Page header={<PageHead title={job?.title ?? 'Job details'} sub={job && `Posted ${formatDate(job.createdAt)}`} />}>
      <Link to="/client" className="self-start text-sm font-bold text-brand-ink">
        ← Back to my jobs
      </Link>
      <Async state={mine}>
        {() => (job ? <Body job={job} detail={detail} /> : <Empty icon="briefcase">We could not find that job in your list.</Empty>)}
      </Async>
    </Page>
  )
}