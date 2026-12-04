import Button from '@/components/ui/Button';

export default function PlayerMessage(props: { message: string; onExit: () => void }) {
  return (
    <div class="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center">
      <div class="space-y-4">
        <p class="text-lg font-medium text-white">{props.message}</p>
        <Button variant="primary" onClick={() => props.onExit()}>
          Go back
        </Button>
      </div>
    </div>
  );
}
