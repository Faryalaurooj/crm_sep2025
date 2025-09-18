import React, { useState, useEffect, useRef } from 'react';
import { FiMessageSquare, FiSend, FiSearch, FiUser, FiEdit2, FiTrash2, FiSmile, FiMoreVertical, FiCheck, FiX, FiPaperclip, FiUsers, FiPlus, FiVideo, FiPhone, FiImage, FiFile, FiMic, FiVolume2, FiVolumeX, FiSettings, FiStar, FiArchive, FiBell, FiBellOff, FiClock, FiHeart, FiThumbsUp } from 'react-icons/fi';
import { getUsers, createInternalMessage, getTextMessagesForUserConversation, updateTextMessage, deleteTextMessage, createGroup as createGroupAPI, getUserGroups } from '../services/api';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { useSound } from '../hooks/useSound';

function InternalChat() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const { isMuted, playMessageSound, toggleMute } = useSound();
  const messagesEndRef = useRef(null);
  
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [previousMessageCount, setPreviousMessageCount] = useState(0);

  // Enhanced features state
  const [chatType, setChatType] = useState('direct'); // 'direct' or 'group'
  const [groups, setGroups] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showReactions, setShowReactions] = useState(null);
  const [messageReactions, setMessageReactions] = useState({});
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('chats'); // 'chats', 'groups', 'archived'
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [showDebugPanel, setShowDebugPanel] = useState(false);

  // Enhanced emoji and reactions
  const emojis = ['😀', '😂', '😍', '🤔', '👍', '👎', '❤️', '🎉', '🔥', '💯', '✅', '❌', '⚡', '🚀', '💡', '📝', '📞', '📧', '💼', '🏆', '😊', '😎', '🤗', '😘', '🥰', '😇', '🤩', '😋', '🤤', '😴'];
  const reactions = [
    { emoji: '👍', label: 'Like', icon: FiThumbsUp },
    { emoji: '❤️', label: 'Love', icon: FiHeart },
    { emoji: '😂', label: 'Laugh' },
    { emoji: '😮', label: 'Wow' },
    { emoji: '😢', label: 'Sad' },
    { emoji: '😡', label: 'Angry' }
  ];

  useEffect(() => {
    console.log('🚀 InternalChat: Component mounted, starting initialization...');
    fetchUsers();
    fetchGroups();
    setupNotificationPermission();
  }, []);

  useEffect(() => {
    if (users.length > 0) {
      simulateOnlineStatus();
    }
  }, [users]);

  // Simulate online status for demo purposes
  const simulateOnlineStatus = () => {
    try {
      // In a real app, this would come from WebSocket or real-time updates
      if (users && users.length > 0) {
        const onlineUserIds = users.slice(0, Math.floor(users.length * 0.7)).map(u => u.id);
        setOnlineUsers(new Set(onlineUserIds));
      }
    } catch (error) {
      console.warn('Failed to simulate online status:', error);
    }
  };

  // Request notification permission
  const setupNotificationPermission = async () => {
    try {
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    } catch (error) {
      console.warn('Notification permission request failed:', error);
    }
  };

  // Send browser notification
  const sendNotification = (title, body, icon) => {
    try {
      if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon });
      }
    } catch (error) {
      console.warn('Failed to send notification:', error);
    }
  };

  // Play notification sound
  const playNotificationSound = () => {
    if (soundEnabled && !isMuted) {
      playMessageSound();
    }
  };

  useEffect(() => {
    if (selectedUser || selectedGroup) {
      fetchMessages();
    }
  }, [selectedUser, selectedGroup]);

  // Fetch groups (mock data for demo)
  const fetchGroups = async () => {
    try {
      console.log('👥 InternalChat: Fetching user groups...');
      const groupsData = await getUserGroups();
      console.log('👥 InternalChat: Groups fetched:', groupsData?.length || 0);
      setGroups(groupsData || []);
    } catch (error) {
      console.error('👥 Error fetching groups:', error);
      showError('Failed to load groups');
      setGroups([]);
    }
  };

  useEffect(() => {
    scrollToBottom();
    
    // Enhanced notification system for new messages
    if (messages.length > previousMessageCount && previousMessageCount > 0) {
      const newMessages = messages.slice(previousMessageCount);
      const hasNewIncomingMessages = newMessages.some(msg => msg.sender_id !== user?.id);
      
      if (hasNewIncomingMessages) {
        const latestMessage = newMessages[newMessages.length - 1];
        const senderName = latestMessage.sender_first_name 
          ? `${latestMessage.sender_first_name} ${latestMessage.sender_last_name}`
          : getUserDisplayName(selectedUser);
        
        // Play sound notification
        playNotificationSound();
        
        // Send browser notification
        sendNotification(
          `New message from ${senderName}`,
          latestMessage.content.substring(0, 50) + (latestMessage.content.length > 50 ? '...' : ''),
          '/favicon.svg'
        );
      }
    }
    setPreviousMessageCount(messages.length);
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      console.log('🚀 InternalChat: Starting to fetch team members...');
      console.log('🚀 Current user:', user);
      
      const usersData = await getUsers();
      console.log('📊 InternalChat: Raw users data from getUsers():', usersData);
      console.log('📊 InternalChat: Users fetched:', usersData?.length || 0);
      
      if (!usersData || !Array.isArray(usersData)) {
        console.error('❌ Users data is not an array:', usersData);
        setUsers([]);
        return;
      }
      
      // Filter out current user
      const filteredUsers = usersData.filter(teamUser => {
        const isNotCurrentUser = teamUser.id !== user?.id;
        console.log(`👤 User ${teamUser.id} (${teamUser.first_name} ${teamUser.last_name}): ${isNotCurrentUser ? 'included' : 'excluded (current user)'}`);
        return isNotCurrentUser;
      });
      
      setUsers(filteredUsers);
      console.log('✅ InternalChat: Filtered users (excluding current user):', filteredUsers.length);
      console.log('✅ Available users for group creation:', filteredUsers.map(u => `${u.first_name} ${u.last_name} (${u.id})`));
      
    } catch (error) {
      console.error('💥 Error fetching users:', error);
      console.error('💥 Error stack:', error.stack);
      console.log('💥 InternalChat: Error details:', error.message);
      showError('Failed to load team members');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedUser?.id) return;
    
    try {
      setMessagesLoading(true);
      console.log('💬 InternalChat: Calling getTextMessagesForUserConversation for user:', selectedUser.id);
      console.log('💬 InternalChat: Calling getTextMessagesForUserConversation for user:', selectedUser.id);
      console.log('💬 InternalChat: Fetching messages for user:', selectedUser.id);
      const messagesData = await getTextMessagesForUserConversation(selectedUser.id); // Fetch messages
      console.log('💬 InternalChat: Messages fetched:', messagesData?.length || 0);
      setMessages(messagesData || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      showError('Failed to load conversation');
      setMessages([]);
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleSendMessage = async () => {
    console.log('🚀🚀🚀 handleSendMessage FUNCTION CALLED! 🚀🚀🚀');
    console.log('🚀 Starting message send process...');
    console.log('Message content:', newMessage);
    console.log('Attached file:', attachedFile);
    console.log('Selected user:', selectedUser);
    console.log('Selected group:', selectedGroup);
    console.log('Chat type:', chatType);
    console.log('Sending state:', sending);
    
    // Validation - check for either selectedUser (direct chat) or selectedGroup (group chat)
    if ((!newMessage.trim() && !attachedFile) || (!selectedUser && !selectedGroup) || sending) {
      console.log('❌ Validation failed - cannot send message');
      console.log('❌ Message empty and no file:', (!newMessage.trim() && !attachedFile));
      console.log('❌ No user or group selected:', (!selectedUser && !selectedGroup));
      console.log('❌ Currently sending:', sending);
      console.log('❌ Selected user:', selectedUser);
      console.log('❌ Selected group:', selectedGroup);
      return;
    }

    try {
      setSending(true);
      
      // Determine if this is a direct message or group message
      const isGroupMessage = chatType === 'group' && selectedGroup;
      const recipientId = isGroupMessage ? null : selectedUser?.id;
      const groupId = isGroupMessage ? selectedGroup.id : null;
      
      console.log('💬 InternalChat: Message type:', isGroupMessage ? 'GROUP' : 'DIRECT');
      console.log('💬 InternalChat: Recipient ID:', recipientId);
      console.log('💬 InternalChat: Group ID:', groupId);

      const messageData = {
        recipient_id: recipientId,
        group_id: groupId, // Now supported with existing schema
        sender_phone: null, // Internal messages don't need phone numbers
        recipient_phone: null, // Internal messages don't need phone numbers
        content: newMessage || (attachedFile ? `📎 ${attachedFile.name}` : ''),
        direction: 'outgoing',
        status: 'sent',
        sent_at: new Date().toISOString(),
        media_url: attachedFile ? 'pending' : null // Will be updated after upload
      };

      console.log('💬 InternalChat: Message data:', messageData);
      console.log('💬 InternalChat: Attached file:', attachedFile);
      
      // Check if file exists and is valid
      if (attachedFile) {
        console.log('📎 File details:', {
          name: attachedFile.name,
          size: attachedFile.size,
          type: attachedFile.type,
          lastModified: attachedFile.lastModified
        });
        
        // Validate file again before sending
        if (attachedFile.size > 10 * 1024 * 1024) {
          throw new Error('File size exceeds 10MB limit');
        }
      }
      
      console.log('📤 Calling createInternalMessage API...');
      const result = await createInternalMessage(messageData, attachedFile);
      console.log('✅ InternalChat: Message created successfully:', result);
      
      // Clear form
      console.log('🧹 Clearing message form...');
      setNewMessage('');
      setAttachedFile(null);
      setShowEmojiPicker(false);
      
      // Refresh messages
      console.log('🔄 Refreshing messages...');
      await fetchMessages();
      
      // Show success message
      if (attachedFile) {
        showSuccess(`Message with ${attachedFile.name} sent!`);
      } else {
      showSuccess('Message sent!');
      }
      
      console.log('🎉 Message send process completed successfully!');
      
    } catch (error) {
      console.error('💥 InternalChat: Error sending message details:', error.message);
      console.error('💥 Error stack:', error.stack);
      console.error('💥 Full error object:', error);
      
      // More specific error messages
      let errorMessage = 'Failed to send message';
      if (error.message.includes('File size')) {
        errorMessage = 'File is too large. Please select a file smaller than 10MB.';
      } else if (error.message.includes('storage')) {
        errorMessage = 'File upload failed. Please try again.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      showError(errorMessage);
    } finally {
      console.log('🏁 Message send process finished');
      setSending(false);
    }
  };

  const handleEditMessage = async (messageId) => {
    if (!editContent.trim()) return;

    try {
      await updateTextMessage(messageId, { content: editContent });
      setEditingMessage(null);
      setEditContent('');
      console.log('💬 InternalChat: Message updated successfully.');
      await fetchMessages();
      showSuccess('Message updated!');
    } catch (error) {
      console.error('Error updating message:', error);
      showError('Failed to update message');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await deleteTextMessage(messageId);
        console.log('💬 InternalChat: Message deleted successfully.');
        await fetchMessages();
        showSuccess('Message deleted!');
      } catch (error) {
        console.error('Error deleting message:', error);
        showError('Failed to delete message');
      }
    }
  };

  const startEditing = (message) => {
    setEditingMessage(message.id);
    setEditContent(message.content);
  };

  const cancelEditing = () => {
    setEditingMessage(null);
    setEditContent('');
  };

  const addEmoji = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Add reaction to message
  const addReaction = (messageId, reaction) => {
    setMessageReactions(prev => ({
      ...prev,
      [messageId]: {
        ...prev[messageId],
        [reaction.emoji]: (prev[messageId]?.[reaction.emoji] || 0) + 1
      }
    }));
    setShowReactions(null);
  };

  // Typing indicator
  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!isTyping && e.target.value.length > 0) {
      setIsTyping(true);
      // In a real app, you'd send typing status via WebSocket
    } else if (isTyping && e.target.value.length === 0) {
      setIsTyping(false);
    }
  };

  // Create new group
  const createGroup = async () => {
    console.log('🚀 Starting group creation process...');
    console.log('Group name:', newGroupName);
    console.log('Selected members:', selectedGroupMembers);
    console.log('Available users:', users);
    
    try {
      setCreatingGroup(true);
      
      // Validate group name
      if (!newGroupName || !newGroupName.trim()) {
        console.error('❌ Group name validation failed');
        showError('Please enter a group name');
        return;
      }

      // Validate members
      if (!selectedGroupMembers || selectedGroupMembers.length < 2) {
        console.error('❌ Member validation failed:', selectedGroupMembers?.length);
        showError('Please select at least 2 members for the group');
        return;
      }

      // Validate that all selected members are valid users
      console.log('🔍 Validating members...');
      console.log('🔍 Selected group members:', selectedGroupMembers);
      console.log('🔍 Available users:', users);
      
      const validMembers = selectedGroupMembers.filter(member => {
        const found = users.find(user => user.id === member.id);
        console.log(`Member ${member.id} (${member.first_name} ${member.last_name}) validation:`, found ? 'valid' : 'invalid');
        return found;
      });

      console.log('Valid members:', validMembers.length, 'out of', selectedGroupMembers.length);

      if (validMembers.length !== selectedGroupMembers.length) {
        console.error('❌ Some selected members are invalid');
        showError('Some selected members are invalid');
        return;
      }

      // Call the API to create the group
      console.log('✅ Calling createGroup API...');
      console.log('✅ Valid members:', validMembers);
      const memberIds = validMembers.map(member => member.id);
      console.log('✅ Member IDs:', memberIds);
      
      const newGroup = await createGroupAPI(newGroupName.trim(), memberIds);
      console.log('✅ Group created via API:', newGroup);
      
      // Refresh groups list from database to ensure consistency
      console.log('🔄 Refreshing groups list from database...');
      const refreshedGroupsData = await getUserGroups();
      setGroups(refreshedGroupsData || []);
      
      // Clear form
      console.log('🧹 Clearing form...');
      setNewGroupName('');
      setSelectedGroupMembers([]);
      setShowGroupModal(false);
      
      console.log('🎉 Group created successfully!');
      showSuccess(`Group "${newGroupName}" created successfully!`);
      
      // Auto-select the new group from the refreshed list
      console.log('🔄 Auto-selecting new group...');
      const foundGroup = refreshedGroupsData?.find(g => g.id === newGroup.id);
      if (foundGroup) {
        setSelectedGroup(foundGroup);
        setSelectedUser(null);
        setChatType('group');
      }
      
    } catch (error) {
      console.error('💥 Error creating group:', error);
      console.error('Error stack:', error.stack);
      showError(`Failed to create group: ${error.message}`);
    } finally {
      console.log('🏁 Group creation process finished');
      setCreatingGroup(false);
    }
  };

  // Select chat (user or group)
  const selectChat = (chatType, chatData) => {
    setChatType(chatType);
    if (chatType === 'direct') {
      setSelectedUser(chatData);
      setSelectedGroup(null);
    } else {
      setSelectedGroup(chatData);
      setSelectedUser(null);
    }
  };

  const handleFileAttach = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        showError('File size must be less than 10MB');
        return;
      }
      
      // Validate file type
      const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        showError('File type not supported. Please select an image, PDF, document, or text file.');
        return;
      }
      
      console.log('File attached:', file.name, file.size, file.type);
      setAttachedFile(file);
      showSuccess(`File "${file.name}" attached successfully!`);
    }
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
  };

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  const filteredUsers = users.filter(teamUser => {
    if (!teamUser) return false;
    
    const searchLower = searchTerm.toLowerCase();
    const firstName = String(teamUser.first_name || '').toLowerCase();
    const lastName = String(teamUser.last_name || '').toLowerCase();
    const fullName = (firstName + ' ' + lastName).trim();
    const email = String(teamUser.email || '');
    const contactNumber = String(teamUser.contact_number || '').toLowerCase();

    console.log('💬 InternalChat: Filtering user:', {
      id: teamUser.id,
      fullName,
      email,
      contactNumber,
      searchTerm: searchLower,
      matches: fullName.includes(searchLower) || email.toLowerCase().includes(searchLower) || contactNumber.includes(searchLower)
    });

    return fullName.includes(searchLower) || 
           email.toLowerCase().includes(searchLower) || 
           contactNumber.includes(searchLower);
  });

  const getUserDisplayName = (teamUser) => {
    if (!teamUser) {
      console.warn('getUserDisplayName called with null/undefined teamUser');
      return 'Unknown User';
    }
    
    return `${teamUser.first_name || ''} ${teamUser.last_name || ''}`.trim() || 
           teamUser.email?.split('@')[0] || 
           'Team Member';
  };

  const getUserInitials = (teamUser) => {
    if (!teamUser) {
      console.warn('getUserInitials called with null/undefined teamUser');
      return 'U';
    }
    
    const firstName = teamUser.first_name || '';
    const lastName = teamUser.last_name || '';
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    return teamUser.email?.[0]?.toUpperCase() || 'T';
  };

  return (
    <div className="h-[calc(100vh-120px)] flex bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Enhanced Sidebar */}
      <div className="w-80 bg-gradient-to-b from-blue-50 to-purple-50 border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <FiMessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Team Chat</h2>
              <p className="text-blue-100 text-sm">Internal messaging</p>
              </div>
            </div>
            
            {/* Settings and Notifications */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 text-white hover:text-gray-200 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
                title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
              >
                {soundEnabled ? <FiVolume2 className="w-4 h-4" /> : <FiVolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className="p-2 text-white hover:text-gray-200 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
                title={notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
              >
                {notificationsEnabled ? <FiBell className="w-4 h-4" /> : <FiBellOff className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-white opacity-70 w-4 h-4" />
            </div>
            <input
              id="chat-search-input"
              name="chatSearch"
              type="text"
              placeholder="Search chats..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full rounded-lg bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-white placeholder-opacity-70 focus:bg-white focus:text-gray-900 focus:placeholder-gray-500 transition-all p-2 text-sm"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-white">
          <button
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'chats' 
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <FiUser className="w-4 h-4" />
              <span>Direct</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('groups')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'groups' 
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <FiUsers className="w-4 h-4" />
              <span>Groups</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'archived' 
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <FiArchive className="w-4 h-4" />
              <span>Archived</span>
            </div>
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-gray-600 text-sm">Loading chats...</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Direct Chats Tab */}
              {activeTab === 'chats' && (
                <>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map(teamUser => (
                <div
                  key={teamUser.id}
                        onClick={() => selectChat('direct', teamUser)}
                  className={`p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                    selectedUser?.id === teamUser.id
                      ? 'bg-white shadow-md border-2 border-blue-300'
                      : 'hover:bg-white hover:bg-opacity-50 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                        {teamUser.avatar_url ? (
                          <img
                            src={teamUser.avatar_url}
                            alt={getUserDisplayName(teamUser)}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-bold text-sm">
                            {getUserInitials(teamUser)}
                          </span>
                        )}
                      </div>
                            {/* Enhanced online status indicator */}
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full ${
                              onlineUsers.has(teamUser.id) ? 'bg-green-500' : 'bg-gray-400'
                            }`}></div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {getUserDisplayName(teamUser)}
                      </h3>
                      <p className="text-xs text-gray-500">{teamUser.email}</p>
                      <div className="flex items-center space-x-1 mt-1">
                              <div className={`w-2 h-2 rounded-full ${
                                onlineUsers.has(teamUser.id) ? 'bg-green-500' : 'bg-gray-400'
                              }`}></div>
                              <span className={`text-xs ${
                                onlineUsers.has(teamUser.id) ? 'text-green-600' : 'text-gray-500'
                              }`}>
                                {onlineUsers.has(teamUser.id) ? 'Online' : 'Offline'}
                              </span>
                      </div>
                    </div>
                  </div>
                </div>
                    ))
          ) : (
            <div className="text-center py-8">
              <FiUser className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 text-sm">
                {searchTerm ? 'No team members found' : 'No team members available'}
              </p>
            </div>
          )}
                </>
              )}

              {/* Groups Tab */}
              {activeTab === 'groups' && (
                <>
                  {/* Create Group Button */}
                  <button
                    onClick={() => setShowGroupModal(true)}
                    className="w-full p-3 rounded-xl border-2 border-dashed border-blue-300 text-blue-600 hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <FiPlus className="w-4 h-4" />
                    <span className="text-sm font-medium">Create Group</span>
                  </button>

                  {groups.length > 0 ? (
                    groups.map(group => (
                      <div
                        key={group.id}
                        onClick={() => selectChat('group', group)}
                        className={`p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                          selectedGroup?.id === group.id
                            ? 'bg-white shadow-md border-2 border-blue-300'
                            : 'hover:bg-white hover:bg-opacity-50 hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center shadow-md">
                              <FiUsers className="w-5 h-5 text-white" />
        </div>
                            {(group.unreadCount || 0) > 0 && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                {group.unreadCount || 0}
      </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-sm">{group.name}</h3>
                            <p className="text-xs text-gray-500 truncate">{group.lastMessage || 'No messages yet'}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-gray-400">
                                {group.members?.length || group.member_count || 0} members
                              </span>
                              <span className="text-xs text-gray-400">
                                {formatMessageTime(group.lastMessageTime || group.last_message_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <FiUsers className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 text-sm">No groups yet</p>
                      <p className="text-gray-500 text-xs">Create your first group to get started</p>
                    </div>
                  )}
                </>
              )}

              {/* Archived Tab */}
              {activeTab === 'archived' && (
                <div className="text-center py-8">
                  <FiArchive className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 text-sm">No archived chats</p>
                  <p className="text-gray-500 text-xs">Archived conversations will appear here</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Chat Area */}
      <div className="flex-1 flex flex-col">
        {(selectedUser || selectedGroup) ? (
          <>
            {/* Enhanced Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {chatType === 'direct' ? (
                    <>
                      <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                          {selectedUser.avatar_url ? (
                            <img
                              src={selectedUser.avatar_url}
                              alt={selectedUser ? getUserDisplayName(selectedUser) : 'Team member'}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                    <span className="text-white font-bold">
                      {getUserInitials(selectedUser)}
                    </span>
                          )}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full ${
                          selectedUser && onlineUsers.has(selectedUser.id) ? 'bg-green-500' : 'bg-gray-400'
                        }`}></div>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                          {selectedUser ? getUserDisplayName(selectedUser) : 'Select a team member'}
                    </h2>
                    <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${
                            selectedUser && onlineUsers.has(selectedUser.id) ? 'bg-green-500' : 'bg-gray-400'
                          }`}></div>
                          <span className={`text-sm ${
                            selectedUser && onlineUsers.has(selectedUser.id) ? 'text-green-600' : 'text-gray-500'
                          }`}>
                            {selectedUser && onlineUsers.has(selectedUser.id) ? 'Online' : 'Offline'}
                          </span>
                          <span className="text-sm text-gray-500">• {selectedUser?.email || 'No email'}</span>
                          {selectedUser?.contact_number && (
                        <span className="text-sm text-gray-500">• {selectedUser.contact_number}</span>
                      )}
                    </div>
                  </div>
                    </>
                  ) : (
                    <>
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center shadow-md">
                          <FiUsers className="w-6 h-6 text-white" />
                </div>
                        {(selectedGroup.unreadCount || 0) > 0 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                            {selectedGroup.unreadCount || 0}
                          </div>
                        )}
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                          {selectedGroup.name}
                        </h2>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500">
                            {selectedGroup.members?.length || selectedGroup.member_count || 0} members
                          </span>
                          <span className="text-sm text-gray-500">• Group chat</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                {/* Enhanced Action Buttons */}
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="Voice Call">
                    <FiPhone className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="Video Call">
                    <FiVideo className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="More options">
                  <FiMoreVertical className="w-5 h-5" />
                </button>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white">
              {messagesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600 font-medium">Loading conversation...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiMessageSquare className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No messages yet</h3>
                  <p className="text-gray-500">Start a conversation with {selectedUser ? getUserDisplayName(selectedUser) : 'a team member'}</p>
                </div>
              ) : (
                <div className="space-y-4 pb-4">
                  {messages.map((message) => {
                    const isOwnMessage = message.sender_id === user?.id;
                    const isEditing = editingMessage === message.id;
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className="flex items-end space-x-2 max-w-xs lg:max-w-md group">
                          {!isOwnMessage && (
                            <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center mb-1 shadow-sm">
                              <span className="text-white font-bold text-xs">
                                {getUserInitials(selectedUser)}
                              </span>
                            </div>
                          )}
                          
                          <div className="flex flex-col">
                            {/* Sender name */}
                            {!isOwnMessage && (
                              <div className="text-xs text-gray-500 mb-1 px-2">
                                {message.sender_first_name && message.sender_last_name 
                                  ? `${message.sender_first_name} ${message.sender_last_name}`
                                  : (selectedUser ? getUserDisplayName(selectedUser) : 'Unknown')
                                }
                              </div>
                            )}
                            
                            <div
                              className={`px-4 py-3 rounded-2xl shadow-sm relative ${
                                isOwnMessage
                                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-md'
                                  : 'bg-white border border-gray-200 text-gray-900 rounded-bl-md'
                              }`}
                            >
                              {isEditing ? (
                                <div className="space-y-2">
                                  <textarea
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    className="w-full p-2 text-sm bg-white text-gray-900 border border-gray-300 rounded-md resize-none"
                                    rows={2}
                                    autoFocus
                                  />
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handleEditMessage(message.id)}
                                      className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                                    >
                                      <FiCheck className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={cancelEditing}
                                      className="px-2 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                                    >
                                      <FiX className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <p className="text-sm leading-relaxed">{message.content}</p>
                                  
                                  {/* File attachment display */}
                                  {message.media_url && (
                                    <div className="mt-2">
                                      {message.media_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                        <img
                                          src={message.media_url}
                                          alt="Attachment"
                                          className="max-w-full h-auto rounded-lg border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
                                          onClick={() => window.open(message.media_url, '_blank')}
                                        />
                                      ) : (
                                        <a
                                          href={message.media_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className={`inline-flex items-center px-3 py-2 rounded-lg border transition-colors ${
                                            isOwnMessage 
                                              ? 'bg-white bg-opacity-20 border-white border-opacity-30 text-white hover:bg-opacity-30' 
                                              : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
                                          }`}
                                        >
                                          <FiPaperclip className="w-3 h-3 mr-2" />
                                          <span className="text-xs">View Attachment</span>
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              {/* Enhanced Message Actions */}
                                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="flex space-x-1">
                                  {/* Reactions Button */}
                                  <button
                                    onClick={() => setShowReactions(showReactions === message.id ? null : message.id)}
                                    className={`p-1 rounded transition-colors ${
                                      isOwnMessage 
                                        ? 'text-white hover:text-blue-200 hover:bg-white hover:bg-opacity-20' 
                                        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                                    }`}
                                    title="Add reaction"
                                  >
                                    <FiSmile className="w-3 h-3" />
                                  </button>
                                  
                                  {/* Edit/Delete for own messages */}
                                  {isOwnMessage && !isEditing && (
                                    <>
                                    <button
                                      onClick={() => startEditing(message)}
                                      className="p-1 text-white hover:text-blue-200 rounded"
                                      title="Edit message"
                                    >
                                      <FiEdit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteMessage(message.id)}
                                      className="p-1 text-white hover:text-red-200 rounded"
                                      title="Delete message"
                                    >
                                      <FiTrash2 className="w-3 h-3" />
                                    </button>
                                    </>
                                  )}
                                  </div>
                              </div>
                              
                              {/* Message Reactions */}
                              {messageReactions[message.id] && Object.keys(messageReactions[message.id]).length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {Object.entries(messageReactions[message.id]).map(([emoji, count]) => (
                                    <button
                                      key={emoji}
                                      className="flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-full text-xs hover:bg-gray-200 transition-colors"
                                    >
                                      <span>{emoji}</span>
                                      <span className="text-gray-600">{count}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                              
                              {/* Reaction Picker */}
                              {showReactions === message.id && (
                                <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10">
                                  <div className="flex space-x-1">
                                    {reactions.map((reaction, index) => (
                                      <button
                                        key={index}
                                        onClick={() => addReaction(message.id, reaction)}
                                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                                        title={reaction.label}
                                      >
                                        <span className="text-lg">{reaction.emoji}</span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {/* Timestamp and Status */}
                            <div className={`flex items-center justify-between mt-1 px-2 ${
                              isOwnMessage ? 'flex-row-reverse' : 'flex-row'
                            }`}>
                              <span className={`text-xs ${
                                isOwnMessage ? 'text-blue-600' : 'text-gray-500'
                              }`}>
                                {formatMessageTime(message.sent_at || message.created_at)}
                              </span>
                              {isOwnMessage && (
                                <div className="flex items-center space-x-1">
                                  <div className={`w-2 h-2 rounded-full ${
                                    message.status === 'sent' ? 'bg-blue-500' :
                                    message.status === 'delivered' ? 'bg-green-500' :
                                    message.status === 'failed' ? 'bg-red-500' :
                                    'bg-gray-400'
                                  }`}></div>
                                  <span className="text-xs text-gray-500 capitalize">
                                    {message.status || 'sent'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                  
                  {/* Typing Indicator */}
                  {typingUsers.size > 0 && (
                    <div className="flex items-center space-x-2 p-3 bg-gray-100 rounded-lg mx-4 mb-4">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-600">
                        {Array.from(typingUsers).length === 1 
                          ? `${Array.from(typingUsers)[0]} is typing...`
                          : `${Array.from(typingUsers).length} people are typing...`
                        }
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-end space-x-3">
                <div className="flex-1 relative">
                  <div className="flex items-center space-x-2 mb-2">
                    <button
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Add emoji"
                    >
                      <FiSmile className="w-5 h-5" />
                    </button>
                    <label className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer" title="Attach file">
                      <FiPaperclip className="w-5 h-5" />
                      <input
                        id="message-file-input"
                        name="messageFile"
                        type="file"
                        onChange={handleFileAttach}
                        className="hidden"
                        accept="image/*,application/pdf,.doc,.docx,.txt,.xlsx,.csv"
                      />
                    </label>
                    <span className="text-xs text-gray-500">
                      Messaging {selectedUser ? getUserDisplayName(selectedUser) : 'team member'}
                    </span>
                  </div>
                  
                  {/* Emoji Picker */}
                  {showEmojiPicker && (
                    <div className="absolute bottom-full mb-2 left-0 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-10">
                      <div className="grid grid-cols-10 gap-1">
                        {emojis.map((emoji, index) => (
                          <button
                            key={index}
                            onClick={() => addEmoji(emoji)}
                            className="p-1 hover:bg-gray-100 rounded text-lg"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* File attachment display */}
                  {attachedFile && (
                    <div className="mb-2 flex items-center justify-between bg-blue-50 p-2 rounded-lg border border-blue-200">
                      <div className="flex items-center space-x-2">
                        <FiPaperclip className="text-blue-600 w-4 h-4" />
                        <span className="text-sm text-blue-800 font-medium">{attachedFile.name}</span>
                        <span className="text-xs text-blue-600">
                          ({(attachedFile.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <button
                        onClick={handleRemoveFile}
                        className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  
                  <textarea
                    value={newMessage}
                    onChange={handleTyping}
                    placeholder={`Message ${chatType === 'direct' ? (selectedUser ? getUserDisplayName(selectedUser) : 'team member') : selectedGroup?.name || 'group'}...`}
                    className="w-full rounded-xl border-2 border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 focus:ring-2 transition-all p-3 resize-none"
                    rows={2}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={sending}
                  />
                  <div className="flex items-center justify-between mt-2 px-2">
                    <div className="text-xs text-gray-500">
                      Press Enter to send • Shift+Enter for new line
                    </div>
                    <div className="text-xs text-gray-500">
                      {newMessage.length}/500 chars
                    </div>
                  </div>
                </div>
                
                {/* Debug info */}
                <div className="text-xs text-gray-500 mb-2">
                  Debug: {(!newMessage.trim() && !attachedFile) ? 'No message/file' : 'Has content'} | 
                  {(!selectedUser && !selectedGroup) ? 'No recipient' : 'Has recipient'} | 
                  {sending ? 'Sending...' : 'Ready'}
                </div>
                
                {/* Button state debug */}
                <div className="text-xs text-red-500 mb-2">
                  Button Disabled: {((!newMessage.trim() && !attachedFile) || (!selectedUser && !selectedGroup) || sending) ? 'YES' : 'NO'}
                  <br />
                  Reasons: {(!newMessage.trim() && !attachedFile) ? 'No content' : ''} 
                  {(!selectedUser && !selectedGroup) ? ' | No recipient' : ''} 
                  {sending ? ' | Currently sending' : ''}
                </div>
                
                {/* Test buttons */}
                <div className="flex flex-wrap gap-2 mb-2">
                <button
                    onClick={() => {
                      alert('✅ Simple button works!');
                      console.log('✅ Simple button clicked');
                      console.log('✅ createInternalMessage function:', typeof createInternalMessage);
                      console.log('✅ showSuccess function:', typeof showSuccess);
                      console.log('✅ showError function:', typeof showError);
                    }}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm"
                  >
                    ✅ Simple Test
                  </button>
                  
                  <button
                    onClick={async () => {
                      alert('🧪 Test send button clicked!');
                      console.log('🧪 Test send button clicked!');
                      console.log('🧪 Available users:', users);
                      console.log('🧪 Selected user:', selectedUser);
                      console.log('🧪 Selected group:', selectedGroup);
                      
                      try {
                        // Use the first available user if none selected
                        const targetUser = selectedUser || users[0];
                        if (!targetUser) {
                          throw new Error('No users available for testing');
                        }
                        
                        const testMessage = {
                          recipient_id: targetUser.id,
                          group_id: null, // Direct message
                          sender_phone: null,
                          recipient_phone: null,
                          content: 'Test message from debug button',
                          direction: 'outgoing',
                          status: 'sent',
                          sent_at: new Date().toISOString(),
                          media_url: null
                        };
                        console.log('🧪 Test message data:', testMessage);
                        console.log('🧪 Calling createInternalMessage...');
                        const result = await createInternalMessage(testMessage);
                        console.log('🧪 Test message result:', result);
                        alert('✅ Test message sent successfully!');
                        showSuccess('Test message sent successfully!');
                      } catch (error) {
                        console.error('🧪 Test message failed:', error);
                        console.error('🧪 Error details:', {
                          message: error.message,
                          stack: error.stack,
                          name: error.name
                        });
                        alert(`❌ Test Failed: ${error.message}`);
                        showError(`Test Failed: ${error.message}`);
                      }
                    }}
                    className="px-4 py-2 bg-yellow-500 text-white rounded-lg text-sm"
                  >
                    🧪 Test Send (Bypass Validation)
                  </button>
                  
                        <button
                          onClick={async () => {
                            alert('🔗 Testing Supabase connection...');
                            console.log('🔗 Testing Supabase connection...');
                            try {
                              const { data: { user }, error } = await supabase.auth.getUser();
                              if (error) {
                                throw error;
                              }
                              console.log('🔗 Supabase user:', user);
                              alert(`✅ Supabase connected! User: ${user?.email || 'No user'}`);
                            } catch (error) {
                              console.error('🔗 Supabase connection failed:', error);
                              alert(`❌ Supabase connection failed: ${error.message}`);
                            }
                          }}
                          className="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm"
                        >
                          🔗 Test Supabase
                        </button>
                        
                        <button
                          onClick={async () => {
                            alert('👥 Testing group creation...');
                            console.log('👥 Testing group creation...');
                            try {
                              if (!users || users.length < 2) {
                                throw new Error('Need at least 2 users to create a test group');
                              }
                              
                              const testGroupName = `Test Group ${Date.now()}`;
                              const testMemberIds = [users[0].id, users[1].id];
                              
                              console.log('👥 Test group name:', testGroupName);
                              console.log('👥 Test member IDs:', testMemberIds);
                              
                              const result = await createGroupAPI(testGroupName, testMemberIds);
                              console.log('👥 Test group result:', result);
                              alert(`✅ Test group created successfully! ID: ${result.id}`);
                              
                              // Refresh groups list
                              fetchGroups();
                            } catch (error) {
                              console.error('👥 Test group creation failed:', error);
                              alert(`❌ Test group creation failed: ${error.message}`);
                            }
                          }}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm"
                        >
                          👥 Test Group Creation
                        </button>
                        
                        <button
                          onClick={() => {
                            console.log('🔍 Debug Group Creation State:');
                            console.log('🔍 Users:', users);
                            console.log('🔍 Selected Group Members:', selectedGroupMembers);
                            console.log('🔍 New Group Name:', newGroupName);
                            console.log('🔍 Show Group Modal:', showGroupModal);
                            console.log('🔍 Creating Group:', creatingGroup);
                            
                            alert(`Debug Info:\nUsers: ${users.length}\nSelected Members: ${selectedGroupMembers.length}\nGroup Name: "${newGroupName}"\nCheck console for details`);
                          }}
                          className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm"
                        >
                          🔍 Debug Group State
                        </button>
                </div>
                
                <button
                  onClick={() => {
                    alert('🔘 Send button clicked! Check console for details.');
                    console.log('🔘 Send button clicked!');
                    console.log('🔘 Button state check:');
                    console.log('🔘 - newMessage:', newMessage);
                    console.log('🔘 - attachedFile:', attachedFile);
                    console.log('🔘 - selectedUser:', selectedUser);
                    console.log('🔘 - selectedGroup:', selectedGroup);
                    console.log('🔘 - sending:', sending);
                    console.log('🔘 - chatType:', chatType);
                    handleSendMessage();
                  }}
                  disabled={(!newMessage.trim() && !attachedFile) || (!selectedUser && !selectedGroup) || sending}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg font-semibold flex items-center"
                >
                  {sending ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      <span className="text-sm">Sending...</span>
                    </>
                  ) : (
                    <>
                      <FiSend className="w-4 h-4 mr-2" />
                      <span className="text-sm">Send</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <FiMessageSquare className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Select a Team Member</h3>
              <p className="text-gray-500">Choose someone from your team to start messaging</p>
            </div>
          </div>
        )}
      </div>

      {/* Debug Panel */}
      {showDebugPanel && (
        <div className="fixed bottom-4 right-4 bg-black bg-opacity-90 text-white p-4 rounded-lg max-w-md text-xs z-40">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-bold">Debug Info</h4>
            <button onClick={() => setShowDebugPanel(false)} className="text-white hover:text-gray-300">
              <FiX className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1">
            <div>Users: {users.length}</div>
            <div>Groups: {groups.length}</div>
            <div>Selected User: {selectedUser?.first_name || 'None'}</div>
            <div>Selected Group: {selectedGroup?.name || 'None'}</div>
            <div>Chat Type: {chatType}</div>
            <div>Loading: {loading ? 'Yes' : 'No'}</div>
            <div>Sending: {sending ? 'Yes' : 'No'}</div>
            <div>Creating Group: {creatingGroup ? 'Yes' : 'No'}</div>
            <div>Attached File: {attachedFile?.name || 'None'}</div>
            <div>New Group Name: {newGroupName || 'Empty'}</div>
            <div>Selected Members: {selectedGroupMembers.length}</div>
            <div className="pt-2 border-t border-gray-600">
              <button
                onClick={async () => {
                  console.log('🧪 Testing API calls...');
                  try {
                    const testUsers = await getUsers();
                    console.log('🧪 Test getUsers result:', testUsers);
                    showSuccess(`API Test: Found ${testUsers.length} users`);
                  } catch (error) {
                    console.error('🧪 API test failed:', error);
                    showError(`API Test Failed: ${error.message}`);
                  }
                }}
                className="w-full bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700 mb-1"
              >
                Test API
              </button>
              <button
                onClick={async () => {
                  console.log('🧪 Testing message send...');
                  if (!selectedUser) {
                    showError('Please select a user first');
                    return;
                  }
                  try {
                    const testMessage = {
                      recipient_id: selectedUser.id,
                      sender_phone: null,
                      recipient_phone: null,
                      content: 'Test message from debug panel',
                      direction: 'outgoing',
                      status: 'sent',
                      sent_at: new Date().toISOString()
                    };
                    console.log('🧪 Test message data:', testMessage);
                    const result = await createInternalMessage(testMessage);
                    console.log('🧪 Test message result:', result);
                    showSuccess('Test message sent successfully!');
                  } catch (error) {
                    console.error('🧪 Message test failed:', error);
                    showError(`Message Test Failed: ${error.message}`);
                  }
                }}
                className="w-full bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700 mb-1"
              >
                Test Message
              </button>
              <button
                onClick={async () => {
                  console.log('🧪 Testing authentication...');
                  try {
                    const { data: { user }, error } = await supabase.auth.getUser();
                    console.log('🧪 Auth test result:', { user, error });
                    if (error) {
                      showError(`Auth Error: ${error.message}`);
                    } else if (user) {
                      showSuccess(`Authenticated as: ${user.email}`);
                    } else {
                      showError('No authenticated user found');
                    }
                  } catch (error) {
                    console.error('🧪 Auth test failed:', error);
                    showError(`Auth Test Failed: ${error.message}`);
                  }
                }}
                className="w-full bg-purple-600 text-white px-2 py-1 rounded text-xs hover:bg-purple-700 mb-1"
              >
                Test Auth
              </button>
              <button
                onClick={() => {
                  console.log('🧪 Testing group creation...');
                  if (users.length < 2) {
                    showError('Need at least 2 users to create a group');
                    return;
                  }
                  
                  // Create a test group
                  const testGroup = {
                    id: `test-group-${Date.now()}`,
                    name: 'Test Group',
                    members: users.slice(0, 2), // Take first 2 users
                    lastMessage: '',
                    lastMessageTime: new Date().toISOString(),
                    unreadCount: 0,
                    avatar: null,
                    created_at: new Date().toISOString(),
                    created_by: user?.id
                  };
                  
                  console.log('🧪 Creating test group:', testGroup);
                  setGroups(prev => [testGroup, ...prev]);
                  showSuccess('Test group created!');
                }}
                className="w-full bg-orange-600 text-white px-2 py-1 rounded text-xs hover:bg-orange-700"
              >
                Test Group
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Debug Toggle Button */}
      <button
        onClick={() => setShowDebugPanel(!showDebugPanel)}
        className="fixed bottom-4 left-4 bg-gray-800 text-white p-2 rounded-full hover:bg-gray-700 z-40"
        title="Toggle Debug Panel"
      >
        🐛
      </button>

      {/* Group Creation Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black opacity-30" onClick={() => setShowGroupModal(false)}></div>
            
            <div className="relative bg-white w-full max-w-md mx-4 rounded-lg shadow-xl">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Create New Group</h3>
                  <button 
                    onClick={() => setShowGroupModal(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Group Name
                    </label>
                    <input
                      id="group-name-input"
                      name="groupName"
                      type="text"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      placeholder="Enter group name..."
                      className="w-full rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Members
                    </label>
                    <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                      {users.map(user => (
                        <label key={user.id} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                          <input
                            id={`group-member-${user.id}`}
                            name={`groupMember-${user.id}`}
                            type="checkbox"
                            checked={selectedGroupMembers.some(m => m.id === user.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedGroupMembers([...selectedGroupMembers, user]);
                              } else {
                                setSelectedGroupMembers(selectedGroupMembers.filter(m => m.id !== user.id));
                              }
                            }}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">
                                {getUserInitials(user)}
                              </span>
                            </div>
                            <span className="text-sm text-gray-900">{getUserDisplayName(user)}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setShowGroupModal(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-700 font-medium border border-gray-300 rounded-md"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={createGroup}
                      disabled={creatingGroup}
                      className="px-4 py-2 bg-blue-500 text-white font-medium rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {creatingGroup ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                          <span>Creating...</span>
                        </>
                      ) : (
                        <span>Create Group</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InternalChat;