import { Code2 } from 'lucide-react';

// Shown only while content is actually loading.
const Loader = () => (
  <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center z-50">
    <div className="relative" role="status" aria-label="Loading">
      <div className="w-20 h-20 border-4 border-purple-200 border-t-accent rounded-full animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Code2 className="w-8 h-8 text-purple-400 animate-pulse" />
      </div>
    </div>
  </div>
);

export default Loader;
