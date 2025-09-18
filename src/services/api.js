import { supabase } from '../lib/supabase';

export const getAllNotes = async () => {
  const { data, error } = await supabase
    .from('notes')
    .select('*, contacts(*)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const createNote = async (noteData, mediaFile = null) => {
  try {
    console.log('📝 createNote: Starting creation with data:', noteData);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) {
      console.error('📝 createNote: User error:', userError);
      throw userError;
    }
    if (!user) {
      console.error('📝 createNote: No authenticated user found');
      throw new Error('No authenticated user found');
    }

    let media_url = null;
    
    // Upload file if provided
    if (mediaFile) {
      console.log('📝 createNote: Uploading media file:', mediaFile.name);
      const fileExt = mediaFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('note-attachments')
        .upload(fileName, mediaFile);
      
      if (uploadError) {
        console.error('📝 createNote: Upload error:', uploadError);
        throw uploadError;
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from('note-attachments')
        .getPublicUrl(fileName);
      
      media_url = publicUrl;
      console.log('📝 createNote: Media uploaded successfully:', media_url);
    }

    console.log('📝 createNote: Inserting note into database...');
    const { data, error } = await supabase
      .from('notes')
      .insert([{
        ...noteData,
        media_url,
        created_by: user.id
      }])
      .select('*, contacts(*)')
      .single();

    if (error) {
      console.error('📝 createNote: Database error:', error);
      throw error;
    }
    
    console.log('📝 createNote: Note created successfully:', data);
    return data;
  } catch (error) {
    console.error('📝 createNote: Error occurred:', error);
    throw error;
  }
};

export const updateNote = async (id, updates) => {
  const { data, error } = await supabase
    .from('notes')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select('*, contacts(*)')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deleteNote = async (id) => {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Get sticky notes for dashboard
export const getStickyNotes = async () => {
  try {
    const { data, error } = await supabase
      .from('notes')
      .select('*, contacts(*)')
      .eq('is_sticky', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error('Error fetching sticky notes:', error);
    return [];
  }
};

// Phone Calls API
export const getAllPhoneCalls = async () => {
  const { data, error } = await supabase
    .from('phone_calls')
    .select('*, contacts(*)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getPhoneCallsByContactId = async (contactId) => {
  try {
    console.log('📞 getPhoneCallsByContactId: Fetching for contact:', contactId);
    
    const { data, error } = await supabase
      .from('phone_calls')
      .select('*, contacts(*)')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('📞 getPhoneCallsByContactId: Error:', error);
      throw new Error(error.message);
    }

    console.log('📞 getPhoneCallsByContactId: Found calls:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('📞 getPhoneCallsByContactId: Error occurred:', error);
    throw new Error(error.message);
  }
};

export const createPhoneCall = async (callData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('phone_calls')
      .insert([{
        ...callData,
        created_by: user.id
      }])
      .select('*, contacts(*)')
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updatePhoneCall = async (id, updates) => {
  const { data, error } = await supabase
    .from('phone_calls')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select('*, contacts(*)')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deletePhoneCall = async (id) => {
  const { error } = await supabase
    .from('phone_calls')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Contacts API
export const createContact = async (contactData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('contacts')
      .insert([{
        ...contactData,
        created_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getContacts = async () => {
  try {
    console.log('📞 getContacts: Starting fetch...');
    const { data, error } = await supabase
      .from('contacts')
      .select('*, do_not_contact')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('📞 getContacts: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📞 getContacts: Successfully fetched contacts:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('📞 getContacts: Error occurred:', error);
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
};

export const getContactById = async (id) => {
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const updateContact = async (id, updates) => {
  const { data, error } = await supabase
    .from('contacts')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deleteContact = async (id) => {
  const { error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Household Members API
export const getHouseholdMembers = async (contactId) => {
  const { data, error } = await supabase
    .from('household_members')
    .select('*')
    .eq('contact_id', contactId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const createHouseholdMember = async (memberData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('household_members')
      .insert([{
        ...memberData,
        created_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updateHouseholdMember = async (id, updates) => {
  const { data, error } = await supabase
    .from('household_members')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deleteHouseholdMember = async (id) => {
  const { error } = await supabase
    .from('household_members')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Companies API
export const createCompany = async (companyData) => {
  try {
    console.log('🏢 API: createCompany called with data:', companyData);
    
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    console.log('🏢 API: Session obtained, making request to /api/companies');
    console.log('🏢 API: Request payload:', JSON.stringify(companyData, null, 2));
    
    const response = await fetch('/api/companies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify(companyData)
    });

    console.log('🏢 API: Response status:', response.status);
    console.log('🏢 API: Response ok:', response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('🏢 API: Error response text:', errorText);
      
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch (parseError) {
        console.error('🏢 API: Failed to parse error response as JSON:', parseError);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      throw new Error(errorData.error || 'Failed to create company');
    }
    
    const result = await response.json();
    console.log('🏢 API: Company created successfully:', result);
    return result;
  } catch (error) {
    console.error('🏢 API: Error in createCompany:', error);
    throw new Error(error.message);
  }
};

export const getCompanies = async () => {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getCompaniesByContactId = async (contactId) => {
  const { data, error } = await supabase
    .from('contact_companies')
    .select(`
      relationship_type,
      companies(*)
    `)
    .eq('contact_id', contactId);

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const linkContactToCompany = async (contactId, companyId, relationshipType = 'employee') => {
  const { data, error } = await supabase
    .from('contact_companies')
    .insert([{
      contact_id: contactId,
      company_id: companyId,
      relationship_type: relationshipType
    }])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// Policy Documents API
export const createPolicyDocument = async (contactId, file) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    // Upload file to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('policy-documents')
      .upload(fileName, file);
    
    if (uploadError) throw uploadError;
    
    const { data: { publicUrl } } = supabase.storage
      .from('policy-documents')
      .getPublicUrl(fileName);

    // Create policy document record
    const { data, error } = await supabase
      .from('policy_documents')
      .insert([{
        contact_id: contactId,
        file_name: file.name,
        file_url: publicUrl,
        file_type: file.type,
        file_size: file.size,
        uploaded_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getPolicyDocumentsByContactId = async (contactId) => {
  const { data, error } = await supabase
    .from('policy_documents')
    .select('*')
    .eq('contact_id', contactId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deletePolicyDocument = async (documentId) => {
  try {
    // Get document info first to delete from storage
    const { data: document, error: fetchError } = await supabase
      .from('policy_documents')
      .select('file_url')
      .eq('id', documentId)
      .single();

    if (fetchError) throw fetchError;

    // Extract file path from URL and delete from storage
    if (document.file_url) {
      const fileName = document.file_url.split('/').pop();
      await supabase.storage
        .from('policy-documents')
        .remove([fileName]);
    }

    // Delete document record
    const { error } = await supabase
      .from('policy_documents')
      .delete()
      .eq('id', documentId);

    if (error) throw error;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get all policy documents
export const getPolicyDocuments = async () => {
  try {
    const { data, error } = await supabase
      .from('policy_documents')
      .select('*, contacts(first_name, last_name)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Format the data to include contact names
    return (data || []).map(doc => ({
      ...doc,
      contact_name: doc.contacts ? `${doc.contacts.first_name} ${doc.contacts.last_name}` : null,
      uploaded_by_name: 'System'
    }));
  } catch (error) {
    console.error('Error fetching policy documents:', error);
    throw new Error(error.message);
  }
};

// Get all filled forms
export const getFilledForms = async () => {
  try {
    const { data, error } = await supabase
      .from('filled_forms')
      .select(`
        *,
        form_templates(name),
        contacts(first_name, last_name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(form => ({
      ...form,
      template_name: form.form_templates?.name || 'Unknown Template',
      contact_name: form.contacts ? `${form.contacts.first_name} ${form.contacts.last_name}` : null
    }));
  } catch (error) {
    console.error('Error fetching filled forms:', error);
    throw new Error(error.message);
  }
};

// Text Campaigns API
export const createTextCampaign = async (campaignData, recipientIds = []) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    // Create the campaign
    const { data: campaign, error: campaignError } = await supabase
      .from('text_campaigns')
      .insert([{
        ...campaignData,
        created_by: user.id
      }])
      .select()
      .single();

    if (campaignError) throw campaignError;

    // Add recipients if provided
    if (recipientIds.length > 0) {
      const recipients = recipientIds.map(contactId => ({
        campaign_id: campaign.id,
        contact_id: contactId
      }));

      const { error: recipientsError } = await supabase
        .from('text_campaign_recipients')
        .insert(recipients);

      if (recipientsError) throw recipientsError;
    }

    return campaign;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getTextCampaigns = async () => {
  const { data, error } = await supabase
    .from('text_campaigns')
    .select(`
      *,
      text_campaign_recipients(
        contact_id,
        contacts(first_name, last_name, phone)
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const updateTextCampaign = async (id, updates, recipientIds = null) => {
  try {
    // Update the campaign
    const { data: campaign, error: campaignError } = await supabase
      .from('text_campaigns')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (campaignError) throw campaignError;

    // Update recipients if provided
    if (recipientIds !== null) {
      // Delete existing recipients
      const { error: deleteError } = await supabase
        .from('text_campaign_recipients')
        .delete()
        .eq('campaign_id', id);

      if (deleteError) throw deleteError;

      // Add new recipients
      if (recipientIds.length > 0) {
        const recipients = recipientIds.map(contactId => ({
          campaign_id: id,
          contact_id: contactId
        }));

        const { error: recipientsError } = await supabase
          .from('text_campaign_recipients')
          .insert(recipients);

        if (recipientsError) throw recipientsError;
      }
    }

    return campaign;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteTextCampaign = async (id) => {
  const { error } = await supabase
    .from('text_campaigns')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Card Templates API
export const getCardTemplates = async () => {
  const { data, error } = await supabase
    .from('card_templates')
    .select('*')
    .order('category', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const createCardTemplate = async (templateData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('card_templates')
      .insert([{
        ...templateData,
        created_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Email Templates API
export const createEmailTemplate = async (templateData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('email_templates')
      .insert([{
        ...templateData,
        created_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};
// Send email campaign
// Updated sendEmailCampaign function with Outlook integration
export const sendEmailCampaign = async (campaignData) => {
  try {
    const { recipients, cc, bcc, subject, content, sendTime, scheduledDate, scheduledTime, attachments, priority, readReceipt, deliveryConfirmation } = campaignData;
    
    // Get current user's email from auth context
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const userEmail = currentUser.email;
    
    if (!userEmail) {
      throw new Error('User email not found. Please ensure you are logged in.');
    }

    // Prepare email data for Outlook
    const emailData = {
      recipients: recipients.map(r => typeof r === 'string' ? r : r.email),
      cc: cc || [],
      bcc: bcc || [],
      subject,
      body: content,
      bodyType: 'HTML',
      attachments: attachments || []
    };

    let result;
    
    if (sendTime === 'now') {
      // Send immediate email via Outlook
      const response = await fetch('http://localhost:5000/api/outlook/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userEmail,
          emailData
        })
      });

      const outlookResult = await response.json();
      
      if (!outlookResult.success) {
        throw new Error(outlookResult.error || 'Failed to send email via Outlook');
      }

      result = {
        success: true,
        message: 'Email sent successfully via Outlook',
        recipientCount: recipients.length
      };
    } else if (sendTime === 'scheduled' && scheduledDate && scheduledTime) {
      // Schedule email via Outlook
      const scheduleTime = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
      
      const response = await fetch('http://localhost:5000/api/outlook/schedule-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userEmail,
          emailData,
          scheduleTime
        })
      });

      const outlookResult = await response.json();
      
      if (!outlookResult.success) {
        throw new Error(outlookResult.error || 'Failed to schedule email via Outlook');
      }

      result = {
        success: true,
        message: 'Email scheduled successfully via Outlook',
        recipientCount: recipients.length,
        scheduledFor: scheduleTime
      };
    } else {
      throw new Error('Invalid send time configuration');
    }

    // Also create email records in database for tracking
    const scheduledAt = sendTime === 'scheduled' && scheduledDate && scheduledTime 
      ? new Date(`${scheduledDate}T${scheduledTime}`).toISOString() 
      : null;

    const emailPromises = recipients.map(recipient => {
      return supabase
        .from('emails')
        .insert({
          subject,
          content,
          scheduled_at: scheduledAt,
          status: sendTime === 'now' ? 'sent' : 'scheduled',
          sent_at: sendTime === 'now' ? new Date().toISOString() : null,
          recipient_email: typeof recipient === 'string' ? recipient : recipient.email,
          sent_via: 'outlook'
        });
    });

    await Promise.all(emailPromises);

    return result;
  } catch (error) {
    console.error('Error sending email campaign:', error);
    throw error;
  }
};


export const getEmailTemplates = async () => {
  const { data, error } = await supabase
    .from('email_templates')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const updateEmailTemplate = async (id, updates) => {
  const { data, error } = await supabase
    .from('email_templates')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deleteEmailTemplate = async (id) => {
  const { error } = await supabase
    .from('email_templates')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Enhanced Sticky Notes API
export const createStickyNote = async (noteData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { title, content, color, is_pinned, contacts } = noteData;

    // Create the sticky note
    const { data: note, error: noteError } = await supabase
      .from('sticky_notes')
      .insert([{
        title,
        content,
        color: color || 'yellow',
        is_pinned: is_pinned || false,
        created_by: user.id
      }])
      .select()
      .single();

    if (noteError) throw noteError;

    // Associate with contacts if provided
    if (contacts && contacts.length > 0) {
      const contactAssociations = contacts.map(contactId => ({
        sticky_note_id: note.id,
        contact_id: contactId
      }));

      const { error: contactError } = await supabase
        .from('sticky_note_contacts')
        .insert(contactAssociations);

      if (contactError) {
        console.warn('Failed to associate contacts:', contactError);
      }
    }

    return note;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getStickyNotes = async () => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('sticky_notes')
      .select(`
        *,
        sticky_note_contacts (
          contact_id,
          contacts (
            id,
            first_name,
            last_name,
            email,
            company_name
          )
        )
      `)
      .eq('created_by', user.id)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Transform the data to include contacts in a more accessible format
    const transformedData = data.map(note => ({
      ...note,
      contacts: note.sticky_note_contacts?.map(sc => sc.contacts) || []
    }));

    return transformedData;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updateStickyNote = async (id, updates) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { title, content, color, is_pinned, contacts, x_position, y_position } = updates;

    // Update the sticky note
    const { data: note, error: noteError } = await supabase
      .from('sticky_notes')
      .update({
        title,
        content,
        color,
        is_pinned,
        x_position,
        y_position,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('created_by', user.id)
      .select()
      .single();

    if (noteError) throw noteError;

    // Update contact associations if provided
    if (contacts !== undefined) {
      // Remove existing associations
      await supabase
        .from('sticky_note_contacts')
        .delete()
        .eq('sticky_note_id', id);

      // Add new associations
      if (contacts.length > 0) {
        const contactAssociations = contacts.map(contactId => ({
          sticky_note_id: id,
          contact_id: contactId
        }));

        const { error: contactError } = await supabase
          .from('sticky_note_contacts')
          .insert(contactAssociations);

        if (contactError) {
          console.warn('Failed to update contact associations:', contactError);
        }
      }
    }

    return note;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteStickyNote = async (id) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { error } = await supabase
      .from('sticky_notes')
      .delete()
      .eq('id', id)
      .eq('created_by', user.id);

    if (error) throw error;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Email Signatures API
export const createEmailSignature = async (signatureData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('email_signatures')
      .insert([{
        ...signatureData,
        created_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getEmailSignatures = async () => {
  const { data, error } = await supabase
    .from('email_signatures')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const updateEmailSignature = async (id, updates) => {
  const { data, error } = await supabase
    .from('email_signatures')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const deleteEmailSignature = async (id) => {
  const { error } = await supabase
    .from('email_signatures')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Social Media Posts API
export const createSocialMediaPost = async (postData) => {
  try {
    const response = await fetch('http://localhost:5000/api/social-media-posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create social media post');
    }

    const result = await response.json();
    return result.post;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getSocialMediaPosts = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/social-media-posts', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch social media posts');
    }

    const result = await response.json();
    return result.posts;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updateSocialMediaPost = async (id, updates) => {
  try {
    const response = await fetch(`http://localhost:5000/api/social-media-posts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update social media post');
    }

    const result = await response.json();
    return result.post;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteSocialMediaPost = async (id) => {
  try {
    const response = await fetch(`http://localhost:5000/api/social-media-posts/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete social media post');
    }

    return true;
  } catch (error) {
    throw new Error(error.message);
  }
};


// Calendar Events API
export const getCalendarEvents = async () => {
  const { data, error } = await supabase
    .from('calendar_events')
    .select('*')
    .order('event_date', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const createCalendarEvent = async (eventData) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('calendar_events')
      .insert([{
        ...eventData,
        user_id: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteCalendarEvent = async (id) => {
  const { error } = await supabase
    .from('calendar_events')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Users API
export const getUsers = async (searchQuery = '') => {
  try {
    console.log('👥 getUsers: Starting fetch...');
    
    let dbQuery = supabase
      .from('users')
      .select('id, email, first_name, last_name, contact_number, outlook_email, created_at')
      .order('created_at', { ascending: false });

    if (searchQuery) {
      dbQuery = dbQuery.or(`
        first_name.ilike.%${searchQuery}%,
        last_name.ilike.%${searchQuery}%,
        email.ilike.%${searchQuery}%
      `);
    }

    const { data, error } = await dbQuery;

    if (error) {
      console.error('👥 getUsers: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('👥 getUsers: Fetched users:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('❌ getUsers: Error occurred:', error);
    return [];
  }
};
// Search Contacts and Users API
export const searchContactsAndUsers = async (searchTerm = '') => {
  try {
    console.log('🔍 searchContactsAndUsers: Starting search with term:', searchTerm);
    
    // Fetch contacts
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });

    if (contactsError) throw contactsError;

    // Fetch users with search query
    const users = await getUsers(searchTerm);

    // Format contacts
    const formattedContacts = (contacts || []).map(contact => ({
      ...contact,
      type: 'contact',
      name: `${contact.first_name || ''} ${contact.last_name || ''}`.trim() || 
             contact.email?.split('@')[0] || 
             'Unnamed Contact',
      phone: contact.cell_number || contact.phone || contact.home_phone_number || contact.work_number
    }));

    // Format users
    const formattedUsers = (users || []).map(user => ({
      ...user,
      type: 'user',
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
             user.email?.split('@')[0] ||
             'Team Member'
    }));

    // Combine both lists
    const allRecipients = [...formattedContacts, ...formattedUsers];

    console.log('🔍 searchContactsAndUsers: Total recipients:', allRecipients.length);

    // Filter by search term if provided
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const filtered = allRecipients.filter(recipient => {
        const name = String(recipient.name || '').toLowerCase();
        const email = String(recipient.email || '').toLowerCase();
        const phone = String(recipient.phone || '').toLowerCase();
        
        return name.includes(searchLower) || email.includes(searchLower) || phone.includes(searchLower);
      });

      console.log('🔍 searchContactsAndUsers: Filtered results:', filtered.length);
      return filtered;
    }

    return allRecipients;
  } catch (error) {
    console.error('❌ searchContactsAndUsers: Error occurred:', error);
    throw new Error(error.message);
  }
};

// Update text message
export const updateTextMessage = async (id, updates) => {
  const { data, error } = await supabase
    .from('text_messages')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// Delete text message
export const deleteTextMessage = async (id) => {
  const { error } = await supabase
    .from('text_messages')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

// Emails API (represented as notes with email type)
export const getEmailsForContact = async (contactId) => {
  try {
    console.log('📧 getEmailsForContact: Fetching for contact:', contactId);
    
    const { data, error } = await supabase
      .from('notes')
      .select('*, contacts(*)')
      .eq('contact_id', contactId)
      .eq('type', 'email')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('📧 getEmailsForContact: Error:', error);
      throw new Error(error.message);
    }

    console.log('📧 getEmailsForContact: Found emails:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('📧 getEmailsForContact: Error occurred:', error);
    return []; // Return empty array instead of throwing to prevent crashes
  }
};

// User Profile API
export const updateUserProfile = async (profileData) => {
  try {
    const response = await fetch('/api/users/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      },
      body: JSON.stringify(profileData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to update profile');
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const getUserProfile = async () => {
  try {
    const response = await fetch('/api/users/profile', {
      headers: {
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
};

// Policies API
export const createPolicy = async (policyData) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch('/api/policies', {
      method: 'POST', // Ensure this is a POST request for creation
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify(policyData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create policy');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating policy:', error);
    throw error;
  }
};

export const getPoliciesByContactId = async (contactId) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch(`/api/policies/contact/${contactId}`, {
      headers: {
        'Authorization': `Bearer ${session.access_token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch policies');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching policies:', error);
    throw error;
  }
};

// Internal Team Messages API (no external integrations)
export const createInternalMessage = async (messageData, mediaFile = null) => {
  try {
    console.log('💬 createInternalMessage: Starting with data:', messageData);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    let media_url = null;
    
    // Upload file if provided
    if (mediaFile) {
      console.log('💬 createInternalMessage: Uploading media file...');
      try {
        const fileExt = mediaFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('message-attachments')
          .upload(fileName, mediaFile);
        
        if (uploadError) {
          console.error('💬 Upload error:', uploadError);
          throw new Error(`File upload failed: ${uploadError.message}`);
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('message-attachments')
          .getPublicUrl(fileName);
        
        media_url = publicUrl;
        console.log('💬 createInternalMessage: Media uploaded successfully:', media_url);
        
      } catch (uploadError) {
        console.error('💬 File upload failed:', uploadError);
        media_url = null;
        console.log('💬 Continuing without file upload...');
      }
    }

    // Check if this is a group message or direct message
    if (messageData.group_id) {
      console.log('💬 createInternalMessage: Creating group message');
      
      const groupMessageData = {
        group_id: messageData.group_id,
        sender_id: user.id,
        message: messageData.content,
        media_url: media_url,
        message_type: media_url ? 'file' : 'text'
      };
      
      console.log('💬 createInternalMessage: Group message data:', groupMessageData);
      
      const { data, error } = await supabase
        .from('group_messages')
        .insert([groupMessageData])
        .select('*')
        .single();

      if (error) throw error;
      console.log('💬 createInternalMessage: Group message saved successfully:', data);
      return data;
      
    } else {
      console.log('💬 createInternalMessage: Creating direct message');
      
      const directMessageData = {
        recipient_id: messageData.recipient_id,
        sender_id: user.id,
        sender_phone: null,
        recipient_phone: null,
        content: messageData.content,
        direction: messageData.direction || 'outgoing',
        status: 'sent',
        sent_at: messageData.sent_at || new Date().toISOString(),
        media_url,
        textmagic_id: null
      };
      
      console.log('💬 createInternalMessage: Direct message data:', directMessageData);
      
      const { data, error } = await supabase
        .from('text_messages')
        .insert([directMessageData])
        .select('*')
        .single();

      if (error) throw error;
      console.log('💬 createInternalMessage: Direct message saved successfully:', data);
      return data;
    }
  } catch (error) {
    console.error('💬 createInternalMessage: Error occurred:', error);
    throw new Error(error.message);
  }
};

// Text Messages API (for external texting)
export const createTextMessage = async (messageData, mediaFile = null) => {
  try {
    console.log('📱 createTextMessage: Starting with data:', messageData);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    let media_url = messageData.media_url;
    
    // Upload file if provided
    if (mediaFile) {
      console.log('📱 createTextMessage: Uploading media file...');
      console.log('📱 File details:', {
        name: mediaFile.name,
        size: mediaFile.size,
        type: mediaFile.type
      });
      
      try {
        const fileExt = mediaFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        
        console.log('📱 Uploading to bucket: message-attachments');
        console.log('📱 File name:', fileName);
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('message-attachments')
          .upload(fileName, mediaFile);
        
        if (uploadError) {
          console.error('📱 Upload error:', uploadError);
          throw new Error(`File upload failed: ${uploadError.message}`);
        }
        
        console.log('📱 Upload successful:', uploadData);
        
        const { data: { publicUrl } } = supabase.storage
          .from('message-attachments')
          .getPublicUrl(fileName);
        
        media_url = publicUrl;
        console.log('📱 createTextMessage: Media uploaded successfully:', media_url);
        
      } catch (uploadError) {
        console.error('📱 File upload failed:', uploadError);
        // For now, we'll continue without the file upload
        // In a production app, you might want to retry or use a different storage solution
        media_url = null;
        console.log('📱 Continuing without file upload...');
      }
    }

    // For internal team messages, we don't need external APIs
    const isInternalMessage = messageData.recipient_id || messageData.group_id;
    console.log('📱 createTextMessage: Is internal message:', isInternalMessage);
    console.log('📱 createTextMessage: Message type:', messageData.group_id ? 'GROUP' : 'DIRECT');
    
    // Internal messages are always marked as sent immediately
    let finalStatus = 'sent';
    let textmagic_id = null;
    
    if (isInternalMessage) {
      console.log('📱 createTextMessage: Internal team message, marking as sent');
    } else {
      console.log('📱 createTextMessage: External message - this should not happen in internal chat');
      finalStatus = 'failed';
    }

    console.log('📱 createTextMessage: Final status:', finalStatus);
    console.log('📱 createTextMessage: Saving to database...');
    
    // For internal messages, ensure phone numbers are null
    const finalMessageData = {
      contact_id: messageData.contact_id,
      recipient_id: messageData.recipient_id,
      group_id: messageData.group_id, // Add support for group messages
      sender_id: user.id,
      sender_phone: isInternalMessage ? null : messageData.sender_phone,
      recipient_phone: isInternalMessage ? null : messageData.recipient_phone,
      content: messageData.content,
      direction: messageData.direction || 'outgoing',
      status: finalStatus,
      sent_at: messageData.sent_at || new Date().toISOString(),
      media_url,
      textmagic_id
    };
    
    console.log('📱 createTextMessage: Final message data:', finalMessageData);
    
    const { data, error } = await supabase
      .from('text_messages')
      .insert([finalMessageData])
      .select('*')
      .single();

    if (error) throw error;
    console.log('📱 createTextMessage: Message saved successfully:', data);
    return data;
  } catch (error) {
    console.error('📱 createTextMessage: Error occurred:', error);
    throw new Error(error.message);
  }
};

export const getTextMessagesForContact = async (contactId) => {
  console.log('📱 getTextMessagesForContact: Fetching for contact:', contactId);
  
  const { data, error } = await supabase
    .from('text_messages')
    .select(`
      *,
      contacts(first_name, last_name, email, phone)
    `)
    .eq('contact_id', contactId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('📱 getTextMessagesForContact: Error:', error);
    throw new Error(error.message);
  }

  console.log('📱 getTextMessagesForContact: Found messages:', data?.length || 0);
  return data;
};

export const getTextMessagesForUserConversation = async (userId) => {
  try {
    console.log('📱 getTextMessagesForUserConversation: Fetching for user:', userId);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('text_messages')
      .select(`
        *,
        contacts(first_name, last_name, email, phone)
      `)
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${userId}),and(sender_id.eq.${userId},recipient_id.eq.${user.id})`)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('📱 getTextMessagesForUserConversation: Error:', error);
      throw new Error(error.message);
    }

    console.log('📱 getTextMessagesForUserConversation: Found messages:', data?.length || 0);
    return data;
  } catch (error) {
    console.error('📱 getTextMessagesForUserConversation: Error occurred:', error);
    throw new Error(error.message);
  }
};

export const getTextMessagesForGroupConversation = async (groupId) => {
  try {
    console.log('📱 getTextMessagesForGroupConversation: Fetching for group:', groupId);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('group_messages')
      .select(`
        *,
        sender:users!group_messages_sender_id_fkey(first_name, last_name, email)
      `)
      .eq('group_id', groupId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('📱 getTextMessagesForGroupConversation: Error:', error);
      throw new Error(error.message);
    }

    console.log('📱 getTextMessagesForGroupConversation: Found messages:', data?.length || 0);
    return data;
  } catch (error) {
    console.error('📱 getTextMessagesForGroupConversation: Error occurred:', error);
    throw new Error(error.message);
  }
};

// Create a new group
export const createGroup = async (groupName, memberIds = []) => {
  try {
    console.log('👥 createGroup: Creating group:', groupName, 'with members:', memberIds);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    // Create the group
    const { data: groupData, error: groupError } = await supabase
      .from('groups')
      .insert([{
        name: groupName,
        created_by: user.id
      }])
      .select('*')
      .single();

    if (groupError) throw groupError;
    console.log('👥 createGroup: Group created:', groupData);

    // Add creator as admin member
    const { error: creatorError } = await supabase
      .from('group_members')
      .insert([{
        group_id: groupData.id,
        user_id: user.id,
        role: 'admin'
      }]);

    if (creatorError) throw creatorError;

    // Add other members
    if (memberIds.length > 0) {
      const memberInserts = memberIds.map(memberId => ({
        group_id: groupData.id,
        user_id: memberId,
        role: 'member'
      }));

      const { error: membersError } = await supabase
        .from('group_members')
        .insert(memberInserts);

      if (membersError) throw membersError;
    }

    console.log('👥 createGroup: Group and members created successfully');
    return groupData;
  } catch (error) {
    console.error('👥 createGroup: Error occurred:', error);
    throw new Error(error.message);
  }
};

// Get user's groups
export const getUserGroups = async () => {
  try {
    console.log('👥 getUserGroups: Fetching user groups');
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    const { data, error } = await supabase
      .from('groups')
      .select(`
        *,
        group_members!inner(user_id, role),
        creator:users!groups_created_by_fkey(first_name, last_name, email),
        member_count:group_members(count)
      `)
      .eq('group_members.user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('👥 getUserGroups: Error:', error);
      throw new Error(error.message);
    }

    console.log('👥 getUserGroups: Found groups:', data?.length || 0);
    return data;
  } catch (error) {
    console.error('👥 getUserGroups: Error occurred:', error);
    throw new Error(error.message);
  }
};

export const getAllTextMessages = async () => {
  console.log('📱 getAllTextMessages: Fetching all messages...');
  
  const { data, error } = await supabase
    .from('text_messages')
    .select(`
      *,
      contacts(first_name, last_name, email, phone)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('📱 getAllTextMessages: Error:', error);
    throw new Error(error.message);
  }

  console.log('📱 getAllTextMessages: Found messages:', data?.length || 0);
  return data;
};


// Form Templates API
export const createFormTemplate = async (templateData, file) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    // Upload file to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('form-templates')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('form-templates')
      .getPublicUrl(fileName);

    // Send metadata to backend API
    const response = await fetch('/api/form-templates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      },
      body: JSON.stringify({
        name: templateData.name,
        description: templateData.description,
        file_url: publicUrl,
        file_type: file.type,
        file_size: file.size
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create form template');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating form template:', error);
    throw new Error(error.message);
  }
};

export const getFormTemplates = async () => {
  try {
    const response = await fetch('/api/form-templates', {
      headers: {
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      }
    });
    if (!response.ok) {
      throw new Error('Failed to fetch form templates');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching form templates:', error);
    throw new Error(error.message);
  }
};

export const deleteFormTemplate = async (id) => {
  try {
    const response = await fetch(`/api/form-templates/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      }
    });
    if (!response.ok) {
      throw new Error('Failed to delete form template');
    }
    return true;
  } catch (error) {
    console.error('Error deleting form template:', error);
    throw new Error(error.message);
  }
};


// Filled Forms API
export const createFilledForm = async (formData) => {
  try {
    const response = await fetch('/api/filled-forms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      },
      body: JSON.stringify(formData)
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create filled form');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating filled form:', error);
    throw new Error(error.message);
  }
};

export const getFilledFormsByContactId = async (contactId) => {
  try {
    const response = await fetch(`/api/filled-forms/contact/${contactId}`, {
      headers: {
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      }
    });
    if (!response.ok) {
      throw new Error('Failed to fetch filled forms');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching filled forms:', error);
    throw new Error(error.message);
  }
};

// ... existing functions
// ... existing imports and functions

// PandaDoc Integration
export const initiatePandaDocEditorSession = async (templateFileUrl, documentName, contactData = null) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch('/api/pandadoc/editor-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        template_file_url: templateFileUrl,
        document_name: documentName,
        contact_data: contactData
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to initiate PandaDoc editor session.');
    }
    return await response.json();
  } catch (error) {
    console.error('Error initiating PandaDoc editor session:', error);
    throw new Error(error.message);
  }
};

export const getPandaDocDocumentStatus = async (documentId) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch(`/api/pandadoc/document-status/${documentId}`, {
      headers: {
        'Authorization': `Bearer ${session.access_token}`
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to get document status.');
    }
    return await response.json();
  } catch (error) {
    console.error('Error getting PandaDoc document status:', error);
    throw new Error(error.message);
  }
};

export const sendDocumentForSignature = async (documentUrl, recipientEmail, recipientFirstName, recipientLastName, documentName) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch('/api/pandadoc/send-document', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        document_url: documentUrl,
        recipient_email: recipientEmail,
        recipient_first_name: recipientFirstName,
        recipient_last_name: recipientLastName,
        document_name: documentName
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to send document for signature.');
    }
    return await response.json();
  } catch (error) {
    console.error('Error sending document for signature:', error);
    throw new Error(error.message);
  }
};

// ... existing functions

// PandaDoc Integration for Existing Documents
export const openExistingDocumentInPandaDoc = async (documentUrl, documentName, contactId = null) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch('/api/pandadoc/open-existing-document', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        document_url: documentUrl,
        document_name: documentName,
        contact_id: contactId
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to open document in PandaDoc');
    }
    return await response.json();
  } catch (error) {
    console.error('Error opening document in PandaDoc:', error);
    throw new Error(error.message);
  }
};

// Delete Filled Form
export const deleteFilledForm = async (id) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch(`/api/filled-forms/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${session.access_token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to delete filled form');
    }
    return true;
  } catch (error) {
    console.error('Error deleting filled form:', error);
    throw new Error(error.message);
  }
};

// Reports API
export const createReport = async (file) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error('No authenticated user found');

    // Upload file to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('reports-storage')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('reports-storage')
      .getPublicUrl(fileName);

    // Send metadata to backend API
    const response = await fetch('/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      },
      body: JSON.stringify({
        file_name: file.name,
        file_url: publicUrl,
        file_type: file.type,
        file_size: file.size
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create report');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating report:', error);
    throw new Error(error.message);
  }
};

export const getReports = async () => {
  try {
    const response = await fetch('/api/reports', {
      headers: {
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      }
    });
    if (!response.ok) {
      throw new Error('Failed to fetch reports');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching reports:', error);
    throw new Error(error.message);
  }
};

export const deleteReport = async (id) => {
  try {
    const response = await fetch(`/api/reports/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
      }
    });
    if (!response.ok) {
      throw new Error('Failed to delete report');
    }
    return true;
  } catch (error) {
    console.error('Error deleting report:', error);
    throw new Error(error.message);
  }
};

// Report Management API
export const saveReportConfiguration = async (reportData) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch('/api/reports/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify(reportData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to save report configuration');
    }
    return await response.json();
  } catch (error) {
    console.error('Error saving report configuration:', error);
    throw new Error(error.message);
  }
};

export const runReport = async (reportData) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch('/api/reports/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify(reportData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to run report');
    }
    return await response.json();
  } catch (error) {
    console.error('Error running report:', error);
    throw new Error(error.message);
  }
};

// Production Reports API
export const runProductionReport = async (reportType, format, filters) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session) throw new Error('No authenticated session found');

    const response = await fetch(`/api/reports/production/${reportType}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ filters, format })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to run production report');
    }
    return await response.json();
  } catch (error) {
    console.error('Error running production report:', error);
    throw new Error(error.message);
  }
};

// Imports/Exports API
export const uploadCustomerCensus = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/imports-exports/upload-customer-census', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Failed to upload customer census');
    }
    return await response.json();
  } catch (error) {
    console.error('Error uploading customer census:', error);
    throw new Error(error.message);
  }
};

export const exportCustomerData = async (exportData) => {
  try {
    const response = await fetch('/api/imports-exports/export-customer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(exportData)
    });

    if (!response.ok) {
      throw new Error('Failed to export customer data');
    }
    return await response.json();
  } catch (error) {
    console.error('Error exporting customer data:', error);
    throw new Error(error.message);
  }
};

export const exportPolicyData = async (exportData) => {
  try {
    const response = await fetch('/api/imports-exports/export-policies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(exportData)
    });

    if (!response.ok) {
      throw new Error('Failed to export policy data');
    }
    return await response.json();
  } catch (error) {
    console.error('Error exporting policy data:', error);
    throw new Error(error.message);
  }
};

// ==================== NOTEPAD ENTRIES API ====================

export const getNotepadEntriesByContactId = async (contactId) => {
  try {
    console.log('📝 getNotepadEntriesByContactId: Fetching entries for contact:', contactId);
    
    const { data, error } = await supabase
      .from('notepad_entries')
      .select('*')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('📝 getNotepadEntriesByContactId: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📝 getNotepadEntriesByContactId: Successfully fetched entries:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('📝 getNotepadEntriesByContactId: Error occurred:', error);
    return [];
  }
};

export const createNotepadEntry = async (entryData) => {
  try {
    console.log('📝 createNotepadEntry: Starting creation with data:', entryData);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) {
      console.error('📝 createNotepadEntry: User error:', userError);
      throw userError;
    }
    if (!user) {
      console.error('📝 createNotepadEntry: No authenticated user found');
      throw new Error('No authenticated user found');
    }

    console.log('📝 createNotepadEntry: Inserting entry into database...');
    const { data, error } = await supabase
      .from('notepad_entries')
      .insert([{
        ...entryData,
        created_by: user.id
      }])
      .select('*')
      .single();

    if (error) {
      console.error('📝 createNotepadEntry: Database error:', error);
      throw error;
    }
    
    console.log('📝 createNotepadEntry: Entry created successfully:', data);
    return data;
  } catch (error) {
    console.error('📝 createNotepadEntry: Error occurred:', error);
    throw error;
  }
};

export const updateNotepadEntry = async (id, updates) => {
  try {
    console.log('📝 updateNotepadEntry: Updating entry:', id, 'with data:', updates);
    
    const { data, error } = await supabase
      .from('notepad_entries')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      console.error('📝 updateNotepadEntry: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📝 updateNotepadEntry: Entry updated successfully:', data);
    return data;
  } catch (error) {
    console.error('📝 updateNotepadEntry: Error occurred:', error);
    throw error;
  }
};

export const deleteNotepadEntry = async (id) => {
  try {
    console.log('📝 deleteNotepadEntry: Deleting entry:', id);
    
    const { error } = await supabase
      .from('notepad_entries')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('📝 deleteNotepadEntry: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📝 deleteNotepadEntry: Entry deleted successfully');
    return true;
  } catch (error) {
    console.error('📝 deleteNotepadEntry: Error occurred:', error);
    throw error;
  }
};

// ==================== STICKY NOTES API ====================

export const getStickyNotesByContactId = async (contactId) => {
  try {
    console.log('📌 getStickyNotesByContactId: Fetching sticky notes for contact:', contactId);
    
    const { data, error } = await supabase
      .from('sticky_notes')
      .select('*')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('📌 getStickyNotesByContactId: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📌 getStickyNotesByContactId: Successfully fetched sticky notes:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('📌 getStickyNotesByContactId: Error occurred:', error);
    return [];
  }
};

export const createStickyNote = async (noteData) => {
  try {
    console.log('📌 createStickyNote: Starting creation with data:', noteData);
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
      
    if (userError) {
      console.error('📌 createStickyNote: User error:', userError);
      throw userError;
    }
    if (!user) {
      console.error('📌 createStickyNote: No authenticated user found');
      throw new Error('No authenticated user found');
    }

    console.log('📌 createStickyNote: Inserting sticky note into database...');
    const { data, error } = await supabase
      .from('sticky_notes')
      .insert([{
        ...noteData,
        created_by: user.id
      }])
      .select('*')
      .single();

    if (error) {
      console.error('📌 createStickyNote: Database error:', error);
      throw error;
    }
    
    console.log('📌 createStickyNote: Sticky note created successfully:', data);
    return data;
  } catch (error) {
    console.error('📌 createStickyNote: Error occurred:', error);
    throw error;
  }
};

export const updateStickyNote = async (id, updates) => {
  try {
    console.log('📌 updateStickyNote: Updating sticky note:', id, 'with data:', updates);
    
    const { data, error } = await supabase
      .from('sticky_notes')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      console.error('📌 updateStickyNote: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📌 updateStickyNote: Sticky note updated successfully:', data);
    return data;
  } catch (error) {
    console.error('📌 updateStickyNote: Error occurred:', error);
    throw error;
  }
};

export const deleteStickyNote = async (id) => {
  try {
    console.log('📌 deleteStickyNote: Deleting sticky note:', id);
    
    const { error } = await supabase
      .from('sticky_notes')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('📌 deleteStickyNote: Supabase error:', error);
      throw new Error(error.message);
    }

    console.log('📌 deleteStickyNote: Sticky note deleted successfully');
    return true;
  } catch (error) {
    console.error('📌 deleteStickyNote: Error occurred:', error);
    throw error;
  }
};