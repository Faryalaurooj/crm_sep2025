import React, { useState, useEffect } from 'react';
import { FiX, FiImage, FiCalendar, FiClock, FiTag, FiSave } from 'react-icons/fi';
import { createSocialMediaPost } from '../../services/api';
import { useToast } from '../../hooks/useToast';

function SocialMediaModal({ 
  isOpen = false, 
  onClose = () => {}, 
  mode = 'create',
  initialTemplateData = null,
  onTemplateSaved = () => {},
  preSelectedMedia = null
}) {
  const { showSuccess, showError } = useToast();
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['facebook']);
  const [scheduleTime, setScheduleTime] = useState('now');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTimeValue, setScheduledTimeValue] = useState('');
  const [templateTitle, setTemplateTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentModalMode, setCurrentModalMode] = useState(mode);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      try {
        setCurrentModalMode(mode);
        if (initialTemplateData) {
          setContent(initialTemplateData.content || '');
          setTemplateTitle(initialTemplateData.title || '');
          setSelectedPlatforms(initialTemplateData.platforms || ['facebook']);
        } else {
          // Reset form when opening in create mode
          setContent('');
          setTemplateTitle('');
          setSelectedPlatforms(['facebook']);
          setScheduleTime('now');
          setScheduledDate('');
          setScheduledTimeValue('');
        }
      } catch (error) {
        console.error('Error in SocialMediaModal useEffect:', error);
        // Reset to safe defaults
        setContent('');
        setTemplateTitle('');
        setSelectedPlatforms(['facebook']);
        setScheduleTime('now');
        setScheduledDate('');
        setScheduledTimeValue('');
      }
    }
  }, [isOpen, initialTemplateData, mode]);

  // Debug logging
  useEffect(() => {
    if (isOpen) {
      console.log('SocialMediaModal opened with props:', {
        isOpen,
        mode,
        initialTemplateData,
        preSelectedMedia
      });
    }
  }, [isOpen, mode, initialTemplateData, preSelectedMedia]);

  if (!isOpen) return null;

  const handlePlatformToggle = (platform) => {
    try {
      setSelectedPlatforms(prev => 
        prev.includes(platform) 
          ? prev.filter(p => p !== platform)
          : [...prev, platform]
      );
    } catch (error) {
      console.error('Error toggling platform:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      
      if (!content.trim()) {
        showError('Please enter content for your social media post');
        return;
      }

      if (selectedPlatforms.length === 0) {
        showError('Please select at least one platform');
        return;
      }
      
      const postData = {
        title: templateTitle.trim() || 'Untitled Post',
        content: content.trim(),
        platforms: selectedPlatforms,
        scheduled_at: scheduleTime === 'scheduled' && scheduledDate && scheduledTimeValue 
          ? new Date(`${scheduledDate}T${scheduledTimeValue}`).toISOString()
          : null,
        status: scheduleTime === 'now' ? 'published' : 'scheduled',
        media_url: preSelectedMedia || null,
        category: 'General'
      };

      // Save to backend database
      await createSocialMediaPost(postData);
      
      showSuccess('📱 Social media post saved successfully!');
      
      // Call the callback function
      if (typeof onTemplateSaved === 'function') {
        onTemplateSaved(postData);
      }
      
      // Close modal
      if (typeof onClose === 'function') {
        onClose();
      }
      
    } catch (error) {
      console.error('Error creating social media post:', error);
      showError(`❌ Failed to save social media post: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center">
        <div className="fixed inset-0 bg-black opacity-30" onClick={onClose}></div>
        
        <div className="relative bg-white w-full max-w-4xl mx-4 rounded-lg shadow-xl">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-blue-600">
                📱 Social Media Post {currentModalMode === 'edit' ? '(Edit)' : currentModalMode === 'preview' ? '(Preview)' : ''}
              </h2>
              <button 
                onClick={() => {
                  try {
                    if (typeof onClose === 'function') {
                      onClose();
                    }
                  } catch (error) {
                    console.error('Error closing modal:', error);
                  }
                }}
                className="text-gray-400 hover:text-gray-500 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Template Title */}
            {(currentModalMode === 'create' || currentModalMode === 'edit') && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiTag className="inline w-4 h-4 mr-1" />
                  Template Title
                </label>
                <input
                  type="text"
                  value={templateTitle}
                  onChange={(e) => setTemplateTitle(e.target.value)}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Enter template title..."
                />
              </div>
            )}

            {/* Content */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <textarea
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Write your post content here..."
              />
              <div className="mt-1 text-xs text-gray-500">
                {content.length} characters
              </div>
            </div>

            {/* Connected Accounts */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Connected Social Media Accounts
              </label>
              <div className="space-y-3">
                {/* Facebook Account */}
                <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">📘</span>
                    </div>
                    <div>
                      <div className="font-medium text-sm text-blue-900">Cusmano Agency Facebook</div>
                      <div className="text-xs text-blue-600">john@cusmanoagency.com</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-green-600 font-medium">Connected</span>
                    <input
                      type="checkbox"
                      checked={selectedPlatforms.includes('facebook')}
                      onChange={() => handlePlatformToggle('facebook')}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Instagram Account */}
                <div className="flex items-center justify-between p-3 bg-pink-50 border border-pink-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">📷</span>
                    </div>
                    <div>
                      <div className="font-medium text-sm text-pink-900">Cusmano Agency Instagram</div>
                      <div className="text-xs text-pink-600">@cusmanoagency</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-green-600 font-medium">Connected</span>
                    <input
                      type="checkbox"
                      checked={selectedPlatforms.includes('instagram')}
                      onChange={() => handlePlatformToggle('instagram')}
                      className="w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
                    />
                  </div>
                </div>

                {/* LinkedIn Account */}
                <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">💼</span>
                    </div>
                    <div>
                      <div className="font-medium text-sm text-blue-900">Cusmano Agency LinkedIn</div>
                      <div className="text-xs text-blue-600">linkedin.com/company/cusmano-agency</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-green-600 font-medium">Connected</span>
                    <input
                      type="checkbox"
                      checked={selectedPlatforms.includes('linkedin')}
                      onChange={() => handlePlatformToggle('linkedin')}
                      className="w-4 h-4 text-blue-700 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
              
              {selectedPlatforms.length === 0 && (
                <div className="mt-2 text-xs text-red-600">
                  Please select at least one platform to post to
                </div>
              )}
            </div>

            {/* Scheduling Options */}
            {currentModalMode !== 'preview' && (
              <div className="mb-6">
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
                      Post Now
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
                        className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                      <input
                        type="time"
                        value={scheduledTimeValue}
                        onChange={(e) => setScheduledTimeValue(e.target.value)}
                        className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pre-selected Media */}
            {preSelectedMedia && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiImage className="inline w-4 h-4 mr-1" />
                  Selected Media
                </label>
                <div className="relative inline-block">
                  <img
                    src={preSelectedMedia}
                    alt="Selected media"
                    className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                  />
                </div>
              </div>
            )}

            {/* Post Preview */}
            {content && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Post Preview
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">C</span>
                    </div>
                    <div>
                      <div className="font-medium text-sm text-gray-900">Cusmano Agency</div>
                      <div className="text-xs text-gray-500">Insurance & Protection Services</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-800 whitespace-pre-wrap">{content}</div>
                  {selectedPlatforms.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">Posting to:</span>
                        {selectedPlatforms.map(platform => (
                          <span key={platform} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            {platform === 'facebook' ? '📘 Facebook' : platform === 'instagram' ? '📷 Instagram' : '💼 LinkedIn'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  try {
                    if (typeof onClose === 'function') {
                      onClose();
                    }
                  } catch (error) {
                    console.error('Error closing modal:', error);
                  }
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-700 font-medium border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              {currentModalMode === 'preview' && (
                <button
                  onClick={() => {
                    try {
                      // Switch to edit mode by updating the mode
                      setCurrentModalMode('edit');
                    } catch (error) {
                      console.error('Error switching to edit mode:', error);
                    }
                  }}
                  className="px-4 py-2 bg-blue-500 text-white font-medium rounded-md hover:bg-blue-600 transition-colors"
                >
                  Edit Template
                </button>
              )}
              
              {(currentModalMode === 'create' || currentModalMode === 'edit') && (
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || !content.trim() || selectedPlatforms.length === 0}
                  className="flex items-center px-4 py-2 bg-blue-500 text-white font-medium rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  ) : (
                    <FiSave className="w-4 h-4 mr-2" />
                  )}
                  {currentModalMode === 'edit' ? 'Update Template' : scheduleTime === 'now' ? 'Post Now' : 'Schedule Post'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SocialMediaModal;