/* The CV as data (owner, 2026-12-24): the /cv page is drawn from this in both languages (cvView in app.js). The English is
   the CV's own text, word for word the same as the PDF and assets/cv/sheet.htm (which is what Ctrl + P prints): change the
   three together. The Arabic was translated by Claude and waits for the owner's check. **x** = stressed. */
window.CV_DATA = {
  file: '/Abdelmoneim_Ashraf_Diab_CV.pdf', save: 'Abdelmoneim-Diab_Multimedia-Designer_CV.pdf',
  linkedin: 'https://www.linkedin.com/in/abdelmoneimdiab', behance: 'https://www.behance.net/bodadiab', site: 'https://www.abdelmoneimdiab.com/',
  en: {
    name: 'Abdelmoneim Ashraf Diab', role: 'Multimedia Designer', fields: ['Brand Identity', 'Motion Graphics', 'AI Video Production'],
    download: 'Download PDF', note: 'One A4 page, ATS-friendly',
    facts: { address: ['Address', '80 St. Taher Ghoneim, El Sharabiya, Cairo, Egypt'], born: ['Date of birth', '2/7/2001'], phone: ['Phone'], email: ['Email'] },
    h: { profile: 'Profile', work: 'Professional experience', skills: 'Skills', edu: 'Education', langs: 'Languages', certs: 'Licenses & certifications', end: 'Portfolio & contact' },
    profile: '**Multimedia Designer** with **5+ years** in **brand identity**, **motion graphics** and **video production** for **20+ brands** across real estate, hospitality, healthcare and beauty, renewable energy, F&B and education.',
    more: ['Brought video into **MB Engineering Group**’s content, using **AI video** to create scenes that could not be filmed, and lifted views by **25–30%**. Led a high-volume reels strategy for a public figure that reached **500K–1M+ views** per video.',
      '**270+ published pieces** built on **art direction**, **After Effects** motion and a hands-on **AI video workflow**.'],
    nums: [['5', '+', 'years in design and motion'], ['20', '+', 'brands'], ['270', '+', 'published pieces'], ['1', 'M+', 'views on a single reel']],
    jobs: [
      { when: 'Jul 2026 – Present', place: 'Dokki, Giza, Egypt', role: 'Graphic Design Specialist', org: 'MB Engineering Group', now: 1, points: [
        'Introduce **video** across the group’s content, previously limited to social media posts, opening a new channel for its brands.',
        'Produce professional brand videos with **AI-generated footage** for shots that cannot be filmed, raising views by **25–30%**.',
        'Lead visual execution and **art direction** for multiple group companies, keeping each brand distinct and the group consistent.',
        'Build and maintain **brand identity** systems per company: templates, color and type rules for social, print and exhibition.',
        'Design integrated campaigns end to end: social and motion posts, catalogs, brochures, company profiles, presentations and exhibition assets.',
        'Partner with marketing leads across group companies to turn briefs into concepts and print-ready / digital deliverables on deadline.'] },
      { when: 'Jul 2026 – Present', place: 'Cairo, Egypt · Hybrid', role: 'Multimedia Specialist (Part-Time)', org: 'TRIORA Agency', now: 1, points: [
        'Create **motion graphics** in After Effects, video edits and social creatives for agency clients, true to each brand.',
        'Animate logo stings for the TRIORA brand (TRIORA Lens, TRIORA SignalDot) and edit the agency’s showreels.',
        'Provide project-based support during high-workload periods across several concurrent client accounts.'] },
      { when: 'Apr 2026 – Oct 2026', place: 'Remote', role: 'Visual Identity & Video Production Specialist (Freelance)', org: 'Dr. Mohamed Maghawry', points: [
        'Built the visual identity for a public figure’s nasheed and Islamic media projects: brand system, social templates and YouTube thumbnails.',
        'Ran a **high-volume reels** strategy mixing **AI-generated videos** with stock-footage edits; reels regularly reached **500K–1M views**, several passing **1M** on Instagram and Facebook.',
        'Helped the Facebook page reach **720K followers** through consistent **video production**.'] },
      { when: 'Nov 2025 – Jun 2026', place: 'New Cairo, Egypt', role: 'Multimedia Specialist', org: 'AN Marketing Agency', points: [
        'Created reels, motion posts, animated carousels and commercials for agency clients in real estate, F&B, beauty and education.',
        'Animated in After Effects, edited in Premiere Pro, designed in Photoshop and Illustrator for Facebook, Instagram, TikTok and LinkedIn.',
        'Worked with strategists and copywriters to turn campaign goals into on-brand visual storytelling.'] },
      { when: 'Jul 2025 – Oct 2026', place: 'Part-time, Remote', role: 'Visual & Multimedia Consultant', org: 'Foreign Trade Training Centre (FTTC)',
        also: { when: 'Aug 2025 – Nov 2025', place: 'Hybrid', role: 'Graphic Design Specialist', org: 'FTTC – Ministry of Investment & Foreign Trade' }, points: [
        'Designed advertising campaigns for professional training programs and visuals for external conferences.',
        'Increased social media engagement by **30%** through a redesigned content system.',
        'Advised on visual identity and communication materials for official programs, keeping branding consistent across platforms.'] },
      { when: 'Aug 2022 – Aug 2025', place: 'Remote', role: 'Motion Graphic Designer (Freelance)', org: 'Self-employed', points: [
        'Delivered **motion graphics** and video edits for brands and agencies on a project basis.'] }
    ],
    skills: [
      ['Creative', ['Art Direction', 'Brand Identity & Visual Systems', 'Motion Graphics', 'Video Production & Post-Production', 'Logo Animation', 'Social Media & Campaign Design', 'Print, Catalog & Exhibition Design']],
      ['AI Video Production', ['Text/image-to-video', 'Prompt engineering', 'AI camera moves', 'AI shots for unfilmable scenes', 'High-volume reels']],
      ['AI Tools', ['Google Flow / Veo', 'Kling', 'Higgsfield', 'Runway', 'ChatGPT', 'Claude', 'Gemini']],
      ['Software', ['Adobe After Effects', 'Premiere Pro', 'Photoshop', 'Illustrator', 'InDesign', 'DaVinci Resolve', 'Blender']],
      ['Workflow', ['Multi-brand Project Management', 'Cross-functional Collaboration', 'Trello', 'ClickUp', 'Slack']]
    ],
    edu: ['Bachelor’s Degree in Foreign Trade', 'Helwan University', '2019 – 2023'],
    langs: [['Arabic', 'Native'], ['English', 'Proficient in Reading & Listening']],
    see: 'See the certificate', id: 'Credential ID', portfolio: 'Portfolio'
  },
  ar: {
    name: 'عبد المنعم أشرف دياب', role: 'مصمم مالتي ميديا', fields: ['هوية بصرية', 'موشن جرافيك', 'إنتاج فيديو بالذكاء الاصطناعي'],
    download: 'حمّل الـ PDF', note: 'صفحة A4 واحدة، مناسبة لأنظمة التوظيف ATS',
    facts: { address: ['العنوان', '80 شارع طاهر غنيم، الشرابية، القاهرة، مصر'], born: ['تاريخ الميلاد', '2/7/2001'], phone: ['التليفون'], email: ['الإيميل'] },
    h: { profile: 'نبذة', work: 'الخبرة العملية', skills: 'المهارات', edu: 'التعليم', langs: 'اللغات', certs: 'الشهادات والاعتمادات', end: 'البورتفوليو والتواصل' },
    profile: '**مصمم مالتي ميديا** بخبرة **5+ سنين** في **الهوية البصرية** و**الموشن جرافيك** و**إنتاج الفيديو** لأكتر من **20 براند** في العقارات والضيافة والصحة والتجميل والطاقة المتجددة والأكل والمشروبات والتعليم.',
    more: ['دخّلت الفيديو في محتوى **MB Engineering Group**، واستخدمت **الفيديو بالذكاء الاصطناعي** لعمل مشاهد ماينفعش تتصور، ورفعت المشاهدات **25–30%**. وقدت استراتيجية ريلز بكميات كبيرة لشخصية عامة وصلت لـ **500K–1M+** مشاهدة للفيديو.',
      '**270+ قطعة منشورة** مبنية على **الإخراج الفني** وموشن **After Effects** و**شغل عملي بفيديو الذكاء الاصطناعي**.'],
    nums: [['5', '+', 'سنين في التصميم والموشن'], ['20', '+', 'براند'], ['270', '+', 'قطعة منشورة'], ['1', 'M+', 'مشاهدة لريل واحد']],
    jobs: [
      { when: 'يوليو 2026 – الآن', place: 'الدقي، الجيزة، مصر', role: 'أخصائي تصميم جرافيك', org: 'MB Engineering Group', now: 1, points: [
        'إدخال **الفيديو** في محتوى المجموعة بعد ما كان مقتصر على بوستات السوشيال، وفتح قناة جديدة لبرانداتها.',
        'إنتاج فيديوهات احترافية للبراندات بـ**لقطات مولّدة بالذكاء الاصطناعي** للمشاهد اللي ماينفعش تتصور، وده رفع المشاهدات **25–30%**.',
        'قيادة التنفيذ البصري و**الإخراج الفني** لأكتر من شركة في المجموعة، بحيث كل براند يفضل مميز والمجموعة كلها متناسقة.',
        'بناء أنظمة **هوية بصرية** لكل شركة ومتابعتها: تمبلتس وقواعد ألوان وخطوط للسوشيال والمطبوعات والمعارض.',
        'تصميم حملات متكاملة من الأول للآخر: بوستات ثابتة ومتحركة، كتالوجات، بروشورات، بروفايلات شركات، عروض تقديمية ومواد معارض.',
        'الشغل مع مسؤولي التسويق في شركات المجموعة لتحويل البريف لأفكار وتسليمات جاهزة للطباعة والديجيتال في ميعادها.'] },
      { when: 'يوليو 2026 – الآن', place: 'القاهرة، مصر · هجين', role: 'أخصائي مالتي ميديا (دوام جزئي)', org: 'TRIORA Agency', now: 1, points: [
        '**موشن جرافيك** على After Effects ومونتاج فيديو وتصميمات سوشيال لعملاء الوكالة، بروح كل براند.',
        'تحريك شعارات براند TRIORA (وهي TRIORA Lens و TRIORA SignalDot) ومونتاج الشوريلز بتاعة الوكالة.',
        'دعم بالمشروع في فترات ضغط الشغل على أكتر من عميل في نفس الوقت.'] },
      { when: 'أبريل 2026 – أكتوبر 2026', place: 'عن بُعد', role: 'أخصائي هوية بصرية وإنتاج فيديو (فريلانس)', org: 'Dr. Mohamed Maghawry', points: [
        'بناء الهوية البصرية لمشاريع الأناشيد والإعلام الإسلامي لشخصية عامة: نظام براند وتمبلتس سوشيال وصور مصغرة لـ YouTube.',
        'تنفيذ استراتيجية **ريلز بكميات كبيرة** بتمزج **فيديوهات الذكاء الاصطناعي** مع مونتاج لقطات ستوك؛ الريلز كانت بتوصل باستمرار لـ **500K–1M** مشاهدة، وعدد منها عدّى **1M** على Instagram و Facebook.',
        'المساعدة في وصول صفحة Facebook لـ **720K** متابع عن طريق **إنتاج فيديو** مستمر.'] },
      { when: 'نوفمبر 2025 – يونيو 2026', place: 'القاهرة الجديدة، مصر', role: 'أخصائي مالتي ميديا', org: 'AN Marketing Agency', points: [
        'ريلز وبوستات متحركة وكاروسيل متحرك وإعلانات لعملاء الوكالة في العقارات والأكل والمشروبات والتجميل والتعليم.',
        'تحريك على After Effects ومونتاج على Premiere Pro وتصميم على Photoshop و Illustrator لـ Facebook و Instagram و TikTok و LinkedIn.',
        'الشغل مع الاستراتيجيين وكتّاب المحتوى لتحويل أهداف الحملة لحكاية بصرية بروح البراند.'] },
      { when: 'يوليو 2025 – أكتوبر 2026', place: 'دوام جزئي، عن بُعد', role: 'استشاري بصري ومالتي ميديا', org: 'مركز تدريب التجارة الخارجية FTTC',
        also: { when: 'أغسطس 2025 – نوفمبر 2025', place: 'هجين', role: 'أخصائي تصميم جرافيك', org: 'FTTC، وزارة الاستثمار والتجارة الخارجية' }, points: [
        'تصميم حملات إعلانية لبرامج التدريب المهني وتصميمات للمؤتمرات الخارجية.',
        'رفع التفاعل على السوشيال ميديا **30%** بنظام محتوى متصمم من جديد.',
        'استشارات في الهوية البصرية ومواد التواصل للبرامج الرسمية، بحيث البراند يفضل متناسق على كل المنصات.'] },
      { when: 'أغسطس 2022 – أغسطس 2025', place: 'عن بُعد', role: 'مصمم موشن جرافيك (فريلانس)', org: 'عمل حر', points: [
        '**موشن جرافيك** ومونتاج فيديو لبراندات ووكالات بنظام المشروع.'] }
    ],
    skills: [
      ['إبداعي', ['إخراج فني', 'هوية بصرية وأنظمة بصرية', 'موشن جرافيك', 'إنتاج فيديو وما بعد الإنتاج', 'تحريك شعارات', 'تصميم سوشيال ميديا وحملات', 'مطبوعات وكتالوجات ومعارض']],
      ['إنتاج فيديو بالذكاء الاصطناعي', ['من النص والصورة لفيديو', 'كتابة البرومبت', 'حركات كاميرا بالذكاء الاصطناعي', 'لقطات لمشاهد ماينفعش تتصور', 'ريلز بكميات كبيرة']],
      ['أدوات الذكاء الاصطناعي', ['Google Flow / Veo', 'Kling', 'Higgsfield', 'Runway', 'ChatGPT', 'Claude', 'Gemini']],
      ['البرامج', ['Adobe After Effects', 'Premiere Pro', 'Photoshop', 'Illustrator', 'InDesign', 'DaVinci Resolve', 'Blender']],
      ['طريقة الشغل', ['إدارة مشاريع لأكتر من براند', 'تعاون بين الفرق', 'Trello', 'ClickUp', 'Slack']]
    ],
    edu: ['بكالوريوس تجارة خارجية', 'جامعة حلوان', '2019 – 2023'],
    langs: [['العربية', 'اللغة الأم'], ['الإنجليزية', 'إجادة في القراءة والاستماع']],
    see: 'شوف الشهادة', id: 'رقم الاعتماد', portfolio: 'البورتفوليو'
  },
  certs: [
    ['Google AI Professional Certificate (7 courses)', 'Google / Coursera', { en: 'May 2026', ar: 'مايو 2026' }, 'https://www.coursera.org/account/accomplishments/specialization/B100XBJG17K0'],
    ['AI for Marketing', 'almentor', { en: 'Sep 2025', ar: 'سبتمبر 2025' }, 'https://www.almentor.net/certificate/4g6mtv1rov', '4g6mtv1rov'],
    ['Fundamentals of Motion Graphics using After Effects', 'almentor', null, 'https://www.almentor.net/certificate/p82qcq7o6q'],
    ['Principles of Graphic Design', 'Yanfaa', null, 'https://docs.google.com/viewerng/viewer?url=https://yanfaa.s3.eu-west-1.amazonaws.com/certificates/06d94edf-9076-4d14-bc37-d569975a331a.pdf'],
    ['Digital Advertising: Managing Paid Campaigns', 'Edraak', null, 'https://drive.google.com/file/d/1wxL009SEwOZbhtCs7_5RFlWYo9EPTYfa/view'],
    ['Fundamentals of Digital Marketing', 'Banque Misr', null, null],
    ['Adaptive Leadership & Results-Based Management', 'almentor', null, 'https://www.almentor.net/certificate/pqrfq7o6q']
  ]
};
