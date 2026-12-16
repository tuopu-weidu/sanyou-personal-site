import type { Metadata } from 'next';

import PrintButton from '@/components/Resume/PrintButton';
import ResumeNav from '@/components/Resume/ResumeNav';
import RunningHead from '@/components/Resume/RunningHead';
import Skills from '@/components/Resume/Skills';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import profile from '@/data/profile.json';
import { skills } from '@/data/resume/skills';
import { ENGLISH_DISPLAY_NAME } from '@/data/routes';
import { createPageMetadata } from '@/lib/metadata';
import { RESUME_JSON_PATH, RESUME_JSON_URL } from '@/lib/resumeJson';
import { smartQuotes } from '@/lib/typography';
import { AUTHOR_NAME } from '@/lib/utils';

const resumeMetadata = createPageMetadata({
  title: '學習履歷',
  description: `${AUTHOR_NAME}的學習方向與技術技能，涵蓋 Web 開發、後端、AI 工具及遊戲與 3D 創作。`,
  path: '/resume/',
});

export const metadata: Metadata = {
  ...resumeMetadata,
  alternates: {
    ...resumeMetadata.alternates,
    types: { 'application/json': RESUME_JSON_URL },
  },
};

export default function ResumePage() {
  const [emailLocalPart, emailDomain] = profile.email.split('@');

  return (
    <PageWrapper>
      <section className="resume-page">
        <Localized en={<RunningHead name={ENGLISH_DISPLAY_NAME} />}>
          <RunningHead name={smartQuotes(profile.name)} />
        </Localized>
        <header className="resume-header">
          <div className="resume-header-row">
            <h1 className="page-title">
              <span className="resume-screen-title">
                <Localized en="Learning resume">學習履歷</Localized>
              </span>{' '}
              <span className="resume-print-name">
                <Localized en={ENGLISH_DISPLAY_NAME}>
                  {smartQuotes(profile.name)}
                </Localized>
              </span>
            </h1>
            <div className="resume-actions">
              <PrintButton />
              <Localized
                en={
                  <a
                    href={`..${RESUME_JSON_PATH}`}
                    className="button button-secondary button-compact"
                    title="Resume in JSON format (Traditional Chinese)"
                    aria-label="Resume in JSON format (Traditional Chinese)"
                    hrefLang="zh-Hant"
                  >
                    JSON (Chinese)
                  </a>
                }
              >
                <a
                  href={`..${RESUME_JSON_PATH}`}
                  className="button button-secondary button-compact"
                  title="JSON 格式履歷"
                  aria-label="JSON 格式履歷"
                  hrefLang="zh-Hant"
                >
                  JSON
                </a>
              </Localized>
            </div>
          </div>
          <p className="resume-summary">
            <Localized
              en={
                <>
                  I’m {ENGLISH_DISPLAY_NAME} ({profile.brand}), a high school
                  student and software developer. I learn programming through
                  websites, AI tools, and game projects, while exploring
                  engineering and information technology.
                </>
              }
            >
              我是{profile.name}（{profile.brand}），一名{profile.role}
              。我透過網站、AI
              工具和遊戲專案學習程式設計，也在探索工程與資訊科技領域。
            </Localized>
          </p>
          {profile.email && (
            <address className="resume-print-contact">
              <a
                href={`mailto:${encodeURIComponent(emailLocalPart)}@${emailDomain}`}
              >
                {profile.email}
              </a>
            </address>
          )}
        </header>
        <ResumeNav />
        <div className="resume-content">
          <section id="learning" className="resume-section">
            <div className="section-header">
              <h2 className="section-heading">
                <Localized en="Learning interests">學習方向</Localized>
              </h2>
            </div>
            <ul className="page-prose">
              <li>
                <Localized en="Web development, from HTML, CSS, and JavaScript to Next.js, Vue, and Vite.">
                  Web 開發，從 HTML、CSS、JavaScript 到 Next.js、Vue 與 Vite。
                </Localized>
              </li>
              <li>
                <Localized en="Backend development, learning Python, Node.js, and FastAPI.">
                  後端開發，學習 Python、Node.js 與 FastAPI。
                </Localized>
              </li>
              <li>
                <Localized en="AI tools, exploring AI agents, MCP, local models, and knowledge automation.">
                  AI 工具，探索 AI 代理、MCP、本地模型與知識自動化。
                </Localized>
              </li>
              <li>
                <Localized en="Game development and 3D creation, exploring Godot, Unreal Engine, and Blender.">
                  遊戲與 3D 創作，探索 Godot、Unreal Engine 與 Blender。
                </Localized>
              </li>
            </ul>
          </section>
          <section id="skills" className="resume-section">
            <Skills skills={skills} />
          </section>
        </div>
      </section>
    </PageWrapper>
  );
}
