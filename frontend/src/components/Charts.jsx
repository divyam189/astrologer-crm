import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1E293B',
      titleColor: '#F1F5F9',
      bodyColor: '#CBD5E1',
      borderColor: '#334155',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(51, 65, 85, 0.3)' },
      ticks: { color: '#94A3B8' },
    },
    y: {
      grid: { color: 'rgba(51, 65, 85, 0.3)' },
      ticks: { color: '#94A3B8' },
      beginAtZero: true,
    },
  },
};

export const ConsultationChart = ({ data = [] }) => {
  const chartData = {
    labels: data.map((d) => {
      const [year, month] = d.month.split('-');
      return new Date(year, month - 1).toLocaleDateString('en-IN', { month: 'short' });
    }),
    datasets: [
      {
        label: 'Consultations',
        data: data.map((d) => d.count),
        borderColor: '#D97706',
        backgroundColor: 'rgba(217, 119, 6, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#D97706',
        pointBorderColor: '#F59E0B',
        pointRadius: 4,
      },
    ],
  };

  return (
    <div className="h-64">
      <Line data={chartData} options={chartOptions} />
    </div>
  );
};

export const RevenueChart = ({ data = [] }) => {
  const chartData = {
    labels: data.map((d) => {
      const [year, month] = d.month.split('-');
      return new Date(year, month - 1).toLocaleDateString('en-IN', { month: 'short' });
    }),
    datasets: [
      {
        label: 'Revenue',
        data: data.map((d) => d.revenue),
        backgroundColor: 'rgba(245, 158, 11, 0.6)',
        borderColor: '#F59E0B',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="h-64">
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};
