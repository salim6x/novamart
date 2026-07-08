const Loader = ({ full = false }) => (
  <div className={`flex items-center justify-center ${full ? "min-h-[60vh]" : "py-10"}`}>
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink-200 border-t-marigold" />
  </div>
);

export default Loader;
