// Global variables
let blogData = [];
let currentSlide = 0;
let featuredBlogs = [];
let isEditing = false;
let editingId = null;
let isAdminLoggedIn = false;

// Admin configuration
const ADMIN_PASSWORD = 'admin@popel123'; // Change this for security
const ADMIN_SESSION_KEY = 'popel-admin-session';

// Theme management
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Initialize theme from localStorage or default to light
function initializeTheme() {
    const savedTheme = localStorage.getItem('popel-theme') || 'light';
    setTheme(savedTheme);
}

function setTheme(theme) {
    if (theme === 'dark') {
        body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<span class="theme-icon">☀️</span>';
    } else {
        body.removeAttribute('data-theme');
        themeToggle.innerHTML = '<span class="theme-icon">🌙</span>';
    }
    localStorage.setItem('popel-theme', theme);
}

function toggleTheme() {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

// Blog Data Management
function loadBlogsFromStorage() {
    const stored = localStorage.getItem('popel-blogs');
    if (stored) {
        try {
            blogData = JSON.parse(stored);
            featuredBlogs = blogData; // Show ALL blogs in carousel
            renderFeaturedCarousel();
            renderBlogsGrid();
            if (isAdminLoggedIn) {
                renderBlogManagement();
            }
            return true;
        } catch (error) {
            console.error('Error parsing stored blog data:', error);
            blogData = [];
        }
    }
    
    // If no data, load sample data
    if (blogData.length === 0) {
        loadSampleData();
    }
    return false;
}

function saveBlogsToStorage() {
    try {
        localStorage.setItem('popel-blogs', JSON.stringify(blogData));
        return true;
    } catch (error) {
        console.error('Error saving blog data:', error);
        alert('Error saving blog data. Storage might be full.');
        return false;
    }
}

function loadSampleData() {
    blogData = [
        {
            id: generateId(),
            title: "Welcome to Popel Blog",
            content: "Welcome to our amazing blog platform! This is your first blog post. Popel makes it incredibly easy to manage your blog content directly from the website without any complex backend setup. Simply use the admin panel to create, edit, and manage your posts.",
            author: "Popel Team",
            date: "2024-01-15",
            image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400"
        },
        {
            id: generateId(),
            title: "Getting Started with Content Management",
            content: "Creating and managing blog posts is now easier than ever. Use the admin panel to add new posts, edit existing ones, and organize your content. All your data is stored locally in your browser, making it fast and secure.",
            author: "Admin",
            date: "2024-01-14",
            image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400"
        },
        {
            id: generateId(),
            title: "Beautiful Design Meets Functionality",
            content: "Popel combines beautiful design with powerful functionality. The purple theme creates an elegant look while the responsive design ensures your blog looks great on all devices. Dark mode support adds a modern touch.",
            author: "Design Team",
            date: "2024-01-13",
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"
        },
        {
            id: generateId(),
            title: "Local Storage: Fast and Secure",
            content: "Unlike traditional blog platforms that require databases and servers, Popel stores all your content locally in your browser. This means instant loading, no server costs, and complete control over your data.",
            author: "Tech Team",
            date: "2024-01-12",
            image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400"
        },
        {
            id: generateId(),
            title: "Import and Export Your Content",
            content: "Popel includes powerful import/export functionality. Export your blog data as JSON for backup purposes, or import previously exported data to restore your posts. This makes it easy to move between devices.",
            author: "Content Team",
            date: "2024-01-11",
            image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400"
        },
        {
            id: generateId(),
            title: "Mobile-First Responsive Design",
            content: "Your blog looks amazing on every device. The responsive design automatically adapts to different screen sizes, while touch gestures make the carousel easy to use on mobile devices.",
            author: "UX Team",
            date: "2024-01-10",
            image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400"
        }
    ];
    
    saveBlogsToStorage();
    featuredBlogs = blogData; // Show ALL blogs in carousel, not just first 4
    renderFeaturedCarousel();
    renderBlogsGrid();
    if (isAdminLoggedIn) {
        renderBlogManagement();
    }
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Admin Authentication Functions
function checkAdminSession() {
    const session = localStorage.getItem(ADMIN_SESSION_KEY);
    if (session) {
        try {
            const sessionData = JSON.parse(session);
            const now = new Date().getTime();
            // Session expires after 24 hours
            if (sessionData.expires > now) {
                isAdminLoggedIn = true;
                updateAdminUI();
                return true;
            } else {
                // Session expired
                localStorage.removeItem(ADMIN_SESSION_KEY);
            }
        } catch (error) {
            localStorage.removeItem(ADMIN_SESSION_KEY);
        }
    }
    isAdminLoggedIn = false;
    updateAdminUI();
    return false;
}

function showAdminLogin() {
    if (isAdminLoggedIn) {
        toggleAdminPanel();
        return;
    }
    
    const loginModal = document.getElementById('loginModal');
    loginModal.style.display = 'flex';
    
    // Focus on password field
    setTimeout(() => {
        document.getElementById('adminPassword').focus();
    }, 100);
}

function hideAdminLogin() {
    const loginModal = document.getElementById('loginModal');
    loginModal.style.display = 'none';
    
    // Clear password field
    document.getElementById('adminPassword').value = '';
}

function adminLogin(event) {
    event.preventDefault();
    
    const password = document.getElementById('adminPassword').value;
    
    if (password === ADMIN_PASSWORD) {
        // Create session that expires in 24 hours
        const sessionData = {
            loggedIn: true,
            expires: new Date().getTime() + (24 * 60 * 60 * 1000)
        };
        
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionData));
        isAdminLoggedIn = true;
        
        hideAdminLogin();
        updateAdminUI();
        
        // Show success message
        alert('Successfully logged in as admin!');
        
        // Open admin panel
        toggleAdminPanel();
    } else {
        alert('Incorrect password. Please try again.');
        document.getElementById('adminPassword').value = '';
        document.getElementById('adminPassword').focus();
    }
}

function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem(ADMIN_SESSION_KEY);
        isAdminLoggedIn = false;
        updateAdminUI();
        
        // Hide admin panel if open
        const adminSection = document.getElementById('admin');
        adminSection.style.display = 'none';
        
        // Hide any open forms
        hideAddForm();
        
        alert('Successfully logged out.');
    }
}

function updateAdminUI() {
    const loginButton = document.getElementById('loginButton');
    const logoutButton = document.getElementById('logoutButton');
    const adminToggle = document.getElementById('adminToggle');
    const adminLink = document.getElementById('adminLink');
    const startWritingButton = document.getElementById('startWritingButton');
    
    if (isAdminLoggedIn) {
        // Show admin elements
        loginButton.style.display = 'none';
        logoutButton.style.display = 'inline-block';
        adminToggle.style.display = 'inline-block';
        adminLink.style.display = 'inline-block';
        startWritingButton.style.display = 'inline-block';
        
        // Update admin toggle to actually toggle panel
        adminToggle.onclick = toggleAdminPanel;
        startWritingButton.onclick = toggleAdminPanel;
    } else {
        // Hide admin elements
        loginButton.style.display = 'inline-block';
        logoutButton.style.display = 'none';
        adminToggle.style.display = 'none';
        adminLink.style.display = 'none';
        startWritingButton.style.display = 'none';
        
        // Reset admin toggle to show login
        adminToggle.onclick = showAdminLogin;
        startWritingButton.onclick = showAdminLogin;
    }
}

// Admin Panel Functions
function toggleAdminPanel() {
    if (!isAdminLoggedIn) {
        showAdminLogin();
        return;
    }
    
    const adminSection = document.getElementById('admin');
    const isVisible = adminSection.style.display !== 'none';
    
    if (isVisible) {
        adminSection.style.display = 'none';
    } else {
        adminSection.style.display = 'block';
        renderBlogManagement();
        // Scroll to admin section
        adminSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function showAddForm() {
    if (!isAdminLoggedIn) {
        showAdminLogin();
        return;
    }
    
    const formContainer = document.getElementById('blogFormContainer');
    const formTitle = document.getElementById('formTitle');
    const saveButtonText = document.getElementById('saveButtonText');
    
    // Reset form
    document.getElementById('blogForm').reset();
    document.getElementById('editingId').value = '';
    document.getElementById('postDate').value = new Date().toISOString().split('T')[0];
    
    // Set form title and button text
    formTitle.textContent = 'Create New Blog Post';
    saveButtonText.textContent = 'Save Post';
    
    isEditing = false;
    editingId = null;
    
    formContainer.style.display = 'flex';
    
    // Focus on title field
    setTimeout(() => {
        document.getElementById('postTitle').focus();
    }, 100);
}

function hideAddForm() {
    const formContainer = document.getElementById('blogFormContainer');
    formContainer.style.display = 'none';
    
    // Reset form state
    isEditing = false;
    editingId = null;
}

function saveBlogPost(event) {
    event.preventDefault();
    
    if (!isAdminLoggedIn) {
        alert('You must be logged in as admin to save posts.');
        return;
    }
    
    const title = document.getElementById('postTitle').value.trim();
    const author = document.getElementById('postAuthor').value.trim();
    const date = document.getElementById('postDate').value;
    const image = document.getElementById('postImage').value.trim();
    const content = document.getElementById('postContent').value.trim();
    
    if (!title || !author || !date || !content) {
        alert('Please fill in all required fields.');
        return;
    }
    
    const blogPost = {
        id: isEditing ? editingId : generateId(),
        title,
        author,
        date,
        image: image || '',
        content
    };
    
    if (isEditing) {
        // Update existing post
        const index = blogData.findIndex(post => post.id === editingId);
        if (index !== -1) {
            blogData[index] = blogPost;
        }
    } else {
        // Add new post (add to beginning for newest first)
        blogData.unshift(blogPost);
    }
    
    // Save to localStorage
    if (saveBlogsToStorage()) {
        // Update displays
        featuredBlogs = blogData;
        renderFeaturedCarousel();
        renderBlogsGrid();
        renderBlogManagement();
        
        // Hide form
        hideAddForm();
        
        // Show success message
        alert(isEditing ? 'Blog post updated successfully!' : 'Blog post created successfully!');
    }
}

function editBlogPost(id) {
    if (!isAdminLoggedIn) {
        showAdminLogin();
        return;
    }
    
    const post = blogData.find(p => p.id === id);
    if (!post) return;
    
    // Fill form with existing data
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postAuthor').value = post.author;
    document.getElementById('postDate').value = post.date;
    document.getElementById('postImage').value = post.image || '';
    document.getElementById('postContent').value = post.content;
    document.getElementById('editingId').value = post.id;
    
    // Update form title and button
    document.getElementById('formTitle').textContent = 'Edit Blog Post';
    document.getElementById('saveButtonText').textContent = 'Update Post';
    
    isEditing = true;
    editingId = id;
    
    // Show form
    document.getElementById('blogFormContainer').style.display = 'flex';
    
    // Focus on title field
    setTimeout(() => {
        document.getElementById('postTitle').focus();
    }, 100);
}

function deleteBlogPost(id) {
    if (!isAdminLoggedIn) {
        showAdminLogin();
        return;
    }
    
    const post = blogData.find(p => p.id === id);
    if (!post) return;
    
    if (confirm(`Are you sure you want to delete "${post.title}"?`)) {
        blogData = blogData.filter(p => p.id !== id);
        
        if (saveBlogsToStorage()) {
            // Update displays
            featuredBlogs = blogData;
            renderFeaturedCarousel();
            renderBlogsGrid();
            renderBlogManagement();
            
            alert('Blog post deleted successfully!');
        }
    }
}

function searchPosts() {
    const searchTerm = document.getElementById('searchPosts').value.toLowerCase();
    const filteredPosts = blogData.filter(post => 
        post.title.toLowerCase().includes(searchTerm) ||
        post.author.toLowerCase().includes(searchTerm) ||
        post.content.toLowerCase().includes(searchTerm)
    );
    
    renderBlogList(filteredPosts);
}

// Blog Viewer Functions
function openBlogPost(id) {
    const post = blogData.find(p => p.id === id);
    if (!post) return;
    
    // Populate modal with blog data
    document.getElementById('blogViewerTitle').textContent = post.title;
    document.getElementById('blogViewerAuthor').textContent = post.author;
    document.getElementById('blogViewerDate').textContent = formatDate(post.date);
    document.getElementById('blogViewerBody').textContent = post.content;
    
    // Handle image
    const imageContainer = document.getElementById('blogViewerImage');
    const imageElement = document.getElementById('blogViewerImg');
    
    if (post.image && post.image.trim()) {
        imageElement.src = post.image;
        imageElement.alt = post.title;
        imageContainer.style.display = 'block';
    } else {
        imageContainer.style.display = 'none';
    }
    
    // Show modal
    const modal = document.getElementById('blogViewerModal');
    modal.style.display = 'flex';
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Focus on close button for accessibility
    setTimeout(() => {
        modal.querySelector('.close-btn').focus();
    }, 100);
}

function closeBlogViewer() {
    const modal = document.getElementById('blogViewerModal');
    modal.style.display = 'none';
    
    // Restore body scroll
    document.body.style.overflow = '';
}

// Featured Carousel Functions
function renderFeaturedCarousel() {
    const carousel = document.getElementById('featuredCarousel');
    const dotsContainer = document.getElementById('carouselDots');
    
    if (featuredBlogs.length === 0) {
        carousel.innerHTML = '<div class="carousel-slide"><div class="carousel-content"><p>No blog posts available. Check back later!</p></div></div>';
        dotsContainer.innerHTML = '';
        return;
    }

    // Render carousel slides
    carousel.innerHTML = featuredBlogs.map(blog => `
        <div class="carousel-slide" onclick="openBlogPost('${blog.id}')" style="cursor: pointer;">
            <div class="carousel-content">
                <h4>${escapeHtml(blog.title)}</h4>
                <p>${escapeHtml(truncateText(blog.content, 150))}</p>
                <div class="carousel-meta">
                    <span class="blog-author">By ${escapeHtml(blog.author)}</span>
                    <span class="blog-date">${formatDate(blog.date)}</span>
                </div>
            </div>
        </div>
    `).join('');

    // Render dots
    dotsContainer.innerHTML = featuredBlogs.map((_, index) => 
        `<span class="dot ${index === 0 ? 'active' : ''}" onclick="goToSlide(${index})"></span>`
    ).join('');

    // Reset to first slide
    currentSlide = 0;
    updateCarouselPosition();
}

function updateCarouselPosition() {
    const carousel = document.getElementById('featuredCarousel');
    const dots = document.querySelectorAll('.dot');
    
    carousel.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // Update active dot
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}

function nextSlide() {
    if (featuredBlogs.length === 0) return;
    currentSlide = (currentSlide + 1) % featuredBlogs.length;
    updateCarouselPosition();
}

function previousSlide() {
    if (featuredBlogs.length === 0) return;
    currentSlide = currentSlide === 0 ? featuredBlogs.length - 1 : currentSlide - 1;
    updateCarouselPosition();
}

function goToSlide(index) {
    if (featuredBlogs.length === 0) return;
    currentSlide = index;
    updateCarouselPosition();
}

// Blogs Grid Functions
function renderBlogsGrid() {
    const blogsGrid = document.getElementById('blogsGrid');
    const loading = document.getElementById('loading');
    const noBlogs = document.getElementById('noBlogs');
    
    loading.style.display = 'none';
    
    if (blogData.length === 0) {
        noBlogs.style.display = 'block';
        blogsGrid.innerHTML = '';
        return;
    }

    noBlogs.style.display = 'none';
    blogsGrid.innerHTML = blogData.map(blog => `
        <div class="blog-card" onclick="openBlogPost('${blog.id}')" style="cursor: pointer;">
            ${blog.image ? `<img src="${escapeHtml(blog.image)}" alt="${escapeHtml(blog.title)}" class="blog-image" onerror="this.style.display='none'">` : ''}
            <div class="blog-content">
                <h4 class="blog-title">${escapeHtml(blog.title)}</h4>
                <p class="blog-excerpt">${escapeHtml(truncateText(blog.content, 120))}</p>
                <div class="blog-meta">
                    <span class="blog-author">By ${escapeHtml(blog.author)}</span>
                    <span class="blog-date">${formatDate(blog.date)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Blog Management Functions
function renderBlogManagement() {
    renderBlogList(blogData);
    updatePostCount();
}

function renderBlogList(posts) {
    const blogList = document.getElementById('blogList');
    
    if (posts.length === 0) {
        blogList.innerHTML = `
            <div class="empty-state">
                <h4>No blog posts found</h4>
                <p>Start by creating your first blog post!</p>
            </div>
        `;
        return;
    }
    
    blogList.innerHTML = posts.map(post => `
        <div class="blog-item">
            <div class="blog-item-info">
                <div class="blog-item-title">${escapeHtml(post.title)}</div>
                <div class="blog-item-meta">
                    By ${escapeHtml(post.author)} • ${formatDate(post.date)} • ${post.content.length} characters
                </div>
            </div>
            <div class="blog-item-actions">
                <button class="btn-small btn-edit" onclick="editBlogPost('${post.id}')">Edit</button>
                <button class="btn-small btn-delete" onclick="deleteBlogPost('${post.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function updatePostCount() {
    const postCount = document.getElementById('postCount');
    postCount.textContent = blogData.length;
}

// Import/Export Functions
function exportData() {
    if (!isAdminLoggedIn) {
        showAdminLogin();
        return;
    }
    
    if (blogData.length === 0) {
        alert('No blog posts to export.');
        return;
    }
    
    const dataStr = JSON.stringify(blogData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `popel-blog-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    alert('Blog data exported successfully!');
}

function importData() {
    if (!isAdminLoggedIn) {
        showAdminLogin();
        return;
    }
    
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (!Array.isArray(importedData)) {
                    throw new Error('Invalid file format. Expected an array of blog posts.');
                }
                
                // Validate imported data
                const validPosts = importedData.filter(post => 
                    post.title && post.content && post.author && post.date
                );
                
                if (validPosts.length === 0) {
                    throw new Error('No valid blog posts found in the imported file.');
                }
                
                // Add IDs to posts that don't have them
                validPosts.forEach(post => {
                    if (!post.id) {
                        post.id = generateId();
                    }
                });
                
                const confirmMessage = `Import ${validPosts.length} blog posts? This will replace your current data.`;
                if (confirm(confirmMessage)) {
                    blogData = validPosts;
                    
                    if (saveBlogsToStorage()) {
                        featuredBlogs = blogData;
                        renderFeaturedCarousel();
                        renderBlogsGrid();
                        renderBlogManagement();
                        
                        alert(`Successfully imported ${validPosts.length} blog posts!`);
                    }
                }
                
            } catch (error) {
                console.error('Import error:', error);
                alert(`Error importing data: ${error.message}`);
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
}

function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        return dateString; // Return original if parsing fails
    }
}

function scrollToBlogs() {
    const blogsSection = document.getElementById('blogs');
    blogsSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// Auto-advance carousel (optional)
function startCarouselAutoplay() {
    setInterval(() => {
        if (featuredBlogs.length > 1) {
            nextSlide();
        }
    }, 5000); // Change slide every 5 seconds
}

// Keyboard navigation for carousel
function handleKeyboardNavigation(event) {
    if (event.key === 'ArrowLeft') {
        previousSlide();
    } else if (event.key === 'ArrowRight') {
        nextSlide();
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme
    initializeTheme();
    
    // Check admin session
    checkAdminSession();
    
    // Add event listeners
    themeToggle.addEventListener('click', toggleTheme);
    document.addEventListener('keydown', handleKeyboardNavigation);
    
    // Load blog data from localStorage
    loadBlogsFromStorage();
    
    // Start carousel autoplay (uncomment if desired)
    // startCarouselAutoplay();
    
    // Add smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Close form when clicking outside
    document.getElementById('blogFormContainer').addEventListener('click', function(e) {
        if (e.target === this) {
            hideAddForm();
        }
    });
    
    // Close login modal when clicking outside
    document.getElementById('loginModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hideAdminLogin();
        }
    });
    
    // Close blog viewer modal when clicking outside
    document.getElementById('blogViewerModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeBlogViewer();
        }
    });
    
    // Close modals with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const formContainer = document.getElementById('blogFormContainer');
            const loginModal = document.getElementById('loginModal');
            const blogViewerModal = document.getElementById('blogViewerModal');
            
            if (formContainer.style.display === 'flex') {
                hideAddForm();
            } else if (loginModal.style.display === 'flex') {
                hideAdminLogin();
            } else if (blogViewerModal.style.display === 'flex') {
                closeBlogViewer();
            }
        }
    });
});

// Touch/swipe support for mobile carousel
let touchStartX = 0;
let touchEndX = 0;

function handleTouchStart(event) {
    touchStartX = event.changedTouches[0].screenX;
}

function handleTouchEnd(event) {
    touchEndX = event.changedTouches[0].screenX;
    handleSwipe();
}

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            nextSlide(); // Swipe left - next slide
        } else {
            previousSlide(); // Swipe right - previous slide
        }
    }
}

// Add touch event listeners to carousel
document.addEventListener('DOMContentLoaded', function() {
    const carousel = document.getElementById('featuredCarousel');
    carousel.addEventListener('touchstart', handleTouchStart, false);
    carousel.addEventListener('touchend', handleTouchEnd, false);
});
