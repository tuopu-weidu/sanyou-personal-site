import { Localized } from '@/components/Template/Language';
import { SKILL_CATEGORIES_EN, type Skill } from '@/data/resume/skills';
import { groupSkills } from '@/lib/resumeJson';

import SkillTag, { knowledgeTier } from './Skills/SkillTag';

interface SkillsProps {
  skills: Skill[];
}

/**
 * Every skill under the category it belongs to, deepest first — the order
 * `/resume.json` publishes the same list in.
 *
 * There is no filter state: nothing here can be hidden, so nothing can be
 * missing from the page when it is printed.
 */
export default function Skills({ skills }: SkillsProps) {
  const groups = groupSkills(skills);

  // The dashed tier is only worth explaining where something is set in it.
  const hasFamiliar = skills.some(
    (skill) => knowledgeTier(skill.competency) === 'familiar',
  );

  return (
    <div className="skills">
      <div className="section-header">
        <h2 className="section-heading">
          <Localized en="Skills">技能</Localized>
        </h2>
      </div>
      <p className="resume-note skill-tier-legend">
        <Localized en="Ordered by familiarity.">依熟悉程度排列。</Localized>
        {hasFamiliar ? (
          // Says what a border means, which is no use to anyone who cannot
          // see it; each tag already carries its tier as text for a screen
          // reader.
          <span className="skill-tier-legend-tone" aria-hidden="true">
            {' '}
            <Localized en="Dashed tags indicate topics I have explored and am still learning.">
              虛線標籤表示接觸過，仍在持續學習。
            </Localized>
          </span>
        ) : null}
      </p>
      <div className="skill-groups">
        {groups.map((group) => (
          <div key={group.name} className="skill-group">
            <h3 className="skill-group-title">
              <Localized en={SKILL_CATEGORIES_EN[group.name] ?? group.name}>
                {group.name}
              </Localized>
            </h3>
            <ul className="skill-tags">
              {group.skills.map((skill) => (
                <SkillTag key={skill.title} data={skill} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
