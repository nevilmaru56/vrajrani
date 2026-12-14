/* Thin gold bar at the top of the screen that fills as you scroll.
   Pure CSS: browsers without scroll timelines simply do not show it. */
export default function ScrollProgress() {
  return (
    <div
      aria-hidden="true"
      className="scroll-progress gold-grad fixed inset-x-0 top-0 z-[70] h-[3px]"
    />
  );
}
