'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DisclaimerBanner } from '@/components/disclaimer-banner';
import { InsightCard } from '@/components/insight-card';
import { ExplainModal } from '@/components/explain-modal';
import { ChartModal } from '@/components/chart-modal';
import { DraftPanel } from '@/components/draft-panel';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, User, Loader2 } from 'lucide-react';

interface Insight {
  type: string;
  inputs: Record<string, unknown>;
  calcs: {
    summary: string;
    numbers: Record<string, unknown>;
  };
  confidence: 'Low' | 'Medium' | 'High';
}

export default function MemberPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.id as string;

  const [insights, setInsights] = useState<Insight[]>([]);
  const [memberInfo, setMemberInfo] = useState<{
    name: string;
    age: number;
    balance: string;
    salary?: string;
    riskProfile?: string;
    retirementAge?: number;
    currentOption?: string;
    preservationAge?: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedInsights, setSelectedInsights] = useState<string[]>([]);
  const [explainModal, setExplainModal] = useState({
    open: false,
    title: '',
    explanation: '',
    citations: [] as Array<{ title: string; ref: string }>,
    loading: false,
  });
  const [chartModal, setChartModal] = useState({
    open: false,
    title: '',
    chartType: 'retirement' as 'retirement' | 'option-comparison',
    data: {},
  });
  const [draft, setDraft] = useState({
    id: null as string | null,
    text: '',
    disclaimer: '',
    approved: false,
  });
  const [generatingDraft, setGeneratingDraft] = useState(false);

  useEffect(() => {
    fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/insights/${memberId}`);
      const data = await response.json();
      setInsights(data.insights || []);
      setMemberInfo(data.member || null);
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExplain = async (insight: Insight) => {
    setExplainModal({
      open: true,
      title: getInsightTitle(insight.type),
      explanation: '',
      citations: [],
      loading: true,
    });

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          insightType: insight.type,
          inputs: insight.inputs,
        }),
      });

      const data = await response.json();
      setExplainModal((prev) => ({
        ...prev,
        explanation: data.explanationText,
        citations: data.citations,
        loading: false,
      }));
    } catch (error) {
      console.error('Error explaining insight:', error);
      setExplainModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleToggleDraft = (insightType: string) => {
    if (selectedInsights.includes(insightType)) {
      // Remove from draft
      setSelectedInsights(selectedInsights.filter(type => type !== insightType));
    } else {
      // Add to draft
      setSelectedInsights([...selectedInsights, insightType]);
    }
  };

  const handleViewChart = (insight: Insight) => {
    const title = getInsightTitle(insight.type);
    
    if (insight.type === 'retirement_readiness') {
      setChartModal({
        open: true,
        title: `${title} - Visual Projection`,
        chartType: 'retirement',
        data: {
          currentBalance: parseFloat(String(insight.calcs.numbers.projectedBalance).replace(/[^0-9.-]+/g, '')) / 1.5,
          projectedBalance: parseFloat(String(insight.calcs.numbers.projectedBalance).replace(/[^0-9.-]+/g, '')),
          targetBalance: parseFloat(String(insight.calcs.numbers.targetBalance).replace(/[^0-9.-]+/g, '')),
          currentAge: memberInfo?.age || 35,
          retirementAge: Number(insight.inputs.retirementAge) || 65,
        },
      });
    } else if (insight.type === 'option_fit') {
      setChartModal({
        open: true,
        title: `${title} - Performance Analysis`,
        chartType: 'option-comparison',
        data: {
          currentFee: String(insight.calcs.numbers.currentFee),
          peerFee: String(insight.calcs.numbers.peerFee),
          returns: {
            '1y': String(insight.calcs.numbers.return1y),
            '3y': String(insight.calcs.numbers.return3y),
            '5y': '7.12%', // Demo value
          },
        },
      });
    }
  };

  const handleGenerateDraft = async () => {
    if (selectedInsights.length === 0) return;

    try {
      setGeneratingDraft(true);
      
      // Get full data for selected insights
      const insightsData = insights
        .filter(insight => selectedInsights.includes(insight.type))
        .map(insight => ({
          type: insight.type,
          title: getInsightTitle(insight.type),
          inputs: insight.inputs,
          calcs: insight.calcs,
          confidence: insight.confidence,
        }));
      
      const response = await fetch('/api/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          selectedInsights,
          insightsData,
        }),
      });

      const data = await response.json();
      setDraft({
        id: data.draftId,
        text: data.draftText,
        disclaimer: data.disclaimer,
        approved: false,
      });
    } catch (error) {
      console.error('Error generating draft:', error);
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleApprovalChange = async (approved: boolean) => {
    if (!draft.id) return;

    try {
      await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draftId: draft.id,
          approved,
        }),
      });

      setDraft((prev) => ({ ...prev, approved }));
    } catch (error) {
      console.error('Error updating approval:', error);
    }
  };

  const handleExportPDF = () => {
    // Demo: Create a simple text file download
    const content = `${draft.disclaimer}\n\n${draft.text}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `member-${memberId}-communication.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyEmail = () => {
    const content = `${draft.disclaimer}\n\n${draft.text}`;
    navigator.clipboard.writeText(content);
  };

  const getInsightTitle = (type: string): string => {
    const titles: Record<string, string> = {
      retirement_readiness: 'Retirement Readiness',
      option_fit: 'Option Fit Check',
      insurance: 'Insurance in Super',
      engagement: 'Engagement Nudge',
    };
    return titles[type] || type;
  };

  useEffect(() => {
    if (selectedInsights.length > 0) {
      // Reset draft and regenerate when insights change
      setDraft({
        id: null,
        text: '',
        disclaimer: '',
        approved: false,
      });
      handleGenerateDraft();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedInsights]);

  return (
    <div className="min-h-screen bg-slate-50">
      <DisclaimerBanner />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Members
          </Button>

          <Card className="bg-white border border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#003087] flex items-center justify-center">
                    <User className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900">
                      {memberInfo?.name || `Member ${memberId}`}
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs bg-slate-50 text-slate-700 border-slate-300">
                        ID: {memberId}
                      </Badge>
                      <span className="text-sm text-slate-500">•</span>
                      <span className="text-sm text-slate-600">{memberInfo?.currentOption}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Age</p>
                  <p className="text-2xl font-bold text-slate-900">{memberInfo?.age}</p>
                  <p className="text-xs text-slate-600 mt-1">years</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Balance</p>
                  <p className="text-2xl font-bold text-slate-900">{memberInfo?.balance}</p>
                  <p className="text-xs text-slate-600 mt-1">current</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Income</p>
                  <p className="text-2xl font-bold text-slate-900">{memberInfo?.salary}</p>
                  <p className="text-xs text-slate-600 mt-1">annual</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Risk Profile</p>
                  <p className="text-xl font-bold text-slate-900">{memberInfo?.riskProfile}</p>
                  <p className="text-xs text-slate-600 mt-1">strategy</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Retirement Goal</p>
                  <p className="text-2xl font-bold text-slate-900">Age {memberInfo?.retirementAge}</p>
                  <p className="text-xs text-slate-600 mt-1">target</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Years to Retire</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {memberInfo?.retirementAge && memberInfo?.age ? memberInfo.retirementAge - memberInfo.age : '-'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">years left</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Preservation Age</p>
                  <p className="text-2xl font-bold text-slate-900">Age {memberInfo?.preservationAge}</p>
                  <p className="text-xs text-slate-600 mt-1">access</p>
                </div>
                <div className="p-4 bg-[#003087]/5 rounded-lg border border-[#003087]/20">
                  <p className="text-xs text-[#003087] mb-1 uppercase tracking-wide font-semibold">Status</p>
                  <p className="text-xl font-bold text-[#003087]">Active</p>
                  <p className="text-xs text-[#003087]/70 mt-1">account</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Member Insights</h2>
                <p className="text-sm text-slate-600">AI-generated insights and recommendations based on member data</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.map((insight) => (
                  <InsightCard
                    key={insight.type}
                    type={insight.type}
                    title={getInsightTitle(insight.type)}
                    inputs={insight.inputs}
                    calcs={insight.calcs}
                    confidence={insight.confidence}
                    onExplain={() => handleExplain(insight)}
                    onAddToDraft={() => handleToggleDraft(insight.type)}
                    onViewChart={() => handleViewChart(insight)}
                    isAdded={selectedInsights.includes(insight.type)}
                    hasChart={insight.type === 'retirement_readiness' || insight.type === 'option_fit'}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">Draft Communication</h2>
                  <p className="text-sm text-slate-600">AI-generated email draft based on selected insights</p>
                </div>
                {generatingDraft && (
                  <Badge variant="outline" className="flex items-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Generating...
                  </Badge>
                )}
              </div>
              <DraftPanel
                draftText={draft.text}
                disclaimer={draft.disclaimer}
                draftId={draft.id}
                approved={draft.approved}
                onApprovalChange={handleApprovalChange}
                onExportPDF={handleExportPDF}
                onCopyEmail={handleCopyEmail}
              />
            </div>
          </div>
        )}
      </div>

      <ExplainModal
        open={explainModal.open}
        onOpenChange={(open) =>
          setExplainModal((prev) => ({ ...prev, open }))
        }
        title={explainModal.title}
        explanation={explainModal.explanation}
        citations={explainModal.citations}
        loading={explainModal.loading}
      />

      <ChartModal
        open={chartModal.open}
        onOpenChange={(open) =>
          setChartModal((prev) => ({ ...prev, open }))
        }
        title={chartModal.title}
        chartType={chartModal.chartType}
        data={chartModal.data}
      />
    </div>
  );
}
