/* ============================================================================
   UPAAY AI — Landing Page Interactivity
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------------------------------------------------
    // 1. Sticky Navbar & Mobile Drawer
    // ------------------------------------------------------------------------
    const navbar = document.getElementById('navbar');
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    const handleScroll = () => {
        if (window.scrollY > 24) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.toggle('open');
            mobileToggle.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                mobileToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
            });
        });
    }

    // ------------------------------------------------------------------------
    // 2. Hero Prompt Form -> /chat?q=...
    // ------------------------------------------------------------------------
    const heroForm = document.getElementById('hero-prompt-form');
    const heroInput = document.getElementById('hero-prompt-input');

    if (heroForm && heroInput) {
        heroForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const q = heroInput.value.trim();
            if (q) {
                window.location.href = `/chat?q=${encodeURIComponent(q)}`;
            } else {
                window.location.href = '/chat';
            }
        });
    }

    // Starter chips navigate directly to chat with prefilled question
    document.querySelectorAll('[data-ask]').forEach(el => {
        el.addEventListener('click', () => {
            const q = el.getAttribute('data-ask');
            if (q) {
                window.location.href = `/chat?q=${encodeURIComponent(q)}`;
            }
        });
    });

    // ------------------------------------------------------------------------
    // 3. Interactive Demo Preview (Languages × Topics)
    // ------------------------------------------------------------------------
    const DEMO_DATA = {
        pmkisan: {
            en: {
                q: 'What is PM-KISAN and how can farmers check e-KYC?',
                a: `<strong>PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)</strong> provides direct income support to eligible landholding farmer families across India.<ul><li>Payments are transferred directly to the beneficiary's bank account.</li><li>Beneficiaries can complete e-KYC through supported official modes such as OTP-based, biometric, or face authentication processes.</li></ul>`,
                prompt: 'What is PM-KISAN and how do I complete e-KYC?'
            },
            hi: {
                q: 'पीएम-किसान योजना क्या है और e-KYC कैसे करें?',
                a: `<strong>पीएम-किसान सम्मान निधि (PM-KISAN)</strong> पात्र किसान परिवारों को सीधी आय सहायता प्रदान करने वाली योजना है।<ul><li>सहायता राशि सीधे किसान के बैंक खाते में ट्रांसफर की जाती है।</li><li>e-KYC के लिए आधिकारिक माध्यम जैसे OTP, बायोमेट्रिक या फेस ऑथेंटिकेशन उपलब्ध हैं।</li></ul>`,
                prompt: 'PM-KISAN योजना क्या है और e-KYC कैसे करें?'
            },
            gu: {
                q: 'PM-KISAN યોજના શું છે અને e-KYC કેવી રીતે થાય?',
                a: `<strong>PM-KISAN (પ્રધાનમંત્રી કિસાન સમ્માન નિધિ)</strong> પાત્ર ખેડૂત પરિવારોને સીધી આવક સહાય આપતી યોજના છે.<ul><li>સહાયની રકમ સીધી લાભાર્થીના બેંક ખાતામાં જમા થાય છે.</li><li>e-KYC માટે OTP, બાયોમેટ્રિક અને ફેસ ઓથેન્ટિકેશન જેવી સત્તાવાર રીતો ઉપલબ્ધ છે.</li></ul>`,
                prompt: 'PM-KISAN યોજના શું છે અને e-KYC કેવી રીતે થાય?'
            },
            hinglish: {
                q: 'PM-KISAN kya hai aur e-KYC kaise hota hai?',
                a: `<strong>PM-KISAN</strong> eligible kisan parivaron ko direct income support dene wali yojana hai.<ul><li>Paisa seedhe beneficiary ke bank account mein transfer hota hai.</li><li>e-KYC aap official modes jaise OTP, biometric ya face authentication ke zariye complete kar sakte hain.</li></ul>`,
                prompt: 'PM-KISAN kya hai aur e-KYC kaise complete karein?'
            }
        },
        kcc: {
            en: {
                q: 'How does the Kisan Credit Card (KCC) help farmers?',
                a: `The <strong>Kisan Credit Card (KCC)</strong> offers timely and convenient access to agricultural credit so farmers can manage crop and farm needs smoothly.<ul><li>Covers short-term cultivation requirements and related agricultural expenses.</li><li>Helps reduce dependence on informal, high-cost borrowing sources.</li></ul>`,
                prompt: 'Explain the benefits and features of Kisan Credit Card (KCC).'
            },
            hi: {
                q: 'किसान क्रेडिट कार्ड (KCC) से किसानों को क्या फायदा है?',
                a: `<strong>किसान क्रेडिट कार्ड (KCC)</strong> किसानों को खेती और उससे जुड़े खर्चों के लिए समय पर और आसानी से ऋण उपलब्ध कराता है।<ul><li>फसल की खेती और आवश्यक कृषि जरूरतों को पूरा करने में मदद करता है।</li><li>महंगे अनौपचारिक कर्ज पर निर्भरता कम करने में सहायक है।</li></ul>`,
                prompt: 'किसान क्रेडिट कार्ड (KCC) के क्या फायदे हैं?'
            },
            gu: {
                q: 'કિસાન ક્રેડિટ કાર્ડ (KCC) ખેડૂતોને કેવી રીતે મદદ કરે છે?',
                a: `<strong>કિસાન ક્રેડિટ કાર્ડ (KCC)</strong> ખેડૂતોને ખેતી અને સંબંધિત જરૂરિયાતો માટે સમયસર અને સરળ ધિરાણ પૂરું પાડે છે.<ul><li>પાકની ખેતી અને રોજિંદા કૃષિ ખર્ચ માટે ઉપયોગી છે.</li><li>ઊંચા વ્યાજવાળા ખાનગી દેવા પરની નિર્ભરતા ઘટાડવામાં મદદ કરે છે.</li></ul>`,
                prompt: 'કિસાન ક્રેડિટ કાર્ડ (KCC) ના ફાયદા શું છે?'
            },
            hinglish: {
                q: 'Kisan Credit Card (KCC) ke kya benefits hain?',
                a: `<strong>Kisan Credit Card (KCC)</strong> se kisanon ko kheti aur farm needs ke liye time par credit milta hai.<ul><li>Fasal ke kharche aur zaroori agricultural requirements cover karta hai.</li><li>Mehenge informal loan par dependency kam karta hai.</li></ul>`,
                prompt: 'Kisan Credit Card (KCC) ke kya benefits hain?'
            }
        },
        pmkmy: {
            en: {
                q: 'Who is PM-KMY (farmer pension) designed for?',
                a: `<strong>PM-KMY (Pradhan Mantri Kisan Maan Dhan Yojana)</strong> is a voluntary pension scheme designed for eligible small and marginal farmers.<ul><li>Supports long-term financial security during old age.</li><li>Provides structured enrollment and contribution guidelines for eligible applicants.</li></ul>`,
                prompt: 'Tell me about PM-KMY farmer pension scheme and eligibility.'
            },
            hi: {
                q: 'पीएम-किसान मानधन योजना (PM-KMY) किसके लिए है?',
                a: `<strong>PM-KMY</strong> पात्र छोटे और सीमांत किसानों के लिए एक स्वैच्छिक पेंशन योजना है।<ul><li>वृद्धावस्था में आर्थिक सुरक्षा देने के लिए बनाई गई है।</li><li>आवेदन, पात्रता और योगदान से जुड़े नियम आधिकारिक दिशा-निर्देशों में दिए गए हैं।</li></ul>`,
                prompt: 'PM-KMY किसान पेंशन योजना की पात्रता और जानकारी दें।'
            },
            gu: {
                q: 'PM-KMY (ખેડૂત પેન્શન) યોજના કોના માટે છે?',
                a: `<strong>PM-KMY (પ્રધાનમંત્રી કિસાન માનધન યોજના)</strong> પાત્ર નાના અને સીમાંત ખેડૂતો માટેની સ્વૈચ્છિક પેન્શન યોજના છે.<ul><li>વૃદ્ધાવસ્થામાં આર્થિક સુરક્ષા આપવા માટે બનાવવામાં આવી છે.</li><li>નોંધણી અને પાત્રતા અંગેની વિગતવાર માહિતી માર્ગદર્શિકામાં ઉપલબ્ધ છે.</li></ul>`,
                prompt: 'PM-KMY ખેડૂત પેન્શન યોજના વિશે માહિતી આપો.'
            },
            hinglish: {
                q: 'PM-KMY kisan pension yojana kis ke liye hai?',
                a: `<strong>PM-KMY</strong> eligible small aur marginal farmers ke liye ek voluntary pension scheme hai.<ul><li>Budhape mein financial security dene ke liye banayi gayi hai.</li><li>Registration aur eligibility rules official guidelines ke according follow hote hain.</li></ul>`,
                prompt: 'PM-KMY pension scheme ke baare mein detail mein batao.'
            }
        },
        pmksy: {
            en: {
                q: 'How does PMKSY & Per Drop More Crop improve irrigation?',
                a: `<strong>PMKSY (Pradhan Mantri Krishi Sinchayee Yojana)</strong> focuses on expanding irrigation access and improving water efficiency on farms.<ul><li>Its <strong>Per Drop More Crop (PDMC)</strong> component promotes micro-irrigation such as drip and sprinkler systems.</li><li>Helps farmers use water more effectively while supporting better crop productivity.</li></ul>`,
                prompt: 'What is PMKSY and the Per Drop More Crop component?'
            },
            hi: {
                q: 'PMKSY और Per Drop More Crop से सिंचाई में क्या मदद मिलती है?',
                a: `<strong>PMKSY (प्रधानमंत्री कृषि सिंचाई योजना)</strong> खेतों में सिंचाई विस्तार और पानी के बेहतर उपयोग पर केंद्रित है।<ul><li>इसका <strong>Per Drop More Crop (PDMC)</strong> घटक ड्रिप और स्प्रिंकलर जैसी सूक्ष्म सिंचाई को बढ़ावा देता है।</li><li>कम पानी में बेहतर फसल उत्पादन में मदद मिलती है।</li></ul>`,
                prompt: 'PMKSY और Per Drop More Crop के बारे में बताएं।'
            },
            gu: {
                q: 'PMKSY અને Per Drop More Crop સિંચાઈમાં કેવી મદદ કરે છે?',
                a: `<strong>PMKSY (પ્રધાનમંત્રી કૃષિ સિંચાઈ યોજના)</strong> ખેતીમાં સિંચાઈ સુવિધા અને પાણીના કાર્યક્ષમ ઉપયોગ પર ધ્યાન કેન્દ્રિત કરે છે.<ul><li>તેનો <strong>Per Drop More Crop (PDMC)</strong> ઘટક ટપક અને ફુવારા જેવી સૂક્ષ્મ સિંચાઈ પદ્ધતિને પ્રોત્સાહન આપે છે.</li><li>પાણીનો બચાવ કરીને વધુ સારું ઉત્પાદન મેળવવામાં મદદ કરે છે.</li></ul>`,
                prompt: 'PMKSY અને Per Drop More Crop વિશે સમજાવો.'
            },
            hinglish: {
                q: 'PMKSY aur Per Drop More Crop se irrigation mein kya fayda hai?',
                a: `<strong>PMKSY</strong> kheti mein irrigation badhane aur paani ke sahi use par focus karta hai.<ul><li>Iska <strong>Per Drop More Crop (PDMC)</strong> component drip aur sprinkler micro-irrigation ko promote karta hai.</li><li>Kam paani mein behtar crop productivity mil sakti hai.</li></ul>`,
                prompt: 'PMKSY aur Per Drop More Crop scheme explain karo.'
            }
        }
    };

    let currentTopic = 'pmkisan';
    let currentLang = 'en';

    const demoMessages = document.getElementById('demo-messages');
    const demoTryLink = document.getElementById('demo-try-link');

    const renderDemo = () => {
        if (!demoMessages) return;
        const entry = DEMO_DATA[currentTopic]?.[currentLang];
        if (!entry) return;

        demoMessages.innerHTML = `
            <div class="demo-msg user">
                <div class="demo-avatar"><i class="fa-solid fa-user"></i></div>
                <div class="demo-bubble">${entry.q}</div>
            </div>
            <div class="demo-msg bot">
                <div class="demo-avatar"><i class="fa-solid fa-wheat-awn"></i></div>
                <div class="demo-bubble">${entry.a}</div>
            </div>
        `;

        if (demoTryLink) {
            demoTryLink.href = `/chat?q=${encodeURIComponent(entry.prompt)}`;
        }
    };

    document.querySelectorAll('.demo-topic-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.demo-topic-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTopic = btn.getAttribute('data-topic');
            renderDemo();
        });
    });

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentLang = btn.getAttribute('data-lang');
            renderDemo();
        });
    });

    renderDemo();

    // ------------------------------------------------------------------------
    // 4. Schemes Category Filter
    // ------------------------------------------------------------------------
    const filterBtns = document.querySelectorAll('.filter-btn');
    const schemeCards = document.querySelectorAll('.scheme-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');

            schemeCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // ------------------------------------------------------------------------
    // 5. FAQ Accordion
    // ------------------------------------------------------------------------
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const answer = item.querySelector('.faq-answer');
            const isOpen = item.classList.contains('open');

            // Close others for clean focus
            document.querySelectorAll('.faq-item.open').forEach(other => {
                if (other !== item) {
                    other.classList.remove('open');
                    other.querySelector('.faq-answer').style.maxHeight = null;
                }
            });

            if (isOpen) {
                item.classList.remove('open');
                answer.style.maxHeight = null;
            } else {
                item.classList.add('open');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // ------------------------------------------------------------------------
    // 6. Scroll Reveal (IntersectionObserver)
    // ------------------------------------------------------------------------
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('visible'));
    }
});
