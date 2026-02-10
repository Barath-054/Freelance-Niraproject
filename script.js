// ============================================
// CIVIL ENGINEERING DESIGNER - MAIN JAVASCRIPT
// Vanilla JavaScript - No Dependencies
// ============================================

(function() {
    'use strict';
    
    // ============================================
    // GLOBAL STATE
    // ============================================
    const state = {
        theme: localStorage.getItem('theme') || 'dark',
        captchaAnswer: 0
    };
    
    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    const utils = {
        // Query selector helper
        $(selector, parent = document) {
            return parent.querySelector(selector);
        },
        
        // Query selector all helper
        $$(selector, parent = document) {
            return Array.from(parent.querySelectorAll(selector));
        },
        
        // Add event listener helper
        on(element, event, handler) {
            if (element) {
                element.addEventListener(event, handler);
            }
        },
        
        // Debounce function
        debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        
        // Animate counter
        animateCounter(element, target, duration = 2000) {
            const start = 0;
            const increment = target / (duration / 16);
            let current = start;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    element.textContent = target;
                    clearInterval(timer);
                } else {
                    element.textContent = Math.floor(current);
                }
            }, 16);
        }
    };
    
    // ============================================
    // PRELOADER
    // ============================================
    const preloader = {
        init() {
            window.addEventListener('load', () => {
                const preloaderEl = utils.$('#preloader');
                if (preloaderEl) {
                    setTimeout(() => {
                        preloaderEl.classList.add('hidden');
                        setTimeout(() => {
                            preloaderEl.style.display = 'none';
                        }, 500);
                    }, 800);
                }
            });
        }
    };
    
    // ============================================
    // THEME TOGGLE
    // ============================================
    const themeToggle = {
        init() {
            // Set initial theme
            document.documentElement.setAttribute('data-theme', state.theme);
            
            // Theme toggle button
            const toggleBtn = utils.$('#themeToggle');
            utils.on(toggleBtn, 'click', () => {
                state.theme = state.theme === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', state.theme);
                localStorage.setItem('theme', state.theme);
            });
        }
    };
    
    // ============================================
    // NAVIGATION
    // ============================================
    const navigation = {
        init() {
            const navbar = utils.$('#navbar');
            const hamburger = utils.$('#hamburger');
            const navMenu = utils.$('#navMenu');
            
            // Sticky navbar on scroll
            window.addEventListener('scroll', utils.debounce(() => {
                if (window.scrollY > 50) {
                    navbar?.classList.add('scrolled');
                } else {
                    navbar?.classList.remove('scrolled');
                }
            }, 10));
            
            // Mobile menu toggle
            utils.on(hamburger, 'click', () => {
                hamburger.classList.toggle('active');
                navMenu?.classList.toggle('active');
                hamburger.setAttribute('aria-expanded', 
                    hamburger.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'
                );
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (navMenu?.classList.contains('active') && 
                    !navMenu.contains(e.target) && 
                    !hamburger?.contains(e.target)) {
                    navMenu.classList.remove('active');
                    hamburger?.classList.remove('active');
                    hamburger?.setAttribute('aria-expanded', 'false');
                }
            });
            
            // Close menu when clicking nav link
            utils.$$('.nav-link', navMenu).forEach(link => {
                utils.on(link, 'click', () => {
                    navMenu?.classList.remove('active');
                    hamburger?.classList.remove('active');
                    hamburger?.setAttribute('aria-expanded', 'false');
                });
            });
            
            // Highlight active nav link
            const currentPage = window.location.pathname.split('/').pop() || 'index.html';
            utils.$$('.nav-link').forEach(link => {
                const href = link.getAttribute('href');
                if (href === currentPage) {
                    link.classList.add('active');
                }
            });
        }
    };
    
    // ============================================
    // SCROLL ANIMATIONS
    // ============================================
    const scrollAnimations = {
        init() {
            // Intersection Observer for fade-up animations
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.classList.add('visible');
                        }, index * 100);
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);
            
            utils.$$('.animate-fade-up').forEach(el => {
                observer.observe(el);
            });
        }
    };
    
    // ============================================
    // STATS COUNTER
    // ============================================
    const statsCounter = {
        init() {
            const statsSection = utils.$('#stats');
            if (!statsSection) return;
            
            let hasAnimated = false;
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !hasAnimated) {
                        hasAnimated = true;
                        utils.$$('.stat-number').forEach(stat => {
                            const target = parseInt(stat.getAttribute('data-target'));
                            utils.animateCounter(stat, target, 2000);
                        });
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });
            
            observer.observe(statsSection);
        }
    };
    
    // ============================================
    // PORTFOLIO FILTER
    // ============================================
    const portfolioFilter = {
        init() {
            const filterButtons = utils.$$('.filter-btn');
            const portfolioCards = utils.$$('.portfolio-card');
            
            if (filterButtons.length === 0) return;
            
            filterButtons.forEach(btn => {
                utils.on(btn, 'click', function() {
                    const filter = this.getAttribute('data-filter');
                    
                    // Update active button
                    filterButtons.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Filter cards with smooth transition
                    portfolioCards.forEach(card => {
                        const category = card.getAttribute('data-category');
                        
                        if (filter === 'all' || category === filter) {
                            card.classList.remove('hidden');
                            setTimeout(() => {
                                card.style.opacity = '1';
                                card.style.transform = 'scale(1)';
                            }, 10);
                        } else {
                            card.style.opacity = '0';
                            card.style.transform = 'scale(0.9)';
                            setTimeout(() => {
                                card.classList.add('hidden');
                            }, 300);
                        }
                    });
                });
            });
        }
    };
    
    // ============================================
    // PROJECT MODAL
    // ============================================
    const projectModal = {
        projectsData: {
            1: {
                title: 'Metropolitan Bridge Complex',
                category: 'Infrastructure',
                description: 'A state-of-the-art multi-span cable-stayed bridge designed to connect two major urban districts across a wide river valley. The project showcases innovative structural engineering with a focus on aesthetic appeal and long-term durability.',
                details: [
                    'Total Length: 1,850 meters',
                    'Main Span: 650 meters',
                    'Design Load: HL-93 Highway Loading',
                    'Construction Period: 36 months',
                    'Materials: High-performance concrete and weathering steel',
                    'Special Features: LED lighting system, pedestrian walkways, seismic dampers'
                ],
                images: [
                    'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=800&fit=crop'
                ]
            },
            2: {
                title: 'SkyTower Commercial Hub',
                category: 'Structural',
                description: '45-story commercial tower featuring advanced seismic resistance systems and sustainable design principles. The building incorporates cutting-edge structural technologies to ensure occupant safety and comfort.',
                details: [
                    'Height: 210 meters (45 floors)',
                    'Total Area: 95,000 square meters',
                    'Structural System: Steel moment frame with buckling-restrained braces',
                    'Foundation: Mat foundation on rock',
                    'Seismic Design: Performance-based design for Seismic Zone 4',
                    'Certifications: LEED Gold, Energy Star'
                ],
                images: [
                    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop'
                ]
            },
            3: {
                title: 'Regional Water Treatment Plant',
                category: 'Infrastructure',
                description: 'State-of-the-art water treatment facility designed to process 50 million gallons daily using eco-friendly treatment systems and advanced filtration technologies.',
                details: [
                    'Capacity: 50 MGD (million gallons per day)',
                    'Service Area: Population of 500,000',
                    'Treatment Process: Multi-stage filtration with UV disinfection',
                    'Site Area: 25 acres',
                    'Energy Efficiency: 40% reduction through solar panels and process optimization',
                    'Environmental Impact: Zero liquid discharge system'
                ],
                images: [
                    'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1200&h=800&fit=crop'
                ]
            },
            4: {
                title: 'Interstate Highway Interchange',
                category: 'Infrastructure',
                description: 'Complex multi-level interchange designed to optimize traffic flow and reduce congestion by 40%. The project includes advanced traffic management systems and sustainable stormwater solutions.',
                details: [
                    'Configuration: Directional T interchange',
                    'Daily Traffic: 180,000 vehicles',
                    'Number of Bridges: 8 structures',
                    'Total Length: 3.2 kilometers',
                    'Congestion Reduction: 40%',
                    'Safety Features: Improved sight distances, dynamic message signs'
                ],
                images: [
                    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=1200&h=800&fit=crop'
                ]
            },
            5: {
                title: 'GreenSpace Mixed-Use Complex',
                category: 'Structural',
                description: 'Sustainable development integrating residential, commercial, and green spaces with innovative design. The project emphasizes community wellbeing and environmental stewardship.',
                details: [
                    'Residential Units: 850 apartments',
                    'Commercial Space: 45,000 square meters',
                    'Green Space: 30% of total site area',
                    'Parking: Underground automated system',
                    'Sustainability: Rainwater harvesting, green roofs, solar panels',
                    'Certifications: LEED Platinum, WELL Building Standard'
                ],
                images: [
                    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&h=800&fit=crop'
                ]
            },
            6: {
                title: 'National Sports Arena',
                category: 'Structural',
                description: '65,000-seat stadium with retractable roof system and advanced crowd management infrastructure. Features include state-of-the-art acoustics and sustainable design elements.',
                details: [
                    'Seating Capacity: 65,000',
                    'Roof: Retractable PTFE membrane',
                    'Field: Natural grass with hybrid reinforcement',
                    'Structural System: Long-span steel trusses',
                    'Accessibility: 1,200 accessible seats',
                    'Technology: 4K video boards, WiFi 6 throughout'
                ],
                images: [
                    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=800&fit=crop'
                ]
            },
            7: {
                title: 'Residential Tower Complex',
                category: 'Structural',
                description: 'Three interconnected towers with 800+ luxury residential units featuring modern amenities and sustainable design principles.',
                details: [
                    'Number of Towers: 3',
                    'Total Units: 850',
                    'Height: 35, 40, and 42 stories',
                    'Amenities: Pool, gym, co-working spaces, rooftop gardens',
                    'Parking: 1,200 underground spaces',
                    'Energy: Solar panels, heat recovery systems'
                ],
                images: [
                    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&h=800&fit=crop'
                ]
            },
            8: {
                title: 'Urban Transit Hub',
                category: 'Infrastructure',
                description: 'Multi-modal transportation center serving over 100,000 passengers daily with seamless connections between metro, bus, and rail systems.',
                details: [
                    'Daily Passengers: 100,000+',
                    'Platforms: 8 metro, 12 bus',
                    'Area: 75,000 square meters',
                    'Features: Retail, dining, public art installations',
                    'Accessibility: Universal design throughout',
                    'Sustainability: LEED Gold, natural ventilation'
                ],
                images: [
                    'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=1200&h=800&fit=crop'
                ]
            },
            9: {
                title: 'Coastal Protection System',
                category: 'Infrastructure',
                description: '5-mile seawall with integrated flood management systems designed to protect coastal communities from storm surge and rising sea levels.',
                details: [
                    'Length: 5 miles (8 kilometers)',
                    'Design Storm: 100-year event + climate change projection',
                    'Height: 6-9 meters above mean sea level',
                    'Materials: Reinforced concrete with corrosion protection',
                    'Features: Integrated pump stations, green infrastructure',
                    'Environmental: Habitat creation, public access paths'
                ],
                images: [
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1200&h=800&fit=crop',
                    'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&h=800&fit=crop'
                ]
            }
        },
        
        init() {
            const modal = utils.$('#projectModal');
            const modalBody = utils.$('#modalBody');
            const modalClose = utils.$('#modalClose');
            const modalOverlay = utils.$('#modalOverlay');
            
            if (!modal) return;
            
            // Open modal
            utils.$$('.view-details-btn').forEach(btn => {
                utils.on(btn, 'click', (e) => {
                    e.stopPropagation();
                    const projectId = btn.getAttribute('data-project');
                    this.openModal(projectId, modal, modalBody);
                });
            });
            
            // Close modal
            const closeModal = () => {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            };
            
            utils.on(modalClose, 'click', closeModal);
            utils.on(modalOverlay, 'click', closeModal);
            
            // Close on Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('active')) {
                    closeModal();
                }
            });
        },
        
        openModal(projectId, modal, modalBody) {
            const project = this.projectsData[projectId];
            if (!project) return;
            
            modalBody.innerHTML = `
                <h2>${project.title}</h2>
                <span style="display: inline-block; background-color: var(--color-accent); color: #ffffff; padding: 0.5rem 1rem; font-family: var(--font-mono); font-size: 0.75rem; text-transform: uppercase; margin-bottom: 1.5rem;">${project.category}</span>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                    ${project.images.map(img => `
                        <img src="${img}" alt="${project.title}" style="width: 100%; height: 300px; object-fit: cover; border: 2px solid var(--color-border);" loading="lazy">
                    `).join('')}
                </div>
                
                <p style="font-size: 1.125rem; line-height: 1.8; margin-bottom: 2rem; color: var(--color-text-secondary);">${project.description}</p>
                
                <h3 style="margin-bottom: 1rem;">Project Details</h3>
                <ul style="list-style: none; margin-bottom: 2rem;">
                    ${project.details.map(detail => `
                        <li style="padding-left: 1.5rem; position: relative; margin-bottom: 0.75rem; color: var(--color-text-secondary);">
                            <span style="position: absolute; left: 0; color: var(--color-accent);">▸</span>
                            ${detail}
                        </li>
                    `).join('')}
                </ul>
                
                <div style="text-align: center;">
                    <a href="contact.html" class="btn btn-primary">Discuss Similar Project</a>
                </div>
            `;
            
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };
    
    // ============================================
    // ACCORDION
    // ============================================
    const accordion = {
        init() {
            const accordionHeaders = utils.$$('.accordion-header');
            
            accordionHeaders.forEach(header => {
                utils.on(header, 'click', function() {
                    const content = this.nextElementSibling;
                    const isExpanded = this.getAttribute('aria-expanded') === 'true';
                    
                    // Close all other accordions
                    accordionHeaders.forEach(otherHeader => {
                        if (otherHeader !== this) {
                            otherHeader.setAttribute('aria-expanded', 'false');
                            otherHeader.nextElementSibling?.classList.remove('active');
                        }
                    });
                    
                    // Toggle current accordion
                    this.setAttribute('aria-expanded', !isExpanded);
                    content?.classList.toggle('active');
                });
            });
        }
    };
    
    // ============================================
    // CONTACT FORM
    // ============================================
    const contactForm = {
        init() {
            const form = utils.$('#contactForm');
            if (!form) return;
            
            // Generate CAPTCHA
            this.generateCaptcha();
            
            // Form submission
            utils.on(form, 'submit', (e) => {
                e.preventDefault();
                this.handleSubmit(form);
            });
            
            // Send another message button
            const sendAnotherBtn = utils.$('#sendAnother');
            utils.on(sendAnotherBtn, 'click', () => {
                this.resetForm(form);
            });
            
            // Real-time validation
            const inputs = utils.$$('input, textarea', form);
            inputs.forEach(input => {
                utils.on(input, 'blur', () => {
                    this.validateField(input);
                });
            });
        },
        
        generateCaptcha() {
            const num1 = Math.floor(Math.random() * 10) + 1;
            const num2 = Math.floor(Math.random() * 10) + 1;
            state.captchaAnswer = num1 + num2;
            
            const captchaQuestion = utils.$('#captchaQuestion');
            if (captchaQuestion) {
                captchaQuestion.textContent = `${num1} + ${num2}`;
            }
        },
        
        validateField(field) {
            const errorElement = utils.$(`#${field.id}Error`);
            let errorMessage = '';
            
            if (field.hasAttribute('required') && !field.value.trim()) {
                errorMessage = 'This field is required';
            } else if (field.type === 'email' && field.value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(field.value)) {
                    errorMessage = 'Please enter a valid email address';
                }
            } else if (field.id === 'captcha' && field.value) {
                if (parseInt(field.value) !== state.captchaAnswer) {
                    errorMessage = 'Incorrect answer';
                }
            }
            
            if (errorElement) {
                errorElement.textContent = errorMessage;
            }
            
            return !errorMessage;
        },
        
        validateForm(form) {
            const inputs = utils.$$('input[required], textarea[required]', form);
            let isValid = true;
            
            inputs.forEach(input => {
                if (!this.validateField(input)) {
                    isValid = false;
                }
            });
            
            return isValid;
        },
        
        handleSubmit(form) {
            if (!this.validateForm(form)) {
                return;
            }
            
            // Show loading state
            const submitBtn = utils.$('.btn-submit', form);
            submitBtn?.classList.add('loading');
            submitBtn?.setAttribute('disabled', 'true');
            
            // Simulate form submission
            setTimeout(() => {
                submitBtn?.classList.remove('loading');
                submitBtn?.removeAttribute('disabled');
                
                // Show success message
                form.style.display = 'none';
                const successMessage = utils.$('#successMessage');
                successMessage?.classList.add('active');
            }, 2000);
        },
        
        resetForm(form) {
            form.reset();
            form.style.display = 'block';
            const successMessage = utils.$('#successMessage');
            successMessage?.classList.remove('active');
            
            // Clear error messages
            utils.$$('.error-message').forEach(error => {
                error.textContent = '';
            });
            
            // Generate new CAPTCHA
            this.generateCaptcha();
        }
    };
    
    // ============================================
    // BACK TO TOP BUTTON
    // ============================================
    const backToTop = {
        init() {
            const btn = utils.$('#backToTop');
            if (!btn) return;
            
            window.addEventListener('scroll', utils.debounce(() => {
                if (window.scrollY > 300) {
                    btn.classList.add('visible');
                } else {
                    btn.classList.remove('visible');
                }
            }, 100));
            
            utils.on(btn, 'click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }
    };
    
    // ============================================
    // KEYBOARD NAVIGATION
    // ============================================
    const keyboardNavigation = {
        init() {
            // Tab navigation for accordions
            utils.$$('.accordion-header').forEach((header, index) => {
                utils.on(header, 'keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        header.click();
                    }
                });
            });
            
            // Tab navigation for modal
            const modal = utils.$('#projectModal');
            if (modal) {
                utils.on(modal, 'keydown', (e) => {
                    if (e.key === 'Tab') {
                        const focusableElements = utils.$$('button, a[href], input, textarea', modal);
                        const firstElement = focusableElements[0];
                        const lastElement = focusableElements[focusableElements.length - 1];
                        
                        if (e.shiftKey && document.activeElement === firstElement) {
                            e.preventDefault();
                            lastElement?.focus();
                        } else if (!e.shiftKey && document.activeElement === lastElement) {
                            e.preventDefault();
                            firstElement?.focus();
                        }
                    }
                });
            }
        }
    };
    
    // ============================================
    // INITIALIZE ALL MODULES
    // ============================================
    function init() {
        preloader.init();
        themeToggle.init();
        navigation.init();
        scrollAnimations.init();
        statsCounter.init();
        portfolioFilter.init();
        projectModal.init();
        accordion.init();
        contactForm.init();
        backToTop.init();
        keyboardNavigation.init();
    }
    
    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
