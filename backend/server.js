import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend server is running' });
});

// KPI endpoint with mock data
app.get('/api/kpi', (req, res) => {
  const kpiData = {
    totalContacts: 150,
    totalCampaigns: 25,
    textsSent: 450,
    callsMade: 89,
    emailsSent: 320,
    totalTouchpoints: 859,
    newPolicies: 45,
    revenue: 125000,
    totalPipelineValue: 450000,
    weightedPipelineValue: 275000,
    openRate: '48%',
    replyRate: '25%',
    revenueByMonthData: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [{
        label: 'Revenue',
        data: [18000, 22000, 19000, 25000, 21000, 23000],
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 2
      }]
    },
    pipelineValueTrendData: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Total Pipeline',
          data: [380000, 420000, 390000, 450000, 430000, 450000],
          backgroundColor: 'rgba(34, 197, 94, 0.2)',
          borderColor: 'rgba(34, 197, 94, 1)',
          borderWidth: 2,
          fill: true
        },
        {
          label: 'Weighted Pipeline',
          data: [220000, 250000, 240000, 275000, 260000, 275000],
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2,
          fill: true
        }
      ]
    },
    claimStatusData: {
      labels: ['Pending', 'Approved', 'Denied', 'Under Review'],
      datasets: [{
        data: [45, 120, 15, 30],
        backgroundColor: [
          'rgba(251, 191, 36, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(59, 130, 246, 0.8)'
        ],
        borderColor: [
          'rgba(251, 191, 36, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(59, 130, 246, 1)'
        ],
        borderWidth: 2
      }]
    },
    policyTypeDistributionData: {
      labels: ['Auto', 'Home', 'Life', 'Business', 'Health'],
      datasets: [{
        data: [35, 25, 20, 15, 5],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(5, 150, 105, 0.8)',
          'rgba(4, 120, 87, 0.8)',
          'rgba(6, 95, 70, 0.8)'
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(5, 150, 105, 1)',
          'rgba(4, 120, 87, 1)',
          'rgba(6, 95, 70, 1)'
        ],
        borderWidth: 2
      }]
    }
  };

  res.json(kpiData);
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});