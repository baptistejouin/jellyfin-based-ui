export default function ProgressBar(props: { value: number }) {
  return (
    <div class="absolute inset-x-0 bottom-0 h-1 bg-white/20">
      <div class="h-full bg-white" style={{ width: `${props.value * 100}%` }} />
    </div>
  );
}
