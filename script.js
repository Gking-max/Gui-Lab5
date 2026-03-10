function safeGetElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`❌ Critical error: Element with id "${id}" not found in the HTML. 
    Please check that your HTML contains <element id="${id}">`);
  }
  return element;
}

// Get all required DOM elements with error handling
let btn, spinner, statusEl, card, photo, quoteText, quoteAuthor;

try {
  btn         = safeGetElement('btn');
  spinner     = safeGetElement('spinner');
  statusEl    = safeGetElement('status');
  card        = safeGetElement('card');
  photo       = safeGetElement('photo');
  quoteText   = safeGetElement('quote-text');
  quoteAuthor = safeGetElement('quote-author');
  
  console.log('✅ All DOM elements successfully loaded');
} catch (error) {
  console.error('🔥 Application failed to initialize:', error.message);
  // Show user-friendly error message on page
  document.body.innerHTML = `
    <div style="color: #8b2e2e; padding: 2rem; text-align: center; font-family: sans-serif;">
      <h2>⚠️ Something went wrong</h2>
      <p>${error.message}</p>
      <p>Please refresh the page or contact support.</p>
    </div>
  `;
  throw error; // Stop execution
}

// Initialize the card display
card.style.display = 'block';
card.classList.add('ready');

/* =====================================================
   PART 2: API CONSTANTS
===================================================== */
const QUOTE_API  = 'https://dummyjson.com/quotes/random';
const IMAGE_BASE = 'https://picsum.photos/id/';


function fetchJSON(url) {
  return fetch(url)
    .then(function (response) {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} - ${response.statusText}`);
      }
      return response.json();
    });
}

/**
 * loadImage - Creates a promise that resolves when an image loads
 */
function loadImage(url) {
  return new Promise(function (resolve, reject) {
    const img = new Image();
    img.addEventListener('load',  () => resolve(url));
    img.addEventListener('error', () => reject(new Error(`Failed to load image from: ${url}`)));
    img.src = url;
  });
}

function randomImageUrl() {
  // Step 1-4: Generate random number between 1-100
  const randomId = Math.floor(Math.random() * 100) + 1;
  
  // Step 5: Build complete URL
  const imageUrl = `${IMAGE_BASE}${randomId}/800/420`;
  
  // Log for learning/debugging
  console.log(`🖼️ Generated random image URL: ${imageUrl} (ID: ${randomId})`);
  
  return imageUrl;
}

btn.addEventListener('click', function () {
  // Reset UI state
  statusEl.textContent = '';
  card.classList.remove('ready');
  photo.classList.remove('loaded');
  btn.disabled = true;
  spinner.classList.add('active');
  
  console.log('🔄 Generate button clicked - starting parallel requests...');

  // Get random image URL
  const imageUrl = randomImageUrl();

  
  Promise.all([
    fetchJSON(QUOTE_API),   // Promise 1: API request
    loadImage(imageUrl)     // Promise 2: Image load
  ])
    .then(function (results) {
      // Destructure results array
      const [quoteData, loadedImageUrl] = results;
      
      console.log('✅ Both promises resolved successfully!');
      console.log('📝 Quote received:', quoteData);
      console.log('🖼️ Image loaded from:', loadedImageUrl);

      // Validate quote data shape
      if (!quoteData.quote || !quoteData.author) {
        throw new Error('Invalid quote data structure - missing quote or author');
      }

      // Update DOM with fetched data
      quoteText.textContent = quoteData.quote;
      quoteAuthor.textContent = `— ${quoteData.author}`;
      
      // Set image source (now cached from loadImage promise)
      photo.src = loadedImageUrl;
      photo.classList.add('loaded');
      
      // Trigger CSS fade-in animation
      card.classList.add('ready');
      
      console.log('✨ Quote card updated successfully!');
    })
    .catch(function (error) {
      // Handle ANY error from either promise
      console.error('❌ Error in Promise.all:', error.message);
      statusEl.textContent = `Error: ${error.message}. Please try again.`;
    })
    .finally(function () {
      // ALWAYS runs, success or failure
      btn.disabled = false;
      spinner.classList.remove('active');
      console.log('🔓 UI reset - ready for next click');
    });
});

// Log initial state
console.log('🚀 Quote Card Generator initialized and ready');
console.log('ℹ️ Click the Generate button to fetch random quote + image in parallel');