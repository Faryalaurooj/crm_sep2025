import React, { useState, useEffect } from 'react';
import { FiX, FiUser, FiMail, FiCalendar, FiClock, FiImage, FiSend, FiSave, FiEdit2, FiEye, FiSearch } from 'react-icons/fi';

function GreetingCardModal({
  isOpen = false,
  onClose = () => {},
  mode = 'create',
  selectedCard = null,
  onCardSaved = () => {},
  contacts = [],
  users = []
}) {
  const [recipients, setRecipients] = useState([]);
  const [message, setMessage] = useState('');
  const [scheduleTime, setScheduleTime] = useState('now');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTimeValue, setScheduledTimeValue] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['email']);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [customization, setCustomization] = useState({
    backgroundColor: '#ffffff',
    textColor: '#000000',
    fontFamily: 'Arial',
    fontSize: '16px',
    borderStyle: 'solid',
    borderColor: '#cccccc'
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setMessage('');
      setRecipients([]);
      setScheduleTime('now');
      setScheduledDate('');
      setScheduledTimeValue('');
      setSelectedPlatforms(['email']);
      setSearchTerm('');
      setCustomization({
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontFamily: 'Arial',
        fontSize: '16px',
        borderStyle: 'solid',
        borderColor: '#cccccc'
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const allRecipients = [...contacts, ...users];

  const handleRecipientSelect = (recipient) => {
    const isAlreadySelected = recipients.find(r => r.id === recipient.id);
    if (!isAlreadySelected) {
      setRecipients([...recipients, {
        id: recipient.id,
        name: recipient.name || `${recipient.first_name || ''} ${recipient.last_name || ''}`.trim(),
        email: recipient.email,
        type: recipient.type || 'contact'
      }]);
    }
    setSearchTerm('');
  };

  const handleRemoveRecipient = (recipientId) => {
    setRecipients(recipients.filter(r => r.id !== recipientId));
  };

  const handlePlatformToggle = (platform) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleSubmit = () => {
    setIsLoading(true);

    const cardData = {
      card: selectedCard,
      recipients,
      message: message.trim(),
      scheduleTime,
      scheduledDate,
      scheduledTimeValue,
      platforms: selectedPlatforms,
      customization,
      createdAt: new Date().toISOString(),
      mode: mode
    };

    console.log('Greeting card data:', cardData);

    // Call the callback function
    if (typeof onCardSaved === 'function') {
      onCardSaved(cardData);
    }

    // Close modal after a short delay
    setTimeout(() => {
      setIsLoading(false);
      if (typeof onClose === 'function') {
        onClose();
      }
    }, 1000);
  };

  const filteredRecipients = allRecipients.filter(recipient => {
    if (!searchTerm) return false; // Only show results when searching
    const searchLower = searchTerm.toLowerCase();
    const name = String(recipient.name || '').toLowerCase();
    const email = String(recipient.email || '').toLowerCase();
    const firstName = String(recipient.first_name || '').toLowerCase();
    const lastName = String(recipient.last_name || '').toLowerCase();
    const fullName = `${firstName} ${lastName}`.trim().toLowerCase();
    
    return name.includes(searchLower) || 
           email.includes(searchLower) || 
           firstName.includes(searchLower) || 
           lastName.includes(searchLower) ||
           fullName.includes(searchLower);
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center">
        <div className="fixed inset-0 bg-black opacity-30" onClick={onClose}></div>
        
        <div className="relative bg-white w-full max-w-6xl mx-4 rounded-lg shadow-xl">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-orange-600">
                🎉 Greeting Card Campaign {mode === 'edit' ? '(Edit)' : mode === 'preview' ? '(Preview)' : ''}
              </h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Card Preview */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiImage className="inline w-4 h-4 mr-1" />
                    Selected Card
                  </label>
                  {selectedCard && (
                    <div className="relative">
                      <img
                        src={selectedCard.webformatURL}
                        alt={selectedCard.tags}
                        className="w-full h-64 object-cover rounded-lg border border-gray-300"
                      />
                      <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-medium">
                        {selectedCard.tags}
                      </div>
                    </div>
                  )}
                </div>

                {/* Customization Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiEdit2 className="inline w-4 h-4 mr-1" />
                    Customization
                  </label>
                  <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Background Color</label>
                        <input
                          type="color"
                          value={customization.backgroundColor}
                          onChange={(e) => setCustomization(prev => ({ ...prev, backgroundColor: e.target.value }))}
                          className="w-full h-8 rounded border border-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Text Color</label>
                        <input
                          type="color"
                          value={customization.textColor}
                          onChange={(e) => setCustomization(prev => ({ ...prev, textColor: e.target.value }))}
                          className="w-full h-8 rounded border border-gray-300"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Font Family</label>
                        <select
                          value={customization.fontFamily}
                          onChange={(e) => setCustomization(prev => ({ ...prev, fontFamily: e.target.value }))}
                          className="w-full rounded border border-gray-300 text-sm"
                        >
                          <option value="Arial">Arial</option>
                          <option value="Helvetica">Helvetica</option>
                          <option value="Times New Roman">Times New Roman</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Verdana">Verdana</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Font Size</label>
                        <select
                          value={customization.fontSize}
                          onChange={(e) => setCustomization(prev => ({ ...prev, fontSize: e.target.value }))}
                          className="w-full rounded border border-gray-300 text-sm"
                        >
                          <option value="12px">Small</option>
                          <option value="16px">Medium</option>
                          <option value="20px">Large</option>
                          <option value="24px">Extra Large</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Message Preview */}
                {message && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FiEye className="inline w-4 h-4 mr-1" />
                      Message Preview
                    </label>
                    <div 
                      className="p-4 rounded-lg border border-gray-300"
                      style={{
                        backgroundColor: customization.backgroundColor,
                        color: customization.textColor,
                        fontFamily: customization.fontFamily,
                        fontSize: customization.fontSize,
                        borderStyle: customization.borderStyle,
                        borderColor: customization.borderColor
                      }}
                    >
                      {message}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Configuration */}
              <div className="space-y-6">
                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Personal Message
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                    placeholder="Write your personal message here..."
                  />
                </div>

                {/* Recipients */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiUser className="inline w-4 h-4 mr-1" />
                    Select Recipients
                  </label>
                  
                  {/* Search Recipients */}
                  <div className="relative mb-3">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiSearch className="text-gray-400 w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search contacts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full rounded-lg border-2 border-gray-200 shadow-sm focus:border-orange-500 focus:ring-orange-500 focus:ring-2 transition-all p-2 text-sm"
                    />
                  </div>

                  {/* Search Results */}
                  {searchTerm && (
                    <div className="bg-white rounded-lg border border-gray-200 max-h-48 overflow-y-auto mb-3">
                      {filteredRecipients.length > 0 ? (
                        filteredRecipients.slice(0, 10).map((recipient) => (
                          <button
                            key={`recipient-${recipient.id}`}
                            onClick={() => handleRecipientSelect(recipient)}
                            disabled={recipients.find(r => r.id === recipient.id)}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-orange-600">
                                  {recipient.first_name?.[0] || recipient.name?.[0] || 'C'}{recipient.last_name?.[0] || recipient.name?.split(' ')[1]?.[0] || ''}
                                </span>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center space-x-2">
                                  <span className="font-medium text-sm text-gray-900">
                                    {recipient.name || `${recipient.first_name || ''} ${recipient.last_name || ''}`.trim() || 'Unnamed Contact'}
                                  </span>
                                  {recipients.find(r => r.id === recipient.id) && (
                                    <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded">
                                      Selected
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-gray-500">{recipient.email || 'No email'}</div>
                              </div>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="px-3 py-4 text-center text-sm text-gray-500">
                          No contacts found matching "{searchTerm}"
                        </div>
                      )}
                    </div>
                  )}

                  {/* Search Instructions */}
                  {!searchTerm && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                      <div className="flex items-center space-x-2">
                        <FiSearch className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-blue-800 font-medium">Search for contacts</span>
                      </div>
                      <p className="text-xs text-blue-600 mt-1">
                        Type a name or email address to search through your contacts and team members
                      </p>
                    </div>
                  )}

                  {/* Selected Recipients */}
                  {recipients.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">
                        Selected Recipients ({recipients.length})
                      </h4>
                      <div className="space-y-1 max-h-24 overflow-y-auto">
                        {recipients.map(recipient => (
                          <div key={recipient.id} className="flex items-center justify-between bg-orange-50 p-2 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiUser className="w-3 h-3 text-orange-600" />
                              <span className="text-xs text-orange-800 font-medium">{recipient.name}</span>
                            </div>
                            <button
                              onClick={() => handleRemoveRecipient(recipient.id)}
                              className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                            >
                              <FiX className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Platforms */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Platforms
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedPlatforms.includes('email')}
                        onChange={() => handlePlatformToggle('email')}
                        className="mr-2"
                      />
                      <FiMail className="w-4 h-4 mr-2 text-blue-600" />
                      Email
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedPlatforms.includes('facebook')}
                        onChange={() => handlePlatformToggle('facebook')}
                        className="mr-2"
                      />
                      <span className="mr-2">📘</span>
                      Facebook
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedPlatforms.includes('instagram')}
                        onChange={() => handlePlatformToggle('instagram')}
                        className="mr-2"
                      />
                      <span className="mr-2">📷</span>
                      Instagram
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedPlatforms.includes('linkedin')}
                        onChange={() => handlePlatformToggle('linkedin')}
                        className="mr-2"
                      />
                      <span className="mr-2">💼</span>
                      LinkedIn
                    </label>
                  </div>
                </div>

                {/* Scheduling */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiClock className="inline w-4 h-4 mr-1" />
                    Schedule
                  </label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="scheduleTime"
                          value="now"
                          checked={scheduleTime === 'now'}
                          onChange={(e) => setScheduleTime(e.target.value)}
                          className="mr-2"
                        />
                        Send Now
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="scheduleTime"
                          value="scheduled"
                          checked={scheduleTime === 'scheduled'}
                          onChange={(e) => setScheduleTime(e.target.value)}
                          className="mr-2"
                        />
                        Schedule for Later
                      </label>
                    </div>

                    {scheduleTime === 'scheduled' && (
                      <div className="flex space-x-3">
                        <input
                          type="date"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          className="rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                        />
                        <input
                          type="time"
                          value={scheduledTimeValue}
                          onChange={(e) => setScheduledTimeValue(e.target.value)}
                          className="rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-700 font-medium border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={isLoading || !message.trim() || recipients.length === 0 || selectedPlatforms.length === 0}
                className="flex items-center px-4 py-2 bg-orange-500 text-white font-medium rounded-md hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                ) : (
                  <FiSend className="w-4 h-4 mr-2" />
                )}
                {scheduleTime === 'now' ? 'Send Now' : 'Schedule Send'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GreetingCardModal;
