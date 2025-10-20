'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { FileText } from 'lucide-react';

interface ExplainModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  explanation: string;
  citations: Array<{ title: string; ref: string }>;
  loading?: boolean;
}

export function ExplainModal({
  open,
  onOpenChange,
  title,
  explanation,
  citations,
  loading = false,
}: ExplainModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto !bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle className="text-slate-900">{title}</DialogTitle>
          <DialogDescription className="text-slate-600">
            AI-generated explanation with citations
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm leading-relaxed text-slate-700">{explanation}</p>
              </div>

              {citations.length > 0 && (
                <div className="border-t border-slate-200 pt-4">
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-slate-900">
                    <FileText className="h-4 w-4" />
                    Citations
                  </h4>
                  <div className="space-y-2">
                    {citations.map((citation, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 text-xs bg-slate-50 p-3 rounded border border-slate-200"
                      >
                        <Badge variant="outline" className="text-xs bg-white">
                          {idx + 1}
                        </Badge>
                        <div className="text-slate-700">
                          <span className="font-medium text-slate-900">{citation.title}</span>
                          <span className="text-slate-500 ml-1">
                            {citation.ref}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
