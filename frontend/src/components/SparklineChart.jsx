import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const SparklineChart = ({ data, color = '#16C784', width = 100, height = 32 }) => {
    if (!data || data.length === 0) return <div style={{ width, height }} />;

    return (
        <div style={{ width, height }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={1.5}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

// Generate mock sparkline data
export const generateSparklineData = (trend = 'up', points = 20) => {
    const data = [];
    let value = 50 + Math.random() * 50;
    const direction = trend === 'up' ? 1 : -1;

    for (let i = 0; i < points; i++) {
        value += (Math.random() - 0.45) * 8 * direction;
        value = Math.max(10, Math.min(100, value));
        data.push({ value: Math.round(value * 100) / 100 });
    }
    return data;
};

export default SparklineChart;
