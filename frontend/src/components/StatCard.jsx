import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../utils/constants';

const StatCard = ({ title, value, icon: Icon, trend, trendLabel, isCurrency = false }) => (
  <div className="card-hover p-6">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-dark-400 font-medium">{title}</p>
        <p className="text-3xl font-bold text-dark-50 mt-2">
          {isCurrency ? formatCurrency(value) : value?.toLocaleString() ?? '0'}
        </p>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 mt-2 text-xs ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{trendLabel || `${Math.abs(trend)}%`}</span>
          </div>
        )}
      </div>
      <div className="w-12 h-12 rounded-xl bg-primary-600/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary-500" />
      </div>
    </div>
  </div>
);

export default StatCard;
