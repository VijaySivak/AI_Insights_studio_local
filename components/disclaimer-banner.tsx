import { AlertTriangle } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
      <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-amber-900">
        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        <p>
          <strong>AI-Generated Content:</strong> All insights and communications are
          AI-generated and require compliance review before distribution. This is general
          information only, not personal financial advice.
        </p>
      </div>
    </div>
  );
}
