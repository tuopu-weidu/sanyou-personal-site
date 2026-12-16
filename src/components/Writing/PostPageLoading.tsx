import PageWrapper from '@/components/Template/PageWrapper';
import RegisterLoading from '@/components/Template/RegisterLoading';

/** Post route shell while the article body loads from R2 or disk. */
export default function PostPageLoading() {
  return (
    <PageWrapper>
      <article className="post-page">
        <header className="post-header">
          <RegisterLoading />
        </header>
      </article>
    </PageWrapper>
  );
}
