'use client';

import { useEnglish } from '@/components/Template/Language';
import SectionNav from '@/components/Template/SectionNav';

const sections = [
  { title: '學習方向', id: 'learning' },
  { title: '技能', id: 'skills' },
] as const;

const englishSections = [
  { title: 'Learning interests', id: 'learning' },
  { title: 'Skills', id: 'skills' },
] as const;

export default function ResumeNav() {
  const english = useEnglish();

  return (
    <SectionNav
      label={english ? 'Resume sections' : '履歷章節'}
      className="resume-nav"
      sections={english ? englishSections : sections}
    />
  );
}
