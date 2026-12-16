import Entry from '@/components/Speaking/Entry';
import { Localized } from '@/components/Template/Language';
import { getAppearances } from '@/data/speaking';

export default async function SpeakingRegister() {
  const appearances = await getAppearances();

  if (appearances.length === 0) {
    return (
      <p className="page-prose">
        <Localized en="No public talks or events to list yet.">
          目前尚無已確認的公開分享或活動紀錄。
        </Localized>
      </p>
    );
  }

  return (
    <ol className="projects-register">
      {appearances.map((appearance) => (
        <li key={appearance.link}>
          <Entry data={appearance} />
        </li>
      ))}
    </ol>
  );
}
