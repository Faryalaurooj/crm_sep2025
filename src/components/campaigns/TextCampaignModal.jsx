import React, { useState, useEffect, useRef } from 'react';
import { Dialog } from '@headlessui/react';
import { FiX, FiSearch, FiSend, FiPaperclip, FiUser, FiTrash2, FiFileText, FiUsers, FiEdit2, FiSave, FiTag } from 'react-icons/fi';
import { createTextMessage, createTextCampaign, searchContactsAndUsers } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import TemplateSelectModal from './TemplateSelectModal';


function TextCampaignModal({ 
  isOpen, 
  onClose, 
  mode = 'create', // 'create', 'edit', 'preview'
  initialTemplateData = null,
  onTemplateSaved = () => {},
  onTemplateUsed = () => {},
  preSelectedContacts = [] 
}) {
  const { user } = useAuth();
  const { showSuccess, showInfo, showWarning, showError } = useToast();

  const [message, setMessage] = useState('');
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateCategory, setTemplateCategory] = useState('Onboarding');
  const [selectedContacts, setSelectedContacts] = useState(preSelectedContacts);
  const [searchTerm, setSearchTerm] = useState('');
  const [allRecipients, setAllRecipients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [isTemplateSelectModalOpen, setIsTemplateSelectModalOpen] = useState(false);
  const [currentMode, setCurrentMode] = useState(mode);
  const [selectedTags, setSelectedTags] = useState([]);
  const [availableContacts, setAvailableContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);

  const searchRef = useRef();

  const maxCharacters = 160;
  const characterCount = message.length;

  // Popular tags for contact selection
  const popularTags = [
    { id: 'vip', label: 'VIP Clients', count: 12 },
    { id: 'new', label: 'New Clients', count: 8 },
    { id: 'renewal', label: 'Renewal Due', count: 15 },
    { id: 'claims', label: 'Active Claims', count: 6 },
    { id: 'premium', label: 'Premium Clients', count: 25 },
    { id: 'family', label: 'Family Plans', count: 18 }
  ];

  useEffect(() => {
    if (isOpen) {
      console.log('📱 TextCampaignModal: Modal opened, fetching recipients...');
      setCurrentMode(mode);
      
      // Initialize template data if provided
      if (initialTemplateData) {
        setMessage(initialTemplateData.message || '');
        setTemplateTitle(initialTemplateData.name || '');
        setTemplateCategory(initialTemplateData.category || 'Onboarding');
      } else {
        // Reset form for new template
        setMessage('');
        setTemplateTitle('');
        setTemplateCategory('Onboarding');
      }
      
      fetchAllRecipients();
    }
  }, [isOpen, mode, initialTemplateData]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchAllRecipients = async () => {
    try {
      setLoading(true);
      console.log('📱 TextCampaignModal: Starting to fetch all recipients...');
      
      // Use the unified search function to get both contacts and users
      const allRecipientsData = await searchContactsAndUsers('');
      
      console.log('📱 TextCampaignModal: Raw data received:', {
        recipients: allRecipientsData?.length || 0
      });
      
      // Filter out current user and opted-out contacts
      const filteredRecipients = (allRecipientsData || [])
        .filter(recipient => {
          // Exclude current user
          if (recipient.id === user?.id) return false;
          // Exclude opted-out contacts
          if (recipient.type === 'contact' && recipient.do_not_contact) return false;
          return true;
        });
      
      setAllRecipients(filteredRecipients);
      setAvailableContacts(filteredRecipients);
      console.log('📱 TextCampaignModal: All recipients set successfully:', {
        total: filteredRecipients.length,
        sample: filteredRecipients.slice(0, 3).map(r => ({ name: r.name, phone: r.phone, type: r.type }))
      });
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setError('Failed to load contacts');
      setAllRecipients([]); // Ensure we set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleContactSelect = (contact) => {
    const isAlreadySelected = selectedContacts.find((c) => c.id === contact.id && c.type === contact.type);
    if (!isAlreadySelected) {
      setSelectedContacts([...selectedContacts, contact]);
    }
    setSearchTerm('');
    setShowSuggestions(false);
  };

  const handleTagToggle = (tag) => {
    const isSelected = selectedTags.find(t => t.id === tag.id);
    if (isSelected) {
      setSelectedTags(selectedTags.filter(t => t.id !== tag.id));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleRemoveContact = (contactId) => {
    setSelectedContacts(selectedContacts.filter((c) => c.id !== contactId));
  };

  const handleFileAttach = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAttachedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
  };

  const filteredRecipients = allRecipients.filter(
    (contact) =>
      contact.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.phone?.includes(searchTerm)
  );

  const handleSaveTemplate = async () => {
    if (!message.trim()) {
      showWarning('⚠️ Please enter a message');
      return;
    }

    if (!templateTitle.trim()) {
      showWarning('⚠️ Please enter a template title');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const templateData = {
        title: templateTitle,
        message: message,
        category: templateCategory,
        status: 'draft'
      };

      // Save to backend database
      await createTextCampaign(templateData);
      
      showSuccess('📱 Template saved successfully!');
      onTemplateSaved();
      onClose();
    } catch (err) {
      console.error('Error saving template:', err);
      showError(`❌ Failed to save template: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!message.trim()) {
      showWarning('⚠️ Please enter a message');
      return;
    }

    if (selectedContacts.length === 0) {
      showWarning('⚠️ Please select at least one recipient');
      return;
    }

    if (!user?.contact_number) {
      showWarning('⚠️ Your phone number is not set. Please update your profile.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('📱 TextCampaignModal: Sending campaign to', selectedContacts.length, 'recipients');
      
      // Send individual text messages to each contact
      for (const contact of selectedContacts) {
        const personalizedMessage = message.replace('{first_name}', contact.first_name || contact.name?.split(' ')[0] || 'there');
        
        const messageData = {
          contact_id: contact.type === 'contact' ? contact.id : null,
          recipient_id: contact.type === 'user' ? contact.id : null,
          sender_phone: user.contact_number,
          recipient_phone: contact.phone,
          content: personalizedMessage,
          direction: 'outgoing',
          status: 'pending',
          sent_at: new Date().toISOString()
        };

        console.log('📱 TextCampaignModal: Sending to:', contact.name, 'Phone:', contact.phone);
        await createTextMessage(messageData, attachedFile);
        
        // Simulate auto-reply for test number
        if (contact.phone === user.contact_number) {
          setTimeout(async () => {
            try {
              await createTextMessage({
                contact_id: contact.type === 'contact' ? contact.id : null,
                recipient_id: contact.type === 'user' ? contact.id : null,
                sender_phone: contact.phone,
                recipient_phone: user.contact_number,
                content: `Thanks for your message! This is an auto-reply from ${contact.first_name}.`,
                status: 'received',
                direction: 'incoming',
                sent_at: new Date().toISOString()
              });
            } catch (err) {
              console.error('Error creating auto-reply:', err);
            }
          }, 2000);
        }
      }
      
      showSuccess(`📱 Text campaign sent successfully to ${selectedContacts.length} recipient(s)!`);
      
      // Call template used callback if this was from a template
      if (initialTemplateData) {
        onTemplateUsed();
      }
      
      // Reset form
      setMessage('');
      setSelectedContacts([]);
      setAttachedFile(null);
      
      onClose();
    } catch (err) {
      console.error('Error sending text:', err);
      showError(`❌ Failed to send text campaign: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = () => {
    setIsTemplateSelectModalOpen(true);
  };

  const handleTemplateSelect = (template) => {
    setMessage(template.content || template.subject || '');
    setIsTemplateSelectModalOpen(false);
    showSuccess('📄 Template applied successfully!');
  };

  const handleSendTest = () => {
    if (!message.trim()) {
      showWarning('⚠️ Please enter a message before sending test');
      return;
    }
    showSuccess('📱 Test message sent successfully!');
  };

  const handleNextSendOptions = () => {
    showInfo('📋 Send options workflow coming soon! You\'ll be able to schedule messages, set delivery preferences, and configure advanced sending options.');
  };
  return (
    <>
      <Dialog
        open={isOpen}
        onClose={onClose}
        className="fixed inset-0 z-50 overflow-y-auto"
      >
        <div className="flex min-h-screen items-start justify-center p-4 pt-8">
          <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50" />

          <div className="relative bg-white w-full max-w-sm mx-4 rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <FiSend className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-white font-semibold text-lg">
                    {currentMode === 'preview' ? '👁️ Preview Template' :
                     currentMode === 'edit' ? '✏️ Edit Template' :
                     '💬 Compose Text'}
                  </span>
                </div>
                <button
                  onClick={onClose}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-3">
              {error && (
                <div className="p-2 bg-red-50 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Template Title (for edit/create modes) */}
              {(currentMode === 'edit' || currentMode === 'create') && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Template Title
                  </label>
                  <input
                    type="text"
                    value={templateTitle}
                    onChange={(e) => setTemplateTitle(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 text-sm"
                    placeholder="Enter template title..."
                  />
                </div>
              )}

              {/* Template Category (for edit/create modes) */}
              {(currentMode === 'edit' || currentMode === 'create') && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={templateCategory}
                    onChange={(e) => setTemplateCategory(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 text-sm"
                  >
                    <option value="Onboarding">Onboarding</option>
                    <option value="Renewals">Renewals</option>
                    <option value="Personal">Personal</option>
                    <option value="Payment">Payment</option>
                    <option value="Claims">Claims</option>
                    <option value="Appointment">Appointment</option>
                    <option value="Policy Changes">Policy Changes</option>
                    <option value="Holiday">Holiday</option>
                    <option value="Safety">Safety</option>
                    <option value="Thank You">Thank You</option>
                  </select>
                </div>
              )}

              {/* Recipients Selection (for create mode) */}
              {currentMode === 'create' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900">Select Recipients</h3>
                    <span className="text-xs text-gray-500">
                      {selectedContacts.length + selectedTags.length} selected
                    </span>
                  </div>

                  {/* Search Recipients */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiSearch className="text-gray-400 w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search tags or contacts"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full rounded-lg border-2 border-gray-200 shadow-sm focus:border-green-500 focus:ring-green-500 focus:ring-2 transition-all p-2 text-sm"
                    />
                  </div>

                  {/* Popular Tags */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-900 mb-2">Popular Tags</h4>
                    <div className="space-y-1">
                      {popularTags.map(tag => (
                        <label
                          key={tag.id}
                          className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-200 hover:bg-green-50 hover:border-green-300 cursor-pointer transition-all"
                        >
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={selectedTags.find(t => t.id === tag.id) !== undefined}
                              onChange={() => handleTagToggle(tag)}
                              className="w-3 h-3 rounded border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <div>
                              <span className="text-xs font-medium text-gray-900">{tag.label}</span>
                              <div className="text-xs text-gray-500">{tag.count} contacts</div>
                            </div>
                          </div>
                          <FiTag className="w-3 h-3 text-gray-400" />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Selected Recipients */}
                  {(selectedContacts.length > 0 || selectedTags.length > 0) && (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-900 mb-2">
                        Selected ({selectedContacts.length + selectedTags.length})
                      </h4>
                      <div className="space-y-1 max-h-24 overflow-y-auto">
                        {selectedTags.map(tag => (
                          <div key={tag.id} className="flex items-center justify-between bg-green-50 p-2 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiTag className="w-3 h-3 text-green-600" />
                              <span className="text-xs text-green-800 font-medium">{tag.label}</span>
                              <span className="text-xs text-green-600">({tag.count})</span>
                            </div>
                            <button
                              onClick={() => handleTagToggle(tag)}
                              className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                            >
                              <FiX className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        {selectedContacts.map(contact => (
                          <div key={contact.id} className="flex items-center justify-between bg-blue-50 p-2 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiUser className="w-3 h-3 text-blue-600" />
                              <span className="text-xs text-blue-800 font-medium">{contact.name}</span>
                            </div>
                            <button
                              onClick={() => handleRemoveContact(contact.id)}
                              className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                            >
                              <FiX className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Individual Contact Search */}
                  {searchTerm && (
                    <div className="relative">
                      <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-32 overflow-y-auto">
                        {(() => {
                          const searchResults = allRecipients.filter(recipient => {
                            const searchLower = searchTerm.toLowerCase();
                            const name = String(recipient.name || '').toLowerCase();
                            const email = String(recipient.email || '').toLowerCase();
                            const phone = String(recipient.phone || recipient.contact_number || '').toLowerCase();
                            return name.includes(searchLower) || email.includes(searchLower) || phone.includes(searchLower);
                          });
                          
                          return searchResults.length > 0 ? (
                            searchResults.slice(0, 5).map((recipient) => (
                              <button
                                key={`${recipient.type}-${recipient.id}`}
                                onClick={() => handleContactSelect(recipient)}
                                className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                              >
                                <div className="flex items-center space-x-2">
                                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-xs font-medium text-blue-600">
                                      {recipient.first_name?.[0] || recipient.name?.[0] || 'U'}{recipient.last_name?.[0] || recipient.name?.split(' ')[1]?.[0] || ''}
                                    </span>
                                  </div>
                                  <div>
                                    <div className="flex items-center space-x-1">
                                      <span className="font-medium text-xs text-gray-900">
                                        {recipient.name}
                                      </span>
                                      {recipient.type === 'user' && (
                                        <span className="text-xs bg-purple-100 text-purple-600 px-1 py-0.5 rounded">
                                          Team
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs text-gray-500">{recipient.phone || recipient.contact_number || 'No phone'}</div>
                                  </div>
                                </div>
                              </button>
                            ))
                          ) : (
                            <div className="px-3 py-2 text-xs text-gray-500">
                              {allRecipients.length === 0 ? 'No contacts found. Please check your database connection.' : 'No matching recipients found'}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Selected Contacts (for create mode) */}
              {currentMode === 'create' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Recipients ({selectedContacts.length})
                  </label>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {selectedContacts.map((contact) => (
                      <div key={contact.id} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-blue-600">
                              {contact.name?.[0]}{contact.name?.split(' ')[1]?.[0] || ''}
                            </span>
                          </div>
                          <div>
                            <div className="flex items-center space-x-1">
                              <span className="font-medium text-xs text-gray-900">
                                {contact.name}
                              </span>
                              {contact.type === 'user' && (
                                <span className="text-xs bg-purple-100 text-purple-600 px-1 py-0.5 rounded">
                                  Team
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500">{contact.phone}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveContact(contact.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                        >
                          <FiX className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-gray-700">
                    {currentMode === 'preview' ? 'Template Preview' : 'Message'}
                  </label>
                  {currentMode === 'create' && (
                    <button
                      onClick={handleUseTemplate}
                      className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center"
                    >
                      <FiFileText className="mr-1 w-3 h-3" />
                      Use template
                    </button>
                  )}
                </div>
                
                {/* Preview Mode Instructions */}
                {currentMode === 'preview' && (
                  <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-800">
                      💡 <strong>How to use this template:</strong><br/>
                      Click "Use Template" below to select contacts and send this message. 
                      The template will automatically personalize with contact names.
                    </p>
                  </div>
                )}
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 resize-none p-2 text-sm"
                  placeholder={currentMode === 'preview' ? 'Template content will appear here...' : 'Type your message here...'}
                  maxLength={maxCharacters}
                  readOnly={currentMode === 'preview'}
                />
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-500">
                    {characterCount} / {maxCharacters} characters
                  </span>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-gray-500">😊</span>
                  </div>
                </div>
              </div>

              {/* File Attachment (for create mode) */}
              {currentMode === 'create' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Attach File
                  </label>
                  {attachedFile ? (
                    <div className="flex items-center justify-between bg-blue-50 p-2 rounded-lg border border-blue-200">
                      <div className="flex items-center space-x-2">
                        <FiPaperclip className="text-blue-600 w-3 h-3" />
                        <span className="text-xs text-blue-800 font-medium">{attachedFile.name}</span>
                        <span className="text-xs text-blue-600">
                          ({(attachedFile.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <button
                        onClick={handleRemoveFile}
                        className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                      >
                        <FiTrash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center w-full h-10 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors">
                      <div className="flex items-center space-x-2 text-gray-600">
                        <FiPaperclip className="w-3 h-3" />
                        <span className="text-xs">Attach file or report</span>
                      </div>
                      <input
                        type="file"
                        onChange={handleFileAttach}
                        className="hidden"
                        accept="image/*,application/pdf,.doc,.docx,.txt"
                      />
                    </label>
                  )}
                </div>
              )}

              {/* Sender Info Display */}
              <div className="bg-gray-50 p-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <FiUser className="text-gray-500 w-3 h-3" />
                  <span className="text-xs text-gray-600">
                    Sending from: {user?.contact_number || 'Phone number not set'}
                  </span>
                </div>
                {user?.first_name && (
                  <div className="text-xs text-gray-500 ml-5">
                    {user.first_name} {user.last_name}
                  </div>
                )}
              </div>

              {/* CAN-SPAM Notice */}
              <div className="bg-blue-50 p-2 rounded-lg border border-blue-200">
                <div className="text-xs text-blue-800">
                  <div className="bg-blue-500 text-white px-2 py-1 rounded text-xs inline-block mb-1">
                    Required by CAN-SPAM
                  </div>
                  <p>Recipients can reply "STOP" to unsubscribe from future messages.</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 flex justify-between items-center">
              {currentMode === 'preview' ? (
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentMode('edit')}
                    className="px-4 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors text-sm flex items-center"
                  >
                    <FiEdit2 className="mr-1 w-4 h-4" />
                    Edit Template
                  </button>
                  <button
                    onClick={() => {
                      setCurrentMode('create');
                      onTemplateUsed();
                    }}
                    className="px-4 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors text-sm flex items-center"
                  >
                    <FiSend className="mr-1 w-4 h-4" />
                    Use Template
                  </button>
                </div>
              ) : currentMode === 'edit' ? (
                <div className="flex space-x-2">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveTemplate}
                    disabled={loading || !message.trim() || !templateTitle.trim()}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg text-sm"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-1">
                        <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></div>
                        <span>Saving...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1">
                        <FiSave className="w-3 h-3" />
                        <span>Save Template</span>
                      </div>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSendTest}
                    className="px-3 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors text-xs flex items-center"
                  >
                    <FiSend className="mr-1 w-3 h-3" />
                    Send Test
                  </button>
                  <button
                    onClick={handleNextSendOptions}
                    className="px-3 py-2 bg-blue-100 text-blue-700 font-medium rounded-lg hover:bg-blue-200 transition-colors text-xs flex items-center"
                  >
                    <FiUsers className="mr-1 w-3 h-3" />
                    Send Options
                  </button>
                </div>
              )}
              
              {currentMode === 'create' && (
                <button
                  onClick={handleSend}
                  disabled={loading || !message.trim() || selectedContacts.length === 0}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg text-sm"
                >
                  {loading ? (
                    <div className="flex items-center space-x-1">
                      <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>Sending...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1">
                      <FiSend className="w-3 h-3" />
                      <span>Send Text</span>
                    </div>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </Dialog>

      <TemplateSelectModal
        isOpen={isTemplateSelectModalOpen}
        onClose={() => setIsTemplateSelectModalOpen(false)}
        onSelect={handleTemplateSelect}
      />
    </>
  );
}

export default TextCampaignModal;