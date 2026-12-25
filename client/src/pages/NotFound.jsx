import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F6F4] px-4 text-center">
    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#8C8C85] tabular-nums">
      Error 404
    </p>
    <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.025em] text-[#141413]">
      Page not found
    </h1>
    <p className="mt-2 max-w-xs text-[13.5px] text-[#5C5C57]">
      The route you requested does not exist or has been moved.
    </p>
    <Link
      to="/dashboard"
      className="mt-6 rounded-md bg-[#141413] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A27]"
    >
      Back to Overview
    </Link>
  </div>
);

export default NotFound;
