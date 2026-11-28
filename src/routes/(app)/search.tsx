import { useSearchParams } from '@solidjs/router';

import Page from '../../components/Page';

export default function Search() {
  const [searchParams] = useSearchParams<{ q?: string }>();

  return (
    <Page title="Search" heading={searchParams.q ? `Results for “${searchParams.q}”` : 'Search'} />
  );
}
