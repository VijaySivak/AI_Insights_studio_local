'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Download, Copy, CheckCircle2, AlertCircle } from 'lucide-react';

interface DraftPanelProps {
  draftText: string;
  disclaimer: string;
  draftId: string | null;
  approved: boolean;
  onApprovalChange: (approved: boolean) => void;
  onExportPDF: () => void;
  onCopyEmail: () => void;
}

export function DraftPanel({
  draftText,
  disclaimer,
  approved,
  draftId: _draftId,
  onApprovalChange,
  onExportPDF,
  onCopyEmail,
}: DraftPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyEmail();
    setTimeout(() => setCopied(false), 2000);
  };

  if (!draftText) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <p>No draft generated yet. Add insights to create a draft communication.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Draft Communication</CardTitle>
          {approved ? (
            <Badge className="bg-green-100 text-green-800 border-green-300">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Approved
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-300">
              <AlertCircle className="h-3 w-3 mr-1" />
              Pending Approval
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
          {disclaimer}
        </div>

        <div className="prose prose-sm max-w-none bg-muted p-4 rounded-lg">
          <div className="whitespace-pre-wrap text-sm">{draftText}</div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-3">
            <Switch
              checked={approved}
              onCheckedChange={onApprovalChange}
              id="approval-switch"
            />
            <label
              htmlFor="approval-switch"
              className="text-sm font-medium cursor-pointer"
            >
              Approve for distribution
            </label>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!approved}
            >
              {copied ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy Email
                </>
              )}
            </Button>
            <Button
              size="sm"
              onClick={onExportPDF}
              disabled={!approved}
            >
              <Download className="h-4 w-4 mr-1" />
              Export PDF
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
