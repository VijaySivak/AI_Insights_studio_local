'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Users, TrendingUp, Briefcase, ArrowRight } from 'lucide-react';
import { formatAUD } from '@/lib/au-format';

interface Member {
  member_id: string;
  name: string;
  age: number;
  balance: number;
}

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/members?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      // Ensure data is always an array
      setMembers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching members:', error);
      setMembers([]); // Set to empty array on error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Corporate Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-[#003087] rounded flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-[#003087]">
                    Advisor Insight Studio
                  </h1>
                  <p className="text-xs text-slate-600">Powered by AI</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-slate-600 border-slate-300">
                {members.length} Members
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-white rounded-lg border border-slate-200 p-8 mb-8 shadow-sm">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              Member Portfolio Overview
            </h2>
            <p className="text-lg text-slate-600 mb-6">
              Access comprehensive insights and analytics for each member&apos;s superannuation account.
              Our AI-powered system provides actionable recommendations to help advisors deliver better outcomes.
            </p>
            <div className="flex gap-4 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Real-time data</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>AI-powered insights</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Compliance ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search members by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 border-slate-300 focus:border-[#003087] focus:ring-[#003087] bg-white"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.isArray(members) && members.map((member) => (
              <Card
                key={member.member_id}
                className="group hover:shadow-lg transition-all duration-200 cursor-pointer border border-slate-200 hover:border-[#003087] bg-white"
                onClick={() => router.push(`/members/${member.member_id}`)}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-slate-900 mb-2">
                        {member.name}
                      </CardTitle>
                      <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-700 font-normal">
                        {member.member_id}
                      </Badge>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-[#003087] transition-colors">
                      <Users className="h-5 w-5 text-slate-600 group-hover:text-white transition-colors" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500 uppercase tracking-wide">Age</span>
                        <span className="text-sm font-semibold text-slate-900">{member.age} years</span>
                      </div>
                      <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-300 rounded-full" style={{ width: `${(member.age / 70) * 100}%` }}></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500 uppercase tracking-wide">Account Balance</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="text-xl font-bold text-slate-900">
                          {formatAUD(member.balance)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[#003087] group-hover:text-[#001f52] transition-colors">
                      <span className="text-sm font-medium">View member details</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && members.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No members found. Try a different search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
