import Plus from '@lucide/solid/icons/plus';
import { createSignal } from 'solid-js';

import type { SeasonAvailability } from '@/domain/request';
import { useRequestAllowance, useRequestMedia } from '@/lib/request';
import SeasonRequestDialog from './SeasonRequestDialog';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

export default function SeasonRequestButton(props: {
  tmdbId: string;
  title: string;
  seasons: SeasonAvailability[];
  label: string;
  variant: 'primary' | 'secondary';
  disabled?: boolean;
}) {
  const [open, setOpen] = createSignal(false);
  const request = useRequestMedia();
  const allowance = useRequestAllowance(() => 'series');

  const openDialog = () => {
    request.clearError();
    setOpen(true);
  };

  const submit = async (seasons: number[]) => {
    if (await request.submit('series', props.tmdbId, seasons)) setOpen(false);
  };

  return (
    <>
      <Button
        variant={props.variant}
        size="lg"
        disabled={props.disabled || Boolean(allowance.blockedReason())}
        title={allowance.blockedReason()}
        onClick={openDialog}
      >
        <Plus class="size-5" aria-hidden="true" />
        {props.label}
      </Button>
      <Modal open={open()} onClose={() => setOpen(false)} label="Request seasons">
        <SeasonRequestDialog
          title={props.title}
          seasons={props.seasons}
          maxSeasons={allowance.remaining()}
          pending={request.pending()}
          error={request.error()}
          onSubmit={(seasons) => void submit(seasons)}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
