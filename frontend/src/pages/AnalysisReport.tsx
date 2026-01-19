import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { ScoreGauge } from '../components/ScoreGauge';
import { SeverityChart } from '../components/SeverityChart';
import { MetricCard } from '../components/MetricCard';
import { AlertCircle, FileText, CheckCircle, Clock } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';

export default function AnalysisReport() {
    const { id } = useParams<{ id: string }>();
    const [activeTab, setActiveTab] = useState('all');

    const { data, isLoading, error } = useQuery({
        queryKey: ['analysis', id],
        queryFn: async () => {
            const res = await api.get(`/analyses/${id}/report`);
            return res.data;
        },
        refetchInterval: (query) => {
            const data = query.state.data;
            if (data?.analysis?.status === 'completed' || data?.analysis?.status === 'failed') {
                return false;
            }
            return 1000;
        }
    });

    if (isLoading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div></div>;
    if (error) return <div className="p-8 text-center text-red-600 bg-red-50 rounded-lg">Error loading analysis</div>;

    const { analysis, issues } = data;
    const summary = analysis.summary || {};

    if (analysis.status !== 'completed' && analysis.status !== 'failed') {
        return (
            <div className="max-w-3xl mx-auto mt-20 text-center">
                <h2 className="text-3xl font-bold text-gray-900">Analysis in Progress</h2>
                <p className="mt-4 text-gray-500">We are crawling your site and running automated checks...</p>
                <div className="mt-10 flex justify-center">
                    <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                </div>
                {/* Simple CSS loader or use an icon */}
                <div className="animate-pulse flex space-x-4 justify-center mt-6">
                    <div className="h-2 w-2 bg-indigo-600 rounded-full"></div>
                    <div className="h-2 w-2 bg-indigo-600 rounded-full"></div>
                    <div className="h-2 w-2 bg-indigo-600 rounded-full"></div>
                </div>
            </div>
        )
    }

    const issuesCount = summary.issues_count || { critical: 0, warning: 0, info: 0 };
    const filteredIssues = activeTab === 'all' ? issues : issues.filter((i: any) => i.severity === activeTab);

    return (
        <div className="space-y-8 pb-20">
            {/* Header Stat Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Score Card */}
                <div className="bg-white overflow-hidden shadow rounded-lg p-6 flex flex-col items-center justify-center lg:col-span-1">
                    <ScoreGauge score={summary.score || 0} />
                </div>

                {/* Charts & Metrics */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white overflow-hidden shadow rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Issue Severity</h3>
                        <SeverityChart
                            critical={issuesCount.critical}
                            warning={issuesCount.warning}
                            info={issuesCount.info}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <MetricCard
                            label="Pages Crawled"
                            value={summary.pages_crawled || 0}
                            icon={FileText}
                            iconColor="text-blue-600"
                        />
                        <MetricCard
                            label="Critical Issues"
                            value={issuesCount.critical || 0}
                            icon={AlertCircle}
                            iconColor="text-red-600"
                        />
                    </div>
                </div>
            </div>

            {/* Issues List Section */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex" aria-label="Tabs">
                        {['all', 'critical', 'warning', 'info'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={clsx(
                                    activeTab === tab
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                    'w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm capitalize'
                                )}
                            >
                                {tab}
                                <span className={clsx(
                                    "ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium md:inline-block hidden",
                                    tab === 'critical' ? 'bg-red-100 text-red-800' :
                                        tab === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                            tab === 'info' ? 'bg-blue-100 text-blue-800' :
                                                'bg-gray-100 text-gray-800'
                                )}>
                                    {tab === 'all' ? issues.length : issuesCount[tab]}
                                </span>
                            </button>
                        ))}
                    </nav>
                </div>

                <ul role="list" className="divide-y divide-gray-200">
                    {filteredIssues.map((issue: any) => (
                        <li key={issue.id} className="p-6 hover:bg-gray-50 transition-colors">
                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    {issue.severity === 'critical' && <AlertCircle className="h-6 w-6 text-red-500" />}
                                    {issue.severity === 'warning' && <AlertCircle className="h-6 w-6 text-yellow-500" />}
                                    {issue.severity === 'info' && <CheckCircle className="h-6 w-6 text-blue-500" />}
                                </div>
                                <div className="ml-4 w-full">
                                    <div className="flex justify-between">
                                        <p className="text-sm font-medium text-indigo-600 truncate">
                                            {issue.code}
                                        </p>
                                        <span className="text-xs text-gray-400">
                                            Confidence: High
                                        </span>
                                    </div>
                                    <h4 className="text-lg font-bold text-gray-900 mt-1">{issue.title}</h4>
                                    <p className="mt-2 text-sm text-gray-600">{issue.description}</p>

                                    <div className="mt-4 bg-gray-50 p-4 rounded-md border border-gray-100">
                                        <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wide">Recommendation</h5>
                                        <p className="mt-1 text-sm text-gray-800">{issue.recommendation}</p>
                                    </div>

                                    {issue.page && (
                                        <div className="mt-3 text-xs text-gray-400 flex items-center">
                                            <FileText className="h-3 w-3 mr-1" />
                                            Found on: <a href={issue.page.url} target="_blank" className="hover:underline ml-1">{issue.page.url}</a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                    {filteredIssues.length === 0 && (
                        <div className="p-12 text-center text-gray-500">
                            No issues found in this category. Good job!
                        </div>
                    )}
                </ul>
            </div>
        </div>
    );
}
