import { Localized } from '@/components/Template/Language';
import { SKILL_TITLES_EN, type Skill } from '@/data/resume/skills';
import { MAX_COMPETENCY } from '@/lib/utils';

interface SkillTagProps {
  data: Skill;
}

type SkillTier = 'deep' | 'working' | 'familiar';

const TIER_DESCRIPTION: Record<SkillTier, string> = {
  deep: '深入掌握',
  working: '可實際運用',
  familiar: '持續學習中',
};

const TIER_DESCRIPTION_EN: Record<SkillTier, string> = {
  deep: 'Deep knowledge',
  working: 'Working knowledge',
  familiar: 'Still learning',
};

/**
 * The 1–5 score is a self-assessment, so it is reported at the precision it
 * has: a coarse tier, not a plotted value with an axis.
 */
export function knowledgeTier(competency: number): SkillTier {
  if (competency >= MAX_COMPETENCY) return 'deep';
  if (competency >= 4) return 'working';
  return 'familiar';
}

/**
 * One entry in a group's list. All three tiers are stated as text for a
 * screen reader; a sighted reader gets the order the group is listed in, and
 * a fainter tone on a dashed border for the last tier.
 */
export default function SkillTag({ data }: SkillTagProps) {
  const { competency, title } = data;
  const tier = knowledgeTier(competency);

  return (
    <li className={`skill-tag skill-tag--${tier}`}>
      <Localized en={SKILL_TITLES_EN[title] ?? title}>{title}</Localized>
      <span className="sr-only">
        <Localized en={`, ${TIER_DESCRIPTION_EN[tier]}`}>
          {`，${TIER_DESCRIPTION[tier]}`}
        </Localized>
      </span>
    </li>
  );
}
