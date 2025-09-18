const fs = require('fs');

// Read the backup file
let content = fs.readFileSync('src/layouts/DashboardLayout.jsx.backup', 'utf8');

// Find the problematic section and replace it
const lines = content.split('\n');
const fixedLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Skip the problematic duplicated section
  if (line.includes('<StickyNoteModal') && lines[i+1] && lines[i+1].includes('<OutlookEmailModal')) {
    // Add the correct StickyNoteModal
    fixedLines.push('        <StickyNoteModal');
    fixedLines.push('          isOpen={isStickyNoteModalOpen}');
    fixedLines.push('          onClose={() => setIsStickyNoteModalOpen(false)}');
    fixedLines.push('          onNoteSaved={triggerRefresh}');
    fixedLines.push('        />');
    fixedLines.push('        <OutlookEmailModal');
    fixedLines.push('          isOpen={isOutlookEmailModalOpen}');
    fixedLines.push('          onClose={() => setIsOutlookEmailModalOpen(false)}');
    fixedLines.push('          contacts={[]}');
    fixedLines.push('          selectedContacts={[]}');
    fixedLines.push('        />');
    fixedLines.push('');
    fixedLines.push('        {/* Global Sticky Notes */}');
    fixedLines.push('        <GlobalStickyNotes showNotesPanel={showStickyNotesPanel} setShowNotesPanel={setShowStickyNotesPanel} />');
    fixedLines.push('      </main>');
    fixedLines.push('    </div>');
    fixedLines.push('  );');
    fixedLines.push('};');
    fixedLines.push('');
    fixedLines.push('export default DashboardLayout;');
    break;
  } else if (line.includes('<StickyNoteModal') || line.includes('<OutlookEmailModal') || line.includes('GlobalStickyNotes')) {
    // Skip these problematic lines
    continue;
  } else {
    fixedLines.push(line);
  }
}

// Write the fixed content
fs.writeFileSync('src/layouts/DashboardLayout.jsx', fixedLines.join('\n'));
console.log('Fixed DashboardLayout.jsx');
