import React, { useState } from 'react';
import { FiX, FiEdit2, FiMove, FiPin, FiUnpin, FiUser, FiImage } from 'react-icons/fi';
import { updateStickyNote, deleteStickyNote } from '../../services/api';

function StickyNote({ note, onUpdate, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(note.content || '');
  const [position, setPosition] = useState({
    x: note.x_position || 100,
    y: note.y_position || 100
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Color mapping for sticky notes
  const colorClasses = {
    yellow: { bg: 'bg-yellow-200', border: 'border-yellow-300', text: 'text-yellow-900', header: 'bg-yellow-300' },
    pink: { bg: 'bg-pink-200', border: 'border-pink-300', text: 'text-pink-900', header: 'bg-pink-300' },
    green: { bg: 'bg-green-200', border: 'border-green-300', text: 'text-green-900', header: 'bg-green-300' },
    blue: { bg: 'bg-blue-200', border: 'border-blue-300', text: 'text-blue-900', header: 'bg-blue-300' },
    purple: { bg: 'bg-purple-200', border: 'border-purple-300', text: 'text-purple-900', header: 'bg-purple-300' },
    orange: { bg: 'bg-orange-200', border: 'border-orange-300', text: 'text-orange-900', header: 'bg-orange-300' },
    red: { bg: 'bg-red-200', border: 'border-red-300', text: 'text-red-900', header: 'bg-red-300' },
    gray: { bg: 'bg-gray-200', border: 'border-gray-300', text: 'text-gray-900', header: 'bg-gray-300' }
  };

  const colors = colorClasses[note.color] || colorClasses.yellow;

  const handleMouseDown = (e) => {
    if (isEditing) return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || isEditing) return;
    
    const newPosition = {
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    };
    
    // Keep within viewport bounds
    const maxX = window.innerWidth - 250;
    const maxY = window.innerHeight - 200;
    
    setPosition({
      x: Math.max(0, Math.min(newPosition.x, maxX)),
      y: Math.max(0, Math.min(newPosition.y, maxY))
    });
  };

  const handleMouseUp = async () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    // Save position to database
    try {
      await updateStickyNote(note.id, {
        x_position: position.x,
        y_position: position.y
      });
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating note position:', error);
    }
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  const handleSave = async () => {
    try {
      await updateStickyNote(note.id, { content: editedContent });
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this sticky note?')) {
      try {
        await deleteStickyNote(note.id);
        if (onDelete) onDelete(note.id);
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const handleTogglePin = async () => {
    try {
      await updateStickyNote(note.id, { is_pinned: !note.is_pinned });
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error toggling pin:', error);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(note);
    } else {
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setEditedContent(note.content || '');
    setIsEditing(false);
  };

  return (
    <div
      className={`fixed ${colors.bg} border-2 ${colors.border} rounded-lg shadow-lg p-4 w-64 min-h-48 z-30 ${
        isDragging ? 'cursor-grabbing shadow-2xl' : 'cursor-grab'
      } ${isEditing ? 'z-40' : ''} ${note.is_pinned ? 'ring-2 ring-gray-400' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: isDragging ? 'rotate(2deg)' : 'rotate(1deg)',
        zIndex: note.is_pinned ? 50 : 30
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Header */}
      <div className={`flex items-center justify-between mb-3 ${colors.header} -m-4 mb-3 p-3 rounded-t-lg`}>
        <div className="flex items-center space-x-2">
          <FiMove className={`w-4 h-4 ${colors.text}`} />
          <span className={`text-xs font-medium ${colors.text}`}>
            {note.title || 'Sticky Note'}
          </span>
          {note.is_pinned && (
            <FiPin className={`w-3 h-3 ${colors.text}`} title="Pinned" />
          )}
        </div>
        <div className="flex space-x-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePin();
            }}
            className={`${colors.text} hover:bg-white hover:bg-opacity-20 p-1 rounded`}
            title={note.is_pinned ? "Unpin" : "Pin"}
          >
            {note.is_pinned ? <FiUnpin className="w-3 h-3" /> : <FiPin className="w-3 h-3" />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit();
            }}
            className={`${colors.text} hover:bg-white hover:bg-opacity-20 p-1 rounded`}
            title="Edit"
          >
            <FiEdit2 className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            className="text-red-600 hover:text-red-800 hover:bg-white hover:bg-opacity-20 p-1 rounded"
            title="Delete"
          >
            <FiX className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        {isEditing ? (
          <div className="space-y-3">
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className={`w-full h-24 p-2 text-sm ${colors.bg} border ${colors.border} rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter your note..."
              autoFocus
            />
            <div className="flex space-x-2">
              <button
                onClick={handleSave}
                className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="px-3 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div 
            className={`text-sm ${colors.text} leading-relaxed whitespace-pre-wrap`}
            dangerouslySetInnerHTML={{ __html: note.content }}
          />
        )}
      </div>

      {/* Contact references */}
      {note.contacts && note.contacts.length > 0 && (
        <div className="mt-3 pt-2 border-t border-gray-300">
          <div className="flex items-center space-x-1 mb-1">
            <FiUser className={`w-3 h-3 ${colors.text}`} />
            <span className={`text-xs font-medium ${colors.text}`}>Associated Contacts:</span>
          </div>
          <div className="space-y-1">
            {note.contacts.map((contact, index) => (
              <div key={contact.id || index} className={`text-xs ${colors.text} opacity-75`}>
                • {contact.first_name} {contact.last_name}
                {contact.company_name && ` (${contact.company_name})`}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default StickyNote;