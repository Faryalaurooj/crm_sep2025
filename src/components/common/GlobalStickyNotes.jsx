import React, { useState, useEffect, useRef } from 'react';
import { FiX, FiEdit2, FiTrash2, FiPlus, FiSave, FiMinimize2, FiMaximize2, FiMoreVertical, FiBookmark, FiStar, FiArchive, FiBold, FiItalic, FiUnderline, FiList, FiLink, FiImage, FiSmile, FiUser, FiSearch } from 'react-icons/fi';
import { getStickyNotesByContactId, createStickyNote, updateStickyNote, deleteStickyNote, getContacts } from '../../services/api';
import { useToast } from '../../hooks/useToast';

function GlobalStickyNotes({ showNotesPanel, setShowNotesPanel }) {
  const [stickyNotes, setStickyNotes] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteColor, setNewNoteColor] = useState('yellow');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [draggedNote, setDraggedNote] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [minimizedNotes, setMinimizedNotes] = useState(new Set());
  const [pinnedNotes, setPinnedNotes] = useState(new Set());
  const [showColorPicker, setShowColorPicker] = useState(null);
  const [showMenu, setShowMenu] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [linkedContact, setLinkedContact] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const containerRef = useRef(null);
  const { showSuccess, showError } = useToast();

  const colors = [
    { name: 'yellow', bg: 'bg-yellow-200', border: 'border-yellow-300', text: 'text-yellow-900', shadow: 'shadow-yellow-300/50' },
    { name: 'pink', bg: 'bg-pink-200', border: 'border-pink-300', text: 'text-pink-900', shadow: 'shadow-pink-300/50' },
    { name: 'blue', bg: 'bg-blue-200', border: 'border-blue-300', text: 'text-blue-900', shadow: 'shadow-blue-300/50' },
    { name: 'green', bg: 'bg-green-200', border: 'border-green-300', text: 'text-green-900', shadow: 'shadow-green-300/50' },
    { name: 'purple', bg: 'bg-purple-200', border: 'border-purple-300', text: 'text-purple-900', shadow: 'shadow-purple-300/50' },
    { name: 'orange', bg: 'bg-orange-200', border: 'border-orange-300', text: 'text-orange-900', shadow: 'shadow-orange-300/50' },
    { name: 'cyan', bg: 'bg-cyan-200', border: 'border-cyan-300', text: 'text-cyan-900', shadow: 'shadow-cyan-300/50' },
    { name: 'lime', bg: 'bg-lime-200', border: 'border-lime-300', text: 'text-lime-900', shadow: 'shadow-lime-300/50' }
  ];

  const emojis = ['😀', '😊', '😍', '🤔', '😎', '😴', '😢', '😡', '👍', '👎', '❤️', '💡', '🎉', '🔥', '⭐', '📝', '📞', '📧', '📅', '💰', '🏠', '🚗', '✈️', '🍕', '☕'];

  useEffect(() => {
    fetchAllStickyNotes();
    fetchContacts();
  }, []);

  const fetchAllStickyNotes = async () => {
    setLoading(true);
    try {
      // For now, we'll fetch notes for all contacts
      // In a real implementation, you'd have a global notes endpoint
      const allNotes = [];
      const contactsData = await getContacts();
      
      for (const contact of contactsData) {
        try {
          const notes = await getStickyNotesByContactId(contact.id);
          allNotes.push(...notes.map(note => ({ ...note, contact_name: `${contact.first_name} ${contact.last_name}` })));
        } catch (error) {
          console.error(`Error fetching notes for contact ${contact.id}:`, error);
        }
      }
      
      setStickyNotes(allNotes);
    } catch (error) {
      console.error('Error fetching sticky notes:', error);
      showError('Failed to load sticky notes');
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    try {
      const contactsData = await getContacts();
      setContacts(contactsData);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  const handleCreateNote = async () => {
    if (!newNoteContent.trim()) {
      showError('Please enter note content');
      return;
    }

    try {
      const noteData = {
        title: newNoteTitle.trim() || 'Untitled Note',
        content: newNoteContent.trim(),
        color: newNoteColor,
        contact_id: linkedContact?.id || null,
        position_x: Math.random() * (window.innerWidth - 300) + 50,
        position_y: Math.random() * (window.innerHeight - 200) + 50,
        images: '', // Will be set by the modal
        drawing_data: null // Will be set by the modal
      };

      console.log('Creating sticky note with data:', noteData);
      const newNote = await createStickyNote(noteData);
      console.log('Sticky note created successfully:', newNote);
      
      setStickyNotes([...stickyNotes, { ...newNote, contact_name: linkedContact ? `${linkedContact.first_name} ${linkedContact.last_name}` : null }]);
      setNewNoteContent('');
      setNewNoteTitle('');
      setLinkedContact(null);
      setIsCreating(false);
      showSuccess('Sticky note created!');
    } catch (error) {
      console.error('Error creating sticky note:', error);
      const errorMessage = error.message || 'Failed to create sticky note';
      showError(`Error: ${errorMessage}`);
    }
  };

  const handleUpdateNote = async (noteId, updates) => {
    try {
      const updatedNote = await updateStickyNote(noteId, updates);
      setStickyNotes(stickyNotes.map(note => 
        note.id === noteId ? updatedNote : note
      ));
      setEditingNote(null);
      showSuccess('Sticky note updated!');
    } catch (error) {
      console.error('Error updating sticky note:', error);
      showError('Failed to update sticky note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this sticky note?')) {
      return;
    }

    try {
      await deleteStickyNote(noteId);
      setStickyNotes(stickyNotes.filter(note => note.id !== noteId));
      showSuccess('Sticky note deleted!');
    } catch (error) {
      console.error('Error deleting sticky note:', error);
      showError('Failed to delete sticky note');
    }
  };

  const handleDragStart = (e, note) => {
    setDraggedNote(note);
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleDragEnd = async (e) => {
    if (!draggedNote) return;

    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;

    try {
      await updateStickyNote(draggedNote.id, {
        position_x: Math.max(0, newX),
        position_y: Math.max(0, newY)
      });

      setStickyNotes(stickyNotes.map(note =>
        note.id === draggedNote.id
          ? { ...note, position_x: Math.max(0, newX), position_y: Math.max(0, newY) }
          : note
      ));
    } catch (error) {
      console.error('Error updating note position:', error);
    }

    setDraggedNote(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const getColorClasses = (colorName) => {
    const color = colors.find(c => c.name === colorName) || colors[0];
    return `${color.bg} ${color.border} ${color.text} ${color.shadow}`;
  };

  const toggleMinimize = (noteId) => {
    const newMinimized = new Set(minimizedNotes);
    if (newMinimized.has(noteId)) {
      newMinimized.delete(noteId);
    } else {
      newMinimized.add(noteId);
    }
    setMinimizedNotes(newMinimized);
  };

  const togglePin = (noteId) => {
    const newPinned = new Set(pinnedNotes);
    if (newPinned.has(noteId)) {
      newPinned.delete(noteId);
    } else {
      newPinned.add(noteId);
    }
    setPinnedNotes(newPinned);
  };

  const insertEmoji = (emoji) => {
    setNewNoteContent(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const insertEmojiInEdit = (emoji, noteId) => {
    const note = stickyNotes.find(n => n.id === noteId);
    if (note) {
      const updatedContent = note.content + emoji;
      setStickyNotes(stickyNotes.map(n => 
        n.id === noteId ? { ...n, content: updatedContent } : n
      ));
    }
    setShowEmojiPicker(false);
  };

  const filteredContacts = contacts.filter(contact =>
    `${contact.first_name} ${contact.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="animate-pulse bg-gray-200 rounded-lg p-2 w-20 h-16"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* Sticky Notes Panel Toggle */}
      <div className="fixed top-4 right-4 z-50 pointer-events-auto">
        <button
          onClick={() => setShowNotesPanel(!showNotesPanel)}
          className={`w-12 h-12 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center ${
            showNotesPanel 
              ? 'bg-blue-600 text-white' 
              : 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:from-yellow-500 hover:to-orange-600'
          }`}
          title={showNotesPanel ? "Hide notes" : "Show notes"}
        >
          {showNotesPanel ? <FiX className="w-6 h-6" /> : <FiPlus className="w-6 h-6" />}
        </button>
      </div>

      {/* Notes Panel */}
      {showNotesPanel && (
        <div className="fixed top-20 right-4 z-50 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 w-96 max-h-[80vh] overflow-y-auto pointer-events-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Sticky Notes</h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">{stickyNotes.length} notes</span>
              <button
                onClick={() => setIsCreating(true)}
                className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                title="Add new note"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notes List */}
          <div className="space-y-3">
            {stickyNotes.map(note => (
              <div
                key={note.id}
                className={`${getColorClasses(note.color)} rounded-lg shadow-md border-2 p-3 cursor-pointer hover:shadow-lg transition-all duration-200 group`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs text-gray-600 truncate">
                    {note.contact_name || 'No contact linked'}
                  </div>
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleMinimize(note.id)}
                      className="text-gray-600 hover:text-gray-800 p-1"
                      title={minimizedNotes.has(note.id) ? "Maximize" : "Minimize"}
                    >
                      {minimizedNotes.has(note.id) ? <FiMaximize2 className="w-3 h-3" /> : <FiMinimize2 className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={() => togglePin(note.id)}
                      className="text-gray-600 hover:text-gray-800 p-1"
                      title={pinnedNotes.has(note.id) ? "Unpin" : "Pin"}
                    >
                      {pinnedNotes.has(note.id) ? <FiStar className="w-3 h-3 text-yellow-500" /> : <FiBookmark className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={() => setShowMenu(showMenu === note.id ? null : note.id)}
                      className="text-gray-600 hover:text-gray-800 p-1"
                      title="More options"
                    >
                      <FiMoreVertical className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                {!minimizedNotes.has(note.id) && (
                  <>
              <div className="text-sm font-medium leading-tight mb-2">
                {note.title}
              </div>
              <div className="text-sm leading-tight mb-2">
                {note.content}
              </div>
              
              {/* Display Images */}
              {note.images && note.images.split(',').filter(img => img.trim()).length > 0 && (
                <div className="mb-2">
                  <div className="grid grid-cols-2 gap-1">
                    {note.images.split(',').filter(img => img.trim()).slice(0, 2).map((imageUrl, index) => (
                      <img
                        key={index}
                        src={imageUrl}
                        alt={`Attachment ${index + 1}`}
                        className="w-full h-12 object-cover rounded border border-gray-200"
                      />
                    ))}
                  </div>
                  {note.images.split(',').filter(img => img.trim()).length > 2 && (
                    <div className="text-xs text-gray-500 mt-1">
                      +{note.images.split(',').filter(img => img.trim()).length - 2} more
                    </div>
                  )}
                </div>
              )}
              
              {/* Display Drawing */}
              {note.drawing_data && (
                <div className="mb-2">
                  <img
                    src={note.drawing_data}
                    alt="Drawing"
                    className="w-full h-16 object-contain rounded border border-gray-200 bg-white"
                  />
                </div>
              )}
              
              <div className="text-xs text-gray-500">
                {new Date(note.created_at).toLocaleDateString()}
              </div>
                  </>
                )}

                {/* Context Menu */}
                {showMenu === note.id && (
                  <div className="absolute right-2 top-8 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-30">
                    <button
                      onClick={() => {
                        setEditingNote(note.id);
                        setShowMenu(null);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <FiEdit2 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowColorPicker(note.id);
                        setShowMenu(null);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <div className="w-4 h-4 rounded-full bg-current"></div>
                      <span>Change Color</span>
                    </button>
                    <button
                      onClick={() => {
                        handleDeleteNote(note.id);
                        setShowMenu(null);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                    >
                      <FiTrash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Empty State */}
          {stickyNotes.length === 0 && (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📝</div>
              <div className="text-gray-500 text-sm">No sticky notes yet</div>
              <div className="text-gray-400 text-xs mt-1">Click + to add your first note</div>
            </div>
          )}
        </div>
      )}

      {/* Create New Note Modal */}
      {isCreating && (
        <div className="fixed top-20 right-4 z-50 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 w-96 pointer-events-auto">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900">New Sticky Note</h4>
            <button
              onClick={() => setIsCreating(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
          
          <input
            type="text"
            value={newNoteTitle}
            onChange={(e) => setNewNoteTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full p-2 border border-gray-300 rounded-lg text-sm mb-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          <textarea
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            placeholder="Write your note here..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm resize-none mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={4}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Escape') setIsCreating(false);
              if (e.key === 'Enter' && e.ctrlKey) handleCreateNote();
            }}
          />
          
          {/* Formatting Toolbar */}
          <div className="flex items-center space-x-2 mb-4">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Add emoji"
            >
              <FiSmile className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowContactPicker(!showContactPicker)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Link to contact"
            >
              <FiUser className="w-4 h-4" />
            </button>
          </div>

          {/* Emoji Picker */}
          {showEmojiPicker && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-6 gap-2">
                {emojis.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => insertEmoji(emoji)}
                    className="text-lg hover:bg-gray-200 rounded p-1"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact Picker */}
          {showContactPicker && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <FiSearch className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search contacts..."
                  className="flex-1 text-sm border-none bg-transparent outline-none"
                />
              </div>
              <div className="max-h-32 overflow-y-auto">
                {filteredContacts.map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => {
                      setLinkedContact(contact);
                      setShowContactPicker(false);
                    }}
                    className="w-full text-left p-2 hover:bg-gray-200 rounded text-sm"
                  >
                    {contact.first_name} {contact.last_name}
                  </button>
                ))}
              </div>
              {linkedContact && (
                <div className="mt-2 p-2 bg-blue-100 rounded text-sm text-blue-800">
                  Linked to: {linkedContact.first_name} {linkedContact.last_name}
                </div>
              )}
            </div>
          )}
          
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-600">Color:</span>
            <div className="flex space-x-2">
              {colors.map(color => (
                <button
                  key={color.name}
                  onClick={() => setNewNoteColor(color.name)}
                  className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                    newNoteColor === color.name ? 'border-gray-400 scale-110' : 'border-gray-200 hover:scale-105'
                  } ${color.bg}`}
                  title={color.name}
                />
              ))}
            </div>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={() => setIsCreating(false)}
              className="flex-1 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateNote}
              className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <FiSave className="w-4 h-4" />
              <span>Save Note</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Sticky Notes */}
      {stickyNotes.filter(note => !minimizedNotes.has(note.id)).map(note => (
        <div
          key={note.id}
          className={`absolute cursor-move select-none ${getColorClasses(note.color)} rounded-lg shadow-lg border-2 p-3 w-64 min-h-32 transform hover:scale-105 transition-all duration-200 group pointer-events-auto ${
            pinnedNotes.has(note.id) ? 'ring-2 ring-blue-400' : ''
          }`}
          style={{
            left: note.position_x,
            top: note.position_y,
            transform: `rotate(${Math.random() * 4 - 2}deg)`,
            zIndex: pinnedNotes.has(note.id) ? 50 : 10
          }}
          draggable
          onDragStart={(e) => handleDragStart(e, note)}
          onDragEnd={handleDragEnd}
        >
          {editingNote === note.id ? (
            <div>
              <textarea
                value={note.content}
                onChange={(e) => {
                  const updatedNotes = stickyNotes.map(n => 
                    n.id === note.id ? { ...n, content: e.target.value } : n
                  );
                  setStickyNotes(updatedNotes);
                }}
                className="w-full bg-transparent border-none outline-none resize-none text-sm"
                rows={4}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setEditingNote(null);
                  if (e.key === 'Enter' && e.ctrlKey) handleUpdateNote(note.id, { content: note.content });
                }}
              />
              <div className="flex justify-end space-x-2 mt-2">
                <button
                  onClick={() => setEditingNote(null)}
                  className="text-xs text-gray-600 hover:text-gray-800 px-2 py-1 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateNote(note.id, { content: note.content })}
                  className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-start mb-2">
                <div className="text-xs text-gray-600 truncate">
                  {note.contact_name || 'No contact linked'}
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingNote(note.id)}
                    className="text-gray-600 hover:text-gray-800 p-1"
                    title="Edit note"
                  >
                    <FiEdit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="text-gray-600 hover:text-red-600 p-1"
                    title="Delete note"
                  >
                    <FiTrash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="text-sm font-medium leading-tight mb-2">
                {note.title}
              </div>
              <div className="text-sm leading-tight mb-2">
                {note.content}
              </div>
              
              {/* Display Images */}
              {note.images && note.images.split(',').filter(img => img.trim()).length > 0 && (
                <div className="mb-2">
                  <div className="grid grid-cols-2 gap-1">
                    {note.images.split(',').filter(img => img.trim()).slice(0, 2).map((imageUrl, index) => (
                      <img
                        key={index}
                        src={imageUrl}
                        alt={`Attachment ${index + 1}`}
                        className="w-full h-16 object-cover rounded border border-gray-200"
                      />
                    ))}
                  </div>
                  {note.images.split(',').filter(img => img.trim()).length > 2 && (
                    <div className="text-xs text-gray-500 mt-1">
                      +{note.images.split(',').filter(img => img.trim()).length - 2} more images
                    </div>
                  )}
                </div>
              )}
              
              {/* Display Drawing */}
              {note.drawing_data && (
                <div className="mb-2">
                  <img
                    src={note.drawing_data}
                    alt="Drawing"
                    className="w-full h-20 object-contain rounded border border-gray-200 bg-white"
                  />
                </div>
              )}
              
              <div className="text-xs text-gray-500">
                {new Date(note.created_at).toLocaleDateString()}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Color Picker Modal */}
      {showColorPicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 pointer-events-auto">
          <div className="bg-white rounded-xl p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose Color</h3>
            <div className="grid grid-cols-4 gap-3">
              {colors.map(color => (
                <button
                  key={color.name}
                  onClick={() => {
                    const noteId = showColorPicker;
                    const note = stickyNotes.find(n => n.id === noteId);
                    if (note) {
                      handleUpdateNote(noteId, { color: color.name });
                    }
                    setShowColorPicker(null);
                  }}
                  className={`w-12 h-12 rounded-lg border-2 border-gray-200 hover:scale-110 transition-all duration-200 ${color.bg}`}
                  title={color.name}
                />
              ))}
            </div>
            <button
              onClick={() => setShowColorPicker(null)}
              className="mt-4 w-full px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GlobalStickyNotes;
