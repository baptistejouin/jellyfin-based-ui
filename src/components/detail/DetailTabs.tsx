import { revalidate } from '@solidjs/router';
import { Errored, Loading, type ParentProps } from 'solid-js';

import type { CatalogExtras, TechnicalInfo } from '@/domain/media';
import { getCatalogDetails } from '@/lib/queries';
import SectionError from '@/components/layout/SectionError';
import CastPanel from '@/components/credits/CastPanel';
import CrewPanel from '@/components/credits/CrewPanel';
import MediaPanel from './MediaPanel';
import Tabs, { type TabItem } from '@/components/ui/Tabs';

export default function DetailTabs(
  props: ParentProps<{ extras: CatalogExtras; technical?: TechnicalInfo }>,
) {
  const tabs = (): (TabItem | false | undefined)[] => {
    const { cast, crew, fullCreditsUrl } = props.extras;
    const technical = props.technical;
    return [
      cast.length > 0 && {
        id: 'cast',
        label: 'Cast',
        content: () => <CastPanel cast={cast} moreHref={fullCreditsUrl} />,
      },
      crew.length > 0 && {
        id: 'crew',
        label: 'Crew',
        content: () => <CrewPanel crew={crew} moreHref={fullCreditsUrl} />,
      },
      { id: 'details', label: 'Details', content: () => props.children },
      technical && {
        id: 'media',
        label: 'Media',
        content: () => <MediaPanel technical={technical} />,
      },
    ];
  };

  return (
    <Errored
      fallback={(error, reset) => (
        <SectionError
          error={error()}
          onRetry={() => {
            revalidate(getCatalogDetails.key);
            reset();
          }}
        />
      )}
    >
      <Loading fallback={<div class="skeleton h-48" />}>
        <Tabs label="About" tabs={tabs()} />
      </Loading>
    </Errored>
  );
}
