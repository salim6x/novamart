import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
    <p className="ticket text-lg">404</p>
    <h1 className="mt-4 font-display text-2xl font-semibold">Page not found</h1>
    <p className="mt-2 text-ink-400">The shelf you're looking for doesn't exist.</p>
    <Link to="/" className="btn-primary mt-6">Back to home</Link>
  </div>
);

export default NotFound;
