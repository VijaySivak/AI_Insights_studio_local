'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TrendingUp, DollarSign } from 'lucide-react';

interface ChartModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  chartType: 'retirement' | 'option-comparison';
  data: {
    currentBalance?: number;
    projectedBalance?: number;
    targetBalance?: number;
    currentAge?: number;
    retirementAge?: number;
    currentFee?: string;
    peerFee?: string;
    returns?: { '1y': string; '3y': string; '5y': string };
  };
}

export function ChartModal({
  open,
  onOpenChange,
  title,
  chartType,
  data,
}: ChartModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto !bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle className="text-slate-900 flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            Visual projection based on current data
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {chartType === 'retirement' && (
            <RetirementChart data={data} />
          )}
          
          {chartType === 'option-comparison' && (
            <OptionComparisonChart data={data} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function RetirementChart({ data }: { data: ChartModalProps['data'] }) {
  const { currentBalance = 0, projectedBalance = 0, targetBalance = 0, currentAge = 35, retirementAge = 65 } = data;
  
  const years = retirementAge - currentAge;
  const maxValue = Math.max(projectedBalance, targetBalance);
  
  // Calculate projected growth over years
  const projectionPoints = [];
  for (let i = 0; i <= years; i += 5) {
    const age = currentAge + i;
    const balance = currentBalance * Math.pow(1.065, i);
    projectionPoints.push({ age, balance });
  }
  
  return (
    <div className="space-y-4">
      {/* Visual Bar Chart */}
      <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Retirement Projection</h3>
        
        {/* Current Balance */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Current Balance</span>
            <span className="font-semibold text-blue-600">
              ${(currentBalance / 1000).toFixed(0)}k
            </span>
          </div>
          <div className="h-8 bg-white rounded overflow-hidden border border-slate-200">
            <div 
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${(currentBalance / maxValue) * 100}%` }}
            />
          </div>
        </div>

        {/* Projected Balance */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Projected Balance (Age {retirementAge})</span>
            <span className="font-semibold text-green-600">
              ${(projectedBalance / 1000).toFixed(0)}k
            </span>
          </div>
          <div className="h-8 bg-white rounded overflow-hidden border border-slate-200">
            <div 
              className="h-full bg-green-500 transition-all duration-500"
              style={{ width: `${(projectedBalance / maxValue) * 100}%` }}
            />
          </div>
        </div>

        {/* Target Balance */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Target Balance</span>
            <span className="font-semibold text-orange-600">
              ${(targetBalance / 1000).toFixed(0)}k
            </span>
          </div>
          <div className="h-8 bg-white rounded overflow-hidden border border-slate-200">
            <div 
              className="h-full bg-orange-500 transition-all duration-500"
              style={{ width: `${(targetBalance / maxValue) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Growth Timeline */}
      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Projected Growth Timeline</h3>
        <div className="space-y-2">
          {projectionPoints.map((point, idx) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <span className="text-slate-600 w-20">Age {point.age}</span>
              <div className="flex-1 mx-4">
                <div className="h-6 bg-white rounded overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-400 to-green-500 transition-all"
                    style={{ width: `${(point.balance / maxValue) * 100}%` }}
                  />
                </div>
              </div>
              <span className="font-medium text-slate-900 w-24 text-right">
                ${(point.balance / 1000).toFixed(0)}k
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gap Analysis */}
      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-3">
          <DollarSign className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">Gap Analysis</h4>
            <p className="text-sm text-blue-700">
              {projectedBalance >= targetBalance 
                ? `You're on track! Projected to exceed target by $${((projectedBalance - targetBalance) / 1000).toFixed(0)}k`
                : `Shortfall of $${((targetBalance - projectedBalance) / 1000).toFixed(0)}k. Consider increasing contributions.`
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionComparisonChart({ data }: { data: ChartModalProps['data'] }) {
  const { currentFee = '0%', peerFee = '0%', returns = { '1y': '0%', '3y': '0%', '5y': '0%' } } = data;
  
  const currentFeeNum = parseFloat(currentFee.replace('%', ''));
  const peerFeeNum = parseFloat(peerFee.replace('%', ''));
  const maxFee = Math.max(currentFeeNum, peerFeeNum);
  
  return (
    <div className="space-y-4">
      {/* Fee Comparison */}
      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Fee Comparison</h3>
        
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Your Current Fee</span>
              <span className="font-semibold text-blue-600">{currentFee}</span>
            </div>
            <div className="h-8 bg-white rounded overflow-hidden border border-slate-200">
              <div 
                className={`h-full transition-all duration-500 ${currentFeeNum > peerFeeNum ? 'bg-orange-500' : 'bg-green-500'}`}
                style={{ width: `${(currentFeeNum / maxFee) * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Peer Median Fee</span>
              <span className="font-semibold text-slate-600">{peerFee}</span>
            </div>
            <div className="h-8 bg-white rounded overflow-hidden border border-slate-200">
              <div 
                className="h-full bg-slate-400 transition-all duration-500"
                style={{ width: `${(peerFeeNum / maxFee) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Performance History */}
      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Return History</h3>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-white rounded border border-slate-200">
            <div className="text-2xl font-bold text-green-600">{returns['1y']}</div>
            <div className="text-xs text-slate-600 mt-1">1 Year</div>
          </div>
          <div className="text-center p-3 bg-white rounded border border-slate-200">
            <div className="text-2xl font-bold text-green-600">{returns['3y']}</div>
            <div className="text-xs text-slate-600 mt-1">3 Years</div>
          </div>
          <div className="text-center p-3 bg-white rounded border border-slate-200">
            <div className="text-2xl font-bold text-green-600">{returns['5y']}</div>
            <div className="text-xs text-slate-600 mt-1">5 Years</div>
          </div>
        </div>
      </div>

      {/* Visual Return Bars */}
      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Return Comparison</h3>
        
        {Object.entries(returns).map(([period, return_val]) => {
          const returnNum = parseFloat(return_val.replace('%', ''));
          const isPositive = returnNum >= 0;
          
          return (
            <div key={period} className="space-y-1 mb-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">{period === '1y' ? '1 Year' : period === '3y' ? '3 Years' : '5 Years'}</span>
                <span className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {return_val}
                </span>
              </div>
              <div className="h-6 bg-white rounded overflow-hidden border border-slate-200">
                <div 
                  className={`h-full transition-all duration-500 ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ width: `${Math.min(Math.abs(returnNum) * 10, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
