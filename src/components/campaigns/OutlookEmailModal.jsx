import React, { useState, useEffect } from 'react';
import { FiX, FiSend, FiClock, FiUser, FiMail, FiPaperclip, FiCalendar, FiCheck } from 'react-icons/fi';
import { useToast } from '../../hooks/useToast';

function OutlookEmailModal({ isOpen, onClose, contacts = [], selectedContacts = [] }) {
  const [emailData, setEmailData] = useState({
    recipients: [],
    cc: [],
    bcc: [],
    subject: '',
    body: '',
    bodyType: 'HTML'
  });
  const [scheduleTime, setScheduleTime] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    if (isOpen && selectedContacts.length > 0) {
      setEmailData(prev => ({
        ...prev,
        recipients: selectedContacts.map(contact => contact.email).filter(Boolean)
      }));
    }
  }, [isOpen, selectedContacts]);

  useEffect(() => {
    // Get current user's email from auth context or localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    setUserEmail(currentUser.email || '');
  }, []);

  const handleSendEmail = async () => {
    if (!userEmail) {
      showError('User email not found. Please ensure you are logged in.');
      return;
    }

    if (!emailData.recipients.length) {
      showError('Please add at least one recipient');
      return;
    }

    if (!emailData.subject.trim()) {
      showError('Please enter a subject');
      return;
    }

    if (!emailData.body.trim()) {
      showError('Please enter email content');
      return;
    }

    setIsSending(true);

    try {
      const endpoint = isScheduled ? '/api/outlook/schedule-email' : '/api/outlook/send-email';
      const payload = {
        userEmail,
        emailData: {
          ...emailData,
          attachments: attachments.map(file => ({
            name: file.name,
            contentType: file.type,
            contentBytes: file.content
          }))
        }
      };

      if (isScheduled) {
        payload.scheduleTime = scheduleTime;
      }

      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        showSuccess(isScheduled ? 'Email scheduled successfully!' : 'Email sent successfully!');
        handleClose();
      } else {
        showError(result.error || 'Failed to send email');
      }

    } catch (error) {
      console.error('Email sending error:', error);
      showError('Failed to send email. Please check your connection.');
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    setEmailData({
      recipients: [],
      cc: [],
      bcc: [],
      subject: '',
      body: '',
      bodyType: 'HTML'
    });
    setScheduleTime('');
    setIsScheduled(false);
    setAttachments([]);
    setShowContactPicker(false);
    setSearchTerm('');
    onClose();
  };

  const addRecipient = (contact) => {
    if (!emailData.recipients.includes(contact.email)) {
      setEmailData(prev => ({
        ...prev,
        recipients: [...prev.recipients, contact.email]
      }));
    }
    setShowContactPicker(false);
  };

  const removeRecipient = (email) => {
    setEmailData(prev => ({
      ...prev,
      recipients: prev.recipients.filter(e => e !== email)
    }));
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAttachments(prev => [...prev, {
          name: file.name,
          type: file.type,
          content: e.target.result.split(',')[1] // Remove data:type;base64, prefix
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const filteredContacts = contacts.filter(contact =>
    contact.email && 
    `${contact.first_name} ${contact.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Send Email via Outlook</h2>
            <p className="text-sm text-gray-600">Send emails from your Outlook account</p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Recipients */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To: <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {emailData.recipients.map((email, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                  >
                    {email}
                    <button
                      onClick={() => removeRecipient(email)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="Enter email address..."
                  className="flex-1 p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.target.value) {
                      addRecipient({ email: e.target.value });
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  onClick={() => setShowContactPicker(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <FiUser className="w-4 h-4" />
                  <span>Add Contact</span>
                </button>
              </div>
            </div>

            {/* CC */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">CC:</label>
              <input
                type="email"
                placeholder="Enter CC email addresses (comma-separated)..."
                className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => {
                  const ccEmails = e.target.value.split(',').map(email => email.trim()).filter(Boolean);
                  setEmailData(prev => ({ ...prev, cc: ccEmails }));
                }}
              />
            </div>

            {/* Subject */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject: <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={emailData.subject}
                onChange={(e) => setEmailData(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="Enter email subject..."
                className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Email Body */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message: <span className="text-red-500">*</span>
              </label>
              <div className="flex space-x-2 mb-2">
                <button
                  onClick={() => setEmailData(prev => ({ ...prev, bodyType: 'HTML' }))}
                  className={`px-3 py-1 text-sm rounded ${
                    emailData.bodyType === 'HTML' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  HTML
                </button>
                <button
                  onClick={() => setEmailData(prev => ({ ...prev, bodyType: 'Text' }))}
                  className={`px-3 py-1 text-sm rounded ${
                    emailData.bodyType === 'Text' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  Text
                </button>
              </div>
              <textarea
                value={emailData.body}
                onChange={(e) => setEmailData(prev => ({ ...prev, body: e.target.value }))}
                placeholder="Enter your email message..."
                className="w-full p-4 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={12}
              />
            </div>

            {/* Attachments */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Attachments:</label>
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
              />
              {attachments.length > 0 && (
                <div className="mt-2 space-y-1">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm text-gray-700">{file.name}</span>
                      <button
                        onClick={() => removeAttachment(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-80 border-l border-gray-200 bg-gray-50 p-6">
            {/* Schedule Options */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Send Options</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="sendOption"
                    checked={!isScheduled}
                    onChange={() => setIsScheduled(false)}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Send Now</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="sendOption"
                    checked={isScheduled}
                    onChange={() => setIsScheduled(true)}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Schedule</span>
                </label>
              </div>
              
              {isScheduled && (
                <div className="mt-3">
                  <input
                    type="datetime-local"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Sending From</h3>
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <FiMail className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-800">{userEmail || 'Not available'}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleSendEmail}
                disabled={isSending}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    {isScheduled ? <FiClock className="w-4 h-4" /> : <FiSend className="w-4 h-4" />}
                    <span>{isScheduled ? 'Schedule Email' : 'Send Email'}</span>
                  </>
                )}
              </button>
              <button
                onClick={handleClose}
                className="w-full px-4 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        {/* Contact Picker Modal */}
        {showContactPicker && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div className="bg-white rounded-xl p-6 w-96 max-h-96 overflow-hidden">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Select Contacts</h3>
                <button
                  onClick={() => setShowContactPicker(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
              
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search contacts..."
                className="w-full p-2 border border-gray-300 rounded-lg text-sm mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              
              <div className="max-h-48 overflow-y-auto">
                {filteredContacts.map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => addRecipient(contact)}
                    className="w-full text-left p-2 hover:bg-gray-100 rounded text-sm"
                  >
                    {contact.first_name} {contact.last_name} ({contact.email})
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutlookEmailModal;
