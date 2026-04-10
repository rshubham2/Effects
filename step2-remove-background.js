require('dotenv').config();
const fs = require('fs');
const path = require('path');

const workDir = process.argv[2] || '.';
const OUTPUT_DIR = path.join(workDir, 'output');
const INPUT_IMAGE = path.join(OUTPUT_DIR, 'last-frame.png');
const BG_REMOVED_IMAGE = path.join(OUTPUT_DIR, 'bg-removed.png');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function removeBackgroundWithRemoveBg(imagePath) {
  const apiKey = process.env.REMOVE_BG_KEY;
  
  if (!apiKey) {
    throw new Error('REMOVE_BG_KEY is not set in environment variables');
  }

  console.log('Removing background using remove.bg service...');
  console.log(`Input: ${imagePath}`);
  
  try {
    // Standard Node.js way to handle multipart/form-data for remove.bg
    const formData = new FormData();
    formData.append("size", "auto");
    
    // We can use fs.openAsBlob in Node 18+
    const fileBlob = await fs.openAsBlob(imagePath);
    formData.append("image_file", fileBlob);

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: { 
        "X-Api-Key": apiKey 
      },
      body: formData,
    });

    if (response.ok) {
      console.log('Processing complete! Downloading result...');
      const resultData = await response.arrayBuffer();
      fs.writeFileSync(BG_REMOVED_IMAGE, Buffer.from(resultData));
      
      console.log(`✅ Background removed successfully!`);
      console.log(`📁 Saved to: ${BG_REMOVED_IMAGE}`);
      
      return BG_REMOVED_IMAGE;
    } else {
      const errorText = await response.text();
      let errorDetail = response.statusText;
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.errors && errorJson.errors[0]) {
          errorDetail = errorJson.errors[0].title;
        }
      } catch (e) {}
      throw new Error(`remove.bg API Error (${response.status}): ${errorDetail}`);
    }
  } catch (error) {
    console.error('❌ Background removal failed:', error.message);
    throw error;
  }
}

console.log('🎨 Step 2: Removing background from last frame...');
console.log(`WorkDir: ${workDir}`);

removeBackgroundWithRemoveBg(INPUT_IMAGE)
  .then(() => {
    console.log('\n✨ Step 2 complete!');
    console.log(`Next: Add thick white borders to ${BG_REMOVED_IMAGE}`);
  })
  .catch((err) => {
    console.error('❌ Step 2 failed:', err.message);
    process.exit(1);
  });
