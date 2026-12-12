/**
 * Filter Configuration Component
 * Allows editing filter settings
 */

'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

interface FilterConfig {
  name: string;
  enabled: boolean;
  minMarketCap?: number;
  maxMarketCap?: number;
  minLiquidity?: number;
  maxAge?: number;
  minVolume5m?: number;
  minVolume1h?: number;
  minVolume24h?: number;
  minPriceChange5m?: number;
  minPriceChange1h?: number;
  minHolders?: number;
  maxTop10HoldingsPercent?: number;
  requireLiquidityLock?: boolean;
  requireNoMintAuth?: boolean;
  requireNoFreezeAuth?: boolean;
  minBuyPressure?: number;
  maxDevHoldingsPercent?: number;
}

export default function FilterSettings() {
  const [editingFilter, setEditingFilter] = useState<FilterConfig | null>(null);
  const [showForm, setShowForm] = useState(false);
  
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['filters'],
    queryFn: api.getFilters,
  });

  const filters = data?.data || [];

  const updateMutation = useMutation({
    mutationFn: async (newFilters: FilterConfig[]) => {
      return api.updateFilters(newFilters);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['filters'] });
      setShowForm(false);
      setEditingFilter(null);
      alert('Filters updated successfully!');
    },
    onError: (error: any) => {
      alert(`Update failed: ${error.message || 'Unknown error'}`);
    },
  });

  const handleEdit = (filter: FilterConfig) => {
    setEditingFilter({ ...filter });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!editingFilter) return;
    
    const updatedFilters = filters.map((f: FilterConfig) => 
      f.name === editingFilter.name ? editingFilter : f
    );
    
    updateMutation.mutate(updatedFilters);
  };

  const handleInputChange = (field: keyof FilterConfig, value: any) => {
    if (!editingFilter) return;
    
    setEditingFilter({
      ...editingFilter,
      [field]: value,
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filter Configuration
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
        >
          {showForm ? 'Hide' : 'Edit Filters'}
        </button>
      </div>

      {/* Current Filters Summary */}
      <div className="space-y-3 mb-6">
        {filters.map((filter: FilterConfig) => (
          <div
            key={filter.name}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${filter.enabled ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="font-medium text-gray-900 dark:text-white">{filter.name}</span>
            </div>
            <button
              onClick={() => handleEdit(filter)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      {/* Edit Form */}
      {showForm && editingFilter && (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
            Editing: {editingFilter.name}
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Enabled Toggle */}
            <div className="col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingFilter.enabled}
                  onChange={(e) => handleInputChange('enabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Filter Enabled
                </span>
              </label>
            </div>

            {/* Market Cap */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Market Cap ($)
              </label>
              <input
                type="number"
                value={editingFilter.minMarketCap || ''}
                onChange={(e) => handleInputChange('minMarketCap', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Market Cap ($)
              </label>
              <input
                type="number"
                value={editingFilter.maxMarketCap || ''}
                onChange={(e) => handleInputChange('maxMarketCap', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Liquidity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Liquidity ($)
              </label>
              <input
                type="number"
                value={editingFilter.minLiquidity || ''}
                onChange={(e) => handleInputChange('minLiquidity', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Age */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Age (minutes)
              </label>
              <input
                type="number"
                value={editingFilter.maxAge || ''}
                onChange={(e) => handleInputChange('maxAge', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Volume Filters */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Volume 5m ($)
              </label>
              <input
                type="number"
                value={editingFilter.minVolume5m || ''}
                onChange={(e) => handleInputChange('minVolume5m', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Volume 1h ($)
              </label>
              <input
                type="number"
                value={editingFilter.minVolume1h || ''}
                onChange={(e) => handleInputChange('minVolume1h', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Volume 24h ($)
              </label>
              <input
                type="number"
                value={editingFilter.minVolume24h || ''}
                onChange={(e) => handleInputChange('minVolume24h', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Price Change */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Price Change 5m (%)
              </label>
              <input
                type="number"
                value={editingFilter.minPriceChange5m || ''}
                onChange={(e) => handleInputChange('minPriceChange5m', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Holders */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Holders
              </label>
              <input
                type="number"
                value={editingFilter.minHolders || ''}
                onChange={(e) => handleInputChange('minHolders', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Top 10 Holdings (%)
              </label>
              <input
                type="number"
                value={editingFilter.maxTop10HoldingsPercent || ''}
                onChange={(e) => handleInputChange('maxTop10HoldingsPercent', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Buy Pressure */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Buy Pressure Ratio
              </label>
              <input
                type="number"
                step="0.1"
                value={editingFilter.minBuyPressure || ''}
                onChange={(e) => handleInputChange('minBuyPressure', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>

            {/* Safety Toggles */}
            <div className="col-span-2 space-y-2 pt-4 border-t border-gray-200 dark:border-gray-700">
              <h5 className="font-medium text-gray-900 dark:text-white mb-3">Safety Checks</h5>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingFilter.requireLiquidityLock || false}
                  onChange={(e) => handleInputChange('requireLiquidityLock', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Require Liquidity Lock
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingFilter.requireNoMintAuth || false}
                  onChange={(e) => handleInputChange('requireNoMintAuth', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Require No Mint Authority
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingFilter.requireNoFreezeAuth || false}
                  onChange={(e) => handleInputChange('requireNoFreezeAuth', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Require No Freeze Authority
                </span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex-1 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingFilter(null);
              }}
              disabled={updateMutation.isPending}
              className="px-6 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
