'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Info, Plus, Check, BarChart3 } from 'lucide-react';

interface InsightCardProps {
  type: string;
  title: string;
  inputs: Record<string, unknown>;
  calcs: {
    summary: string;
    numbers: Record<string, unknown>;
  };
  confidence: 'Low' | 'Medium' | 'High';
  onExplain: () => void;
  onAddToDraft: () => void;
  onViewChart?: () => void;
  isAdded?: boolean;
  hasChart?: boolean;
}

export function InsightCard({
  type: _type,
  title,
  inputs: _inputs,
  calcs,
  confidence,
  onExplain,
  onAddToDraft,
  onViewChart,
  isAdded = false,
  hasChart = false,
}: InsightCardProps) {
  const confidenceColor = {
    Low: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    Medium: 'bg-blue-100 text-blue-800 border-blue-300',
    High: 'bg-green-100 text-green-800 border-green-300',
  };

  // Helper to format field names to user-friendly labels
  const formatFieldName = (key: string): string => {
    const labelMap: Record<string, string> = {
      currentBalance: 'Current Balance',
      currentAge: 'Current Age',
      retirementAge: 'Target Retirement Age',
      salary: 'Annual Salary',
      projectedBalance: 'Projected Balance',
      targetBalance: 'Target Balance',
      gap: 'Shortfall',
      weeklyBoost: 'Weekly Boost Needed',
      weeklyNeeded: 'Weekly Contribution Needed',
      currentOption: 'Investment Option',
      balance: 'Current Balance',
      riskProfile: 'Risk Profile',
      currentFee: 'Management Fee',
      peerFee: 'Industry Average Fee',
      feeImpact: 'Annual Fee Cost',
      return1y: '1 Year Return',
      return3y: '3 Year Return',
      return5y: '5 Year Return',
      riskLevel: 'Risk Level',
      stockAllocation: 'Stock Allocation',
      bondAllocation: 'Bond Allocation',
      age: 'Age',
      currentCover: 'Current Insurance',
      estimatedNeed: 'Recommended Coverage',
      status: 'Coverage Status',
      preservationAge: 'Preservation Age',
      daysSinceContribution: 'Days Since Last Contribution',
      priority: 'Priority Level',
      type: 'Alert Type',
    };
    
    return labelMap[key] || key.replace(/([A-Z])/g, ' $1').trim();
  };

  // Helper to format values
  const formatValue = (key: string, value: unknown): string => {
    const strValue = String(value);
    
    // Format status values
    if (key === 'status') {
      const statusMap: Record<string, string> = {
        under: 'Under-insured',
        adequate: 'Adequately Insured',
        over: 'Over-insured',
      };
      return statusMap[strValue] || strValue;
    }
    
    // Format priority
    if (key === 'priority') {
      const priorityMap: Record<string, string> = {
        low: 'Low Priority',
        medium: 'Medium Priority',
        high: 'High Priority',
      };
      return priorityMap[strValue] || strValue;
    }
    
    // Format type
    if (key === 'type') {
      const typeMap: Record<string, string> = {
        missed_contribution: 'Missed Contribution',
        milestone: 'Milestone Alert',
        review_due: 'Review Recommended',
      };
      return typeMap[strValue] || strValue;
    }
    
    return strValue;
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <Badge className={confidenceColor[confidence]} variant="outline">
            {confidence}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">{calcs.summary}</div>
        
        <div className="space-y-2 text-sm border-t pt-3">
          {Object.entries(calcs.numbers).map(([key, value]) => (
            <div key={key} className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {formatFieldName(key)}:
              </span>
              <span className="font-semibold">{formatValue(key, value)}</span>
            </div>
          ))}
        </div>

        <div className="space-y-2 pt-2">
          {hasChart && onViewChart && (
            <Button
              variant="outline"
              size="sm"
              onClick={onViewChart}
              className="w-full bg-gradient-to-r from-blue-50 to-green-50 hover:from-blue-100 hover:to-green-100 border-blue-200"
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              View Chart
            </Button>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onExplain}
              className="flex-1"
            >
              <Info className="h-4 w-4 mr-1" />
              Explain
            </Button>
            <Button
              variant={isAdded ? 'default' : 'outline'}
              size="sm"
              onClick={onAddToDraft}
              className={`flex-1 transition-all ${
                isAdded 
                  ? 'bg-green-600 hover:bg-green-700 text-white border-green-600' 
                  : 'hover:bg-slate-100'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Added - Click to Remove
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-1" />
                  Add to Draft
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
