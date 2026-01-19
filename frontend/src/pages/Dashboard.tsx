import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Search, Globe, Zap, ShieldCheck } from 'lucide-react';

export default function Dashboard() {
    const [url, setUrl] = useState('');
    const navigate = useNavigate();

    const mutation = useMutation({
        mutationFn: async (newAnalysis: { url: string }) => {
            const res = await api.post('/analyses/', newAnalysis);
            return res.data;
        },
        onSuccess: (data) => {
            navigate(`/analyses/${data.analysis_id}`);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!url) return;
        mutation.mutate({ url });
    };

    return (
        <div className="bg-white">
            {/* Hero Section */}
            <div className="relative isolate px-6 pt-14 lg:px-8">
                <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
                    <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
                <div className="mx-auto max-w-2xl py-12 sm:py-24 lg:py-36">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
                            Optimize your web presence with AI
                        </h1>
                        <p className="mt-6 text-lg leading-8 text-gray-600">
                            Instant technical, on-page, and structural SEO analysis. Enter your URL below to uncover hidden opportunities for growth.
                        </p>
                        <div className="mt-10 flex items-center justify-center gap-x-6">
                            <form onSubmit={handleSubmit} className="w-full max-w-lg">
                                <div className="relative flex items-center">
                                    <input
                                        type="url"
                                        name="url"
                                        id="url"
                                        className="block w-full rounded-full border-0 py-4 pl-6 pr-14 text-gray-900 shadow-xl ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        placeholder="https://example.com"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        required
                                    />
                                    <div className="absolute inset-y-0 right-0 flex py-1.5 pr-1.5">
                                        <button
                                            type="submit"
                                            disabled={mutation.isPending}
                                            className="inline-flex items-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-70 transition-all"
                                        >
                                            {mutation.isPending ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : <Search className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                        {mutation.isError && (
                            <div className="mt-4 text-center text-red-600 text-sm font-semibold bg-red-50 p-2 rounded-lg inline-block">
                                {mutation.error.message}
                            </div>
                        )}
                    </div>
                </div>
                <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
                    <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
            </div>

            {/* Feature Section */}
            <div className="mx-auto max-w-7xl px-6 lg:px-8 pb-24">
                <div className="mx-auto max-w-2xl lg:text-center">
                    <h2 className="text-base font-semibold leading-7 text-indigo-600">Comprehensive Check</h2>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Everything you need to rank higher</p>
                </div>
                <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
                    <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3">
                        <div className="relative pl-16">
                            <dt className="text-base font-semibold leading-7 text-gray-900">
                                <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
                                    <Globe className="h-6 w-6 text-white" aria-hidden="true" />
                                </div>
                                Techical SEO
                            </dt>
                            <dd className="mt-2 text-base leading-7 text-gray-600">Validate canonicals, robots.txt, and status codes to ensuring crawling accessibility.</dd>
                        </div>
                        <div className="relative pl-16">
                            <dt className="text-base font-semibold leading-7 text-gray-900">
                                <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
                                    <Zap className="h-6 w-6 text-white" aria-hidden="true" />
                                </div>
                                Performance Signals
                            </dt>
                            <dd className="mt-2 text-base leading-7 text-gray-600">Check for unoptimized assets and layout shifts that hurt user experience.</dd>
                        </div>
                        <div className="relative pl-16">
                            <dt className="text-base font-semibold leading-7 text-gray-900">
                                <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
                                    <ShieldCheck className="h-6 w-6 text-white" aria-hidden="true" />
                                </div>
                                On-Page Structure
                            </dt>
                            <dd className="mt-2 text-base leading-7 text-gray-600">Ensure proper H1s, Meta titles, and accessibility attributes are in place.</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
