import type { Metadata } from 'next';

import Table from '@/components/Stats/Table';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import projects from '@/data/projects';
import { skills } from '@/data/resume/skills';
import { createPageMetadata } from '@/lib/metadata';
import { AUTHOR_NAME } from '@/lib/utils';
import { getWritingItems } from '@/lib/writing';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = createPageMetadata({
  title: '網站統計',
  description: `${AUTHOR_NAME}個人網站的內容統計，依本站資料計算。`,
  path: '/stats/',
});

export default async function StatsPage() {
  const writingCount = (await getWritingItems()).length;
  const counts = [
    { label: '專案與構想', en: 'Projects and ideas', count: projects.length },
    { label: '技能標籤', en: 'Skill tags', count: skills.length },
    { label: '日誌', en: 'Log entries', count: writingCount },
  ];

  return (
    <PageWrapper>
      <section className="stats-page">
        <header className="stats-header">
          <h1 className="page-title">
            <Localized en="Site statistics">網站統計</Localized>
          </h1>
          <p className="stats-subtitle">
            <Localized en="This site at a glance">本站內容的簡單紀錄</Localized>
          </p>
        </header>
        <div className="stats-content">
          <section aria-labelledby="stats-this-site">
            <div className="section-header">
              <h2 id="stats-this-site" className="section-heading">
                <Localized en="Content counts">內容數量</Localized>
              </h2>
            </div>
            <Localized
              en={
                <Table
                  data={counts.map(({ en, count }) => ({
                    label: en,
                    value: count.toLocaleString('en-US'),
                  }))}
                />
              }
            >
              <Table
                data={counts.map(({ label, count }) => ({
                  label,
                  value: count.toLocaleString('zh-TW'),
                }))}
              />
            </Localized>
            <p className="page-prose">
              <Localized en="These totals are calculated when the site is built.">
                以上數量依本站資料於建置時計算。
              </Localized>
            </p>
          </section>
        </div>
      </section>
    </PageWrapper>
  );
}
