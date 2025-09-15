# RowFiller Extension - Testing Instructions

## How to Test Data Persistence

### Step 1: Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked" and select the `auto-fill-extension` folder
4. The extension should appear in your extensions bar

### Step 2: Test Storage Functionality

1. Click the RowFiller extension icon to open the popup
2. Click the green "Test Storage" button
3. You should see:
   - "Testing storage..." message
   - "Test data saved successfully"
   - "✅ Storage test PASSED - data saved and loaded correctly"
   - Two test rows should appear in the list

### Step 2.5: Test Refresh Functionality

1. If data is not showing, click the orange "Refresh Data" button
2. This will manually reload data from storage
3. You should see "✅ Refreshed X rows from storage" message

### Step 3: Test Excel Upload

1. Create a simple Excel file with columns: Title, Description, Link, Tags
2. Add 2-3 rows of sample data
3. In the extension popup, click "Choose File" and select your Excel file
4. You should see:
   - "Parsed X rows" message
   - "Data saved to storage (X rows)" message
   - Your data rows displayed in the list

### Step 4: Test Cross-Tab Persistence

1. After uploading Excel data, close the extension popup
2. Open a new tab and go to any supported website
3. Click the extension icon again
4. Your data should still be there with "✅ Loaded X rows from storage" message

### Step 5: Test All Supported Websites

The extension now works on these websites:

- ✅ **Pinterest** (pinterest.com) - Create Pin page
- ✅ **Pixabay** (pixabay.com) - Upload page
- ✅ **Canva** (canva.com) - Design creation page
- ✅ **ImgBB** (imgbb.com) - Upload page
- ✅ **Imgur** (imgur.com) - Upload page
- ✅ **Diigo** (diigo.com) - Bookmark page
- ✅ **500px** (500px.com) - Upload page
- ✅ **Tumblr** (tumblr.com) - Post creation page
- ✅ **Gifyu** (gifyu.com) - Upload page

**Testing Steps:**

1. Go to any of the above websites
2. Navigate to their upload/post creation page
3. Open the extension and click on a row
4. The form should auto-fill with your data

### Step 6: Test Clear Functionality

1. Click "Clear All" button
2. You should see "All data cleared from memory and storage"
3. The rows list should be empty
4. Close and reopen the popup - data should remain cleared

## Troubleshooting

### If Storage Test Fails:

- Check browser console (F12) for error messages
- Make sure extension has storage permissions
- Try refreshing the extension in `chrome://extensions/`

### If Excel Upload Doesn't Save:

- Check console for parsing errors
- Verify Excel file has proper headers
- Try the "Test Storage" button first to verify storage works

### If Autofill Doesn't Work on Websites:

- Make sure you're on the correct page (upload/post creation page)
- Check console for "RowFiller: Applying data to [website]" message
- Look for "✅ [Website] title set" messages
- Try refreshing the page and applying data again
- Some websites may have different form structures - check console for errors

### Console Debugging:

- Open browser console (F12) to see detailed logs
- Look for "RowFiller:" prefixed messages
- Check for any error messages in red
- Key debug messages to look for:
  - "RowFiller: Popup initialized, checking for saved data..."
  - "RowFiller: Raw saved data from storage: [array]"
  - "RowFiller: renderRows called with: [array]"
  - "RowFiller: Rendering X rows"

### Troubleshooting Data Not Showing:

1. Click "Refresh Data" button to manually reload
2. Check console for "RowFiller:" messages
3. Verify data exists in storage by checking console output
4. Try "Test Storage" button to verify storage works
5. If still not working, try uploading Excel file again

### Advanced Debugging:

1. Open browser console (F12)
2. Type: `debugRowFiller()` and press Enter
3. This will show you:
   - Which DOM elements are loaded
   - Current data in memory
   - Data in storage
4. Look for any `null` or `undefined` values in the output

## Expected Behavior:

✅ Data persists across tab switches
✅ Data persists when extension popup is closed/reopened
✅ Data persists when browser is restarted
✅ Clear function removes data from both memory and storage
✅ Test Storage button verifies storage is working
