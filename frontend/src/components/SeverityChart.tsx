import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SeverityChartProps {
    critical: number;
    warning: number;
    info: number;
}

export function SeverityChart({ critical, warning, info }: SeverityChartProps) {
    const data = [
        { name: 'Critical', value: critical, color: '#ef4444' }, // Red-500
        { name: 'Warning', value: warning, color: '#f59e0b' },   // Amber-500
        { name: 'Info', value: info, color: '#3b82f6' },        // Blue-500
    ].filter(d => d.value > 0);

    if (data.length === 0) {
        return <div className="text-gray-500 text-center py-10">No issues found! 🎉</div>;
    }

    return (
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
