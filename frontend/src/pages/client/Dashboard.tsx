import { Link } from 'react-router-dom'

import { jobsApi, trustApi, walletApi } from '../../api/api'
import type { MyJob } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { Page } from '../../components/AppShell'
import { Async, Card, Empty, Greeting, HeroCard, IconBubble, Label, LinkButton, Money, SectionTitle, Small, TrustBadge } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { firstName, formatJobPrice, formatMoney } from '../../lib/format'
import { describeJob } from '../../lib/jobStatus'

// A job card (wireframe 03). The whole card opens the job details page; the action button sits above that link.
function JobCard({ job }: { job: MyJob }) {
  const { status, action, footer } = describeJob(job, 'relative z-10')

  return (
    <Card interactive className="relative">
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/client/jobs/${job.id}`}
          className="text-[17px] font-bold leading-snug outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:ring-4 focus-visible:after:ring-brand/30"
        >
          {job.title}
        </Link>
        <div className="shrink-0 text-sm font-bold text-neutral-500">{job.status === 'open' ? 'Budget ' : ''}{formatJobPrice(job)}</div>
      </div>
      <div className="mt-2">{status}</div>
      <div className="mt-4 flex-1" />
      {action}
      {footer && <Small>{footer}</Small>}
    </Card>
  )
}

export default function ClientDashboard() {
  const { user } = useAuth()
  const wallet = useAsync(walletApi.get)
  const jobs = useAsync(jobsApi.mine)
  const trust = useAsync(trustApi.me)

  return (
    <Page
      header={
        <Greeting
          name={user ? firstName(user.name) : ''}
          badge={trust.data && <TrustBadge level={trust.data.trustLevel} />}
        />
      }
    >
      <div className="grid gap-5 md:grid-cols-3">
        <HeroCard className="md:col-span-2">
          <Label>Wallet balance</Label>
          <Async state={wallet}>
            {(w) => (
              <>
                <Money size="text-5xl">{formatMoney(w.balance, w.currency)}</Money>
                <div className="mt-3 inline-flex items-center gap-2 self-start rounded-full bg-surface/80 px-3.5 py-1.5 text-sm font-semibold text-brand-ink ring-1 ring-brand/25">
                  <span className="h-2 w-2 rounded-full bg-brand" />
                  {formatMoney(w.escrowBalance, w.currency)} held safely for your jobs
                </div>
              </>
            )}
          </Async>
        </HeroCard>
        <Card>
          <IconBubble name="briefcase" />
          <div className="mt-3 text-lg font-bold">Need help with something?</div>
          <Small className="mb-4 mt-1">Describe the job and workers near you can apply.</Small>
          <div className="flex-1" />
          <LinkButton to="/client/post-job" tone="dark" icon="plus">Post a Job</LinkButton>
        </Card>
      </div>

      <SectionTitle>My jobs</SectionTitle>
      <Async state={jobs}>
        {(list) =>
          list.length === 0 ? (
            <Empty icon="briefcase">You have not posted a job yet. Post one and workers can start applying.</Empty>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {list.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )
        }
      </Async>
    </Page>
  )
}