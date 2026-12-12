/**
 * P&L Chart Component
 * Visualizes profit/loss over time
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useMemo } from 'react';

interface Trade {
  id: string;
  exitTime?: string;
  pnl?: number;
}

export default function PnLChart() {
  const { data, isLoading } = useQuery({
    queryKey: ['closedTrades', 100, 0],
    queryFn: () => api.getClosedTrades(100, 0),
    refetchInterval: 15000,
  });

  const trades = data?.data || [];

  const chartData = useMemo(() => {
    const closedTrades = trades.filter((t: Trade) => t.exitTime && t.pnl !== undefined);
    
    if (closedTrades.length === 0) return { points: [], cumulativePnL: 0, minY: 0, maxY: 0 };

    // Calculate cumulative P&L
    let cumulative = 0;
    const points = closedTrades.map((trade: Trade) => {
      cumulative += trade.pnl || 0;
      return {
        time: new Date(trade.exitTime!).getTime(),
        pnl: cumulative,
      };
    });

    const pnlValues = points.map((p: { pnl: number }) => p.pnl);
    const minY = Math.min(0, ...pnlValues);
    const maxY = Math.max(0, ...pnlValues);

    return {
      points,
      cumulativePnL: cumulative,
      minY,
      maxY,
    };
  }, [trades]);

  const { points, cumulativePnL, minY, maxY } = chartData;

  // SVG dimensions
  const width = 600;
  const height = 300;
  const padding = 40;
  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;

  // Create SVG path
  const createPath = () => {
    if (points.length === 0) return '';

    const minTime = points[0].time;
    const maxTime = points[points.length - 1].time;
    const timeRange = maxTime - minTime || 1;
    const yRange = maxY - minY || 1;

    const pathPoints = points.map((point: { time: number; pnl: number }, index: number) => {
      const x = padding + ((point.time - minTime) / timeRange) * chartWidth;
      const y = padding + chartHeight - ((point.pnl - minY) / yRange) * chartHeight;
      return `${index === 0 ? 'M' : 'L'} ${x},${y}`;
    });

    return pathPoints.join(' ');
  };

  // Zero line Y position
  const zeroY = padding + chartHeight - ((0 - minY) / (maxY - minY || 1)) * chartHeight;

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Cumulative P&L
        </h3>
        <div className="text-right">
          <div className="text-2xl font-bold">
            <span
              className={
                cumulativePnL >= 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }
            >
              {cumulativePnL >= 0 ? '+' : ''}
              {cumulativePnL.toFixed(4)} SOL
            </span>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {points.length} trades
          </div>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="text-center py-16">
          <svg
            className="mx-auto h-16 w-16 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <p className="mt-4 text-gray-500 dark:text-gray-400">No trade data yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Complete some trades to see your P&L chart
          </p>
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto"
            style={{ maxHeight: '300px' }}
          >
            {/* Grid lines */}
            <line
              x1={padding}
              y1={zeroY}
              x2={width - padding}
              y2={zeroY}
              stroke="currentColor"
              className="text-gray-300 dark:text-gray-600"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Area fill */}
            {points.length > 0 && (
              <path
                d={`${createPath()} L ${width - padding},${zeroY} L ${padding},${zeroY} Z`}
                fill={cumulativePnL >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)'}
              />
            )}

            {/* Line */}
            <path
              d={createPath()}
              fill="none"
              stroke={cumulativePnL >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Y-axis labels */}
            <text
              x={padding - 10}
              y={padding}
              textAnchor="end"
              className="text-xs fill-gray-500 dark:fill-gray-400"
            >
              {maxY.toFixed(3)}
            </text>
            <text
              x={padding - 10}
              y={zeroY}
              textAnchor="end"
              className="text-xs fill-gray-500 dark:fill-gray-400"
            >
              0
            </text>
            <text
              x={padding - 10}
              y={height - padding}
              textAnchor="end"
              className="text-xs fill-gray-500 dark:fill-gray-400"
            >
              {minY.toFixed(3)}
            </text>

            {/* Axes */}
            <line
              x1={padding}
              y1={padding}
              x2={padding}
              y2={height - padding}
              stroke="currentColor"
              className="text-gray-300 dark:text-gray-600"
              strokeWidth="1"
            />
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="currentColor"
              className="text-gray-300 dark:text-gray-600"
              strokeWidth="1"
            />
          </svg>
        </div>
      )}

      {/* Stats */}
      {points.length > 0 && (
        <div className="mt-6 grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">First Trade</div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {new Date(points[0].time).toLocaleDateString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Last Trade</div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {new Date(points[points.length - 1].time).toLocaleDateString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Trades</div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {points.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
