import React, { useState, useEffect } from 'react';
import { FiX, FiSave, FiImage, FiUser, FiPalette, FiSmile, FiPin, FiUnpin } from 'react-icons/fi';
import { createStickyNote, updateStickyNote, searchContactsAndUsers } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const COLORS = [
  { name: 'yellow', bg: 'bg-yellow-200', border: 'border-yellow-300', text: 'text-yellow-900' },
  { name: 'pink', bg: 'bg-pink-200', border: 'border-pink-300', text: 'text-pink-900' },
  { name: 'green', bg: 'bg-green-200', border: 'border-green-300', text: 'text-green-900' },
  { name: 'blue', bg: 'bg-blue-200', border: 'border-blue-300', text: 'text-blue-900' },
  { name: 'purple', bg: 'bg-purple-200', border: 'border-purple-300', text: 'text-purple-900' },
  { name: 'orange', bg: 'bg-orange-200', border: 'border-orange-300', text: 'text-orange-900' },
  { name: 'red', bg: 'bg-red-200', border: 'border-red-300', text: 'text-red-900' },
  { name: 'gray', bg: 'bg-gray-200', border: 'border-gray-300', text: 'text-gray-900' }
];

const EMOJIS = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃',
  '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙',
  '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔',
  '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥',
  '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧',
  '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐',
  '💡', '📝', '📅', '⏰', '🎯', '⭐', '❤️', '💯', '🔥', '✨',
  '🎉', '🎊', '🎈', '🎁', '🏆', '🥇', '🎖️', '🏅', '⚡', '🌟'
];

function StickyNoteModal({ isOpen, onClose, mode = 'create', note = null, onNoteSaved }) {
  const { showSuccess, showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    color: 'yellow',
    isPinned: false
  });
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [contactSearchTerm, setContactSearchTerm] = useState('');
  const [availableContacts, setAvailableContacts] = useState([]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showContactSearch, setShowContactSearch] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && note) {
        setFormData({
          title: note.title || '',
          content: note.content || '',
          color: note.color || 'yellow',
          isPinned: note.is_pinned || false
        });
        setSelectedContacts(note.contacts || []);
      } else {
        setFormData({
          title: '',
          content: '',
          color: 'yellow',
          isPinned: false
        });
        setSelectedContacts([]);
      }
    }
  }, [isOpen, mode, note]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleColorSelect = (color) => {
    setFormData(prev => ({ ...prev, color }));
    setShowColorPicker(false);
  };

  const handleEmojiSelect = (emoji) => {
    setFormData(prev => ({ 
      ...prev, 
      content: prev.content + emoji 
    }));
    setShowEmojiPicker(false);
  };

  const handleContactSearch = async (term) => {
    if (term.length < 2) {
      setAvailableContacts([]);
      return;
    }

    try {
      const contacts = await searchContactsAndUsers(term);
      setAvailableContacts(contacts);
    } catch (error) {
      console.error('Error searching contacts:', error);
    }
  };

  const handleContactSelect = (contact) => {
    if (!selectedContacts.find(c => c.id === contact.id)) {
      setSelectedContacts(prev => [...prev, contact]);
    }
    setContactSearchTerm('');
    setAvailableContacts([]);
  };

  const handleContactRemove = (contactId) => {
    setSelectedContacts(prev => prev.filter(c => c.id !== contactId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.content.trim()) {
      showError('Please enter some content for your sticky note');
      return;
    }

    setIsLoading(true);
    
    try {
      const noteData = {
        title: formData.title,
        content: formData.content,
        color: formData.color,
        is_pinned: formData.isPinned,
        contacts: selectedContacts.map(c => c.id)
      };

      if (mode === 'edit' && note) {
        await updateStickyNote(note.id, noteData);
        showSuccess('📝 Sticky note updated successfully!');
      } else {
        await createStickyNote(noteData);
        showSuccess('📝 Sticky note created successfully!');
      }

      onNoteSaved();
      onClose();
    } catch (error) {
      console.error('Error saving sticky note:', error);
      showError('Failed to save sticky note. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedColorClass = COLORS.find(c => c.name === formData.color);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className={`${selectedColorClass.bg} ${selectedColorClass.border} border-b-2 p-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${selectedColorClass.bg} ${selectedColorClass.border} border-2 rounded-lg flex items-center justify-center`}>
                📝
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${selectedColorClass.text}`}>
                  {mode === 'edit' ? 'Edit Sticky Note' : 'Create New Sticky Note'}
                </h2>
                <p className={`text-sm ${selectedColorClass.text} opacity-75`}>
                  {mode === 'edit' ? 'Update your sticky note' : 'Create a colorful sticky note with contacts'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className={`p-2 ${selectedColorClass.text} hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors`}
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title (Optional)
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter a title for your sticky note..."
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content *
            </label>
            <div className="relative">
              <textarea
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={6}
                placeholder="Write your sticky note content here..."
              />
              {/* Emoji Button */}
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="absolute top-2 right-2 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Add emoji"
              >
                <FiSmile className="w-5 h-5" />
              </button>
            </div>
            
            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="grid grid-cols-10 gap-2 max-h-32 overflow-y-auto">
                  {EMOJIS.map((emoji, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleEmojiSelect(emoji)}
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-lg"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color
            </label>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setShowColorPicker(!showColorPicker)}
                className={`flex items-center space-x-2 px-4 py-2 ${selectedColorClass.bg} ${selectedColorClass.border} border-2 rounded-lg hover:shadow-md transition-all`}
              >
                <FiPalette className="w-4 h-4" />
                <span className={`text-sm font-medium ${selectedColorClass.text}`}>
                  {formData.color.charAt(0).toUpperCase() + formData.color.slice(1)}
                </span>
              </button>
              
              {showColorPicker && (
                <div className="flex space-x-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                  {COLORS.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => handleColorSelect(color.name)}
                      className={`w-8 h-8 ${color.bg} ${color.border} border-2 rounded-lg hover:scale-110 transition-transform ${
                        formData.color === color.name ? 'ring-2 ring-gray-400' : ''
                      }`}
                      title={color.name}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Contact Association */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Associate with Contacts
            </label>
            
            {/* Selected Contacts */}
            {selectedContacts.length > 0 && (
              <div className="mb-3">
                <div className="flex flex-wrap gap-2">
                  {selectedContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      <FiUser className="w-3 h-3" />
                      <span>{contact.name || contact.first_name} {contact.last_name}</span>
                      <button
                        type="button"
                        onClick={() => handleContactRemove(contact.id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Search */}
            <div className="relative">
              <input
                type="text"
                value={contactSearchTerm}
                onChange={(e) => {
                  setContactSearchTerm(e.target.value);
                  handleContactSearch(e.target.value);
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Search contacts to associate with this note..."
              />
              
              {/* Contact Search Results */}
              {availableContacts.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {availableContacts.map((contact) => (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => handleContactSelect(contact)}
                      className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center space-x-3"
                    >
                      <FiUser className="w-4 h-4 text-gray-500" />
                      <div>
                        <div className="font-medium text-gray-900">
                          {contact.name || `${contact.first_name} ${contact.last_name}`}
                        </div>
                        {contact.email && (
                          <div className="text-sm text-gray-500">{contact.email}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isPinned}
                onChange={(e) => handleInputChange('isPinned', e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Pin to top</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 bg-gray-50 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !formData.content.trim()}
            className={`px-6 py-2 ${selectedColorClass.bg} ${selectedColorClass.text} border-2 ${selectedColorClass.border} rounded-lg hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <FiSave className="w-4 h-4" />
                <span>{mode === 'edit' ? 'Update Note' : 'Create Note'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StickyNoteModal;
