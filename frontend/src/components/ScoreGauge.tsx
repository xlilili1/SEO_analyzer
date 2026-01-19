import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';

interface ScoreGaugeProps {
    score: number;
}

export function ScoreGauge({ score }: ScoreGaugeProps) {
    const data = [
        { name: 'Score', value: score },
        { name: 'Remaining', value: 100 - score },
    ];

    let color = '#ef4444'; // Red
    if (score >= 90) color = '#22c55e'; // Green
    else if (score >= 50) color = '#eab308'; // Yellow

    return (
        <div className="h-64 w-full flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        startAngle={180}
                        endAngle={0}
                        paddingAngle={0}
                        dataKey="value"
                    >
                        <Cell key="score" fill={color} />
                        <Cell key="bg" fill="#f3f4f6" />
                        <Label
                            value={score}
                            position="center"
                            className="text-4xl font-bold fill-gray-900"
                        />
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <div className="text-gray-500 font-medium -mt-10">Overall SEO Score</div>
        </div>
    );
}
