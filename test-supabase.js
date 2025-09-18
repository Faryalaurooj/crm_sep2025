import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zdcjwzvzfvlumipbbjzp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkY2p3enZ6ZnZsdW1pcGJianpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkxMDAyNzIsImV4cCI6MjA2NDY3NjI3Mn0.bUBuPWRHjgyZouC4Xf3krgewQwdHi7rtOFsrWAi29VQ';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log('🔍 Testing Supabase connection...');
  
  try {
    // Test 1: Check if we can connect to Supabase
    console.log('📡 Testing basic connection...');
    const { data, error } = await supabase.from('contacts').select('count').limit(1);
    
    if (error) {
      console.error('❌ Connection failed:', error.message);
      return false;
    }
    
    console.log('✅ Basic connection successful!');
    
    // Test 2: Check if our new tables exist
    console.log('📋 Checking for sticky_notes table...');
    const { data: stickyNotes, error: stickyError } = await supabase
      .from('sticky_notes')
      .select('count')
      .limit(1);
    
    if (stickyError) {
      console.log('⚠️  sticky_notes table not found:', stickyError.message);
      console.log('💡 You need to run the SQL migrations to create the tables.');
    } else {
      console.log('✅ sticky_notes table exists!');
    }
    
    // Test 3: Check for notepad_entries table
    console.log('📋 Checking for notepad_entries table...');
    const { data: notepadEntries, error: notepadError } = await supabase
      .from('notepad_entries')
      .select('count')
      .limit(1);
    
    if (notepadError) {
      console.log('⚠️  notepad_entries table not found:', notepadError.message);
      console.log('💡 You need to run the SQL migrations to create the tables.');
    } else {
      console.log('✅ notepad_entries table exists!');
    }
    
    // Test 4: List all available tables
    console.log('📊 Checking available tables...');
    const { data: tables, error: tablesError } = await supabase.rpc('get_table_names');
    
    if (tablesError) {
      console.log('ℹ️  Could not list tables (this is normal):', tablesError.message);
    } else {
      console.log('📋 Available tables:', tables);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    return false;
  }
}

testConnection().then(success => {
  if (success) {
    console.log('\n🎉 Supabase connection is working!');
    console.log('📝 To complete the setup, run the SQL migrations in your Supabase dashboard.');
  } else {
    console.log('\n💥 Supabase connection failed!');
    console.log('🔧 Please check your environment variables and Supabase project settings.');
  }
});

