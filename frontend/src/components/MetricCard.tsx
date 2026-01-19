import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

interface MetricCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    className?: string;
    iconColor?: string;
}

export function MetricCard({ label, value, icon: Icon, trend, className, iconColor = "text-indigo-600" }: MetricCardProps) {
    return (
        <div className={twMerge("bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6", className)}>
            <div className="flex items-center">
                <div className={clsx("flex-shrink-0 rounded-md p-3 bg-opacity-10", iconColor.replace('text-', 'bg-'))}>
                    <Icon className={clsx("h-6 w-6", iconColor)} aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                    <dt className="text-sm font-medium text-gray-500 truncate">{label}</dt>
                    <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">{value}</div>
                        {trend && (
                            <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                                {trend}
                            </div>
                        )}
                    </dd>
                </div>
            </div>
        </div>
    );
}
