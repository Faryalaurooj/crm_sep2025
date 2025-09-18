import React, { useState, useEffect, useRef } from 'react';
import { FiX, FiSave, FiTrash2, FiEdit2, FiCopy, FiBold, FiItalic, FiUnderline, FiList, FiLink, FiImage, FiZap, FiRefreshCw } from 'react-icons/fi';
import { createNotepadEntry, updateNotepadEntry, deleteNotepadEntry, getNotepadEntriesByContactId } from '../../services/api';
import { useToast } from '../../hooks/useToast';

function NotepadModal({ isOpen, onClose, contact, onEntrySaved }) {
  const [entries, setEntries] = useState([]);
  const [activeEntry, setActiveEntry] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiPrompts, setAiPrompts] = useState([]);
  const [showAiPrompts, setShowAiPrompts] = useState(false);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  
  const editorRef = useRef(null);
  const { showSuccess, showError } = useToast();

  // AI Prompts for contact-specific suggestions - More user-friendly
  const contactAiPrompts = [
    {
      id: 'follow-up',
      title: 'Follow-up Strategy',
      description: 'Create a personalized follow-up plan',
      prompt: `Follow-up Strategy for ${contact?.firstName} ${contact?.lastName}:

• Next Contact Date: [Date]
• Preferred Method: [Phone/Email/In-person]
• Key Topics to Discuss:
  - [Topic 1]
  - [Topic 2]
  - [Topic 3]

• Action Items:
  - [ ] [Action 1]
  - [ ] [Action 2]

• Notes: [Additional thoughts and observations]`,
      icon: '📞',
      color: 'blue'
    },
    {
      id: 'meeting-prep',
      title: 'Meeting Preparation',
      description: 'Prepare for your next meeting',
      prompt: `Meeting Preparation Checklist for ${contact?.firstName} ${contact?.lastName}:

📋 Pre-Meeting:
• [ ] Review contact history
• [ ] Prepare agenda
• [ ] Gather relevant materials
• [ ] Set meeting objectives

💬 Discussion Points:
• [Point 1]
• [Point 2]
• [Point 3]

❓ Questions to Ask:
• [Question 1]
• [Question 2]

📝 Post-Meeting:
• [ ] Send follow-up email
• [ ] Schedule next steps
• [ ] Update contact record`,
      icon: '📋',
      color: 'green'
    },
    {
      id: 'proposal',
      title: 'Proposal Outline',
      description: 'Draft a tailored proposal',
      prompt: `Proposal Outline for ${contact?.firstName} ${contact?.lastName}:

📄 Executive Summary:
[Brief overview of the proposal]

🎯 Objectives:
• [Objective 1]
• [Objective 2]

💡 Solutions:
• [Solution 1] - Benefits: [Benefits]
• [Solution 2] - Benefits: [Benefits]

💰 Investment:
• [Cost breakdown]
• [ROI expectations]

📅 Timeline:
• [Phase 1]: [Timeline]
• [Phase 2]: [Timeline]

✅ Next Steps:
• [ ] [Action 1]
• [ ] [Action 2]`,
      icon: '📄',
      color: 'purple'
    },
    {
      id: 'objection-handling',
      title: 'Objection Handling',
      description: 'Prepare for common objections',
      prompt: `Objection Handling Guide for ${contact?.firstName} ${contact?.lastName}:

🛡️ Common Objections & Responses:

1. "It's too expensive"
   Response: [Your response]
   Supporting Data: [Data points]

2. "We don't have time"
   Response: [Your response]
   Time-saving Benefits: [Benefits]

3. "We're happy with current solution"
   Response: [Your response]
   Improvement Areas: [Areas]

4. "Need to think about it"
   Response: [Your response]
   Follow-up Strategy: [Strategy]

💡 Additional Talking Points:
• [Point 1]
• [Point 2]`,
      icon: '🛡️',
      color: 'red'
    },
    {
      id: 'next-steps',
      title: 'Next Steps Planning',
      description: 'Plan your next actions',
      prompt: `Next Steps Plan for ${contact?.firstName} ${contact?.lastName}:

🎯 Immediate Actions (This Week):
• [ ] [Action 1] - Due: [Date]
• [ ] [Action 2] - Due: [Date]

📅 Short-term Goals (Next 2 Weeks):
• [ ] [Goal 1]
• [ ] [Goal 2]

🚀 Long-term Objectives (Next Month):
• [ ] [Objective 1]
• [ ] [Objective 2]

📊 Success Metrics:
• [Metric 1]: [Target]
• [Metric 2]: [Target]

📞 Follow-up Schedule:
• [Date]: [Action]
• [Date]: [Action]`,
      icon: '🎯',
      color: 'orange'
    },
    {
      id: 'relationship-building',
      title: 'Relationship Building',
      description: 'Strengthen your connection',
      prompt: `Relationship Building Plan for ${contact?.firstName} ${contact?.lastName}:

🤝 Personal Connection:
• Interests: [Their interests]
• Recent Life Events: [Events to acknowledge]
• Communication Style: [How they prefer to communicate]

💝 Value-Add Activities:
• [ ] Share relevant industry insights
• [ ] Introduce to valuable contacts
• [ ] Provide helpful resources
• [ ] Send personalized content

🎉 Special Occasions:
• Birthday: [Date]
• Anniversary: [Date]
• Holidays: [Preferences]

📈 Relationship Goals:
• [Goal 1]
• [Goal 2]

💡 Relationship Notes:
[Personal observations and relationship insights]`,
      icon: '🤝',
      color: 'pink'
    }
  ];

  useEffect(() => {
    if (isOpen && contact?.id) {
      fetchEntries();
    }
  }, [isOpen, contact]);

  const fetchEntries = async () => {
    if (!contact?.id) return;
    
    setLoading(true);
    try {
      console.log('Fetching notepad entries for contact:', contact.id);
      const data = await getNotepadEntriesByContactId(contact.id);
      console.log('Fetched notepad entries:', data);
      setEntries(data || []);
    } catch (error) {
      console.error('Error fetching notepad entries:', error);
      const errorMessage = error.message || 'Failed to load notepad entries';
      showError(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleNewEntry = () => {
    setActiveEntry(null);
    setTitle('');
    setContent('');
    setIsEditing(true);
    setShowAiPrompts(false);
  };

  const handleEditEntry = (entry) => {
    setActiveEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setIsEditing(true);
    setShowAiPrompts(false);
  };

  const handleSaveEntry = async () => {
    if (!title.trim()) {
      showError('Please enter a title for your entry');
      return;
    }

    if (!contact?.id) {
      showError('No contact selected. Please try again.');
      return;
    }

    setSaving(true);
    try {
      const entryData = {
        title: title.trim(),
        content: content.trim(),
        contact_id: contact.id
      };

      console.log('Saving entry with data:', entryData);

      let savedEntry;
      if (activeEntry) {
        savedEntry = await updateNotepadEntry(activeEntry.id, entryData);
        setEntries(entries.map(entry => 
          entry.id === activeEntry.id ? savedEntry : entry
        ));
      } else {
        savedEntry = await createNotepadEntry(entryData);
        setEntries([savedEntry, ...entries]);
      }

      console.log('Entry saved successfully:', savedEntry);

      setIsEditing(false);
      setActiveEntry(null);
      setTitle('');
      setContent('');
      
      if (onEntrySaved) {
        onEntrySaved();
      }
      
      showSuccess(activeEntry ? 'Entry updated successfully!' : 'Entry saved successfully!');
    } catch (error) {
      console.error('Error saving entry:', error);
      const errorMessage = error.message || 'Failed to save entry. Please try again.';
      showError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (!window.confirm('Are you sure you want to delete this entry?')) {
      return;
    }

    try {
      await deleteNotepadEntry(entryId);
      setEntries(entries.filter(entry => entry.id !== entryId));
      if (activeEntry?.id === entryId) {
        setActiveEntry(null);
        setIsEditing(false);
        setTitle('');
        setContent('');
      }
      showSuccess('Entry deleted successfully!');
    } catch (error) {
      console.error('Error deleting entry:', error);
      showError('Failed to delete entry. Please try again.');
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setActiveEntry(null);
    setTitle('');
    setContent('');
    setShowAiPrompts(false);
  };

  const handleAiPromptSelect = (prompt) => {
    setContent(prompt.prompt);
    setShowAiPrompts(false);
  };

  const formatText = (command) => {
    document.execCommand(command, false, null);
    editorRef.current?.focus();
  };

  const insertLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      document.execCommand('createLink', false, url);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    showSuccess('Content copied to clipboard!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Notepad & Whiteboard</h2>
            <p className="text-sm text-gray-600">
              {contact?.firstName} {contact?.lastName} • {entries.length} entries
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar - Entry List */}
          <div className="w-1/3 border-r border-gray-200 bg-gray-50">
            <div className="p-4 border-b border-gray-200">
              <button
                onClick={handleNewEntry}
                className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <FiEdit2 className="w-4 h-4" />
                <span>New Entry</span>
              </button>
            </div>
            
            <div className="overflow-y-auto h-full">
              {loading ? (
                <div className="p-4 text-center">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className="text-gray-600 text-sm">Loading entries...</p>
                </div>
              ) : entries.length > 0 ? (
                <div className="p-2">
                  {entries.map(entry => (
                    <div
                      key={entry.id}
                      className={`p-3 mb-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        activeEntry?.id === entry.id
                          ? 'bg-blue-100 border border-blue-300'
                          : 'bg-white border border-gray-200 hover:bg-gray-100'
                      }`}
                      onClick={() => !isEditing && handleEditEntry(entry)}
                    >
                      <h4 className="font-semibold text-gray-900 text-sm mb-1 truncate">
                        {entry.title}
                      </h4>
                      <p className="text-xs text-gray-500 mb-2">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {entry.content.substring(0, 100)}...
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center">
                  <div className="text-4xl mb-2">📝</div>
                  <p className="text-gray-600 text-sm">No entries yet</p>
                  <p className="text-gray-500 text-xs">Create your first entry to get started</p>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col">
            {isEditing ? (
              <>
                {/* Editor Header */}
                <div className="p-4 border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <input
                      type="text"
                      placeholder="Entry title..."
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="flex-1 text-lg font-semibold border-none outline-none bg-transparent"
                    />
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowAiPrompts(!showAiPrompts)}
                        className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-lg hover:from-purple-200 hover:to-pink-200 transition-all duration-200 flex items-center space-x-1"
                      >
                        <FiZap className="w-4 h-4" />
                        <span className="text-sm">AI Prompts</span>
                      </button>
                      <button
                        onClick={copyToClipboard}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Copy to clipboard"
                      >
                        <FiCopy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Formatting Toolbar */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => formatText('bold')}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Bold"
                    >
                      <FiBold className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => formatText('italic')}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Italic"
                    >
                      <FiItalic className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => formatText('underline')}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Underline"
                    >
                      <FiUnderline className="w-4 h-4" />
                    </button>
                    <div className="w-px h-6 bg-gray-300 mx-2"></div>
                    <button
                      onClick={() => formatText('insertUnorderedList')}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Bullet List"
                    >
                      <FiList className="w-4 h-4" />
                    </button>
                    <button
                      onClick={insertLink}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Insert Link"
                    >
                      <FiLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* AI Prompts Panel */}
                {showAiPrompts && (
                  <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">AI-Powered Templates</h3>
                        <p className="text-sm text-gray-600">Choose a template to get started with {contact?.firstName}</p>
                      </div>
                      <button
                        onClick={() => setShowAiPrompts(false)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {contactAiPrompts.map(prompt => (
                        <button
                          key={prompt.id}
                          onClick={() => handleAiPromptSelect(prompt)}
                          className={`p-4 text-left bg-white rounded-xl border-2 border-gray-200 hover:border-${prompt.color}-300 hover:bg-${prompt.color}-50 transition-all duration-200 group`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`text-2xl group-hover:scale-110 transition-transform duration-200`}>
                              {prompt.icon}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm font-semibold text-gray-900 mb-1">{prompt.title}</h4>
                              <p className="text-xs text-gray-600 mb-2">{prompt.description}</p>
                              <div className="text-xs text-gray-500 bg-gray-50 rounded px-2 py-1 inline-block">
                                Click to use template
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center space-x-2">
                        <FiZap className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">Pro Tip:</span>
                      </div>
                      <p className="text-xs text-blue-700 mt-1">
                        These templates are personalized for {contact?.firstName} {contact?.lastName}. 
                        Customize the placeholders [like this] with specific details.
                      </p>
                    </div>
                  </div>
                )}

                {/* Editor */}
                <div className="flex-1 p-4">
                  <textarea
                    ref={editorRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Start writing your notes here... Use AI prompts above for inspiration!"
                    className="w-full h-full resize-none border-none outline-none text-gray-900 placeholder-gray-400"
                    style={{ minHeight: '300px' }}
                  />
                </div>

                {/* Editor Footer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      {content.length} characters
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleCancelEdit}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveEntry}
                        disabled={saving || !title.trim()}
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {saving ? (
                          <FiRefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <FiSave className="w-4 h-4" />
                        )}
                        <span>{saving ? 'Saving...' : 'Save Entry'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* View Mode */
              <div className="flex-1 p-6">
                {activeEntry ? (
                  <div className="h-full">
                    <div className="mb-4">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">{activeEntry.title}</h2>
                      <p className="text-sm text-gray-500">
                        Created: {new Date(activeEntry.created_at).toLocaleString()}
                        {activeEntry.updated_at !== activeEntry.created_at && (
                          <span> • Updated: {new Date(activeEntry.updated_at).toLocaleString()}</span>
                        )}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 h-full overflow-y-auto">
                      <div className="prose max-w-none">
                        <pre className="whitespace-pre-wrap font-sans text-gray-900">{activeEntry.content}</pre>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center space-x-2">
                      <button
                        onClick={() => handleEditEntry(activeEntry)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                      >
                        <FiEdit2 className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteEntry(activeEntry.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                      >
                        <FiTrash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl mb-4">📝</div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Welcome to Notepad & Whiteboard</h3>
                      <p className="text-gray-600 mb-6 max-w-md">
                        Create and manage notes, ideas, and strategies for {contact?.firstName} {contact?.lastName}. 
                        Use AI-powered prompts to get started with personalized suggestions.
                      </p>
                      <button
                        onClick={handleNewEntry}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2 mx-auto"
                      >
                        <FiEdit2 className="w-5 h-5" />
                        <span>Create Your First Entry</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotepadModal;
