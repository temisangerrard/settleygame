import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, Coins, Users, Trophy, Clock, Gift } from 'lucide-react';

const TokenomicsPage = () => {
  const tokenDistribution = [
    { name: 'Game Rewards/Staking', value: 30, color: '#4F46E5' },
    { name: 'Team', value: 18, color: '#10B981' },
    { name: 'Initial Sale', value: 13, color: '#F59E0B' },
    { name: 'Operations', value: 12, color: '#EC4899' },
    { name: 'Community Treasury', value: 12, color: '#6366F1' },
    { name: 'Airdrop', value: 10, color: '#8B5CF6' },
    { name: 'Protocol-Owned Liquidity', value: 5, color: '#14B8A6' }
  ];

  const stakingBenefits = [
    { level: 'Bronze', tokens: '10,000 SET', rolls: '+1', fee: '8%', multiplier: '1.1x' },
    { level: 'Silver', tokens: '50,000 SET', rolls: '+2', fee: '6%', multiplier: '1.25x' },
    { level: 'Gold', tokens: '100,000 SET', rolls: '+3', fee: '4%', multiplier: '1.5x' },
    { level: 'Platinum', tokens: '500,000 SET', rolls: '+4', fee: '2%', multiplier: '2x' }
  ];

  const airdropCriteria = [
    { title: 'Early Players', reward: '5,000 SET', criteria: 'Played in testnet phase' },
    { title: 'High Volume', reward: '10,000 SET', criteria: 'Top 100 testnet traders' },
    { title: 'Community', reward: '2,500 SET', criteria: 'Active Discord members' },
    { title: 'Referrals', reward: '1,000 SET', criteria: 'Per successful referral' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl text-gray-900 settley-brand">Settley. Tokenomics</h1>
            <p className="text-gray-500">SET Token Ecosystem Overview</p>
          </div>
          <div className="flex items-center gap-2 bg-blue-50 p-2 rounded-lg">
            <Coins className="w-5 h-5 text-blue-500" />
            <span className="font-medium">Total Supply: 1B SET</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Token Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tokenDistribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Staking Benefits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stakingBenefits.map((benefit) => (
                  <div key={benefit.level} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div>
                      <span className="font-medium">{benefit.level}</span>
                      <p className="text-sm text-gray-500">{benefit.tokens}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <p className="text-gray-500">Rolls</p>
                        <p className="font-medium">{benefit.rolls}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Fee</p>
                        <p className="font-medium">{benefit.fee}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Multiplier</p>
                        <p className="font-medium">{benefit.multiplier}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              Airdrop Program
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {airdropCriteria.map((item) => (
                <div key={item.title} className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-medium mb-2">{item.title}</h3>
                  <p className="text-lg font-bold text-purple-600 mb-1">{item.reward}</p>
                  <p className="text-sm text-gray-600">{item.criteria}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Revenue Sharing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span>Platform Fees Distribution</span>
                  <span className="font-medium">40%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Burn Rate</span>
                  <span className="font-medium">10%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Governance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Property management</li>
                <li>• Fee structure updates</li>
                <li>• Game mechanic changes</li>
                <li>• Treasury decisions</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Vesting Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span>Team Vesting</span>
                  <span className="font-medium">3 years</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Team Cliff</span>
                  <span className="font-medium">1 year</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Operations Vesting</span>
                  <span className="font-medium">2 years</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TokenomicsPage;