import React, { useState, useEffect } from 'react';
import { FiSearch, FiMail, FiImage, FiCreditCard, FiMessageSquare, FiPlus, FiEdit2, FiUser, FiPhone, FiEye, FiRefreshCw, FiX, FiSend, FiSettings, FiCalendar, FiClock } from 'react-icons/fi';
import EmailCampaignModal from '../components/campaigns/EmailCampaignModal';
import SocialMediaModal from '../components/campaigns/SocialMediaModal';
import TextCampaignModal from '../components/campaigns/TextCampaignModal';
import GreetingCardModal from '../components/campaigns/GreetingCardModal';
import AddNoteModal from '../components/campaigns/AddNoteModal';
import NewContactModal from '../components/campaigns/NewContactModal';
import AddPhoneCallModal from '../components/campaigns/AddPhoneCallModal';
import AddActionItemModal from '../components/campaigns/AddActionItemModal';
import { getTextCampaigns, searchContactsAndUsers, getUsers } from '../services/api';
import PixabayImageSearchModal from "../components/media/PixabayImageSearchModal";
import { useToast } from '../hooks/useToast';
import { createEmailTemplate, updateEmailTemplate, getEmailTemplates } from '../services/api';

function Campaigns() {
  const { showSuccess, showInfo, showWarning, showError } = useToast();
  
  const [selectedTab, setSelectedTab] = useState('EMAIL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('Insurance');
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [isNewContactModalOpen, setIsNewContactModalOpen] = useState(false);
  const [isAddPhoneCallModalOpen, setIsAddPhoneCallModalOpen] = useState(false);
  const [isAddActionItemModalOpen, setIsAddActionItemModalOpen] = useState(false);
  const [isFabExpanded, setIsFabExpanded] = useState(false);
  const [fabHoverLabel, setFabHoverLabel] = useState('');
  const [pixabayCards, setPixabayCards] = useState([]);
  const [loadingPixabay, setLoadingPixabay] = useState(false);
  const [searchQuery, setSearchQuery] = useState("greeting cards");
  const [selectedCards, setSelectedCards] = useState([]);
  const [textCampaigns, setTextCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [campaignsError, setCampaignsError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isPixabayModalOpen, setIsPixabayModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState(null);


  // Email templates state
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [emailModalMode, setEmailModalMode] = useState('send'); // 'send', 'edit', 'saveAs'
  
  // Social Media state
  const [socialTemplates, setSocialTemplates] = useState([]);
  const [socialLoading, setSocialLoading] = useState(false);
  const [selectedSocialTemplate, setSelectedSocialTemplate] = useState(null);
  const [socialModalMode, setSocialModalMode] = useState('create');
  
  // Text Campaign state
  const [textTemplates, setTextTemplates] = useState([]);
  const [textLoading, setTextLoading] = useState(false);
  const [selectedTextTemplate, setSelectedTextTemplate] = useState(null);
  const [textModalMode, setTextModalMode] = useState('create');
  
  // Greeting Card Modal state
  const [isGreetingCardModalOpen, setIsGreetingCardModalOpen] = useState(false);
  const [greetingCardMode, setGreetingCardMode] = useState('create'); // 'create', 'edit', 'preview'
  const [selectedGreetingCard, setSelectedGreetingCard] = useState(null);
  const [greetingCardRecipients, setGreetingCardRecipients] = useState([]);
  const [greetingCardMessage, setGreetingCardMessage] = useState('');
  const [greetingCardSchedule, setGreetingCardSchedule] = useState('now');
  const [greetingCardScheduledDate, setGreetingCardScheduledDate] = useState('');
  const [greetingCardScheduledTime, setGreetingCardScheduledTime] = useState('');
  const [greetingCardPlatforms, setGreetingCardPlatforms] = useState(['email']);
  const [greetingCardCustomization, setGreetingCardCustomization] = useState({
    backgroundColor: '#ffffff',
    textColor: '#000000',
    fontFamily: 'Arial',
    fontSize: '16px',
    borderStyle: 'solid',
    borderColor: '#cccccc'
  });

  // Contacts and Users for Greeting Cards
  const [contacts, setContacts] = useState([]);
  const [users, setUsers] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  
  const PIXABAY_API_KEY = import.meta.env.VITE_PIXABAY_API_KEY;

  const fetchPixabayCards = async (query = "greeting cards") => {
    setLoadingPixabay(true);
    try {
      const response = await fetch(
        `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${encodeURIComponent(query)}&image_type=photo&category=backgrounds&per_page=20`
      );
      const data = await response.json();
      setPixabayCards(data.hits || []);
    } catch (error) {
      console.error("Error fetching from Pixabay:", error);
      showError("Failed to load images from Pixabay");
    } finally {
      setLoadingPixabay(false);
    }
  };

  useEffect(() => {
    fetchPixabayCards();
  }, []);

  useEffect(() => {
    fetchTextCampaigns();
    fetchEmailTemplates();
    fetchSocialTemplates();
    fetchTextTemplates();
    fetchContactsAndUsers(); // Fetch contacts and users for greeting cards
  }, [refreshTrigger]);

  const fetchEmailTemplates = async () => {
    try {
      setTemplatesLoading(true);
      const templates = await getEmailTemplates();
      
      // Add sample Keep-in-Touch templates based on screenshots
      const keepInTouchTemplates = [
        {
          id: 'kit-1',
          title: 'September Email Newsletter - Customize',
          subject: 'September Newsletter - Fall Preparation Tips',
          content: `Hi {first_name},

As we transition into fall, it's a great time to prepare for the season ahead. Here are some tips to help you get ready:

1. Home maintenance checklist
2. Insurance coverage review
3. Emergency preparedness

Stay safe and prepared!

Best regards,
Your Insurance Team`
        }
      ];

      setEmailTemplates(templates || []);
      // Add sample templates if none exist
      const sampleTemplates = [
        {
          id: 'sample-1',
          title: 'John Calendar Link',
          subject: 'John Calendar Link',
          content: `Hi {first_name},

15 Minute Phone call

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        { 
          id: 'sample-2',
          title: 'New Policy Email',
          subject: 'Your Insurance Policies',
          content: `Hi {first_name},

This is {sender first_name} from the Cusmano Agency. I wanted to let you know that your {{policy type}} insurance policies have been successfully issued by {{carrier name}}. I have provided the new homeowners' policy information to your mortgage company as well.

I've also sent you an email via PandaDoc with a request to complete e-signatures. This will ensure your policy is fully finalized. Please be on the lookout for that, as it\'s the final step.

For your convenience, I'm sending this email separately with the remaining policy documents attached. You can keep them for your records. If you have any questions or need assistance, don\'t hesitate to reach out - I'm here to help!

Thank you for choosing The Cusmano Agency and {{carrier name}}. I look forward to assisting you with any future needs.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        { 
          id: 'sample-3',
          title: 'Renewals',
          subject: 'Upcoming Renewal',
          content: `Dear {first_name},

We wanted to remind you that your insurance policy with our agency is up for renewal in the next 45 days.

As part of our commitment to providing excellent service, Penny at The Cusmano Agency will be reviewing your premiums to ensure you have the best coverage at the most competitive rates. If you have any concerns or questions regarding your policy or if there are any changes you would like to make, please do not hesitate to reach out to Penny. She can be reached 203-394-6645 or email at penny@cusmanoagency.com.

Thank you for choosing The Cusmano Agency for your insurance needs. We value your business and look forward to serving you for another year.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        { 
          id: 'keep-1',
          title: 'Back-to-School Check-In - Formal',
          subject: 'Quick check-in',
          content: `Hi {first_name},

I hope you're doing well. As the back-to-school season kicks into gear, I just wanted to take a moment to check in.

This time of year often brings new routines and full calendars, and I know how quickly things can get busy. If there's anything you need from me or any way I can be a resource during this transition, please don\'t hesitate to reach out.

Wishing you and your family a smooth and successful start to the school year.

Take care,

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'KEEP-IN-TOUCH',
          created_at: new Date().toISOString(),
          autoStop: '9/16/2025'
        }, 
        {
          id: 'keep-2',
          title: 'Football is Back - GIF - Check-In - Customize',
          subject: 'Checking in',
          content: `Hi {first_name},

I hope you're doing well. With football season underway, I wanted to drop a quick note and say that I hope your favorite team is off to a strong start. At the end of the day, though, football is officially back, which is already a win!

That said, if there's anything I can do to help you score some [INDUSTRY/SERVICE] wins off the field this fall, don\'t hesitate to reach out. I'm here to support you however I can.

Best,

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'KEEP-IN-TOUCH',
          created_at: new Date().toISOString(),
          autoStop: '11/1/2025',
          hasGif: true
        },
        {
          id: 'keep-3',
          title: 'Checking In Post Tornados - Insurance Reminders',
          subject: 'Checking in post-storm',
          content: `Hi {first_name},

I hope you're doing well. After the recent tornados in our area, I wanted to reach out and check in on you and your family. I know how scary these storms can be, and I hope you\'re safe and beginning to recover from any impact.

However, if your property was affected, please know I'm here to help guide you through the next steps. Below are a few important steps to take in the days following a storm like this:

*   Start your claim as soon as you can. Even if you're still assessing the full extent of the damage, it's smart to begin the claims process early. Insurance companies tend to receive a high volume of claims after major weather events, and getting started sooner can help avoid delays.
*   Document all damage. When it\'s safe to do so, use your phone to take photos and videos of any damage — both wide shots and close-ups. This can be essential in supporting your claim.
*   Keep your receipts. If you've had to stay somewhere temporarily or cover other unexpected expenses (like meals or emergency repairs), hold onto those receipts. Depending on your policy, some of these costs may be reimbursed.
*   Review your policy. Now is a good time to revisit your coverage details — especially with more spring and summer storms likely ahead. Understanding what your policy includes can make the recovery process clearer.
*   Inspect for hidden damage. Even if things seem okay at first glance, check your roof, siding, windows, and foundation for smaller issues that might become bigger problems down the road.

Please don't hesitate to reach out if you have questions or need help navigating anything. I\'m here for you — whether you need help filing a claim, understanding your coverage, or just talking through the next steps.

Take care and stay safe,

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'KEEP-IN-TOUCH',
          created_at: new Date().toISOString(),
          autoStop: '12/31/2025'
        },
        {
          id: 'keep-4',
          title: 'Tornado Safety Reminder',
          subject: 'Tornado safety reminders',
          content: `Hi {first_name},

I hope you're doing well. With our area currently under tornado watches and warnings, we wanted to share a few safety reminders to help you and your loved ones stay protected. Tornados can develop quickly and cause serious damage, so preparation is key.

Here are a few important things to keep in mind right now:

1.  Remind your family of the basics
    *   A "tornado watch\" means conditions are favorable — stay tuned and be ready to act.
    *   A "tornado warning\" means a tornado has been spotted or indicated by radar — take shelter immediately.
    *   Be sure to monitor trusted sources like local news and the National Weather Service for real-time updates and alerts.
2.  Know where to go
Shelter in a small, windowless room on the lowest level of a sturdy building you can. If you are not in a sturdy building, try to reach a safer location ahead of the storm. If that's not possible, stay as low as you can and protect your head and neck.

3.  Take cover right away
If you're under a warning, move to your safe location without delay. Protect your head and neck with your arms or objects like pillows or blankets.

4.  Prepare to be without power
Change your phone and devices now. Have flashlights, extra batteries, and a battery-powered radio ready.

5.  Avoid danger after the storm
Once conditions have cleared, be cautious of downed power lines, broken glass, and structural damage. Do not enter damaged buildings until they are confirmed safe.

Please stay safe, and don't hesitate to contact us if any needs arise that we can help with — we\'re here for you.

Take care,

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'KEEP-IN-TOUCH',
          created_at: new Date().toISOString(),
          autoStop: '12/31/2025'
        },
        // Additional Insurance Templates for USA Customer Management
        {
          id: 'insurance-1',
          title: 'Policy Review Request',
          subject: 'Annual Policy Review - Important',
          content: `Dear {first_name},

As your trusted insurance advisor, I wanted to reach out to schedule your annual policy review. This is an important opportunity to ensure your coverage continues to meet your evolving needs and that you're getting the best value for your insurance investment.

During our review, we'll:
• Assess any changes in your life circumstances
• Review coverage limits and deductibles
• Compare rates with other carriers
• Discuss potential discounts and savings opportunities
• Answer any questions you may have

Please call me at 203-394-6645 or reply to this email to schedule a convenient time for your review. I'm here to help ensure you have the right coverage at the best price.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Best regards,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        {
          id: 'insurance-2',
          title: 'Claims Process Guidance',
          subject: 'How to File Your Insurance Claim',
          content: `Hi {first_name},

I hope you're doing well. If you need to file an insurance claim, I'm here to guide you through the process and ensure everything goes smoothly.

Here's what you need to know:

**Immediate Steps:**
• Contact me immediately at 203-394-6645
• Document all damage with photos and videos
• Keep all receipts for temporary repairs or expenses
• Don't dispose of damaged items until we've documented them

**What to Expect:**
• I'll help you file the claim with your insurance company
• An adjuster will be assigned to assess the damage
• We'll work together to ensure you receive fair compensation
• I'll be your advocate throughout the entire process

**Important Reminders:**
• File your claim as soon as possible
• Keep detailed records of all communications
• Don't sign anything without reviewing it first
• Contact me with any questions or concerns

Remember, you don't have to navigate this process alone. I'm here to help you every step of the way.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Sincerely,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        {
          id: 'insurance-3',
          title: 'Premium Payment Reminder',
          subject: 'Payment Due - Policy {policy_number}',
          content: `Dear {first_name},

This is a friendly reminder that your insurance premium payment is due on {due_date} for policy {policy_number}.

**Payment Options:**
• Online: Visit our website at www.cusmanoagency.com
• Phone: Call 203-394-6645 to pay by credit card
• Mail: Send check to 425 Kings Hwy E, Fairfield, CT 06825
• Automatic Payment: Set up recurring payments for convenience

**Important:** To avoid any lapse in coverage, please ensure your payment is received by the due date. If you're experiencing financial difficulties, please contact me immediately to discuss payment options.

If you've already made your payment, please disregard this notice. Thank you for your continued trust in The Cusmano Agency.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Best regards,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        {
          id: 'insurance-4',
          title: 'New Client Welcome',
          subject: 'Welcome to The Cusmano Agency!',
          content: `Dear {first_name},

Welcome to The Cusmano Agency! We're thrilled to have you as our client and look forward to providing you with exceptional insurance service.

**What to Expect:**
• Your policy documents will be emailed within 24 hours
• You'll receive a welcome packet in the mail within 5-7 business days
• I'll be your dedicated point of contact for all insurance needs
• We're available Monday-Friday, 8 AM - 6 PM EST

**Important Information:**
• Policy Number: {policy_number}
• Effective Date: {effective_date}
• Premium Due: {premium_amount} on {due_date}
• My Direct Line: 203-394-6645

**Next Steps:**
• Review your policy documents carefully
• Save our contact information in your phone
• Consider setting up automatic payments for convenience
• Don't hesitate to call with any questions

Thank you for choosing The Cusmano Agency. We're committed to protecting what matters most to you.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Warm regards,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        {
          id: 'insurance-5',
          title: 'Coverage Change Confirmation',
          subject: 'Policy Changes Confirmed - {policy_number}',
          content: `Dear {first_name},

This email confirms the changes made to your insurance policy {policy_number} on {change_date}.

**Changes Made:**
{changes_summary}

**Updated Information:**
• New Premium: {new_premium}
• Effective Date: {effective_date}
• Next Payment Due: {next_due_date}

**Important Notes:**
• Your updated policy documents are attached to this email
• Please review all changes carefully
• Contact me immediately if you have any questions or concerns
• Keep this email for your records

If you need to make any additional changes or have questions about your coverage, please don't hesitate to reach out. I'm here to help ensure you have the right protection for your needs.

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Best regards,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'MY TEMPLATES',
          created_at: new Date().toISOString()
        },
        {
          id: 'insurance-6',
          title: 'Holiday Safety Reminder',
          subject: 'Holiday Safety Tips from Your Insurance Team',
          content: `Hi {first_name},

As we approach the holiday season, I wanted to share some important safety tips to help protect your home and family during this special time of year.

**Home Safety:**
• Check your smoke detectors and carbon monoxide alarms
• Keep Christmas trees well-watered and away from heat sources
• Use surge protectors for holiday lights and decorations
• Never leave candles unattended
• Keep emergency numbers easily accessible

**Travel Safety:**
• Notify us if you'll be away for an extended period
• Consider additional coverage for valuable gifts
• Keep receipts for expensive purchases
• Update your home inventory

**Winter Weather Preparedness:**
• Insulate pipes to prevent freezing
• Keep your home heated to at least 65°F
• Clear snow and ice from walkways
• Have emergency supplies ready

Remember, if you need to file a claim during the holidays, I'm available to help. Don't hesitate to call 203-394-6645 if you have any questions or concerns.

Wishing you and your family a safe and joyful holiday season!

<div style="font-family: sans-serif; font-size: 12px; color: #555; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
<p style="margin: 0; line-height: 1.4;">Happy Holidays,</p>
<p style="margin: 0; line-height: 1.4; font-weight: bold;">Alisha Hanif</p>
<p style="margin: 0; line-height: 1.4;">Customer Service Manager at Cusmano Agency</p>
<p style="margin: 0; line-height: 1.4;">Phone 203-394-6645 | Fax 203-394-6646</p>
<p style="margin: 0; line-height: 1.4;">Web: www.cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">Email: alisha@cusmanoagency.com</p>
<p style="margin: 0; line-height: 1.4;">425 Kings Hwy E, Fairfield, CT 06825</p>
</div>`,
          category: 'KEEP-IN-TOUCH',
          created_at: new Date().toISOString(),
          autoStop: '1/15/2025'
        }
      ];
      
      setEmailTemplates([...templates, ...sampleTemplates]);
    } catch (error) {
      console.error('Error fetching email templates:', error);
      setEmailTemplates([]);
    } finally {
      setTemplatesLoading(false);
    }
  };

  const fetchSocialTemplates = async () => {
    try {
      setSocialLoading(true);
      // In a real app, this would fetch from an API
      setSocialTemplates(socialMediaTemplates);
    } catch (error) {
      console.error('Error fetching social templates:', error);
      setSocialTemplates([]);
    } finally {
      setSocialLoading(false);
    }
  };

  const fetchTextTemplates = async () => {
    try {
      setTextLoading(true);
      // In a real app, this would fetch from an API
      setTextTemplates(textingTemplates);
    } catch (error) {
      console.error('Error fetching text templates:', error);
      setTextTemplates([]);
    } finally {
      setTextLoading(false);
    }
  };

  const fetchTextCampaigns = async () => {
    try {
      setCampaignsLoading(true);
      setCampaignsError(null);
      console.log('📱 Fetching text campaigns...');
      
      const data = await getTextCampaigns();
      setTextCampaigns(data || []);
    } catch (error) {
      console.error('Error fetching text campaigns:', error);
      setCampaignsError(error.message || 'Failed to load campaigns');
      setTextCampaigns([]);
    } finally {
      setCampaignsLoading(false);
    }
  };

  const featuredPosts = [
    {
      id: 1,
      title: "New Year's Resolution - January 1",
      description: "Start the year with a fresh perspective on your insurance needs",
      image: "https://images.pexels.com/photos/1303090/pexels-photo-1303090.jpeg?auto=compress&cs=tinysrgb&w=400",
      isNew: true,
      type: 'email'
    },
    {
      id: 2,
      title: "Winter Safety Tips",
      description: "Keep your family safe during the winter months",
      image: "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400",
      isNew: false,
      type: 'social'
    },
    {
      id: 3,
      title: "Insurance Review Reminder",
      description: "Annual policy review to ensure optimal coverage",
      image: "https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=400",
      isNew: true,
      type: 'email'
    },
    // Real Estate Templates
    {
      id: 're-1',
      title: 'Property Listing Follow-up',
      subject: 'Your Dream Home Awaits - Exclusive Property Preview',
      content: `Hi {first_name},

I hope this email finds you well! I wanted to personally reach out regarding the property we discussed during our recent conversation.

As your dedicated real estate agent, I've been keeping an eye on the market and have found some exciting opportunities that match your criteria perfectly.

🏠 **Featured Properties:**
• 3BR/2BA Colonial in Fairfield - $450,000
• Updated kitchen, hardwood floors, private backyard
• Excellent school district, close to transportation

I'd love to schedule a private showing at your convenience. These properties are moving quickly in today's market, so I recommend acting fast.

Would you be available for a viewing this weekend? I can arrange transportation and provide detailed market analysis for each property.

Best regards,
John Cusmano
Licensed Real Estate Agent
Cusmano Agency
Phone: 203-394-6645
Email: john@cusmanoagency.com`,
      category: 'MY TEMPLATES',
      industry: 'Real Estate',
      type: 'email'
    },
    {
      id: 're-2',
      title: 'Market Update Newsletter',
      subject: 'Fairfield Real Estate Market Report - December 2024',
      content: `Hi {first_name},

I hope you're enjoying the holiday season! As we approach the end of 2024, I wanted to share some important insights about our local real estate market.

📊 **Market Highlights:**
• Average home price: $485,000 (+3.2% from last year)
• Days on market: 28 days (down from 35 last year)
• Inventory levels: 2.1 months supply
• Interest rates: 6.8% (down from 7.2% peak)

🏡 **What This Means for You:**
If you're thinking of selling, now is an excellent time. Low inventory means less competition and potentially higher offers.

If you're buying, the slight rate decrease and increased inventory provide more opportunities to find your perfect home.

I'm here to help you navigate these market conditions. Whether you're buying, selling, or just curious about your home's value, I'd be happy to provide a free consultation.

Warm regards,
John Cusmano
Licensed Real Estate Agent
Cusmano Agency
Phone: 203-394-6645
Email: john@cusmanoagency.com`,
      category: 'KEEP-IN-TOUCH',
      industry: 'Real Estate',
      type: 'email'
    },
    // Healthcare Templates
    {
      id: 'hc-1',
      title: 'Appointment Reminder',
      subject: 'Upcoming Appointment Reminder - {appointment_date}',
      content: `Hi {first_name},

This is a friendly reminder about your upcoming appointment:

📅 **Appointment Details:**
• Date: {appointment_date}
• Time: {appointment_time}
• Provider: Dr. {provider_name}
• Location: {clinic_address}

Please arrive 15 minutes early to complete any necessary paperwork. If you need to reschedule, please call us at least 24 hours in advance.

We look forward to seeing you!

Best regards,
Healthcare Team
Cusmano Medical Center
Phone: 203-394-6645
Email: appointments@cusmanomedical.com`,
      category: 'MY TEMPLATES',
      industry: 'Healthcare',
      type: 'email'
    },
    {
      id: 'hc-2',
      title: 'Health Check-up Follow-up',
      subject: 'Your Health Check-up Results - Next Steps',
      content: `Hi {first_name},

Thank you for visiting us for your recent health check-up. We hope you're feeling well!

📋 **Next Steps:**
• Review your test results (available in patient portal)
• Schedule follow-up appointment if needed
• Continue taking prescribed medications
• Maintain healthy lifestyle habits

If you have any questions about your results or need to schedule a follow-up, please don't hesitate to contact us.

Your health is our priority!

Warm regards,
Dr. {provider_name}
Cusmano Medical Center
Phone: 203-394-6645
Email: info@cusmanomedical.com`,
      category: 'KEEP-IN-TOUCH',
      industry: 'Healthcare',
      type: 'email'
    },
    // Finance Templates
    {
      id: 'fin-1',
      title: 'Investment Portfolio Update',
      subject: 'Your Investment Portfolio Performance - {month} {year}',
      content: `Hi {first_name},

I hope this email finds you well. I wanted to provide you with an update on your investment portfolio performance for {month} {year}.

📊 **Portfolio Summary:**
• Total Value: $PORTFOLIO_VALUE_PLACEHOLDER
• Monthly Return: {monthly_return}%
• Year-to-Date Return: {ytd_return}%
• Risk Level: {risk_level}

💡 **Key Highlights:**
• Your diversified portfolio continues to perform well
• Consider rebalancing if allocations have shifted significantly
• Market conditions remain favorable for long-term growth

I'd be happy to schedule a call to discuss your portfolio in detail and answer any questions you may have.

Best regards,
John Cusmano
Financial Advisor
Cusmano Financial Services
Phone: 203-394-6645
Email: john@cusmanofinancial.com`,
      category: 'MY TEMPLATES',
      industry: 'Finance',
      type: 'email'
    },
    {
      id: 'fin-2',
      title: 'Tax Planning Reminder',
      subject: 'Year-End Tax Planning - Don\'t Miss These Opportunities',
      content: `Hi {first_name},

As we approach the end of the year, it's time to review your tax planning strategies to maximize your savings.

📋 **Year-End Tax Checklist:**
• Maximize retirement contributions (401k, IRA)
• Consider charitable giving for deductions
• Review capital gains/losses for tax harvesting
• Update beneficiary designations
• Plan for estimated tax payments

💰 **Potential Savings:**
Based on your current situation, we estimate you could save approximately $ESTIMATED_SAVINGS_PLACEHOLDER with proper year-end planning.

I'd recommend scheduling a tax planning session before December 31st to ensure we capture all available opportunities.

Warm regards,
John Cusmano
Tax Advisor
Cusmano Financial Services
Phone: 203-394-6645
Email: tax@cusmanofinancial.com`,
      category: 'KEEP-IN-TOUCH',
      industry: 'Finance',
      type: 'email'
    }
  ];

  // Social Media Templates
  const socialMediaTemplates = [
    {
      id: 'social-1',
      title: 'Insurance Awareness Post',
      content: 'Protecting what matters most to you. 💙 Your family, your home, your future - we\'ve got you covered. Contact us today for a free insurance review! #InsuranceAwareness #Protection #FamilyFirst',
      platforms: ['facebook', 'instagram', 'linkedin'],
      hashtags: ['#InsuranceAwareness', '#Protection', '#FamilyFirst', '#CusmanoAgency'],
      image: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Awareness',
      engagement: 'High',
      bestTime: '9:00 AM - 11:00 AM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-2',
      title: 'Seasonal Safety Tips',
      content: 'Winter is coming! ❄️ Here are 5 essential tips to keep your home safe during the cold months:\n\n1. Insulate pipes to prevent freezing\n2. Check smoke detectors\n3. Clear gutters and downspouts\n4. Trim tree branches near your home\n5. Keep emergency supplies ready\n\nStay safe this winter! #WinterSafety #HomeProtection #SafetyTips',
      platforms: ['facebook', 'instagram', 'linkedin'],
      hashtags: ['#WinterSafety', '#HomeProtection', '#SafetyTips', '#WinterPrep'],
      image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Safety',
      engagement: 'Medium',
      bestTime: '2:00 PM - 4:00 PM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-3',
      title: 'Client Success Story',
      content: 'We love hearing from our clients! 💬 "The Cusmano Agency made switching insurance companies so easy. They found me better coverage at a lower rate!" - Sarah M.\n\nReady to see how we can help you? Contact us today! #ClientSuccess #Testimonial #Insurance',
      platforms: ['facebook', 'linkedin'],
      hashtags: ['#ClientSuccess', '#Testimonial', '#Insurance', '#CustomerService'],
      image: 'https://images.pexels.com/photos/1303090/pexels-photo-1303090.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Testimonial',
      engagement: 'High',
      bestTime: '10:00 AM - 12:00 PM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-4',
      title: 'Policy Review Reminder',
      content: 'When was the last time you reviewed your insurance policies? 📋 Life changes, and so should your coverage. Schedule your annual review with us to ensure you\'re getting the best protection at the best price! #PolicyReview #InsuranceCheckup #Protection',
      platforms: ['Facebook', 'Instagram', 'LinkedIn', 'Twitter'],
      hashtags: ['#PolicyReview', '#InsuranceCheckup', '#Protection', '#AnnualReview'],
      image: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Reminder',
      engagement: 'Medium',
      bestTime: '1:00 PM - 3:00 PM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-5',
      title: 'Holiday Safety Reminder',
      content: 'Happy Holidays! 🎄 While you\'re celebrating, don\'t forget to keep safety in mind:\n\n• Check holiday lights for damage\n• Keep trees away from heat sources\n• Don\'t leave candles unattended\n• Test smoke alarms\n\nWishing you a safe and joyful holiday season! #HolidaySafety #ChristmasSafety #HomeSafety',
      platforms: ['facebook', 'instagram'],
      hashtags: ['#HolidaySafety', '#ChristmasSafety', '#HomeSafety', '#HolidayTips'],
      image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Holiday',
      engagement: 'High',
      bestTime: '11:00 AM - 1:00 PM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-6',
      title: 'Community Involvement',
      content: 'Proud to support our local community! 🤝 This weekend, our team volunteered at the local food bank. Giving back to the community that supports us is what we\'re all about.\n\n#CommunityService #GivingBack #LocalBusiness #CommunitySupport',
      platforms: ['facebook', 'instagram', 'linkedin'],
      hashtags: ['#CommunityService', '#GivingBack', '#LocalBusiness', '#CommunitySupport'],
      image: 'https://images.pexels.com/photos/1303090/pexels-photo-1303090.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Community',
      engagement: 'High',
      bestTime: '3:00 PM - 5:00 PM',
      created_at: new Date().toISOString()
    },
    // Real Estate Social Media Templates
    {
      id: 'social-re-1',
      title: 'Property Showcase',
      content: '🏡 Just listed! This stunning 4BR/3BA Colonial in Fairfield features:\n\n✨ Updated kitchen with granite counters\n✨ Hardwood floors throughout\n✨ Private backyard with deck\n✨ Excellent school district\n\nPerfect for families looking for space and style! Contact me for a private showing. #FairfieldRealEstate #NewListing #DreamHome',
      platforms: ['facebook', 'instagram', 'linkedin'],
      hashtags: ['#FairfieldRealEstate', '#NewListing', '#DreamHome', '#PropertyShowcase'],
      image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Listing',
      industry: 'Real Estate',
      engagement: 'High',
      bestTime: '10:00 AM - 12:00 PM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-re-2',
      title: 'Market Tips',
      content: '💡 Real Estate Tip Tuesday!\n\nThinking of selling your home? Here are 3 quick improvements that can increase your home\'s value:\n\n1. Fresh paint (neutral colors)\n2. Declutter and stage\n3. Curb appeal landscaping\n\nThese small changes can make a big difference! Need help with your home sale? Let\'s chat! #RealEstateTips #HomeSelling #MarketAdvice',
      platforms: ['facebook', 'linkedin'],
      hashtags: ['#RealEstateTips', '#HomeSelling', '#MarketAdvice', '#TipTuesday'],
      image: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Tips',
      industry: 'Real Estate',
      engagement: 'Medium',
      bestTime: '2:00 PM - 4:00 PM',
      created_at: new Date().toISOString()
    },
    // Healthcare Social Media Templates
    {
      id: 'social-hc-1',
      title: 'Health Tips Tuesday',
      content: '💡 Health Tip Tuesday!\n\nWinter is here! Here are 5 ways to boost your immune system:\n\n1. Stay hydrated (8 glasses of water daily)\n2. Get 7-9 hours of sleep\n3. Eat colorful fruits & vegetables\n4. Exercise regularly (even 30 min helps)\n5. Manage stress with meditation\n\nYour health matters! Schedule your annual check-up today. #HealthTips #WinterWellness #PreventiveCare',
      platforms: ['facebook', 'instagram', 'linkedin'],
      hashtags: ['#HealthTips', '#WinterWellness', '#PreventiveCare', '#HealthyLiving'],
      image: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Health Tips',
      industry: 'Healthcare',
      engagement: 'High',
      bestTime: '9:00 AM - 11:00 AM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-hc-2',
      title: 'Patient Success Story',
      content: '🌟 Patient Success Story!\n\nWe love hearing from our patients! "The team at Cusmano Medical made my recovery so smooth. Their personalized care and attention to detail made all the difference!" - Sarah M.\n\nThank you for trusting us with your health! #PatientSuccess #HealthcareExcellence #PatientCare',
      platforms: ['facebook', 'linkedin'],
      hashtags: ['#PatientSuccess', '#HealthcareExcellence', '#PatientCare', '#Testimonial'],
      image: 'https://images.pexels.com/photos/1303090/pexels-photo-1303090.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Testimonial',
      industry: 'Healthcare',
      engagement: 'Medium',
      bestTime: '2:00 PM - 4:00 PM',
      created_at: new Date().toISOString()
    },
    // Finance Social Media Templates
    {
      id: 'social-fin-1',
      title: 'Financial Planning Tips',
      content: '💰 Financial Planning Tip!\n\nDid you know? Starting to save for retirement at age 25 vs 35 can mean $500,000+ more in your retirement fund!\n\nHere\'s how to get started:\n• Start with 10% of your income\n• Take advantage of employer 401k match\n• Consider Roth IRA for tax-free growth\n• Review and rebalance annually\n\nNeed help with your financial plan? Let\'s chat! #FinancialPlanning #RetirementPlanning #WealthBuilding',
      platforms: ['facebook', 'linkedin'],
      hashtags: ['#FinancialPlanning', '#RetirementPlanning', '#WealthBuilding', '#MoneyTips'],
      image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Financial Tips',
      industry: 'Finance',
      engagement: 'High',
      bestTime: '10:00 AM - 12:00 PM',
      created_at: new Date().toISOString()
    },
    {
      id: 'social-fin-2',
      title: 'Market Update',
      content: '📈 Market Update Monday!\n\nThis week\'s highlights:\n• S&P 500: +2.3%\n• Tech stocks leading gains\n• Energy sector showing strength\n• Bond yields stabilizing\n\nKey takeaway: Diversification remains key in uncertain markets. Stay focused on long-term goals!\n\nQuestions about your portfolio? Schedule a consultation! #MarketUpdate #InvestmentStrategy #FinancialPlanning',
      platforms: ['facebook', 'linkedin'],
      hashtags: ['#MarketUpdate', '#InvestmentStrategy', '#FinancialPlanning', '#MarketAnalysis'],
      image: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=400',
      category: 'Market Update',
      industry: 'Finance',
      engagement: 'Medium',
      bestTime: '8:00 AM - 10:00 AM',
      created_at: new Date().toISOString()
    }
  ];

  // Text Campaign Templates
  const textingTemplates = [
    {
      id: 'text-1',
      name: "Welcome New Client",
      message: "Welcome to The Cusmano Agency! 🎉 We're excited to serve you. Your policy documents will be emailed within 24 hours. Questions? Call us at 203-394-6645.",
      status: "Active",
      lastUsed: "2024-02-15",
      category: "Onboarding",
      characterCount: 145,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-2',
      name: "Policy Renewal Reminder",
      message: "Hi {first_name}! Your insurance policy expires in 30 days. Let's schedule a review to ensure you have the best coverage at the best price. Reply YES to schedule.",
      status: "Active",
      lastUsed: "2024-02-10",
      category: "Renewals",
      characterCount: 158,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-3',
      name: "Birthday Wishes",
      message: "Happy Birthday {first_name}! 🎂 Wishing you a wonderful day filled with joy and happiness. Thank you for being a valued client!",
      status: "Active",
      lastUsed: "2024-02-08",
      category: "Personal",
      characterCount: 142,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-4',
      name: "Payment Reminder",
      message: "Hi {first_name}, your insurance payment of $AMOUNT_PLACEHOLDER is due on {due_date}. Pay online at www.cusmanoagency.com or call 203-394-6645. Thank you!",
      status: "Active",
      lastUsed: "2024-02-12",
      category: "Payment",
      characterCount: 156,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-5',
      name: "Claims Follow-up",
      message: "Hi {first_name}, we're following up on your recent claim. Our team is working hard to resolve this quickly. Questions? Call 203-394-6645.",
      status: "Active",
      lastUsed: "2024-02-14",
      category: "Claims",
      characterCount: 149,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-6',
      name: "Appointment Confirmation",
      message: "Hi {first_name}! This confirms your appointment on {date} at {time}. We'll discuss your insurance needs. Questions? Call 203-394-6645.",
      status: "Active",
      lastUsed: "2024-02-16",
      category: "Appointment",
      characterCount: 152,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-7',
      name: "Policy Change Confirmation",
      message: "Hi {first_name}! Your policy changes have been processed. New premium: $AMOUNT_PLACEHOLDER. Documents will be emailed shortly. Questions? Call 203-394-6645.",
      status: "Active",
      lastUsed: "2024-02-18",
      category: "Policy Changes",
      characterCount: 154,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-8',
      name: "Holiday Greetings",
      message: "Happy Holidays {first_name}! 🎄 Wishing you and your family a safe and joyful season. Remember, we're here if you need us!",
      status: "Active",
      lastUsed: "2024-12-25",
      category: "Holiday",
      characterCount: 128,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-9',
      name: "Safety Reminder",
      message: "Winter safety reminder: Check smoke detectors, insulate pipes, and clear walkways. Stay safe this season! Questions? Call 203-394-6645.",
      status: "Active",
      lastUsed: "2024-01-15",
      category: "Safety",
      characterCount: 144,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-10',
      name: "Thank You Message",
      message: "Thank you {first_name} for choosing The Cusmano Agency! We appreciate your trust and look forward to serving you. Questions? Call 203-394-6645.",
      status: "Active",
      lastUsed: "2024-02-20",
      category: "Thank You",
      characterCount: 147,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    // Healthcare Text Templates
    {
      id: 'text-hc-1',
      name: "Appointment Reminder",
      message: "Hi {first_name}! This is a reminder about your appointment with Dr. {provider_name} on {appointment_date} at {appointment_time}. Please arrive 15 minutes early. Reply STOP to opt out.",
      status: "Active",
      lastUsed: null,
      category: "Appointment",
      industry: "Healthcare",
      characterCount: 198,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-hc-2',
      name: "Prescription Ready",
      message: "Hi {first_name}! Your prescription is ready for pickup at {pharmacy_name}. Please bring a valid ID. Questions? Call us at 203-394-6645.",
      status: "Active",
      lastUsed: null,
      category: "Prescription",
      industry: "Healthcare",
      characterCount: 145,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    // Real Estate Text Templates
    {
      id: 'text-re-1',
      name: "Property Showing Confirmation",
      message: "Hi {first_name}! Confirming your property showing at {property_address} on {showing_date} at {showing_time}. I'll meet you there. Questions? Call 203-394-6645.",
      status: "Active",
      lastUsed: null,
      category: "Showing",
      industry: "Real Estate",
      characterCount: 189,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-re-2',
      name: "New Listing Alert",
      message: "Hi {first_name}! New listing alert! {bedrooms}BR/{bathrooms}BA {property_type} in {location} for $PRICE_PLACEHOLDER. Interested? Reply YES for details!",
      status: "Active",
      lastUsed: null,
      category: "Listing",
      industry: "Real Estate",
      characterCount: 156,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    // Finance Text Templates
    {
      id: 'text-fin-1',
      name: "Investment Alert",
      message: "Hi {first_name}! Your portfolio is up {percentage}% this month! Market conditions look favorable. Schedule a review? Reply YES or call 203-394-6645.",
      status: "Active",
      lastUsed: null,
      category: "Investment",
      industry: "Finance",
      characterCount: 178,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    },
    {
      id: 'text-fin-2',
      name: "Tax Deadline Reminder",
      message: "Hi {first_name}! Tax filing deadline is approaching. Don't miss out on deductions! Schedule your tax planning session today. Call 203-394-6645.",
      status: "Active",
      lastUsed: null,
      category: "Tax",
      industry: "Finance",
      characterCount: 164,
      platforms: ['SMS'],
      created_at: new Date().toISOString()
    }
  ];

  const handleCardSelect = (card) => {
    const isSelected = selectedCards.find(c => c.id === card.id);
    if (isSelected) {
      setSelectedCards(selectedCards.filter(c => c.id !== card.id));
    } else {
      setSelectedCards([...selectedCards, card]);
    }
  };

  const handleUseSelectedCards = () => {
    if (selectedCards.length === 0) {
      showWarning('⚠️ Please select at least one card first');
      return;
    }
    
    // Open greeting card modal with the first selected card
    setSelectedGreetingCard(selectedCards[0]);
    setGreetingCardMode('create');
    setIsGreetingCardModalOpen(true);
    showSuccess(`📸 ${selectedCards.length} card(s) selected for your greeting card campaign!`);
  };

  const handleGreetingCardSaved = () => {
    showSuccess('🎉 Greeting card campaign created successfully!');
    setIsGreetingCardModalOpen(false);
    setSelectedCards([]); // Clear selected cards
  };

  // Fetch contacts and users for greeting cards
  const fetchContactsAndUsers = async () => {
    try {
      setContactsLoading(true);
      
      // Fetch contacts
      const contactsData = await searchContactsAndUsers('');
      setContacts(contactsData.contacts || []);
      
      // Fetch users
      const usersData = await getUsers();
      setUsers(usersData || []);
      
    } catch (error) {
      console.error('Error fetching contacts and users:', error);
      showError('Failed to load contacts and users');
    } finally {
      setContactsLoading(false);
    }
  };

  const handlePreview = (content) => {
    // Check if this is a text template (has message and category properties)
    if (content.message && content.category && content.characterCount !== undefined) {
      // This is a text template, open text modal in preview mode
      setSelectedTextTemplate(content);
      setTextModalMode('preview');
      setIsTextModalOpen(true);
    } else if (content.platforms && Array.isArray(content.platforms)) {
      // This is a social media template (has platforms array)
      setSelectedSocialTemplate(content);
      setSocialModalMode('preview');
      setIsSocialModalOpen(true);
    } else if (content.subject || (content.title && content.content && !content.platforms)) {
      // This is an email template (has subject or title+content without platforms)
      setSelectedTemplate(content);
      setEmailModalMode('preview');
      setIsEmailModalOpen(true);
    } else {
      // Default fallback - treat as email template
      setSelectedTemplate(content);
      setEmailModalMode('preview');
      setIsEmailModalOpen(true);
    }
  };

  const handleBrowseAllFeatured = () => {
    // Show content library with all available templates
    setSelectedCategory('ALL');
    showSuccess('📚 Content Library opened! Browse all available templates and content.');
  };

  // Filter templates based on search term and industry
  const getFilteredTemplates = (templates) => {
    return templates.filter(template => {
      const matchesSearch = !searchTerm || 
        template.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.content?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesIndustry = selectedIndustry === 'All Industries' || 
        template.industry === selectedIndustry ||
        template.category === selectedIndustry;
      
      return matchesSearch && matchesIndustry;
    });
  };

  const handleAddCredits = () => {
    showInfo('💳 Credit management feature coming soon! You\'ll be able to purchase and manage credits for premium content and features.');
  };

  const handleRefreshCampaigns = () => {
    setRefreshTrigger(prev => prev + 1);
    showSuccess('🔄 Campaigns refreshed successfully!');
  };

  const handleTemplateAction = (template, action) => {
    setSelectedTemplate(template);
    setEmailModalMode(action);
    setIsEmailModalOpen(true);
  };

  const handleTemplateSaved = () => {
    fetchEmailTemplates();
    showSuccess('📧 Template saved successfully!');
  };

  const handleSocialTemplateAction = (template, action) => {
    try {
      console.log('Opening social media modal with:', { template, action });
      setSelectedSocialTemplate(template);
      setSocialModalMode(action);
      setIsSocialModalOpen(true);
    } catch (error) {
      console.error('Error opening social media modal:', error);
    }
  };

  const handleSocialTemplateSaved = () => {
    fetchSocialTemplates();
    showSuccess('📱 Social media template saved successfully!');
  };

  const handleTextTemplateAction = (template, action) => {
    setSelectedTextTemplate(template);
    setTextModalMode(action);
    setIsTextModalOpen(true);
  };

  const handleTextTemplateSaved = () => {
    fetchTextTemplates();
    showSuccess('📱 Text template saved successfully!');
  };

  const handleTextTemplateUsed = (templateId) => {
    // Update the last used date for the template
    setTextTemplates(prev => prev.map(template => 
      template.id === templateId 
        ? { ...template, lastUsed: new Date().toISOString() }
        : template
    ));
    
    // In a real app, this would update the backend
    console.log('📱 Template used:', templateId, 'at', new Date().toISOString());
  };

  const fabActions = [
    { 
      id: 'note', 
      icon: FiEdit2, 
      label: 'Add Note', 
      action: () => setIsAddNoteModalOpen(true),
      color: 'bg-yellow-500 hover:bg-yellow-600'
    },
    { 
      id: 'contact', 
      icon: FiUser, 
      label: 'New Contact', 
      action: () => setIsNewContactModalOpen(true),
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    { 
      id: 'call', 
      icon: FiPhone, 
      label: 'Add Phone Call', 
      action: () => setIsAddPhoneCallModalOpen(true),
      color: 'bg-green-500 hover:bg-green-600'
    },
    { 
      id: 'action', 
      icon: FiEdit2, 
      label: 'Add Action Item', 
      action: () => setIsAddActionItemModalOpen(true),
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    { 
      id: 'email', 
      icon: FiMail, 
      label: 'Send Email', 
      action: () => setIsEmailModalOpen(true),
      color: 'bg-red-500 hover:bg-red-600'
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 border-green-200';
      case 'Draft': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Page Header with Better Visual Hierarchy */}
      <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8 rounded-3xl border border-purple-200 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-2xl">🚀</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-1">
                  Marketing Campaigns
                </h1>
                <p className="text-gray-600 text-lg">Create, manage, and track your marketing campaigns with ease</p>
              </div>
            </div>
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-xl p-4 border border-white border-opacity-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <FiMail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{emailTemplates.length}</div>
                    <div className="text-sm text-gray-600">Email Templates</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-xl p-4 border border-white border-opacity-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <FiImage className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{featuredPosts.length}</div>
                    <div className="text-sm text-gray-600">Featured Posts</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-xl p-4 border border-white border-opacity-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                    <FiMessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{textCampaigns.length}</div>
                    <div className="text-sm text-gray-600">Text Campaigns</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-xl p-4 border border-white border-opacity-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                    <FiCreditCard className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">{selectedCards.length}</div>
                    <div className="text-sm text-gray-600">Cards Selected</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleRefreshCampaigns}
              className="flex items-center gap-2 px-4 py-3 bg-white bg-opacity-80 backdrop-blur-sm text-gray-700 rounded-xl hover:bg-opacity-100 transition-all duration-200 shadow-sm border border-white border-opacity-50"
              title="Refresh campaigns"
            >
              <FiRefreshCw className="w-5 h-5" />
              <span className="font-medium">Refresh</span>
            </button>
            
            <button
              onClick={() => showInfo('📊 Campaign analytics dashboard coming soon!')}
              className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              <FiSettings className="w-5 h-5" />
              <span className="font-medium">Analytics</span>
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Tab Navigation with Better UX */}
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-200">
        {/* Tab Navigation with Enhanced Design */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
          <div className="flex flex-wrap gap-2 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 p-2 shadow-sm">
            {[
              { id: 'EMAIL', label: 'Email Campaigns', icon: FiMail, color: 'purple', count: emailTemplates.length },
              { id: 'SOCIAL', label: 'Social Media', icon: FiImage, color: 'blue', count: featuredPosts.filter(p => p.type === 'social').length },
              { id: 'CARDS', label: 'Greeting Cards', icon: FiCreditCard, color: 'orange', count: selectedCards.length },
              { id: 'TEXTING', label: 'Text Campaigns', icon: FiMessageSquare, color: 'green', count: textCampaigns.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`relative flex items-center gap-3 px-6 py-4 rounded-xl text-sm font-semibold transition-all duration-300 focus:outline-none ${
                  selectedTab === tab.id
                    ? `bg-white text-${tab.color}-700 shadow-lg transform scale-105 border-2 border-${tab.color}-200`
                    : `text-${tab.color}-600 hover:bg-white hover:bg-opacity-70 hover:text-${tab.color}-800 hover:shadow-md`
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  selectedTab === tab.id 
                    ? `bg-gradient-to-br from-${tab.color}-500 to-${tab.color}-600` 
                    : `bg-${tab.color}-100`
                }`}>
                  <tab.icon className={`w-4 h-4 ${selectedTab === tab.id ? 'text-white' : `text-${tab.color}-600`}`} />
                </div>
                <div className="text-left">
                  <div className="font-semibold">{tab.label}</div>
                  <div className={`text-xs ${selectedTab === tab.id ? `text-${tab.color}-600` : `text-${tab.color}-500`}`}>
                    {tab.count} {tab.id === 'EMAIL' ? 'templates' : tab.id === 'SOCIAL' ? 'posts' : tab.id === 'CARDS' ? 'selected' : 'campaigns'}
                  </div>
                </div>
                {selectedTab === tab.id && (
                  <div className={`absolute -top-1 -right-1 w-3 h-3 bg-${tab.color}-500 rounded-full animate-pulse`}></div>
                )}
              </button>
            ))}
          </div>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                setSelectedTemplate(null);
                setEmailModalMode('create');
                setIsEmailModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              <FiPlus className="w-4 h-4" />
              <span className="font-medium">Create Campaign</span>
            </button>
            
            <button
              onClick={() => showInfo('📋 Campaign templates library coming soon!')}
              className="flex items-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200"
            >
              <FiSettings className="w-4 h-4" />
              <span className="font-medium">Templates</span>
            </button>
          </div>
        </div>

        {/* Enhanced Category Filters and Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          {/* Category Filters with Better Design */}
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'ALL', label: 'All Campaigns', icon: '📋', count: emailTemplates.length + textCampaigns.length },
              { id: 'MY TEMPLATES', label: 'My Templates', icon: '📝', count: emailTemplates.filter(t => t.category === 'MY TEMPLATES').length },
              { id: 'KEEP-IN-TOUCH', label: 'Keep-in-Touch', icon: '🤝', count: emailTemplates.filter(t => t.category === 'KEEP-IN-TOUCH').length },
              { id: 'FEATURED', label: 'Featured', icon: '⭐', count: featuredPosts.length }
            ].map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900 hover:shadow-md'
                }`}
              >
                <span className="text-lg">{category.icon}</span>
                <span>{category.label}</span>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  selectedCategory === category.id 
                    ? 'bg-white bg-opacity-20 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {category.count}
                </span>
              </button>
            ))}
          </div>
          
          {/* Enhanced Search with Filters */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400 w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Search campaigns, templates, or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-12 w-80 rounded-xl border-2 border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 focus:ring-2 transition-all p-3 text-sm bg-white"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Filter Dropdown */}
            <div className="relative">
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="appearance-none bg-white border-2 border-gray-200 rounded-xl px-4 py-3 pr-8 text-sm focus:border-blue-500 focus:ring-blue-500 focus:ring-2 transition-all shadow-sm"
              >
                <option value="Insurance">Insurance</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
                <option value="All Industries">All Industries</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {selectedTab === 'EMAIL' && (
          <div className="space-y-8">
            {/* Section Header with Enhanced Design */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <FiMail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {selectedCategory === 'MY TEMPLATES' ? 'My Email Templates' : 
                     selectedCategory === 'KEEP-IN-TOUCH' ? 'Keep-in-Touch Templates' : 
                     'Featured Email Campaigns'}
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {selectedCategory === 'MY TEMPLATES' ? 'Manage your custom email templates' : 
                     selectedCategory === 'KEEP-IN-TOUCH' ? 'Build relationships with automated touchpoints' : 
                     'Discover professionally designed email campaigns'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBrowseAllFeatured}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200"
                >
                  <FiEye className="w-4 h-4" />
                  <span className="font-medium">
                    {selectedCategory === 'FEATURED' ? 'Browse All Posts' : 'View Library'}
                  </span>
                </button>
                
                <button
                  onClick={() => {
                    if (selectedTab === 'EMAIL') {
                      setSelectedTemplate(null);
                      setEmailModalMode('create');
                      setIsEmailModalOpen(true);
                    } else if (selectedTab === 'SOCIAL') {
                      setSelectedSocialTemplate(null);
                      setSocialModalMode('create');
                      setIsSocialModalOpen(true);
                    } else if (selectedTab === 'TEXT') {
                      setSelectedTextTemplate(null);
                      setTextModalMode('create');
                      setIsTextModalOpen(true);
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <FiPlus className="w-4 h-4" />
                  <span className="font-medium">Create Template</span>
                </button>
              </div>
            </div>
            
            {selectedCategory === 'FEATURED' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredPosts.filter(post => post.type === 'email').map(post => (
                  <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden card-interactive-hover">
                    <div className="relative">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-48 object-cover"
                      />
                      {post.isNew && (
                        <span className="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                          New!
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">{post.title}</h4>
                      <p className="text-gray-600 text-sm mb-4">{post.description}</p>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handlePreview(post)}
                          className="flex-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium text-sm flex items-center justify-center"
                        >
                          <FiEye className="mr-2 w-4 h-4" />
                          Preview
                        </button>
                        <button
                          onClick={() => setIsEmailModalOpen(true)}
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 font-medium text-sm"
                        >
                          Use Template
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {templatesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
                    <p className="text-gray-600 ml-4 font-medium">Loading email templates...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {getFilteredTemplates(emailTemplates.filter(template => template.category === selectedCategory))
                      .map(template => (
                        <div key={template.id} className="group bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                          {/* Template Header */}
                          <div className="p-6 pb-4">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-bold text-gray-900 text-lg">{template.title}</h4>
                                  {template.autoStop && (
                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                      ⏰ {template.autoStop}
                                    </span>
                                  )}
                                  {template.hasGif && (
                                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                      🎬 GIF
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600 mb-3 font-medium">Subject: {template.subject}</p>
                                <div className="text-sm text-gray-500 line-clamp-3 bg-gray-50 p-3 rounded-lg">
                                  {template.content.substring(0, 120)}...
                                </div>
                              </div>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-2 mb-4">
                              <button
                                onClick={() => handleTemplateAction(template, 'edit')}
                                className="flex items-center justify-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium text-xs"
                              >
                                <FiEdit2 className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                onClick={() => handlePreview(template)}
                                className="flex items-center justify-center gap-1 px-3 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-200 transform hover:scale-105 font-medium text-xs"
                              >
                                <FiEye className="w-3 h-3" />
                                Preview
                              </button>
                            </div>
                            
                            {/* Keywords Section */}
                            <div className="pt-4 border-t border-gray-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-gray-500 font-medium">Keywords:</span>
                                <button
                                  onClick={() => showInfo('🔑 Add keyword functionality coming soon!')}
                                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center font-medium"
                                >
                                  <FiSettings className="mr-1 w-3 h-3" />
                                  + Add
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {template.category === 'MY TEMPLATES' && (
                                  <>
                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">personal</span>
                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">policy</span>
                                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">renewal</span>
                                  </>
                                )}
                                {template.category === 'KEEP-IN-TOUCH' && (
                                  <>
                                    <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">seasonal</span>
                                    <span className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-medium">check-in</span>
                                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">relationship</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Template Footer */}
                          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                                  <span className="text-xs text-white font-bold">E</span>
                                </div>
                                <span className="text-xs text-gray-600 font-medium">Email Template</span>
                              </div>
                              {selectedCategory === 'KEEP-IN-TOUCH' && (
                                <div className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                                  <span>📱</span>
                                  <span>Social Ready</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
                
                {!templatesLoading && getFilteredTemplates(emailTemplates.filter(template => template.category === selectedCategory)).length === 0 && (
                  <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-300">
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <FiMail className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      No {selectedCategory.toLowerCase().replace('-', ' ')} templates yet
                    </h3>
                    <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
                      {selectedCategory === 'MY TEMPLATES' 
                        ? 'Create your first custom email template to streamline your communications'
                        : selectedCategory === 'KEEP-IN-TOUCH'
                        ? 'Build stronger relationships with automated touchpoint templates'
                        : 'Discover professionally designed email campaigns for your business'
                      }
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        onClick={() => {
                          if (selectedTab === 'EMAIL') {
                            setSelectedTemplate(null);
                            setEmailModalMode('create');
                            setIsEmailModalOpen(true);
                          } else if (selectedTab === 'SOCIAL') {
                            setSelectedSocialTemplate(null);
                            setSocialModalMode('create');
                            setIsSocialModalOpen(true);
                          } else if (selectedTab === 'TEXT') {
                            setSelectedTextTemplate(null);
                            setTextModalMode('create');
                            setIsTextModalOpen(true);
                          }
                        }}
                        className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
                      >
                        <FiPlus className="w-5 h-5" />
                        Create Template
                      </button>
                      
                      <button
                        onClick={() => showInfo('📚 Template library with pre-built campaigns coming soon!')}
                        className="flex items-center gap-2 px-8 py-4 bg-white text-gray-700 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-200"
                      >
                        <FiEye className="w-5 h-5" />
                        Browse Library
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {selectedTab === 'SOCIAL' && (
          <div className="space-y-8">
            {/* Section Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <FiImage className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Social Media Campaigns</h3>
                  <p className="text-gray-600 mt-1">Create engaging social media posts and manage your online presence</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBrowseAllFeatured}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200"
                >
                  <FiEye className="w-4 h-4" />
                  <span className="font-medium">Browse Library</span>
                </button>
                
                <button
                  onClick={() => {
                    try {
                      console.log('Opening social media modal from Create Post button');
                      setIsSocialModalOpen(true);
                    } catch (error) {
                      console.error('Error opening social media modal:', error);
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <FiPlus className="w-4 h-4" />
                  <span className="font-medium">Create Post</span>
                </button>
              </div>
            </div>
            
            {/* Social Media Templates Grid */}
            {socialLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-600 ml-4 font-medium">Loading social media templates...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getFilteredTemplates(socialTemplates).map(template => (
                  <div key={template.id} className="group bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                    <div className="relative">
                      <img
                        src={template.image}
                        alt={template.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        {template.engagement}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 mb-2 text-lg">{template.title}</h4>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-3">{template.content}</p>
                        </div>
                      </div>
                      
                      {/* Platform Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {template.platforms.map(platform => (
                          <span key={platform} className={`px-2 py-1 rounded-full text-xs font-medium ${
                            platform === 'Facebook' ? 'bg-blue-100 text-blue-700' :
                            platform === 'Instagram' ? 'bg-pink-100 text-pink-700' :
                            platform === 'Twitter' ? 'bg-sky-100 text-sky-700' :
                            platform === 'LinkedIn' ? 'bg-indigo-100 text-indigo-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {platform}
                          </span>
                        ))}
                      </div>

                      {/* Hashtags */}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {template.hashtags.slice(0, 3).map(hashtag => (
                          <span key={hashtag} className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                            {hashtag}
                          </span>
                        ))}
                        {template.hashtags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                            +{template.hashtags.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Best Time */}
                      <div className="flex items-center gap-2 mb-4 text-xs text-gray-500">
                        <FiClock className="w-3 h-3" />
                        <span>Best time: {template.bestTime}</span>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => handlePreview(template)}
                          className="flex items-center justify-center gap-1 px-3 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors font-medium text-xs"
                        >
                          <FiEye className="w-3 h-3" />
                          Preview
                        </button>
                        <button
                          onClick={() => handleSocialTemplateAction(template, 'edit')}
                          className="flex items-center justify-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium text-xs"
                        >
                          <FiEdit2 className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleSocialTemplateAction(template, 'create')}
                          className="flex items-center justify-center gap-1 px-3 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-200 transform hover:scale-105 font-medium text-xs"
                        >
                          <FiImage className="w-3 h-3" />
                          Use
                        </button>
                      </div>
                    </div>
                    
                    {/* Template Footer */}
                    <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-xs text-white font-bold">S</span>
                          </div>
                          <span className="text-xs text-gray-600 font-medium">{template.category}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
                          <span>📱</span>
                          <span>{template.platforms.length} platforms</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Empty State for Social Media */}
            {!socialLoading && getFilteredTemplates(socialTemplates).length === 0 && (
              <div className="text-center py-16 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border-2 border-dashed border-blue-300">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FiImage className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No social media templates yet</h3>
                <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
                  Create engaging social media content to connect with your audience across multiple platforms
                </p>
                <button
                  onClick={() => {
                    setSelectedSocialTemplate(null);
                    setSocialModalMode('create');
                    setIsSocialModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 mx-auto"
                >
                  <FiPlus className="w-5 h-5" />
                  Create Your First Template
                </button>
              </div>
            )}
          </div>
        )}

        {selectedTab === 'CARDS' && (
          <div className="space-y-8">
            {/* Section Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <FiCreditCard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Greeting Cards</h3>
                  <p className="text-gray-600 mt-1">Select beautiful cards to personalize your campaigns</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {selectedCards.length > 0 && (
                  <button
                    onClick={handleUseSelectedCards}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105"
                  >
                    <FiSend className="w-4 h-4" />
                    <span>Use Selected ({selectedCards.length})</span>
                  </button>
                )}
                <button
                  onClick={handleAddCredits}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200"
                >
                  <FiCreditCard className="w-4 h-4" />
                  <span className="font-medium">Add Credits</span>
                </button>
              </div>
            </div>

            {/* Enhanced Search for Cards */}
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiSearch className="text-gray-400 w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search greeting cards by theme, occasion, or style..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 pr-12 w-full rounded-xl border-2 border-gray-200 shadow-sm focus:border-orange-500 focus:ring-orange-500 focus:ring-2 transition-all duration-200 p-4 text-lg placeholder-gray-400 bg-white"
                  />
                  <button
                    onClick={() => fetchPixabayCards(searchQuery)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 text-sm font-medium shadow-lg"
                  >
                    Search
                  </button>
                </div>
                
                {/* Quick Search Tags */}
                <div className="flex flex-wrap gap-2">
                  {['Birthday', 'Holiday', 'Thank You', 'Congratulations', 'Seasonal'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSearchQuery(tag);
                        fetchPixabayCards(tag);
                      }}
                      className="px-3 py-2 bg-white text-gray-700 rounded-lg hover:bg-orange-100 hover:text-orange-700 transition-all duration-200 text-sm font-medium border border-gray-200"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Cards Grid */}
            {loadingPixabay ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
                  <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full"></div>
                </div>
                <p className="text-gray-600 text-lg font-medium">Loading beautiful cards...</p>
                <p className="text-gray-500 text-sm mt-2">Finding the perfect images for your campaigns</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {pixabayCards.map(card => (
                  <div
                    key={card.id}
                    onClick={() => handleCardSelect(card)}
                    className={`group relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 transform hover:-translate-y-2 ${
                      selectedCards.find(c => c.id === card.id)
                        ? 'ring-4 ring-orange-500 shadow-2xl scale-105'
                        : 'hover:shadow-xl'
                    }`}
                  >
                    <img
                      src={card.webformatURL}
                      alt={card.tags}
                      className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    
                    {/* Selection Overlay */}
                    {selectedCards.find(c => c.id === card.id) && (
                      <div className="absolute inset-0 bg-orange-500 bg-opacity-20 flex items-center justify-center">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl animate-pulse">
                          <span className="text-white font-bold text-xl">✓</span>
                        </div>
                      </div>
                    )}
                    
                    {/* Card Info */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-white text-sm font-medium truncate">{card.tags}</p>
                    </div>
                    
                    {/* Selection Indicator */}
                    {selectedCards.find(c => c.id === card.id) && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white text-xs font-bold">{selectedCards.findIndex(c => c.id === card.id) + 1}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            
            {/* Empty State for Cards */}
            {!loadingPixabay && pixabayCards.length === 0 && (
              <div className="text-center py-16 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl border-2 border-dashed border-orange-300">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FiCreditCard className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No cards found</h3>
                <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
                  Try searching for different themes or occasions to find the perfect greeting cards
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('greeting cards');
                    fetchPixabayCards('greeting cards');
                  }}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl shadow-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 transform hover:scale-105 mx-auto"
                >
                  <FiSearch className="w-5 h-5" />
                  Browse All Cards
                </button>
              </div>
            )}
          </div>
        )}

        {selectedTab === 'TEXTING' && (
          <div className="space-y-8">
            {/* Section Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <FiMessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Text Message Campaigns</h3>
                  <p className="text-gray-600 mt-1">Send personalized text messages to engage with your contacts</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => showInfo('📱 Text campaign templates coming soon!')}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200"
                >
                  <FiSettings className="w-4 h-4" />
                  <span className="font-medium">Templates</span>
                </button>
                
                <button
                  onClick={() => setIsTextModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <FiPlus className="w-4 h-4" />
                  <span className="font-medium">New Campaign</span>
                </button>
              </div>
            </div>

            {campaignsLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
                  <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full"></div>
                </div>
                <p className="text-gray-600 text-lg font-medium">Loading text campaigns...</p>
                <p className="text-gray-500 text-sm mt-2">Fetching your message templates</p>
              </div>
            ) : campaignsError ? (
              <div className="text-center py-16 bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl border-2 border-red-200">
                <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <span className="text-4xl">⚠️</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Error Loading Campaigns</h3>
                <p className="text-red-600 font-medium mb-8 text-lg">{campaignsError}</p>
                <button
                  onClick={handleRefreshCampaigns}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-xl shadow-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 transform hover:scale-105 mx-auto"
                >
                  <FiRefreshCw className="w-5 h-5" />
                  Try Again
                </button>
              </div>
            ) : (
              <div className="bg-white shadow-xl rounded-3xl overflow-hidden border border-gray-200">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-8 py-6 border-b border-gray-200">
                  <h4 className="text-lg font-bold text-gray-900">Text Message Templates</h4>
                  <p className="text-gray-600 text-sm mt-1">Manage your text message campaigns and templates</p>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Template</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Category</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Characters</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Last Used</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {getFilteredTemplates(textTemplates).map(template => (
                        <tr key={template.id} className="hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all duration-200 group">
                          <td className="px-8 py-6">
                            <div className="flex items-start gap-4">
                              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                                <FiMessageSquare className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1">
                                <div className="text-sm font-bold text-gray-900 mb-1">{template.name}</div>
                                <div className="text-sm text-gray-500 line-clamp-2">{template.message}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className={`px-4 py-2 text-xs font-bold rounded-full border-2 ${getStatusColor(template.status)}`}>
                              {template.status}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                              {template.category}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                template.characterCount <= 160 ? 'bg-green-100 text-green-700' :
                                template.characterCount <= 320 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {template.characterCount}
                              </span>
                              <span className="text-xs text-gray-500">
                                {template.characterCount <= 160 ? 'SMS' : 'MMS'}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-sm text-gray-500 font-medium">
                            {new Date(template.lastUsed).toLocaleDateString()}
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handlePreview(template)}
                                className="p-3 text-blue-500 hover:text-blue-700 hover:bg-blue-100 rounded-xl transition-all duration-200 transform hover:scale-110"
                                title="Preview Template"
                              >
                                <FiEye className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleTextTemplateAction(template, 'edit')}
                                className="p-3 text-green-500 hover:text-green-700 hover:bg-green-100 rounded-xl transition-all duration-200 transform hover:scale-110"
                                title="Edit Template"
                              >
                                <FiEdit2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {/* Empty State for Text Campaigns */}
            {!textLoading && getFilteredTemplates(textTemplates).length === 0 && (
              <div className="text-center py-16 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-dashed border-green-300">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FiMessageSquare className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No text templates yet</h3>
                <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
                  Create your first text message template to start engaging with your contacts directly
                </p>
                <button
                  onClick={() => {
                    setSelectedTextTemplate(null);
                    setTextModalMode('create');
                    setIsTextModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 mx-auto"
                >
                  <FiPlus className="w-5 h-5" />
                  Create Your First Template
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions Section */}
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-200">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <FiPlus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Quick Actions</h3>
            <p className="text-gray-600 mt-1">Get started with your campaigns in just a few clicks</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Quick Email Campaign */}
          <button
            onClick={() => {
              setSelectedTemplate(null);
              setEmailModalMode('create');
              setIsEmailModalOpen(true);
            }}
            className="group p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FiMail className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-gray-900 text-lg">Email Campaign</h4>
                <p className="text-sm text-gray-600">Send personalized emails</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">Create and send professional email campaigns to your contacts</p>
            <div className="flex items-center text-purple-600 font-medium text-sm">
              <span>Get Started</span>
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
          
          {/* Quick Social Post */}
          <button
            onClick={() => {
              try {
                console.log('Opening social media modal from Quick Social Post button');
                setIsSocialModalOpen(true);
              } catch (error) {
                console.error('Error opening social media modal:', error);
              }
            }}
            className="group p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FiImage className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-gray-900 text-lg">Social Media</h4>
                <p className="text-sm text-gray-600">Create engaging posts</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">Design and schedule social media content across platforms</p>
            <div className="flex items-center text-blue-600 font-medium text-sm">
              <span>Get Started</span>
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
          
          {/* Quick Text Campaign */}
          <button
            onClick={() => setIsTextModalOpen(true)}
            className="group p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FiMessageSquare className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-gray-900 text-lg">Text Campaign</h4>
                <p className="text-sm text-gray-600">Send SMS messages</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">Reach your contacts directly with personalized text messages</p>
            <div className="flex items-center text-green-600 font-medium text-sm">
              <span>Get Started</span>
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
          
          {/* Quick Templates */}
          <button
            onClick={() => showInfo('📚 Template library with pre-built campaigns coming soon!')}
            className="group p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FiSettings className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-gray-900 text-lg">Templates</h4>
                <p className="text-sm text-gray-600">Browse templates</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">Explore professionally designed campaign templates</p>
            <div className="flex items-center text-orange-600 font-medium text-sm">
              <span>Browse Library</span>
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Campaign Analytics Section */}
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-200">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
            <FiSettings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Campaign Performance</h3>
            <p className="text-gray-600 mt-1">Track your campaign success and optimize for better results</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Email Performance */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-purple-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <FiMail className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Email Campaigns</h4>
                <p className="text-sm text-gray-600">Last 30 days</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Sent</span>
                <span className="font-bold text-purple-600">1,247</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Opened</span>
                <span className="font-bold text-green-600">892 (71.5%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Clicked</span>
                <span className="font-bold text-blue-600">234 (18.8%)</span>
              </div>
            </div>
          </div>
          
          {/* Social Media Performance */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <FiImage className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Social Media</h4>
                <p className="text-sm text-gray-600">Last 30 days</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Posts</span>
                <span className="font-bold text-blue-600">45</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Reach</span>
                <span className="font-bold text-green-600">12.4K</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Engagement</span>
                <span className="font-bold text-purple-600">1.2K</span>
              </div>
            </div>
          </div>
          
          {/* Text Campaign Performance */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <FiMessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Text Campaigns</h4>
                <p className="text-sm text-gray-600">Last 30 days</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Sent</span>
                <span className="font-bold text-green-600">567</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Delivered</span>
                <span className="font-bold text-blue-600">563 (99.3%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Replied</span>
                <span className="font-bold text-purple-600">89 (15.7%)</span>
              </div>
            </div>
          </div>
          
          {/* Overall Performance */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl border border-orange-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <FiCalendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Overall</h4>
                <p className="text-sm text-gray-600">Last 30 days</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Reach</span>
                <span className="font-bold text-orange-600">15.2K</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Conversion</span>
                <span className="font-bold text-green-600">4.2%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">ROI</span>
                <span className="font-bold text-purple-600">+127%</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => showInfo('📊 Detailed analytics dashboard coming soon!')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <FiSettings className="w-5 h-5" />
            <span className="font-medium">View Detailed Analytics</span>
          </button>
        </div>
      </div>

      {/* All Modals */}
      <EmailCampaignModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        mode={emailModalMode}
        initialTemplateData={selectedTemplate}
        onTemplateSaved={handleTemplateSaved}
      />
      
      <SocialMediaModal
        preSelectedMedia={selectedCards.length > 0 ? selectedCards[0].webformatURL : null}
        isOpen={isSocialModalOpen}
        onClose={() => setIsSocialModalOpen(false)}
        mode={socialModalMode}
        initialTemplateData={selectedSocialTemplate}
        onTemplateSaved={handleSocialTemplateSaved}
      />

      <TextCampaignModal
        isOpen={isTextModalOpen}
        onClose={() => setIsTextModalOpen(false)}
        mode={textModalMode}
        initialTemplateData={selectedTextTemplate}
        onTemplateSaved={handleTextTemplateSaved}
        onTemplateUsed={() => selectedTextTemplate && handleTextTemplateUsed(selectedTextTemplate.id)}
      />

      <AddNoteModal
        isOpen={isAddNoteModalOpen}
        onClose={() => setIsAddNoteModalOpen(false)}
        onNoteSaved={() => setRefreshTrigger(prev => prev + 1)}
      />

      <NewContactModal
        isOpen={isNewContactModalOpen}
        onClose={() => setIsNewContactModalOpen(false)}
        onContactSaved={() => setRefreshTrigger(prev => prev + 1)}
      />

      <AddPhoneCallModal
        isOpen={isAddPhoneCallModalOpen}
        onClose={() => setIsAddPhoneCallModalOpen(false)}
        onPhoneCallSaved={() => setRefreshTrigger(prev => prev + 1)}
      />

      <AddActionItemModal
        isOpen={isAddActionItemModalOpen}
        onClose={() => setIsAddActionItemModalOpen(false)}
        onActionItemSaved={() => setRefreshTrigger(prev => prev + 1)}
      />

      <PixabayImageSearchModal
        isOpen={isPixabayModalOpen}
        onClose={() => setIsPixabayModalOpen(false)}
        onSelect={(imageUrl) => {
          setSelectedCards([...selectedCards, { id: Date.now(), webformatURL: imageUrl }]);
          setIsPixabayModalOpen(false);
          showSuccess('📸 Image added to selection!');
        }}
      />

      <GreetingCardModal
        isOpen={isGreetingCardModalOpen}
        onClose={() => setIsGreetingCardModalOpen(false)}
        mode={greetingCardMode}
        selectedCard={selectedGreetingCard}
        onCardSaved={handleGreetingCardSaved}
        contacts={contacts}
        users={users}
      />
    </div>
  );
}

export default Campaigns;