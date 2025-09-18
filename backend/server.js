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


// Import Outlook email service (temporarily disabled)
// import { sendOutlookEmail, scheduleOutlookEmail, getOutlookProfile, getRecentSentEmails } from './helpers/outlookEmailService.js';

// Outlook Email Endpoints (temporarily disabled)
/*
app.post('/api/outlook/send-email', async (req, res) => {
  try {
    const { userEmail, emailData } = req.body;
    
    if (!userEmail || !emailData) {
      return res.status(400).json({ 
        success: false, 
        error: 'User email and email data are required' 
      });
    }

    const result = await sendOutlookEmail(userEmail, emailData);
    res.json(result);

  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to send email' 
    });
  }
});

app.post('/api/outlook/schedule-email', async (req, res) => {
  try {
    const { userEmail, emailData, scheduleTime } = req.body;
    
    if (!userEmail || !emailData || !scheduleTime) {
      return res.status(400).json({ 
        success: false, 
        error: 'User email, email data, and schedule time are required' 
      });
    }

    const result = await scheduleOutlookEmail(userEmail, emailData, new Date(scheduleTime));
    res.json(result);

  } catch (error) {
    console.error('Schedule email error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to schedule email' 
    });
  }
});

app.get('/api/outlook/profile/:userEmail', async (req, res) => {
  try {
    const { userEmail } = req.params;
    
    if (!userEmail) {
      return res.status(400).json({ 
        success: false, 
        error: 'User email is required' 
      });
    }

    const profile = await getOutlookProfile(userEmail);
    res.json({ success: true, profile });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to get profile' 
    });
  }
});

app.get('/api/outlook/sent-emails/:userEmail', async (req, res) => {
  try {
    const { userEmail } = req.params;
    const { limit = 10 } = req.query;
    
    if (!userEmail) {
      return res.status(400).json({ 
        success: false, 
        error: 'User email is required' 
      });
    }

    const emails = await getRecentSentEmails(userEmail, parseInt(limit));
    res.json({ success: true, emails });

  } catch (error) {
    console.error('Get sent emails error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to get sent emails' 
    });
  }
});
*/

// Email Templates API Routes
app.post('/api/email-templates', async (req, res) => {
  try {
    const { title, subject, content, category } = req.body;
    
    if (!title || !subject || !content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Title, subject, and content are required' 
      });
    }

    // Create template with mock user ID for now
    // In production, you would get this from authentication
    const template = {
      id: Date.now().toString(),
      title,
      subject,
      content,
      category: category || 'MY TEMPLATES',
      created_by: 'mock-user-id',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    res.json({ 
      success: true, 
      template,
      message: 'Email template saved successfully' 
    });

  } catch (error) {
    console.error('Create email template error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create email template' 
    });
  }
});

app.get('/api/email-templates', async (req, res) => {
  try {
    // For now, return mock data
    // In a real implementation, you would fetch from database
    const templates = [
      {
        id: '1',
        title: 'Welcome Email',
        subject: 'Welcome to Our Services',
        content: '<p>Dear {{first_name}},</p><p>Welcome to our insurance services!</p>',
        category: 'MY TEMPLATES',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Policy Renewal Reminder',
        subject: 'Your Policy Renewal is Coming Up',
        content: '<p>Dear {{first_name}},</p><p>This is a friendly reminder about your policy renewal.</p>',
        category: 'KEEP-IN-TOUCH',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    res.json({ 
      success: true, 
      templates 
    });

  } catch (error) {
    console.error('Get email templates error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch email templates' 
    });
  }
});

app.put('/api/email-templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subject, content, category } = req.body;
    
    if (!title || !subject || !content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Title, subject, and content are required' 
      });
    }

    // Update template with mock data
    const template = {
      id,
      title,
      subject,
      content,
      category: category || 'MY TEMPLATES',
      created_by: 'mock-user-id',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    res.json({ 
      success: true, 
      template,
      message: 'Email template updated successfully' 
    });

  } catch (error) {
    console.error('Update email template error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to update email template' 
    });
  }
});

app.delete('/api/email-templates/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // For now, return a success response
    res.json({ 
      success: true, 
      message: 'Email template deleted successfully' 
    });

  } catch (error) {
    console.error('Delete email template error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to delete email template' 
    });
  }
});

// Social Media Posts API Routes
app.post('/api/social-media-posts', async (req, res) => {
  try {
    const { title, content, platforms, scheduled_at, status, media_url, category } = req.body;
    
    if (!content || !platforms || platforms.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Content and platforms are required' 
      });
    }

    // For now, we'll return a success response
    const post = {
      id: Date.now().toString(),
      title: title || 'Untitled Post',
      content,
      platforms,
      scheduled_at,
      status: status || 'draft',
      media_url,
      category: category || 'General',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    res.json({ 
      success: true, 
      post,
      message: 'Social media post saved successfully' 
    });

  } catch (error) {
    console.error('Create social media post error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create social media post' 
    });
  }
});

app.get('/api/social-media-posts', async (req, res) => {
  try {
    // For now, return mock data
    const posts = [
      {
        id: '1',
        title: 'Insurance Tips',
        content: 'Protect what matters most with comprehensive insurance coverage.',
        platforms: ['facebook', 'instagram'],
        scheduled_at: null,
        status: 'published',
        media_url: null,
        category: 'General',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Customer Success Story',
        content: 'Thank you to our valued customer for trusting us with their insurance needs.',
        platforms: ['linkedin'],
        scheduled_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        status: 'scheduled',
        media_url: null,
        category: 'Customer Stories',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    res.json({ 
      success: true, 
      posts 
    });

  } catch (error) {
    console.error('Get social media posts error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch social media posts' 
    });
  }
});

app.put('/api/social-media-posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, platforms, scheduled_at, status, media_url, category } = req.body;
    
    if (!content || !platforms || platforms.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Content and platforms are required' 
      });
    }

    // For now, return a success response
    const post = {
      id,
      title: title || 'Untitled Post',
      content,
      platforms,
      scheduled_at,
      status: status || 'draft',
      media_url,
      category: category || 'General',
      updated_at: new Date().toISOString()
    };

    res.json({ 
      success: true, 
      post,
      message: 'Social media post updated successfully' 
    });

  } catch (error) {
    console.error('Update social media post error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to update social media post' 
    });
  }
});

app.delete('/api/social-media-posts/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // For now, return a success response
    res.json({ 
      success: true, 
      message: 'Social media post deleted successfully' 
    });

  } catch (error) {
    console.error('Delete social media post error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to delete social media post' 
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

