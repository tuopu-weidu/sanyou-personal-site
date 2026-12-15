import type { Position } from '@/data/resume/work';
import { type DateInput, sortPositions } from '@/lib/career';

import Job, { type JobTier } from './Experience/Job';

interface ExperienceProps {
  data: Position[];
  /** Instant every ongoing tenure is measured to. */
  now: DateInput;
}

function isEarlyCareer(job: Position): boolean {
  // Role labels identify internships without assuming the owner's school years.
  return /\bintern(?:ship)?\b|實習/i.test(job.position);
}

/**
 * Which step of the spine's type scale a role takes. The lead is the one role
 * with the newest substantive, non-side-role start date rather than array
 * position, so reordering the source data cannot change the visual
 * hierarchy, and a side role that began the same day does not share it.
 */
export function tierFor(job: Position, positions: Position[]): JobTier {
  if (isEarlyCareer(job)) return 'early';

  const lead = positions
    .filter(
      (position) =>
        !isEarlyCareer(position) && position.commitment !== 'part-time',
    )
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];

  return job === lead ? 'lead' : 'primary';
}

export default function Experience({ data, now }: ExperienceProps) {
  const positions = sortPositions(data);

  return (
    <div className="experience">
      <div className="section-header">
        <h2 className="section-heading">經歷</h2>
      </div>
      <div className="experience-spine">
        {positions.map((job) => (
          <Job
            data={job}
            key={`${job.name}-${job.position}`}
            now={now}
            tier={tierFor(job, positions)}
          />
        ))}
      </div>
    </div>
  );
}
