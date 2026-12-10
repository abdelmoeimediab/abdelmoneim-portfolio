/*
  Site content (Phase 1, static). Edit this file to change text, numbers, clients and projects.
  Every visible string has an English and an Arabic version, so each language stays 100% separate.
  Brand / company names written in Latin letters are shown inside <bdi dir="ltr"> in Arabic mode.
*/
window.SITE = {
  person: {
    en: {
      name: ['Abdelmoneim', 'Diab'],            // short form, used in the header
      heroName: 'ABDEL MONEIM ASHRAF',
      // Typographic signature: letters in {braces} are set in the italic serif.
      heroNameSig: 'ABDEL M{O}NEIM ASHR{A}F',
      tagline: 'Ideas into visuals. Visuals into impact.',
      title: 'Multimedia & Visual Designer',
      portraitAlt: 'Portrait of Abdel Moneim Ashraf',
      // About copy: owner-approved, use verbatim. Each item is one paragraph (HTML allowed).
      about: [
        'I’m a Multimedia & Visual Designer passionate about turning ideas into meaningful visual experiences.',
        'With experience across corporate and creative agency environments, I work across graphic design, motion graphics, and multimedia production, combining creativity with strategic thinking to create visuals that communicate, connect, and leave an impact.',
        'My ambition is to grow beyond execution into creative direction, shaping ideas into strong visual identities and experiences.'
      ],
      lab: 'Visual & Motion Lab',
      // Education, from the owner's LinkedIn profile (newest first).
      education: [
        { school: 'Ain Shams University', degree: 'Professional Financial Accountant, Accounting', period: 'Jun 2023 – Aug 2023',
          note: 'Financial analysis and accounting principles, international trade and export/import regulations, supply chain and logistics management, business development and negotiation.' },
        { school: 'Helwan University, Cairo', degree: 'Bachelor’s degree in Foreign Trade', period: 'Jan 2019 – Aug 2023', note: '' }
      ]
    },
    ar: {
      name: ['عبد المنعم', 'دياب'],
      heroName: 'عبد المنعم أشرف',
      // Arabic letters can't be mixed across typefaces without breaking their joins, so the signature
      // here is a whole word set in a different colour.
      heroNameSig: 'عبد {المنعم} أشرف',
      tagline: 'أفكار بتتحول لصورة، وصورة بتسيب أثر.',
      title: 'مصمم مالتي ميديا وتصميم بصري',
      portraitAlt: 'صورة عبد المنعم أشرف',
      about: [
        'أنا عبد المنعم، <bdi dir="ltr">Graphic Designer</bdi> و <bdi dir="ltr">Multimedia Specialist</bdi>، بحب أحوّل الأفكار لحاجة تتشاف وتتفتكر.',
        'شغلي بيتنوع بين التصميم، الموشن جرافيك، وصناعة المحتوى البصري. بحب أجرب، أتعلم، وأدور دايمًا على طريقة مختلفة أقدم بيها الفكرة.',
        'بالنسبالي التصميم مش مجرد شكل حلو، هو فكرة وراها هدف وطريقة توصل بيها للناس. وطموحي إني أكبر في المجال، وأوصل لمرحلة أكون فيها صاحب الرؤية اللي بتبدأ منها الفكرة وبتكمل بيها.'
      ],
      lab: 'معمل بصري وموشن',
      education: [
        { school: 'جامعة عين شمس', degree: 'محاسب مالي محترف، محاسبة', period: 'يونيو 2023 – أغسطس 2023',
          note: 'التحليل المالي ومبادئ المحاسبة، التجارة الدولية ولوائح التصدير والاستيراد، إدارة سلاسل الإمداد واللوجستيات، تطوير الأعمال والتفاوض.' },
        { school: 'جامعة حلوان، القاهرة', degree: 'بكالوريوس التجارة الخارجية', period: 'يناير 2019 – أغسطس 2023', note: '' }
      ]
    }
  },


  /* Creative Circle (home): people Abdelmoneim works with. Display only, no links.
     image: a square head-and-shoulders cut-out (480px WebP, transparent), cropped from the owner's photos. roleAr may hold <bdi>. */
  circle: [
    { image: 'assets/circle/fady-maher.webp', nameEn: 'Fady Maher', nameAr: 'فادي ماهر', roleEn: 'Creative Director, Founder of TRIORA Agency', roleAr: 'المدير الإبداعي ومؤسس <bdi dir="ltr">TRIORA Agency</bdi>' },
    { image: 'assets/circle/salma-mamdouh.webp', nameEn: 'Salma Mamdouh', nameAr: 'سلمى ممدوح', roleEn: 'Senior Marketing Specialist', roleAr: 'أخصائية تسويق أولى' },
    { image: 'assets/circle/mohamed-salah.webp', nameEn: 'Mohamed Salah', nameAr: 'محمد صلاح', roleEn: 'Art Director at TRIORA Agency', roleAr: 'مدير فني في <bdi dir="ltr">TRIORA Agency</bdi>' },
    { image: 'assets/circle/doha-abdel-magead.webp', nameEn: 'Doha Abdel Magead', nameAr: 'ضحى عبد المجيد', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' },
    { image: 'assets/circle/tarek-bakr.webp', nameEn: 'Tarek Bakr', nameAr: 'طارق بكر', roleEn: 'Creative Lead & Senior Graphic Designer, MB Engineering Group', roleAr: 'القائد الإبداعي ومصمم جرافيك أول في <bdi dir="ltr">MB Engineering Group</bdi>' },
    { image: 'assets/circle/fatema-el-zhraa.webp', nameEn: 'Fatema El Zahraa', nameAr: 'فاطمة الزهراء', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' },
    { image: 'assets/circle/makarios-essam.webp', nameEn: 'Makarios Essam', nameAr: 'مكاريوس عصام', roleEn: 'Senior Marketing Specialist, Ministry of Investment and Foreign Trade', roleAr: 'أخصائي تسويق أول في وزارة الاستثمار والتجارة الخارجية' },
    { image: 'assets/circle/hager-mohamed.webp', nameEn: 'Hager Mohamed', nameAr: 'هاجر محمد', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' },
    { image: 'assets/circle/nour-tamer.webp', nameEn: 'Nour Tamer', nameAr: 'نور تامر', roleEn: 'Marketing Team Lead, MB Engineering Group', roleAr: 'قائد فريق التسويق في <bdi dir="ltr">MB Engineering Group</bdi>' },
    { image: 'assets/circle/habiba-abdalraheem.webp', nameEn: 'Habiba Abdalraheem', nameAr: 'حبيبة عبد الرحيم', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' },
    { image: 'assets/circle/ahmed-mo-said.webp', nameEn: 'Ahmed Mo. Said', nameAr: 'أحمد محمد سعيد', roleEn: 'Business Developer', roleAr: 'مطوّر أعمال' },
    { image: 'assets/circle/shahd-ahmed.webp', nameEn: 'Shahd Ahmed', nameAr: 'شهد أحمد', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' },
    { image: 'assets/circle/mohammed-gamal.webp', nameEn: 'Mohammed Gamal', nameAr: 'محمد جمال', roleEn: 'Operations Executive, Events & Activations', roleAr: 'مسؤول عمليات، الفعاليات والتفعيلات' },
    { image: 'assets/circle/heba.webp', nameEn: 'Heba', nameAr: 'هبه', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' },
    { image: 'assets/circle/menna-allah-mahmoud.webp', nameEn: 'Menna Allah Mahmoud', nameAr: 'منة الله محمود', roleEn: 'Junior Graphic Designer', roleAr: 'مصممة جرافيك جونيور' }
  ],

  /* Clients the owner works with right now (ids from `companies`). The About list counts these as "Current clients";
     "Clients" counts every company in `companies`, so adding a company (with or without its logo) updates both numbers. */
  /* Client groups: in the clients strip a group shows as its parent's logo; opening it unfolds every member
     (parent first) in a panel under the strip. Members other than the parent leave the strip. */
  groups: [
    { id: 'mb', parent: 'mb-engineering', members: ['mb-engineering', 'sha7en', 'mb-logistics', 'mb-industrial', 'mb-electrical', 'beta-electric', 'hd-hyundai-electric', 'matador'] }
  ],

  currentClients: ['maher-waleed', 'triora', 'dea', 'mb-engineering', 'sha7en', 'mb-logistics', 'mb-industrial', 'mb-electrical', 'beta-electric', 'hd-hyundai-electric', 'matador'],

  /* Clients & industries (home strip) and the full-screen company view (#/client/<id>). Owner-approved copy.
     logo: full-colour logo on transparency; logoMono: the same in one ink colour (clients strip). null = name as wordmark.
     nameAr / aboutAr may contain <bdi dir="ltr"> for Latin brand names (HTML allowed).
     roleEn / roleAr: Abdelmoneim's role for that client ('' shows "To be added").
     categories: [{ key, labelEn, labelAr, introEn, introAr, items: [project ids from `projects`] }], only what was produced. */
  companies: (function () {
    var MB_ROLE_EN = 'Visual design as Graphic Design Specialist at MB Engineering Group.';
    var MB_ROLE_AR = 'التصميم البصري كأخصائي تصميم جرافيك في مجموعة <bdi dir="ltr">MB Engineering Group</bdi>.';
    function logo(id) { return { logo: 'assets/logos/' + id + '.webp', logoMono: 'assets/logos/' + id + '-mono.webp' }; }
    function co(o, l) { if (l) { o.logo = l.logo; o.logoMono = l.logoMono; } else { o.logo = null; o.logoMono = null; } o.categories = o.categories || []; return o; }
    return [
      co({ id: 'maher-waleed', nameEn: 'Beauty Center Maher & Waleed', nameAr: 'بيوتي سنتر ماهر ووليد (<bdi dir="ltr">Maher &amp; Waleed</bdi>)', short: 'Maher & Waleed', tall: true,
        industryEn: 'Beauty Center: Skin & Hair Care', industryAr: 'مركز تجميل وعناية بالبشرة والشعر',
        aboutEn: 'A beauty center offering skin and hair treatments, from HydraFacial and OxyGeneo to Dermapen.',
        aboutAr: 'مركز تجميل بيقدّم جلسات العناية بالبشرة والشعر، من <bdi dir="ltr">HydraFacial</bdi> و <bdi dir="ltr">OxyGeneo</bdi> لحد <bdi dir="ltr">Dermapen</bdi>.',
        roleEn: 'Editing and motion graphics for the center’s reels, through Triora Agency.', roleAr: 'مونتاج وموشن جرافيك لريلز المركز، عن طريق <bdi dir="ltr">Triora Agency</bdi>.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '',
            items: ['mw-reel-01', 'mw-reel-02', 'mw-reel-03', 'mw-reel-04', 'mw-reel-05', 'mw-reel-06', 'mw-reel-07', 'mw-reel-08', 'mw-reel-09', 'mw-reel-10'] }
        ] }, logo('maher-waleed')),
      co({ id: 'dea', nameEn: 'DÉA Pharmaceutical Skincare', nameAr: 'ديا للعناية بالبشرة (<bdi dir="ltr">DÉA Pharmaceutical Skincare</bdi>)', short: 'DÉA',
        industryEn: 'Pharmaceutical Skincare', industryAr: 'عناية دوائية بالبشرة',
        aboutEn: 'An Egyptian skincare brand founded by a pharmacist: considered care for the routines you keep.',
        aboutAr: 'علامة مصرية للعناية بالبشرة أسستها صيدلانية: عناية مدروسة للروتين اللي بتحافظي عليه.',
        roleEn: 'Brand identity: logo system, colour, typography, photography direction and social templates, through Triora Agency.',
        roleAr: 'الهوية البصرية: نظام اللوجو والألوان والخطوط واتجاه التصوير وتمبلتس السوشيال، عن طريق <bdi dir="ltr">Triora Agency</bdi>.',
        categories: [{ key: 'identity', labelEn: 'Brand identity', labelAr: 'الهوية البصرية', introEn: '', introAr: '', items: ['dea-identity'] }] }, logo('dea')),
      co({ id: 'refit-clinic', nameEn: 'ReFit Clinic', nameAr: 'عيادة ريفت (<bdi dir="ltr">ReFit Clinic</bdi>)', short: 'ReFit Clinic',
        industryEn: 'Physical Therapy & Rehabilitation', industryAr: 'علاج طبيعي وتأهيل',
        aboutEn: 'A physical therapy and rehabilitation clinic.',
        aboutAr: 'عيادة علاج طبيعي وتأهيل.',
        roleEn: 'Editing and motion graphics for the clinic’s reels, through Triora Agency.', roleAr: 'مونتاج وموشن جرافيك لريلز العيادة، عن طريق <bdi dir="ltr">Triora Agency</bdi>.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '',
            items: ['refit-reel-01', 'refit-reel-02', 'refit-reel-03', 'refit-reel-04', 'refit-reel-05', 'refit-reel-06', 'refit-reel-07', 'refit-reel-08', 'refit-reel-09', 'refit-reel-10', 'refit-reel-11', 'refit-reel-12', 'refit-reel-13', 'refit-reel-14', 'refit-reel-15', 'refit-reel-16', 'refit-reel-17', 'refit-reel-18', 'refit-reel-19', 'refit-reel-20'] }
        ] }, logo('refit-clinic')),
      co({ id: 'mb-engineering', nameEn: 'MB Engineering Group', nameAr: 'مجموعة إم بي للهندسة (<bdi dir="ltr">MB Engineering Group</bdi>)',
        industryEn: 'Engineering, Industrial & Electrical Holding Group', industryAr: 'مجموعة هندسية وصناعية وكهربائية',
        aboutEn: 'Founded in 1981 and listed on the Egyptian Exchange, MB Engineering Group is a leading Egyptian industrial and engineering group operating across electrical manufacturing, distribution, logistics, and EV charging, serving Egypt and over 20 export markets.',
        aboutAr: 'مجموعة هندسية وصناعية مصرية رائدة تأسست عام 1981 ومدرجة في البورصة المصرية، تعمل في تصنيع وتوزيع الأنظمة الكهربائية واللوجستيات وشحن السيارات الكهربائية، وتخدم السوق المصري وأكثر من 20 سوقاً تصديرياً.',
        roleEn: 'Graphic Design Specialist: visual design execution for the group’s subsidiaries and brands.', roleAr: 'أخصائي تصميم جرافيك: التنفيذ البصري لشركات المجموعة وعلاماتها التجارية.' }, logo('mb-engineering')),
      co({ id: 'sha7en', nameEn: 'Sha7en EV Solutions', nameAr: 'شاحن لحلول المركبات الكهربائية (<bdi dir="ltr">Sha7en EV Solutions</bdi>)',
        industryEn: 'EV Charging Infrastructure & E-Mobility', industryAr: 'البنية التحتية لشحن السيارات الكهربائية',
        aboutEn: 'The electric mobility arm of MB Engineering Group, operating one of Egypt’s largest EV charging networks with 270+ charging points across 14 governorates, alongside charger supply, installation, and digital out-of-home (DOOH) advertising.',
        aboutAr: 'ذراع التنقل الكهربائي لمجموعة <bdi dir="ltr">MB</bdi> للهندسة، وتدير واحدة من أكبر شبكات شحن السيارات الكهربائية في مصر بأكثر من 270 نقطة شحن في 14 محافظة، بجانب توريد وتركيب الشواحن وإعلانات الشاشات الرقمية.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('sha7en')),
      co({ id: 'mb-logistics', nameEn: 'MB Logistics', nameAr: 'إم بي للخدمات اللوجستية (<bdi dir="ltr">MB Logistics</bdi>)',
        industryEn: 'Third-Party Logistics (3PL) & Supply Chain', industryAr: 'الخدمات اللوجستية وسلاسل الإمداد',
        aboutEn: 'Established in 2017, MB Logistics delivers end-to-end warehousing, order fulfillment, and nationwide distribution across Cairo, the Delta, and Upper Egypt through 3 distribution centers and a 50+ vehicle fleet.',
        aboutAr: 'تأسست عام 2017 وتقدم حلولاً متكاملة للتخزين وتجهيز الطلبات والتوزيع على مستوى الجمهورية عبر 3 مراكز توزيع وأسطول يزيد عن 50 مركبة لخدمة التجارة الإلكترونية والشركات.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('mb-logistics')),
      co({ id: 'mb-industrial', nameEn: 'MB Industrial (MBI)', nameAr: 'إم بي للصناعة (<bdi dir="ltr">MB Industrial</bdi>)',
        industryEn: 'Electrical Equipment & Switchgear Manufacturing', industryAr: 'تصنيع المعدات واللوحات الكهربائية',
        aboutEn: 'The manufacturing arm of MB Engineering Group, producing low-voltage switchgear, distribution boards, enclosures, and EV charging hardware, and serving as Egypt’s exclusive licensed panel builder for France’s Hager.',
        aboutAr: 'الذراع الصناعي لمجموعة <bdi dir="ltr">MB</bdi> للهندسة، وتتخصص في تصنيع لوحات الجهد المنخفض والمفاتيح الكهربائية وشواحن السيارات الكهربائية، وتُعد المصنّع الحصري المعتمد لشركة <bdi dir="ltr">Hager</bdi> الفرنسية في مصر.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('mb-industrial')),
      co({ id: 'mb-electrical', nameEn: 'MB Electrical Systems', nameAr: 'إم بي للأنظمة الكهربائية (<bdi dir="ltr">MB Electrical Systems</bdi>)',
        industryEn: 'Electrical Trading & Commercial Distribution', industryAr: 'تجارة وتوزيع الأنظمة الكهربائية',
        aboutEn: 'The commercial trading and distribution arm of MB Engineering Group, representing global electrical brands in Egypt with over 1,000 certified SKUs serving contractors and commercial projects nationwide.',
        aboutAr: 'ذراع التجارة والتوزيع بالمجموعة، وتمثل كبرى العلامات الكهربائية العالمية في السوق المصري بكتالوج يتجاوز 1,000 منتج معتمد لخدمة المقاولين والمشروعات التجارية.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('mb-electrical')),
      co({ id: 'beta-electric', nameEn: 'Beta Electric / BETA Cables', nameAr: 'بيتا إلكتريك وكابلات بيتا (<bdi dir="ltr">Beta Electric</bdi>)',
        industryEn: 'Electrical Cables & Low-Voltage Products', industryAr: 'تصنيع الكابلات والمنتجات الكهربائية',
        aboutEn: 'MB Engineering Group’s dedicated low-voltage product brand and cable-manufacturing subsidiary producing building wires, power cables, and control cables with a 5,000-ton annual capacity compliant with international IEC and BS standards.',
        aboutAr: 'العلامة التجارية للمنتجات الكهربائية منخفضة الجهد ومصنع كابلات <bdi dir="ltr">BETA</bdi> التابع للمجموعة، المتخصص في إنتاج أسلاك المباني وكابلات القوى والتحكم بطاقة إنتاجية 5,000 طن سنوياً وفق المعايير الدولية.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('beta-electric')),
      co({ id: 'hd-hyundai-electric', nameEn: 'HD Hyundai Electric', nameAr: 'إتش دي هيونداي إلكتريك (<bdi dir="ltr">HD Hyundai Electric</bdi>)',
        industryEn: 'Power Equipment & Electrical Systems', industryAr: 'معدات القوى والأنظمة الكهربائية',
        aboutEn: 'The South Korean power-equipment maker of the HD Hyundai group, producing transformers, switchgear and rotating machines for utilities and industry worldwide.',
        aboutAr: 'شركة كورية جنوبية تابعة لمجموعة <bdi dir="ltr">HD Hyundai</bdi>، تصنّع المحولات ولوحات التوزيع والماكينات الدوارة لشركات الكهرباء والمصانع حول العالم.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('hd-hyundai-electric')),
      co({ id: 'matador', nameEn: 'E-Matador', nameAr: 'إي ماتادور (<bdi dir="ltr">E-Matador</bdi>)',
        industryEn: 'Electrical Products Marketplace', industryAr: 'منصة بيع المنتجات الكهربائية',
        aboutEn: 'An Egyptian online marketplace for the electrical industry, founded in 2022 in Dokki, Giza, where buyers and sellers trade electrical products with fast delivery and flexible payment options.',
        aboutAr: 'منصة مصرية للبيع والشراء أونلاين في قطاع الكهرباء، تأسست عام 2022 في الدقي بالجيزة، بتجمع البائعين والمشترين للمنتجات الكهربائية مع توصيل سريع وطرق دفع مرنة.',
        roleEn: MB_ROLE_EN, roleAr: MB_ROLE_AR }, logo('matador')),
      co({ id: 'ag-developers', nameEn: 'AG Developments', nameAr: 'إيه جي للتطوير العقاري (<bdi dir="ltr">AG Developments</bdi>)',
        industryEn: 'Real Estate Development', industryAr: 'التطوير العقاري',
        aboutEn: 'An Egyptian real estate developer with over 15 years of market experience, specializing in commercial, administrative, and medical mall developments in El Shorouk City including Castle Mall, Capital Mall, and East Plaza Mall.',
        aboutAr: 'شركة تطوير عقاري مصرية بخبرة تتجاوز 15 عاماً في السوق، متخصصة في تطوير المولات التجارية والإدارية والطبية في مدينة الشروق ومن أبرز مشروعاتها <bdi dir="ltr">Castle Mall</bdi> و <bdi dir="ltr">Capital Mall</bdi> و <bdi dir="ltr">East Plaza Mall</bdi>.',
        roleEn: 'Video editing and motion graphics for launch and project reels.', roleAr: 'مونتاج وموشن جرافيك لريلز الإطلاق والمشاريع.',
        categories: [
          { key: 'videos', labelEn: 'Videos', labelAr: 'فيديوهات', introEn: '', introAr: '',
            items: ['ag-reel-01', 'ag-reel-02', 'ag-reel-03', 'ag-reel-04', 'ag-reel-05', 'ag-reel-06', 'ag-reel-07', 'ag-reel-08', 'ag-reel-09', 'ag-reel-10',
                    'ag-reel-11', 'ag-reel-12', 'ag-reel-13', 'ag-reel-14', 'ag-reel-15', 'ag-reel-16', 'ag-reel-17', 'ag-reel-18', 'ag-reel-19'] }
        ] }, logo('ag-developers')),
      co({ id: 'owl-properties', nameEn: 'OWL Properties', nameAr: 'أول بروبرتيز (<bdi dir="ltr">OWL Properties</bdi>)',
        industryEn: 'Real Estate Brokerage & Consultancy', industryAr: 'التسويق والاستشارات العقارية',
        aboutEn: 'A New Cairo-based real estate brokerage and advisory platform helping buyers compare projects, compounds, and payment plans across New Cairo, North Coast, Ain Sokhna, New Capital, and Sheikh Zayed.',
        aboutAr: 'شركة استشارات وتسويق عقاري في القاهرة الجديدة تساعد العملاء على مقارنة المشروعات والكمبوندات وخطط السداد في القاهرة الجديدة والساحل الشمالي والعين السخنة والعاصمة الإدارية والشيخ زايد.',
        roleEn: '', roleAr: '',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['owl-reel-01', 'owl-reel-02', 'owl-reel-03', 'owl-reel-04', 'owl-reel-05', 'owl-reel-06', 'owl-reel-07', 'owl-reel-08', 'owl-reel-09', 'owl-reel-10', 'owl-reel-11', 'owl-reel-12', 'owl-reel-13', 'owl-reel-14', 'owl-reel-15', 'owl-reel-16', 'owl-reel-17', 'owl-reel-18', 'owl-reel-19', 'owl-reel-20', 'owl-reel-21', 'owl-reel-22'] }
        ] }, logo('owl-properties')),
      co({ id: 'sky-hub', nameEn: 'Sky Hub El Galala', nameAr: 'سكاي هاب الجلالة (<bdi dir="ltr">Sky Hub El Galala</bdi>)', short: 'Sky Hub', tall: true,
        industryEn: 'Hospitality & Leisure Destination', industryAr: 'وجهة سياحية وترفيهية',
        aboutEn: 'A leisure and hospitality destination on the Galala Plateau in Ain Sokhna, with pools, dining and stays overlooking the Red Sea.',
        aboutAr: 'وجهة سياحية وترفيهية على هضبة الجلالة بالعين السخنة، فيها حمامات سباحة ومطاعم وإقامة بإطلالة على البحر الأحمر.',
        roleEn: 'Reels, travel stories and motion posts.', roleAr: 'ريلز وستوريز سفر وبوستات متحركة.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['skyhub-reel-01', 'skyhub-reel-02', 'skyhub-reel-03', 'skyhub-reel-04', 'skyhub-reel-05'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['skyhub-post-01', 'skyhub-mpost-01'] }
        ] }, logo('sky-hub')),
      co({ id: 'whwm', short: 'WHWM', tall: true, nameEn: 'World Hotel World Management (WHWM)', nameAr: 'وورلد هوتيل وورلد مانجمنت (<bdi dir="ltr">WHWM</bdi>)',
        industryEn: 'Hospitality & Facility Management', industryAr: 'إدارة الفنادق والضيافة والمنشآت',
        aboutEn: 'A French-Egyptian hospitality and facility management company based at Grand Square Mall in Cairo, specializing in operating and managing hotels, resorts, commercial buildings, and residential destinations to French hospitality standards.',
        aboutAr: 'شركة مصرية فرنسية لإدارة الفنادق والمنشآت مقرها <bdi dir="ltr">Grand Square Mall</bdi>، متخصصة في تشغيل وإدارة الفنادق والمنتجعات والمباني التجارية والسكنية وفق معايير الضيافة الفرنسية.',
        roleEn: 'Editing and motion graphics for the company’s videos and brand films.', roleAr: 'مونتاج وموشن جرافيك لفيديوهات الشركة وأفلامها.',
        categories: [
          { key: 'videos', labelEn: 'Videos', labelAr: 'فيديوهات', introEn: '', introAr: '', items: ['whwm-video-01', 'whwm-video-02', 'whwm-video-03', 'whwm-video-04', 'whwm-video-05', 'whwm-video-06', 'whwm-video-07', 'whwm-video-08', 'whwm-video-09', 'whwm-video-10', 'whwm-video-11', 'whwm-video-12', 'whwm-video-13', 'whwm-video-14', 'whwm-video-15', 'whwm-video-16', 'whwm-video-17', 'whwm-video-18', 'whwm-video-19', 'whwm-video-20', 'whwm-video-21', 'whwm-video-22'] },
          { key: 'commercials', labelEn: 'Brand films', labelAr: 'أفلام للعلامة', introEn: '', introAr: '', items: ['whwm-film-01', 'whwm-film-02'] }
        ] }, logo('whwm')),
      co({ id: 'essec-solar', nameEn: 'ESSEC Solar Engineering', nameAr: 'إيسيك للطاقة الشمسية (<bdi dir="ltr">ESSEC Solar</bdi>)',
        industryEn: 'Renewable Energy & Solar Engineering', industryAr: 'الطاقة المتجددة وهندسة الطاقة الشمسية',
        aboutEn: 'An Egyptian solar energy engineering firm delivering end-to-end design, installation, and maintenance for grid-tied and off-grid solar plants, solar irrigation pumps, solar water heating, desalination, and backup UPS systems.',
        aboutAr: 'شركة مصرية متخصصة في هندسة وحلول الطاقة الشمسية، تقدم خدمات التصميم والتركيب والصيانة لمحطات الطاقة الشمسية وطلمبات الري بالطاقة الشمسية وسخانات المياه الشمسية وأنظمة التحلية والطاقة الاحتياطية.',
        roleEn: '', roleAr: '',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['essec-reel-01', 'essec-reel-02', 'essec-reel-03', 'essec-reel-04', 'essec-reel-05', 'essec-reel-06', 'essec-reel-07', 'essec-reel-08', 'essec-reel-09', 'essec-reel-10', 'essec-reel-11', 'essec-reel-12', 'essec-reel-13', 'essec-reel-14', 'essec-reel-15', 'essec-reel-16', 'essec-reel-17', 'essec-reel-18', 'essec-reel-19', 'essec-reel-20', 'essec-reel-21', 'essec-reel-22', 'essec-reel-23', 'essec-reel-24', 'essec-reel-25', 'essec-reel-26', 'essec-reel-27', 'essec-reel-28', 'essec-reel-29', 'essec-reel-30', 'essec-reel-31', 'essec-reel-32', 'essec-reel-33', 'essec-reel-34', 'essec-reel-35', 'essec-reel-36', 'essec-reel-37', 'essec-reel-38', 'essec-reel-39', 'essec-reel-40', 'essec-reel-41', 'essec-reel-42'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['essec-gif-01'] },
          { key: 'commercials', labelEn: 'Videos', labelAr: 'فيديوهات', introEn: '', introAr: '', items: ['essec-video-01'] }
        ] }, logo('essec-solar')),
      co({ id: 'rentex', nameEn: 'Rentex', nameAr: 'رنتكس لتأجير السيارات (<bdi dir="ltr">Rentex</bdi>)',
        industryEn: 'Car Rental & Corporate Fleet Services', industryAr: 'تأجير السيارات وخدمات الأساطيل',
        aboutEn: 'Founded in 2015 in 6th of October City, Rentex is an Egyptian car rental company providing daily, monthly, and corporate vehicle rentals with or without a driver across Greater Cairo and Giza branches.',
        aboutAr: 'شركة مصرية لتأجير السيارات تأسست عام 2015 في 6 أكتوبر، تقدم خدمات التأجير اليومي والشهري وتأجير أساطيل الشركات بسائق أو بدون عبر فروعها في القاهرة الكبرى والجيزة.',
        roleEn: 'Reels, motion posts, brand films and the logo animation.', roleAr: 'ريلز وبوستات متحركة وأفلام للعلامة واللوجو أنيميشن.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['rentex-reel-01', 'rentex-reel-02', 'rentex-reel-03', 'rentex-reel-04', 'rentex-reel-05', 'rentex-reel-06', 'rentex-reel-07', 'rentex-reel-08', 'rentex-reel-09', 'rentex-reel-10', 'rentex-reel-11', 'rentex-reel-12', 'rentex-reel-13', 'rentex-reel-14', 'rentex-reel-15', 'rentex-reel-16', 'rentex-reel-17', 'rentex-reel-18'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['rentex-post-01', 'rentex-post-02', 'rentex-gif-01', 'rentex-square-01', 'rentex-design-01'] },
          { key: 'commercials', labelEn: 'Videos', labelAr: 'فيديوهات', introEn: '', introAr: '', items: ['rentex-video-01', 'rentex-video-02'] },
          { key: 'logo', labelEn: 'Logo animation', labelAr: 'لوجو أنيميشن', introEn: '', introAr: '', items: ['rentex-logo-01'] }
        ] }, logo('rentex')),
      co({ id: 'an-marketing', nameEn: 'AN Marketing Agency', nameAr: 'إيه إن للتسويق الرقمي (<bdi dir="ltr">AN Marketing Agency</bdi>)',
        industryEn: 'Digital Marketing & Branding Agency', industryAr: 'وكالة تسويق رقمي وبراندنج',
        aboutEn: 'A New Cairo-based full-service digital marketing and branding agency founded in 2020, specializing in social media campaigns, brand identity, content production, and strategy across real estate, healthcare, and media sectors.',
        aboutAr: 'وكالة تسويق رقمي وبراندنج متكاملة تأسست عام 2020 في القاهرة الجديدة، متخصصة في حملات السوشيال ميديا والهوية البصرية وصناعة المحتوى لقطاعات العقارات والرعاية الصحية والإعلام.',
        roleEn: 'Multimedia Specialist: reels, motion graphics and ad designs for digital campaigns.', roleAr: 'أخصائي مالتي ميديا: ريلز وموشن جرافيك وتصميمات إعلانية للحملات الرقمية.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['an-reel-01', 'an-reel-02', 'an-reel-03', 'an-reel-04', 'an-reel-05', 'an-reel-06', 'an-reel-07', 'an-reel-08', 'an-reel-09', 'an-reel-10', 'an-reel-11', 'an-reel-12', 'an-reel-13', 'an-reel-14', 'an-reel-15', 'an-reel-16', 'an-reel-17', 'an-reel-18', 'an-reel-19', 'an-reel-20'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['an-carousel-01', 'an-carousel-02', 'an-post-01', 'an-post-02', 'an-post-03', 'an-design-01'] },
          { key: 'commercials', labelEn: 'Videos', labelAr: 'فيديوهات', introEn: '', introAr: '', items: ['an-video-01', 'an-video-02', 'an-video-03', 'an-video-04', 'an-video-05'] }
        ] }),
      co({ id: 'triora', nameEn: 'Triora Agency', nameAr: 'تريورا إيجنسي (<bdi dir="ltr">Triora Agency</bdi>)',
        industryEn: 'Creative & Marketing Agency', industryAr: 'وكالة إبداعية وتسويقية',
        aboutEn: 'A strategy-first creative and marketing agency based in 6th of October City, partnering with brands on social media management, content strategy, video production, brand photography, and graphic design.',
        aboutAr: 'وكالة إبداعية وتسويقية في مدينة 6 أكتوبر تعتمد منهجية استراتيجية في إدارة السوشيال ميديا وصناعة المحتوى وإنتاج الفيديو والتصوير الإعلاني والتصميم الجرافيكي.',
        roleEn: 'Multimedia Specialist (part-time): the agency’s own visual identity and motion campaigns.', roleAr: 'أخصائي مالتي ميديا (دوام جزئي): الهوية البصرية للوكالة نفسها وحملات الموشن.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['triora-reel-01', 'triora-reel-02', 'triora-reel-03'] },
          { key: 'logo', labelEn: 'Logo animation', labelAr: 'لوجو أنيميشن', introEn: '', introAr: '', items: ['triora-logo-01', 'triora-logo-02'] }
        ] }, logo('triora')),
      co({ id: 'kosharista', nameEn: 'Kosharista', nameAr: 'كشريستا (<bdi dir="ltr">Kosharista</bdi>)',
        industryEn: 'Food & Beverage — Egyptian Restaurant', industryAr: 'مطاعم ومأكولات مصرية',
        aboutEn: 'A modern Egyptian koshary restaurant located in Champs Elysees Mall in the New Administrative Capital, serving signature koshary portions for dine-in, plaza seating, and delivery.',
        aboutAr: 'مطعم كشري مصري عصري يقع في مول شانزليزيه بالعاصمة الإدارية الجديدة، يقدم الكشري المصري بأحجام متنوعة مع خدمة الصالة والجلسات الخارجية والتوصيل.',
        roleEn: 'Reels and motion posts.', roleAr: 'ريلز وبوستات متحركة.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['kosh-reel-01', 'kosh-reel-02', 'kosh-reel-03', 'kosh-reel-04', 'kosh-reel-05'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['kosh-post-01', 'kosh-square-01', 'kosh-square-02', 'kosh-square-03'] }
        ] }, logo('kosharista')),
      co({ id: 'lafah-w-lazah', nameEn: 'Lafah w Lazah', nameAr: 'لفة ولذة (<bdi dir="ltr">Lafah w Lazah</bdi>)',
        industryEn: 'Food & Beverage — Fast-Casual Street Food', industryAr: 'مطاعم ومأكولات سريعة',
        aboutEn: 'An Egyptian fast-casual restaurant at Champs Elysees Mall in the New Administrative Capital, specializing in freshly pan-cooked spiced meat and signature Egyptian street-food sandwiches.',
        aboutAr: 'مطعم مأكولات سريعة مصرية في مول شانزليزيه بالعاصمة الإدارية الجديدة، متخصص في الساندوتشات المصرية الطازجة والمطبوخة على الجريل بخلطات وصوصات مميزة.',
        roleEn: 'Reels, motion posts and animated posts.', roleAr: 'ريلز وبوستات متحركة وبوستات جيف.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['lafah-reel-01', 'lafah-reel-02', 'lafah-reel-03', 'lafah-reel-04', 'lafah-reel-05'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['lafah-post-01', 'lafah-post-02', 'lafah-gif-01', 'lafah-square-01', 'lafah-square-02', 'lafah-design-01'] }
        ] }, logo('lafah-w-lazah')),
      co({ id: 'planet-of-skills', nameEn: 'Planet of Skills Academy (PSA)', nameAr: 'أكاديمية كوكب المهارات (<bdi dir="ltr">PSA</bdi>)', short: 'PSA', tall: true,
        industryEn: 'Skills Training & Education', industryAr: 'التدريب وتنمية المهارات',
        aboutEn: 'A training academy teaching practical, job-ready skills, such as Excel and data tools, through short explainer videos and courses.',
        aboutAr: 'أكاديمية تدريب بتعلّم مهارات عملية لسوق الشغل، زي <bdi dir="ltr">Excel</bdi> وأدوات البيانات، من خلال فيديوهات شرح قصيرة وكورسات.',
        roleEn: 'Editing and motion graphics for explainer reels.', roleAr: 'مونتاج وموشن جرافيك لريلز الشرح.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['psa-reel-01', 'psa-reel-02', 'psa-reel-03', 'psa-reel-04', 'psa-reel-05'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['psa-gif-01'] }
        ] }, logo('planet-of-skills')),
      co({ id: 'bany', nameEn: 'Bany Real Estate Development', nameAr: 'باني للتطوير العقاري والإنشاء',
        industryEn: 'Real Estate Development & Construction', industryAr: 'التطوير العقاري والإنشاء',
        aboutEn: 'An Egyptian real estate development and construction company building mixed-use commercial projects with retail, dining and offices, sold on long installment plans.',
        aboutAr: 'شركة مصرية للتطوير العقاري والإنشاء، بتبني مشروعات تجارية متعددة الاستخدامات فيها محلات ومطاعم ومكاتب، بأنظمة تقسيط طويلة.',
        roleEn: 'Reels, 3D project films, social media designs and the logo animation.', roleAr: 'ريلز وأفلام ثري دي للمشروعات وتصميمات سوشيال ميديا واللوجو أنيميشن.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['bany-reel-01', 'bany-reel-02', 'bany-reel-03', 'bany-reel-04', 'bany-reel-05', 'bany-reel-06', 'bany-reel-07', 'bany-reel-08', 'bany-reel-09'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['bany-design-01', 'bany-square-01', 'bany-square-02'] },
          { key: 'commercials', labelEn: 'Videos', labelAr: 'فيديوهات', introEn: '', introAr: '', items: ['bany-video-01', 'bany-video-02'] },
          { key: 'logo', labelEn: 'Logo animation', labelAr: 'لوجو أنيميشن', introEn: '', introAr: '', items: ['bany-logo-01'] }
        ] }, logo('bany')),
      co({ id: 'glorivia', nameEn: 'Glorivia', nameAr: 'جلوريفيا (<bdi dir="ltr">Glorivia</bdi>)',
        industryEn: 'Skincare Products', industryAr: 'منتجات العناية بالبشرة',
        aboutEn: 'A skincare brand making serums and daily care products built around ingredients such as centella.',
        aboutAr: 'علامة للعناية بالبشرة بتقدّم سيرومات ومنتجات عناية يومية بمكونات زي السنتيلا.',
        roleEn: 'Product reels: editing and motion graphics.', roleAr: 'ريلز المنتجات: مونتاج وموشن جرافيك.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['glorivia-reel-01', 'glorivia-reel-02', 'glorivia-reel-03', 'glorivia-reel-04', 'glorivia-reel-05', 'glorivia-reel-06', 'glorivia-reel-07', 'glorivia-reel-08', 'glorivia-reel-09'] }
        ] }, logo('glorivia')),
      co({ id: 'yora', nameEn: 'Yora Natural Beauty', nameAr: 'يورا للمنتجات الطبيعية (<bdi dir="ltr">Yora</bdi>)', short: 'Yora', tall: true,
        industryEn: 'Natural Beauty & Skincare Products', industryAr: 'منتجات تجميل وعناية طبيعية',
        aboutEn: 'A brand of natural beauty and skincare products.',
        aboutAr: 'علامة لمنتجات التجميل والعناية الطبيعية بالبشرة.',
        roleEn: 'Reels and motion posts.', roleAr: 'ريلز وبوستات متحركة.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['yora-reel-01', 'yora-reel-02', 'yora-reel-03', 'yora-reel-04', 'yora-reel-05', 'yora-reel-06', 'yora-reel-07'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['yora-post-01'] }
        ] }, logo('yora')),
      co({ id: 'jal', nameEn: 'JAL Skin & Aesthetic Clinic', nameAr: 'عيادة جال للجلدية والتجميل (<bdi dir="ltr">JAL</bdi>)', short: 'JAL', tall: true,
        industryEn: 'Dermatology & Aesthetic Clinic', industryAr: 'عيادة جلدية وتجميل',
        aboutEn: 'A skin and aesthetic clinic led by Dr. Aya Fahim, offering dermatology, skincare and cosmetic treatments.',
        aboutAr: 'عيادة جلدية وتجميل بإشراف دكتورة آية فهيم، بتقدّم علاج البشرة وجلسات العناية والتجميل.',
        roleEn: 'Reels: editing and motion graphics.', roleAr: 'ريلز: مونتاج وموشن جرافيك.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['jal-reel-01', 'jal-reel-02'] }
        ] }, logo('jal')),
      co({ id: 'omouma', nameEn: 'Omouma Bela Qalaq', nameAr: 'أمومة بلا قلق',
        industryEn: 'Motherhood & Family Health Content', industryAr: 'محتوى توعوي للأمومة وصحة الأسرة',
        aboutEn: 'A motherhood awareness platform by Dr. Lamia Mohamed, sharing practical advice on pregnancy, babies and family life. The name means “motherhood without worry”.',
        aboutAr: 'منصة توعية للأمهات من دكتورة لمياء محمد، بتقدّم نصايح عملية عن الحمل والأطفال والحياة الأسرية.',
        roleEn: 'Reels and motion posts.', roleAr: 'ريلز وبوستات متحركة.',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['omouma-reel-01', 'omouma-reel-02', 'omouma-reel-03', 'omouma-reel-04'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['omouma-post-01'] }
        ] }, logo('omouma')),
      co({ id: 'maghawry', nameEn: 'Dr. Mohamed Maghawry', nameAr: 'د. محمد مغاوري',
        industryEn: 'Public Figure — Islamic Vocalist & Content Creator', industryAr: 'شخصية عامة — منشد أزهري وصانع محتوى',
        aboutEn: 'A prominent Egyptian Al-Azhar-affiliated Islamic vocalist (Munshid), Quran reciter, and dentist with a combined audience exceeding 600K+ followers on Facebook and 140K+ subscribers on YouTube, known for nasheeds and cultural anthems.',
        aboutAr: 'منشد أزهري ومبتهل وقارئ للقرآن الكريم وطبيب أسنان مصري شهير، يتابعه أكثر من 600 ألف متابع على فيسبوك و144 ألف مشترك على يوتيوب، ويشتهر بالأناشيد الدينية والمناسبات الرمضانية والجامعية.',
        roleEn: 'Visual identity, social design, YouTube thumbnails and AI-assisted video.', roleAr: 'الهوية البصرية وتصميمات السوشيال وصور يوتيوب المصغّرة وفيديو بمساعدة الذكاء الاصطناعي.' })
    ];
  })(),

  /* Licenses & certifications (Experience page, linked from the About info list on Home).
     Checked against the owner's LinkedIn (Nov 2026) plus the links he sent. domain: used for the issuer logo.
     url: credential link (null = none yet; a Google Drive link to the PDF works too). courses: sub-certificates. */
  certifications: [
    { id: 'google-ai', title: 'Google AI', issuer: 'Google', via: 'Coursera', domain: 'google.com',
      date: { en: 'May 2026', ar: 'مايو 2026' }, credentialId: 'B100XBJG17K0',
      url: 'https://www.coursera.org/account/accomplishments/specialization/B100XBJG17K0',
      courses: [
        { title: 'AI Fundamentals', url: null },
        { title: 'AI for Brainstorming and Planning', url: 'https://www.coursera.org/account/accomplishments/verify/QV5JUHT9ZYDI' },
        { title: 'AI for Research and Insights', url: 'https://www.coursera.org/account/accomplishments/verify/XXHUYFK69TI9' },
        { title: 'AI for Writing and Communicating', url: 'https://www.coursera.org/account/accomplishments/verify/3FL4PEQF7YHG' },
        { title: 'AI for Content Creation', url: 'https://www.coursera.org/account/accomplishments/verify/POEKNNR4QX3J' },
        { title: 'AI for Data Analysis', url: 'https://www.coursera.org/account/accomplishments/verify/EYU2ITZ1U8Y9' },
        { title: 'AI for App Building', url: null }
      ] },
    { id: 'ai-marketing', title: 'AI for Marketing', issuer: 'almentor', domain: 'almentor.net',
      date: { en: 'Sep 2025', ar: 'سبتمبر 2025' }, credentialId: '4g6mtv1rov', url: 'https://www.almentor.net/certificate/4g6mtv1rov' },
    { id: 'motion-ae', title: 'Fundamentals of Motion Graphics using After Effects', issuer: 'almentor', domain: 'almentor.net',
      date: null, credentialId: 'p82qcq7o6q', url: 'https://www.almentor.net/certificate/p82qcq7o6q' },
    { id: 'principles-gd', title: 'Principles of Graphic Design', issuer: 'Yanfaa', issuerAr: 'ينفع', domain: 'yanfaa.com',
      date: null, credentialId: null,
      url: 'https://docs.google.com/viewerng/viewer?url=https://yanfaa.s3.eu-west-1.amazonaws.com/certificates/06d94edf-9076-4d14-bc37-d569975a331a.pdf' },
    { id: 'digital-ads', title: 'Digital Advertising: Managing Paid Campaigns', issuer: 'Edraak', issuerAr: 'إدراك', domain: 'edraak.org',
      date: null, credentialId: null, url: 'https://drive.google.com/file/d/1wxL009SEwOZbhtCs7_5RFlWYo9EPTYfa/view' },
    { id: 'digital-marketing', title: 'Fundamentals of Digital Marketing', issuer: 'Banque Misr', issuerAr: 'بنك مصر', domain: 'banquemisr.com',
      date: null, credentialId: null, url: null },
    { id: 'adaptive-leadership', title: 'Adaptive Leadership & Results-Based Management', issuer: 'almentor', domain: 'almentor.net',
      date: null, credentialId: 'pqrfq7o6q', url: 'https://www.almentor.net/certificate/pqrfq7o6q' }
  ],

  // Projects shown in the curved carousel at the top of the Work page (ids from `projects`).
  featured: ['an-carousel-01', 'ag-reel-01', 'an-post-01', 'owl-reel-01', 'an-carousel-02', 'ag-reel-05', 'essec-reel-01', 'an-reel-01'],

  /* About info list (home). type: 'text' | 'count' (animated number) | 'clock' (live Cairo time).
     PLACEHOLDERS to confirm with the owner: services wording, availability, and the fun fact. */
  info: [
    { type: 'count', value: 4, suffix: '+', en: { k: 'Experience', v: 'years' }, ar: { k: 'الخبرة', v: 'سنين' } },
    { type: 'count', from: 'clients', suffix: '', en: { k: 'Clients', v: 'brands and companies' }, ar: { k: 'العملاء', v: 'علامة وشركة' } },
    { type: 'count', from: 'current', suffix: '', en: { k: 'Current clients', v: 'working together now' }, ar: { k: 'العملاء الحاليين', v: 'شغالين مع بعض دلوقتي' } },
    { type: 'text', en: { k: 'Services', v: 'Graphic design, motion graphics, video and AI production' }, ar: { k: 'الخدمات', v: 'تصميم جرافيك، موشن جرافيك، فيديو وإنتاج بالذكاء الاصطناعي' } },
    { type: 'certs', en: { k: 'Certifications', v: 'Google AI and more' }, ar: { k: 'الشهادات', v: '<bdi dir="ltr">Google AI</bdi> وغيرها' } },
    { type: 'text', en: { k: 'Availability', v: 'Open for new projects' }, ar: { k: 'التوفر', v: 'متاح لمشاريع جديدة' } },
    { type: 'clock', en: { k: 'Based in', v: 'Cairo, Egypt' }, ar: { k: 'مقيم في', v: 'القاهرة، مصر' } }
  ],


  categories: [
    { id: 'social', ratio: '4:5', en: { name: 'Social Media Design', desc: 'Campaign posts, typographic pieces and series built for the feed.' }, ar: { name: 'تصميم السوشيال ميديا', desc: 'بوستات حملات وتايبوجرافي وسلاسل معمولة للفيد.' } },
    { id: 'print', ratio: '16:9', en: { name: 'Print & Advertising', desc: 'Catalogues, brochures, billboards and exhibition stands.' }, ar: { name: 'الطباعة والإعلان', desc: 'كتالوجات وبروشورات ولوحات إعلانية وأجنحة معارض.' } },
    { id: 'reels', ratio: '9:16', en: { name: 'Reels & Short Videos', desc: 'Vertical edits and motion graphics for short-form platforms.' }, ar: { name: 'الريلز والفيديوهات القصيرة', desc: 'مونتاج طولي وموشن جرافيك لمنصات الفيديو القصير.' } },
    { id: 'cinematics', ratio: '16:9', en: { name: 'Cinematics & Commercials', desc: 'Brand films and horizontal commercials.' }, ar: { name: 'السينماتك والإعلانات', desc: 'أفلام للعلامات التجارية وإعلانات أفقية.' } },
    { id: 'identity', ratio: '4:5', en: { name: 'Brand Identity', desc: 'Logo systems, colour, type and the rules that hold a brand together.' }, ar: { name: 'الهوية البصرية', desc: 'أنظمة لوجو وألوان وخطوط، والقواعد اللي بتمسك العلامة مع بعض.' } },
    { id: 'motion', ratio: '16:9', en: { name: 'Logo Animation', desc: 'Logos brought to life for openers, endings and brand moments.' }, ar: { name: 'لوجو أنيميشن', desc: 'لوجوهات بتتحرك للبدايات والنهايات ولحظات العلامة.' } },
    { id: 'ai', ratio: '16:9', en: { name: 'AI Video Production', desc: 'Commercial video made with generative tools, directed shot by shot.' }, ar: { name: 'إنتاج فيديو بالذكاء الاصطناعي', desc: 'فيديو تجاري بأدوات التوليد، متوجّه لقطة بلقطة.' } }
  ],

  /*
    Projects. type 'video' uses a Google Drive file id: the poster is the Drive thumbnail (the video's
    first frame) and the player is Drive's embedded preview. type 'image' uses a local file.
    role / decision: per-project lines the owner still has to write (null shows a "to be added" note).
  */
  projects: (function () {
    var reels = [
      '18UXvuvAaAJlM3aPYRWmX8V55FmsPsESf', '1QgiHJ_azdLWruuoE9jMO9EpA9efkowOd', '1lp5RMQnuRJnQHR-aLl2tcuqhEN-VGFAz',
      '1hJqMXvNdMLRj3fLUlksenUiyVjxjkcXd', '1oZVa4bTa5WYbQypTDP_NRGKgLZYxZxBf', '1Hi5XJexd2l87ctiuf-bAPM5g0ajLsGnW',
      '1St4xGq4Of-Ov5dWYevMU9yCIpy4Is0LG', '1xX5KFgpkiWhnO1OYoYABJYazV9px5HEp', '19lrVSXw56noY0sL60evpQPWBX500dZ2r',
      '1zjFIu6UEhwSPnE2se06PUQ93EBMuh7Lk', '1g8nx_-ssLCulkF7j0xxcCyLhMCAOuLj_', '1Kxg2PZuAl_dB2qWvUwQP7NJqpJcbltvf',
      '1gMZaIyazUicjjC0GfIJoXeG3u4rWMVgf', '1V2JxlM2QpRjFbxSbrjp1pxjhezdwPxS4', '1V-fUlG8j-CgUukNDKonWIVtObP7prwr8',
      '1bimYV9NSmtYEckKv31TFJH0HPys-XjVK', '1ThRSMfmfYGoV049sy2_mH-8Gdb9--i1O', '1KFbFekSvN_tm5V_NNGoXRR4rvfDt3FKl',
      '1GH_em9gdIb_TL7HNq8PBSvYhZPN8wBDG'
    ];
    var list = reels.map(function (id, i) {
      var n = String(i + 1).padStart(2, '0');
      return {
        id: 'ag-reel-' + n, category: 'reels', type: 'video', drive: id, ratio: '9:16', client: 'ag-developers',
        en: { title: 'Reel ' + n, role: 'Editing and motion graphics', decision: null },
        ar: { title: 'ريلز ' + n, role: 'مونتاج وموشن جرافيك', decision: null }
      };
    });

    /* Client work on Google Drive (Nov 2026 batch). Posters: assets/posters/<driveId>.jpg (node tools/fetch-posters.js).
       type 'video' and 'image' with a drive id open in Drive's player; 'carousel' is an Instagram carousel, one Drive file per slide. */
    function drive(client, prefix, category, type, ratioV, ids, en, ar, roleEn, roleAr) {
      ids.forEach(function (id, i) {
        var n = String(i + 1).padStart(2, '0');
        list.push({ id: prefix + '-' + n, category: category, type: type, drive: id, ratio: ratioV, client: client,
          en: { title: ids.length > 1 ? en + ' ' + n : en, role: roleEn, decision: null },
          ar: { title: ids.length > 1 ? ar + ' ' + n : ar, role: roleAr, decision: null } });
      });
    }
    var EDIT_EN = 'Editing and motion graphics', EDIT_AR = 'مونتاج وموشن جرافيك';
    drive('an-marketing', 'an-reel', 'reels', 'video', '9:16', [
      '16hvs_L0v0IyBhYOBJRNFjXcfHVB-r0Tr',
      '1qumWZI00vu-bp3F0YQcF3lGcUQK3mt_2',
      '1ifaVs-LC5bxNpo0KfgXjqvvxNzGEcyCN',
      '1NDfhnRdh-rVvYDfAWTrfIxzPGDUGNC1k',
      '1qzruyGFyNFR2-iYwNWipJcFYM9PSxBXa',
      '1hrojd42LtNjp3pvJbPfqnKfeJs0hu44P',
      '1THR0Yjfuz6ROcbXMvinyfy1hEs03pyH8',
      '1E3a-3lZVWbndZe9CV5w9nSfT-jiahjja',
      '1cNDw8FqJcFXj5imfHS0RWJYvUZIKKCUN',
      '1I2I3RMYROGuI2emLTwGvnorNPbrVt-h7',
      '1yhMI0CUkDcFQSM3soAVpgUIF6Dy7thuy',
      '1G8Lri_Pc_63RKmZyFXYKTb-ykibWlkd8',
      '1foFHNQJDfIFAC0-2iY8MkSyTqFOqKacY',
      '17P1lf6j3p7-fjp_d1wydbIBA7UfZAsXz',
      '1ZZMXIobhp4Jf5erHngws_0SdBdTJD_mQ',
      '1iUP-q0NVKhAOA_yENBTFQYXry3D9syU2',
      '1Ft4lE5A_5Ji0RlFpx1WFUmx9p4GlT9l3',
      '1pbi6Ucn2Nn2eSnIvbAPwzPVM3bPI1Jtu',
      '1zOBigDFpzmTrUSruc7XL22hyVmpAIKbJ',
      '13XJDvAG1Azyea_kR0Ay0UWLPkTXiA_z_'
    ], 'Reel', 'ريلز', EDIT_EN, EDIT_AR);
    drive('an-marketing', 'an-post', 'social', 'video', '4:5', [
      '1jLiFZx4IhBGEFQEGl3BpH9dW4ZQ93GiV',
      '1ku0yM3jqgAVwZrAZ6v8QgfOXZxr5l-i1',
      '1oTtGt-S_b5dCLzZ6Tnikxu6_50NWJ4xd'
    ], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('an-marketing', 'an-design', 'social', 'image', '4:5', [
      '18-SBQ3e7P6IWJgbIDI4l6xoa5n1nlqky'
    ], 'Social post', 'بوست سوشيال', 'Graphic design', 'تصميم جرافيك');
    drive('an-marketing', 'an-video', 'cinematics', 'video', '16:9', [
      '13SZFHbuhPELRH4SNwjX7CbFSko3Str4p',
      '1_Wy_bhrV2oCXlJ-TANNYnLDQ2ax8ilnm',
      '1yq5H7Z8SKIOkAj_iNa2zEshxMOT19Zfc',
      '1iiB2whr3wuB0bCjRksix_oOemdrcmfhV',
      '1XEvMI_Dqdut7edNTxhk8I5THXxDutfO6'
    ], 'Video', 'فيديو', EDIT_EN, EDIT_AR);
    [[
      '1fpcodhDIXOIZU-KfL2-id2PyI0-fF8jg',
      '1-g6rxCKRyDEqz8WKiLwDyAwPENxjiafx',
      '1qh7TYU_UU_Als2rhgrHfsAZDPseHpast',
      '1pzNd_w-aT062VwRKGeDky-4kA4yCbmb4'
    ], [
      '1nTLa3v1d8KYmNJrIDwbECbeo_ocZh0R5',
      '14o_-DCygGDmMi3-lkWQPFVLzD1USWCs9',
      '1BkbhyOZZtiBPo_etRJvOB4qZ6ahiZZDw'
    ]].forEach(function (slides, i) {
      var n = String(i + 1).padStart(2, '0');
      list.push({ id: 'an-carousel-' + n, category: 'social', type: 'carousel', drive: slides[0], slides: slides, ratio: '4:5', client: 'an-marketing',
        en: { title: 'Carousel ' + n, role: 'Animated Instagram carousel', decision: null },
        ar: { title: 'كاروسيل ' + n, role: 'كاروسيل متحرك لإنستجرام', decision: null } });
    });
    drive('owl-properties', 'owl-reel', 'reels', 'video', '9:16', [
      '1gW8pR20doMlYWg5JH5sw891xKE1MLE-h',
      '1qkrrNMqOu_o43igcz2HPNJta8UvShmhD',
      '10QOFKFwhOSF_q7q3ejb7FgyeEBct2WDI',
      '1p15zP_P7eljAYrLadPEW4YimzV7s9OBK',
      '18nlU3hdMcaVv_HkNVJp3kVj3hsIKo0pw',
      '103tqLOblCod1Ji8dF8kXQMrscurDF9Di',
      '1YKF_tuZIMyFOQzDImDikMUpBLNKGRq63',
      '1SIyXna7VYBppEfiXOmehfSgB7Qe-2PZ_',
      '1Kduj6pxxRoCsjKqRj_5LldZt9eCxrynH',
      '1tj63ndYXJBDZ3Uf80rJgXI89riGdw2NG',
      '17X-4ruxWZZ8bNlRz8kcBAuz7IRkrtoMw',
      '1ThyAUuGzkttZvQ7qgJp3BmjNV2tY82xJ',
      '1_NVLR7apaTK3MDgNDnqj2hu4N0p34lXD',
      '1YsrJQ3bI-DAlD9gMswj8BdbonAERNaxV',
      '13dtFp3R-HbNSpl7m-rJEi8a9zU0Mqttz',
      '1lTov9zUFPqLP5t-d0udig4GOI4UHdnkp',
      '17p9udCS8LmoBdBGGuUyQERzvaD69SfBg',
      '1yu9GTUn5TSQ2qayvIesYc88f9QT98FGt',
      '17ijze_XSK2NXldEFVIanzDUWY3aEEmKq',
      '1wpE5ct8LxgnVV1jD7q93o4gEoLBQI0Bu',
      '1uGF9n3Z80Jm95ssOzD6atrRyokL9_ANM',
      '1ONnTXRXVsulxvwaCdBtIOluNth2GcJJ7'
    ], 'Reel', 'ريلز', EDIT_EN, EDIT_AR);
    drive('essec-solar', 'essec-reel', 'reels', 'video', '9:16', [
      '13j33AnxkoAQZT42zIwx3tQsSU2t5Lou9',
      '1WTq0cK6AAr7WalEltgqkuvWIeYpWjgTC',
      '1ahq00NL6RT4kMqIPK6_wMdGry_IBpTVx',
      '1PDGAcTc7Vk0a9yNNe-HNfV2y9yIxPvqK',
      '1jGCe3WEbUB5gsbh0K_vz1eRfWpUY789Y',
      '1aSXvrSQ3FhPBb1mzbSbpkpTZIIbKOqEZ',
      '19U9b6201lu8ybzQ8SDZkMTyn3p71zghg',
      '1HdDZ95YLfI7WoIatwWhLd4iywbE-IrR5',
      '151YENFkS73HBDZ64kL-38-A-mVtglTTx',
      '1shf10z8zv6wSKS41qTtQUeBe20PA1-03',
      '1dKq1hrInykldjViUBj_a0TOyC7A_XABK',
      '1sViZwjlyDDpN96qAaCMNved1leB0kKL1',
      '1Aw7vNwqn2BZRPkvLEyj0hUnTrPoCPbd7',
      '1TRj4-PWWR9Li2SaRsaGf34Sg79kAIq3N',
      '1eKZPc7nlUXVV39rGDxyCnWhRXRiAOFSJ',
      '1OEODSAHDL-UnGPE5jxneQ0WWXFAwOjrV',
      '1U0fJ3jhytbbVYoMLq2uaVrsUuOGHvlC9',
      '1XIlYqFoQeSrB4yJU99MZn1IQbKpm58qf',
      '1EN_rVDX9kifpup3AvoGJlObk1WPFOWAk',
      '1PCPIyhMfjtjVfxwTaO5YuT363F2BZVqg',
      '1DvPzqX8wAR60X5-vwrI0GrWjKrZq2SED',
      '1_lNTB5UFIGy4zWTwS4HTSQnbtC6NR_w9',
      '1WhlgQpsgsY36q0CHWheX9qldJnB_w3-p',
      '1iLc_hwULKZAg444av2p7jDAxXMsiUCF7',
      '1xppjtNsFwxtH2ePKgfX8WcM3zzS1In-i',
      /* added Dec 2026 (videos the owner uploaded later) */
      '15BfeZvWIjLPeaOq0Y4BR8EU1VIumHNIv',
      '11jAoPHPh4SM1maww3MUh0clKtFYIf2qg',
      '1WmVS9nGAmzSHP5C3JIsP6oAut0-fKfCs',
      '1g7mwJtsbP1dEReXqnKKuaMNqS82Xv232',
      '1uV5oHLj26jg1pS-cLp3leAQ5egU0_D2U',
      '1MJbV_oWr9vD0bB2dptcJ-rusfn2ofkrn',
      '1ylPJTAioLZRB06a5-dXl1JCcgtVjgUhV',
      '1AorOCzFQdGKy5DdLxuZJZP6XA7v7V3CU',
      '1pXjRGHQ4COJcCbE4ihSACJJ90d7ll-4W',
      '1y6hd-A7iHxpA6Q69K06AfdOld-kj06L5',
      '1NLDA6q_BF_hNBI5H-_2PIuAZfofJcNES',
      '18b-CmeMiDQ6-z4CoaX9MKKhEKWv-hh87',
      '1AsV37afyuVBkby86uvN4wZezt3YXuJxF',
      '109IMx_o3vrFu5CohWv6ZtDLWp46VtchU',
      '1-vk9_cT9itsCIPN1wTUrAczNagJpNR5c',
      '1U2KAY1HD-E25YEdzzLHd958HPpMp9Z9e',
      '14MwJGfCX5cSw0tGrr4uB_WmpQHtdLYH2'
    ], 'Reel', 'ريلز', EDIT_EN, EDIT_AR);
    drive('essec-solar', 'essec-video', 'cinematics', 'video', '16:9', ['19aXy_dLMlqA8Fmwt_VBa9FH8ETS1NgPH'], 'Video', 'فيديو', EDIT_EN, EDIT_AR);
    drive('essec-solar', 'essec-gif', 'social', 'image', '1:1', [
      '1SVQhhyN85WBz9kbm5Z8FSd77NPd0afgg'
    ], 'Animated post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    /* Dec 2026 batch: past clients the owner sent from Drive (logos cut out into assets/logos/). GIFs sit with the posts;
       logo animations get their own category (global category "motion"). Rentex "PRV" (a preview of the 16:9 film) is left out as a duplicate. */
    drive('omouma', 'omouma-reel', 'reels', 'video', '9:16', ['1-ubyDAcGhh21UW28BSeV5W1TDiAUTxIJ', '1AIoeG-3XHa3k6n9ykKCn89o4eswLtE93', '1V6ToAoOgRrRrgNCC787a_ViZadAfZyqT', '1cXcFTsk7P6jep7pJxKvnWXuh1AnH1xqJ'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('omouma', 'omouma-post', 'social', 'video', '1:1', ['1E_lB2KQTytT02qAzVgnZZhyPIGwYwiXo'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('jal', 'jal-reel', 'reels', 'video', '9:16', ['1CZVqyxvgWOHkuf8F_zaCV3-Og3FOanws', '1-_ZUzUWTS32HalOmUGEXIicW1U1xu3Kb'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('sky-hub', 'skyhub-reel', 'reels', 'video', '9:16', ['1GYpVjzhLjXl-rE_5duIKkRfd2cS3fHP_', '1PPvaGpm3RQ5DkNApWZlP2D0R9_Ux3Ho2', '11mGhjVmKVb88iUWTpgBO3aCBtdWo9jKj', '1FHSeVSpR5-IWvfCoWjyD2YZDAyz90FQi', '1mLLfRabThFz1m4IM-OKf0hLxpP0LU7XH'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('sky-hub', 'skyhub-post', 'social', 'video', '4:5', ['1DS9sioVDHGnx1Q9Rmy8gPOPvxwzZPC3W'], 'Animated post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('sky-hub', 'skyhub-mpost', 'social', 'video', '9:16', ['1pJs3eZsbbqbvYhLwPr05VSdQXkXXNdt7'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('yora', 'yora-reel', 'reels', 'video', '9:16', ['1KWJxPFMGchZ5s4jXNfnKqpHM-WpoUC8d', '1UkbK-DsVM6IMu2ahjCAhVxw6kaJkJnqV', '1hQ_i_o08gQ1ihktR62lvLU_V7Y-si9sW', '1O22cBRW2mdtzW_nDT5TNApdNd4tvpRfe', '1BX9XqtyCddbG6qYWV1ICyCzW9I_ewWta', '1vleZZtonz5UYX3DXh-wedY1GLAseCsmS', '1CgeQDfS7wmNgTCUadPdxQU89jNhPBP7h'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('yora', 'yora-post', 'social', 'video', '4:5', ['115pwzjFn_4goZzFhfQIa02gGLrYQHVpo'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('bany', 'bany-reel', 'reels', 'video', '9:16', ['17C7wWlbt9NudjzhSW4URHtpVLVMKPmQ9', '1ZQTVMamA0l0QaXvEVJTvCpiQu3F-3dZN', '1dWYE6dAuONrYy5wFCDOtwmhXM3WvMMhf', '1edK2PPwzh8rlhSprp5hQR3JyaVSnbD8W', '1H7Gi2zW749IsSzurg74jHb15cgbpJ0b8', '1TUeOGY_mkyUULRe2o9x2TMg-t3leo2lW', '1f7OGOcKUSpFr255qex-Tq6nWdrqS0BpU', '1uNSP8IRMFc2BxhGNXzzU2XWNP5hXyjtT', '1JcBK4OTmFOl2tu4gEvR4Uq2ISWWyVzd8'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('bany', 'bany-design', 'social', 'image', '4:5', ['18bUiNBlm59grXHRo03zPP6Rc5t-BCNih'], 'Social post', 'بوست سوشيال', 'Graphic design', 'تصميم جرافيك');
    drive('bany', 'bany-square', 'social', 'image', '1:1', ['15thWShUiA9GFa3E00n-1T1Ac2OB6sqSg', '1R7W3OSx0x8fOnHEOPJCi9ZCDJrC5ahAG'], 'Social post', 'بوست سوشيال', 'Graphic design', 'تصميم جرافيك');
    drive('bany', 'bany-video', 'cinematics', 'video', '16:9', ['1-Nq_7NYoldkuO3OfZevj7fYAHj1OsjSu', '1s5xFxtGkPRfgnckisrF4FREKybbtxUJL'], 'Video', 'فيديو', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('bany', 'bany-logo', 'motion', 'video', '9:16', ['12JvIMIvM_PfOuEuC1gcfTo5TqJ8b75ft'], 'Logo animation', 'لوجو أنيميشن', 'Logo animation', 'لوجو أنيميشن');
    drive('lafah-w-lazah', 'lafah-reel', 'reels', 'video', '9:16', ['1Sb75tCzdZnfksyIeWRTHPBYNOHdatiJl', '1myatBxmEGEV0aKVU0MjASzWcwOhgHzLi', '1JTQVv4lJUAVwhSn7lE4bkQc49CLUXuns', '18zr7iIpE6Qkw92QJRsI7jBh53RP8i3S-', '1PsUm-Qt5v4Bt7qpKBvwtlK8eaRu0wx9B'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('lafah-w-lazah', 'lafah-post', 'social', 'video', '4:5', ['1zcLIWsZkkR4s2PN28jKo80o-2-ffQY46', '1q5O31tgBAxREyyCjU_RfeTzHeOMsmnBb'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('lafah-w-lazah', 'lafah-gif', 'social', 'image', '1:1', ['1xarXB1Qt1wpF6FFJaGqnVqlPZ3LJBA0e'], 'Animated post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('lafah-w-lazah', 'lafah-square', 'social', 'video', '1:1', ['1ceNfcC0l85o1hrJ8oD83VTQsOQ5_YFUI', '1SH4-tBVmwZpLAPy6eEYeXc61SxOzrCSM'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('lafah-w-lazah', 'lafah-design', 'social', 'image', '1:1', ['1IAK0eY4skl6uEfzt-W-opgY3uuRjuXp9'], 'Social post', 'بوست سوشيال', 'Graphic design', 'تصميم جرافيك');
    drive('glorivia', 'glorivia-reel', 'reels', 'video', '9:16', ['1V-LT11OwbcgqO_QZ8oXshqxEX37Pm9dG', '1j0SFMCN8s-ev94VnQ00nia3FjGexcxhm', '1TGifqlK99_eDBIss7rCyBpJ3ISn6alQ4', '1CQrHIWi-YbENzGzIVIOiYOWgOpyoY9yn', '1kclthPJN3klbtrC7x23MmkdlSOVnLte3', '1zyMvyZxug5lIYj743jUbzA6VxssDHIOB', '12NjD5FZuEg_oMWPBmGSuZay5XYMLZRcO', '1AE1zOPLElyBqd_l8VLVxT0KT_bC5qy6a', '10ucKatd3GEi-dVsWF8jyP9TfY0NPN4nO'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('kosharista', 'kosh-reel', 'reels', 'video', '9:16', ['1RoGFXgbPyrSEO6eKSLc_ZQe6jO24iTbg', '1QsXClFelMI9YGle8uBrlSrAykIbycYsu', '1M1-8xkmp7kCDyjCAhFB9BQmvgIKJT-Ys', '1IXartdDwwBGMtXZhByZDZJQyP-kvjFg-', '1HaPyXPeowLJYFIlGTnUoD2JNq8NtIPan'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('kosharista', 'kosh-post', 'social', 'video', '4:5', ['1UytMlrPrSqUQ8N1wSWv-Ds2UeE_lS29q'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('kosharista', 'kosh-square', 'social', 'video', '1:1', ['1MNzMLa77PAYbITyqeGpr368528l0Efgv', '1vwFm-L75F7C_l7_-7DUBKIlCQNrV_1Bx', '1pxybaQTKB9umdeakr1UxeKxXneCDH_je'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('rentex', 'rentex-reel', 'reels', 'video', '9:16', ['12K-IqO-t9GZxsDPs7suZ1QEkJWKgvGNU', '18YPFrgt-TEFW0XkleZ8veDCns1ibqOmb', '1x6Z8qHIgU_588JuAIp_v-qDndeEtucSE', '17I43qFOwFjRmzKyV5aQFcoUZMKMIO8Jf', '1MSChJDRAmfA46QWV_agO028HzqJfo6wq', '16MqyJT2gr3Cu3ocLZocHUy3mivivC6Gg', '1SYYav7_UnDw-tjOe5bxu4lYsHLfqevHN', '13hOT-CSdVPwhwQlFFGPdv35I6BqYiwNj', '14uvJqmH2wgZ_TxEAwnfCjZhEKGXPqZer', '1E8zHiJZwdpxJ72FzJ2Em3YolIjLVSSdJ', '1N6W8Tl05T9QXCx7ZvZ66gDySPMArMuYT', '1vkBg2P0VZtS2BkPW3kxQmkdNSFS3Q0K3', '17YB6vk3DBLzG7Ao1NVUtsNlkDMUXUI5b', '174jndampAkVeGbT6Ma1U6ZsevizkU-CL', '1s8HZFnJf28gVPZzhEKL6_m_1QrLTiPvL', '1ZOoNxIIOQrHeeNuTLfBRRnbk56NEqEDZ', '1YNgAQscDOsIPFvH12Xxj5XkNoCScQme0', '1R2QC-izoVK__zURHhG5qzQdJjKRevbdU'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('rentex', 'rentex-post', 'social', 'video', '4:5', ['1udrt0iZwE0jkPj7wKE-WmuX9y1HVRCn7', '1cIHOHCwTVIfZ0cubtE6FhGAacG-oDu3_'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('rentex', 'rentex-gif', 'social', 'image', '4:5', ['1PQml899dFFtuLp3i4hDFubJufgctT21W'], 'Animated post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('rentex', 'rentex-square', 'social', 'video', '1:1', ['1E_DzrNdrDJK5YjnHu4Pq_-fZE691X6_X'], 'Motion post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    drive('rentex', 'rentex-design', 'social', 'image', '9:16', ['1sK6UybjiAlRW7KmWosZrzIdQFiYaj8U6'], 'Social post', 'بوست سوشيال', 'Graphic design', 'تصميم جرافيك');
    drive('rentex', 'rentex-video', 'cinematics', 'video', '16:9', ['11B32tNPXeLqQnnevhZOu46MOhGkbOeh9', '12KG3dZnRNvk04g5Oy51yYpgj5KsxU7dX'], 'Video', 'فيديو', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('rentex', 'rentex-logo', 'motion', 'video', '16:9', ['1Lw0mHW7AXKBdWrwlU1kC4mWyKfMc_YXM'], 'Logo animation', 'لوجو أنيميشن', 'Logo animation', 'لوجو أنيميشن');
    drive('planet-of-skills', 'psa-reel', 'reels', 'video', '9:16', ['1Iz8-t2leIcZsee4aN4vQsTapzOWvxW1j', '1PH3mjllVL0vhh5_jNIFqsCKzJGonOw8V', '1p0FduM-5oQfuPdkLd9mH2mk6VcITvBPj', '1fzhfxCc-MZLigIetWunu03s9G4PiuROJ', '1yvwk_TpO9XOFQFKpqIxRtzRuLq18SOsc'], 'Reel', 'ريلز', 'Editing and motion graphics', 'مونتاج وموشن جرافيك');
    drive('planet-of-skills', 'psa-gif', 'social', 'image', '9:16', ['1p1znzl53W20mtU8XBRM0wGdBcTxbKFgB'], 'Animated post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
    /* WHWM: YouTube videos the owner sent (Dec 2026). Shorts are vertical; two are horizontal brand films. */
    (function () {
      var titles = { 'wx9hWnyarKM': ['Opening reel', 'ريلز الافتتاح'], 'UojZ85hkqmE': ['Fashion', 'فاشون'] };
      ['wx9hWnyarKM', 'E9Aw-XhwPf8', 'eCGacCZuQbE', 'KXKhCl4FdAI', 'yT3_pVHyRSM', '4QzTuyRkgn8', 'I19wy4oIr4s', 'UojZ85hkqmE', 'OXiZCxIDe9Q', '-zb2gylSmoc', 'A5P-vW3K1-U', 'ci6toS0EHiM', 'LQIjIb5btPM', 'pJGce95c6eI', 'BS9RB-G7h4k', 'fQITIOlTfWA', 'cJ-7muNPQyI', 'dsH65XtFHcs', 'lGlYLsDZfH4', 'X6SgpkzMMg0', 'Z5PLVFVgUvE', 'V9TbLMcWthU'].forEach(function (id, i) {
        var n = String(i + 1).padStart(2, '0'), tt = titles[id];
        list.push({ id: 'whwm-video-' + n, category: 'reels', type: 'video', youtube: id, ratio: '9:16', client: 'whwm',
          en: { title: tt ? tt[0] : 'Video ' + n, role: EDIT_EN, decision: null },
          ar: { title: tt ? tt[1] : 'فيديو ' + n, role: EDIT_AR, decision: null } });
      });
      ['HE2GFqUWuFA', 'C3L-qr_DU68'].forEach(function (id, i) {
        var n = String(i + 1).padStart(2, '0');
        list.push({ id: 'whwm-film-' + n, category: 'cinematics', type: 'video', youtube: id, ratio: '16:9', client: 'whwm',
          en: { title: 'Brand film ' + n, role: EDIT_EN, decision: null },
          ar: { title: 'فيلم ' + n, role: EDIT_AR, decision: null } });
      });
    })();
    /* Beauty Center Maher & Waleed: YouTube Shorts (type 'video' with a youtube id; the card plays a muted
       preview while it is on screen, the viewer plays it from the start with sound). The first four are the newest. */
    ['8xxUdlI5uYY', 'SLKeLPiXmCU', 'xVm4Gc-eh-4', 'mCJSpk0T7wk', '1t8ITmcqbu8', 'd99WlvE1GaU', 'iajgxKm5-X0', 'KXlE5n6Rk2g', 'bEPQE5l2BR4', '-gjlJddn654'].forEach(function (id, i) {
      var n = String(i + 1).padStart(2, '0');
      var titles = { '8xxUdlI5uYY': ['Dermapen', 'ديرمابن'], 'KXlE5n6Rk2g': ['Your hair keeps receipts', 'شعرك فاكر كل حاجة'], '-gjlJddn654': ['Event tomorrow', 'الإيفنت بكرة'] };
      var tt = titles[id];
      list.push({ id: 'mw-reel-' + n, category: 'reels', type: 'video', youtube: id, ratio: '9:16', client: 'maher-waleed',
        en: { title: tt ? tt[0] : 'Reel ' + n, role: EDIT_EN, decision: null },
        ar: { title: tt ? tt[1] : 'ريلز ' + n, role: EDIT_AR, decision: null } });
    });
    /* DÉA visual identity (Triora, Dec 2026): a case-study page at #/identity/dea-identity, built from the deck
       DEA-Brand-Identity.ai and the brand kit. Every identity uses the same `identity` shape: theme (the brand's
       own exact colours and fonts), then chapters drawn in order by identityView() in app.js. Text is { en, ar };
       brand copy (taglines, quotes) stays in the brand's language and fonts. Images live in assets/identity/<id>/. */
    (function () {
      var D = 'assets/identity/dea/';
      list.push({ id: 'dea-identity', category: 'identity', type: 'identity', ratio: '4:5', client: 'dea', poster: D + 'cover.webp',
        en: { title: 'DÉA brand identity', role: 'Brand identity', decision: null },
        ar: { title: 'هوية DÉA البصرية', role: 'هوية بصرية', decision: null },
        identity: {
          year: '2026', studio: 'Triora Agency',
          theme: { bg: '#F5F1EB', ink: '#252525', soft: '#E5BAC8', calm: '#A7B4A1',
            head: 'DM Serif Display', text: 'Jost', fonts: 'family=DM+Serif+Display&family=Jost:wght@300;400;500' },
          logo: D + 'logo-full_charcoal.svg', wordmark: D + 'wordmark_charcoal.svg', mark: D + 'mark_charcoal.svg',
          intro: { en: 'The story of a name, and the system built around it.', ar: 'حكاية اسم، والنظام اللي اتبنى حواليه.' },
          scope: { en: ['Brand story', 'Logo system', 'Colour', 'Typography, English + Arabic', 'Photography', 'Social media system'],
                   ar: ['حكاية العلامة', 'نظام اللوجو', 'الألوان', 'الخطوط، عربي وإنجليزي', 'التصوير', 'نظام السوشيال ميديا'] },
          chapters: [
            { type: 'story', label: { en: 'The name', ar: 'الاسم' }, title: { en: 'It starts with a name.', ar: 'كل حاجة بتبدأ باسم.' },
              text: { en: 'DÉA comes from the founder’s own name. The accent on the É is deliberate: a small, sharp mark that turns a name into a signature. It is the one detail that belongs to no one else, and the thread that runs through this whole identity.',
                      ar: 'اسم <bdi dir="ltr">DÉA</bdi> جاي من اسم المؤسسة نفسها. والعلامة اللي فوق الـ <bdi dir="ltr">É</bdi> مقصودة: علامة صغيرة وحادة بتحوّل الاسم لتوقيع. هي التفصيلة الوحيدة اللي مش بتاعة حد تاني، والخيط اللي ماشي في الهوية كلها.' },
              accent: 'soft' },
            { type: 'story', label: { en: 'The founder', ar: 'المؤسسة' }, title: { en: 'A pharmacist behind the counter.', ar: 'صيدلانية ورا الكاونتر.' },
              text: { en: 'DÉA is founded by a pharmacist who can explain every choice in the formula. That is the brand’s reason to believe: not a claim printed on the pack, but a person who answers the question.',
                      ar: 'مؤسسة <bdi dir="ltr">DÉA</bdi> صيدلانية تقدر تشرح كل اختيار في التركيبة. ده سبب إن الناس تصدّق العلامة: مش ادعاء مطبوع على العلبة، لكن إنسانة بترد على السؤال.' },
              images: [D + 'founder.webp'], note: { en: 'From DÉA’s Instagram', ar: 'من انستجرام <bdi dir="ltr">DÉA</bdi>' } },
            { type: 'story', label: { en: 'The moment', ar: 'اللحظة' }, title: { en: 'Made for the moments in between.', ar: 'معمولة للحظات اللي في النص.' },
              text: { en: 'It travels in a bag, waits in the car, hangs from its pink charm. The idea the brand grows from: care that stays within reach.',
                      ar: 'بتتنقل في الشنطة، وبتستنى في العربية، ومتعلقة من الحلقة البمبي بتاعتها. ومن هنا الفكرة اللي العلامة بتكبر منها: عناية دايماً في متناول إيدك.' },
              images: [D + 'moment-bag.webp', D + 'moment-car.webp', D + 'moment-go.webp'], quote: 'Within reach.' },
            { type: 'statement', bg: 'ink', label: { en: 'The promise', ar: 'الوعد' }, quote: 'Considered care for the routines you keep.',
              text: { en: 'Luxury that doesn’t need to shout. The results speak louder.', ar: 'فخامة مش محتاجة تعلّي صوتها. النتايج بتتكلم أعلى.' } },
            { type: 'traits', label: { en: 'The character', ar: 'الشخصية' }, title: { en: 'Who DÉA is, and who she isn’t.', ar: 'مين <bdi dir="ltr">DÉA</bdi>، ومين لأ.' },
              text: { en: 'The sage and the caregiver: knowledge, explained gently.', ar: 'الحكيمة والراعية: معرفة، بتتشرح بهدوء.' },
              is: { en: 'She is', ar: 'هي' }, isnt: { en: 'She isn’t', ar: 'مش هي' },
              rows: [['Calm', 'Cold'], ['Precise and honest', 'Technical and complicated'], ['Warm, everyday', 'Ordinary, cheap'], ['Expert, modest', 'Superior or medical'], ['Sensory: texture, scent', 'Over the top, fake glow']] },
            { type: 'logo', label: { en: 'The logo', ar: 'اللوجو' }, title: { en: 'The shapes are the founder’s.', ar: 'الأشكال بتاعة المؤسسة.' },
              text: { en: 'The master logo: the DÉA wordmark with its tagline, centred on one optical axis. The shapes are the founder’s, unchanged. Only the alignment and the spacing were corrected.',
                      ar: 'اللوجو الأساسي: كلمة <bdi dir="ltr">DÉA</bdi> مع الشعار تحتها، على محور بصري واحد. الأشكال بتاعة المؤسسة زي ما هي، والتعديل كان في المحاذاة والمسافات بس.' },
              rules: [
                { en: ['Unit X', 'Cap height of D, É, A. Every measure is a fraction of X.'], ar: ['الوحدة X', 'ارتفاع الحروف الكبيرة. كل مقاس في اللوجو جزء من X.'] },
                { en: ['Stems', 'Verticals 0.13X, horizontals 0.11X, thinned on purpose so they look equally heavy.'], ar: ['السيقان', 'الرأسي 0.13X والأفقي 0.11X، أرفع عن قصد عشان يبانوا بنفس التقل.'] },
                { en: ['The É accent', 'A tapered wedge, edges at about 43° and 52°, sitting 0.05X above the cap line.'], ar: ['علامة الـ É', 'إسفين مدبب بزوايا حوالي 43° و52°، فوق خط الحروف بـ 0.05X.'] },
                { en: ['Spacing', 'D to É 0.17X. É to A 0.09X, because the A’s diagonal opens the gap.'], ar: ['المسافات', 'من D لـ É ‏0.17X، ومن É لـ A ‏0.09X لأن ميل الـ A بيفتح المسافة.'] },
                { en: ['Tagline', 'Cap height X ÷ 4.3. Gap from the wordmark baseline: 0.30X.'], ar: ['الشعار', 'ارتفاعه X ÷ 4.3، وبُعده عن خط الكلمة 0.30X.'] },
                { en: ['Clear space', '½X on all sides, from the accent, the tagline and its ends.'], ar: ['المساحة الفاضية', '½X من كل الجهات، من العلامة والشعار وأطرافه.'] }
              ] },
            { type: 'versions', label: { en: 'Versions and size', ar: 'النسخ والمقاسات' }, title: { en: 'Three versions, one logo.', ar: 'تلات نسخ، لوجو واحد.' },
              items: [{ bg: 'bg', ink: 'ink', en: 'Charcoal on ivory · primary', ar: 'فحمي على عاجي · الأساسية' },
                      { bg: 'ink', ink: 'bg', en: 'Ivory on charcoal', ar: 'عاجي على فحمي' },
                      { bg: 'soft', ink: 'ink', en: 'Charcoal on blush', ar: 'فحمي على وردي' }],
              text: { en: 'Full logo: 120 px wide on screen, 35 mm in print. Below that, the wordmark alone, minimum 16 px tall.',
                      ar: 'اللوجو الكامل: 120 بكسل عرض على الشاشة و35 مم في الطباعة. أصغر من كده تُستخدم الكلمة لوحدها، بارتفاع 16 بكسل على الأقل.' } },
            { type: 'colours', label: { en: 'Colour', ar: 'الألوان' }, title: { en: 'Warm ground, one strong ink.', ar: 'أرضية دافية، وحبر واحد قوي.' },
              copy: { en: 'Click a colour to copy its code', ar: 'اضغط على أي لون عشان تنسخ الكود' },
              items: [{ name: 'Warm Ivory', hex: '#F5F1EB', share: 60, en: 'Backgrounds, space', ar: 'الخلفيات والمساحة' },
                      { name: 'Charcoal', hex: '#252525', share: 20, en: 'Logo, type, information', ar: 'اللوجو والكتابة والمعلومات' },
                      { name: 'Blush', hex: '#E5BAC8', share: 10, en: 'Soft fields, hand care', ar: 'المساحات الناعمة والعناية باليد' },
                      { name: 'Sage', hex: '#A7B4A1', share: 10, en: 'Guidance, calm details', ar: 'الإرشاد والتفاصيل الهادية' }],
              product: [{ name: 'Charm Pink', hex: '#FAACCD', en: 'La Crème Main', ar: 'La Crème Main' },
                        { name: 'Cica Teal', hex: '#6EA99E', en: 'Hyalu Cica Serum', ar: 'Hyalu Cica Serum' }],
              productLabel: { en: 'Product colours', ar: 'ألوان المنتجات' }, shareLabel: { en: 'Proportion in a layout', ar: 'النسبة في التصميم' } },
            { type: 'type', label: { en: 'Typography', ar: 'الخطوط' }, title: { en: 'Two languages, one calm voice.', ar: 'لغتين، وصوت هادي واحد.' },
              fonts: [{ name: 'DM Serif Display', role: { en: 'Headlines', ar: 'العناوين' }, font: 'head', text: { en: 'Already in the logo’s tagline. High contrast and elegant, used large and sparingly.', ar: 'موجود أصلاً في شعار اللوجو. تباين عالي وشياكة، بيُستخدم كبير وبقلة.' } },
                      { name: 'Jost', role: { en: 'Text and labels', ar: 'النصوص والعناوين الصغيرة' }, font: 'text', text: { en: 'A clean geometric sans with light weights. Calm next to the serif, readable on a phone.', ar: 'خط هندسي نضيف بأوزان خفيفة. هادي جنب الخط السيريف، وسهل يتقري على الموبايل.' } }],
              scale: [['Headline', 'head', 'Considered care.'], ['Subhead', 'head', 'For the routines you keep.'], ['Body', 'text', 'Apply to clean, dry hands. Keep it in your bag.'], ['Label', 'label', 'La Crème Main · 50 ml']],
              /* Arabic specimens are images cut from the client's PDF: the Thmanyah licence does not allow serving the fonts. */
              arabic: {
                label: { en: 'Arabic', ar: 'العربي' },
                faces: [{ name: 'Thmanyah Serif Display', img: D + 'ar-serif.webp', role: { en: 'Arabic headlines', ar: 'العناوين العربي' }, text: { en: 'Partner to DM Serif Display: the same calm contrast, in Arabic.', ar: 'شريك <bdi dir="ltr">DM Serif Display</bdi>: نفس التباين الهادي، بالعربي.' } },
                        { name: 'Thmanyah Sans', img: D + 'ar-sans.webp', role: { en: 'Arabic text', ar: 'النصوص العربي' }, text: { en: 'Partner to Jost: light, open, easy on a phone screen.', ar: 'شريك <bdi dir="ltr">Jost</bdi>: خفيف ومفتوح وسهل على شاشة الموبايل.' } }],
                scale: [['Headline', D + 'ar-headline.webp', 'h1'], ['Subhead', D + 'ar-subhead.webp', 'h2'], ['Body', D + 'ar-body.webp', 'h3'], ['Label', D + 'ar-label.webp', 'h4']],
                note: { en: 'Right aligned, right to left. About 10% larger than the English beside it. Never letter-spaced, slanted or outlined.', ar: 'محاذاة يمين ومن اليمين للشمال. أكبر بحوالي 10% من الإنجليزي اللي جنبه. من غير تباعد بين الحروف، ولا ميل، ولا خط خارجي.' }
              } },
            { type: 'photos', label: { en: 'Photography', ar: 'التصوير' }, title: { en: 'Real pack. Real skin. Daylight.', ar: 'عبوة حقيقية. بشرة حقيقية. ضوء نهار.' },
              doLabel: { en: 'Do', ar: 'اعمل' }, avoidLabel: { en: 'Avoid', ar: 'تجنّب' },
              doText: { en: 'The real label and the real amount. Soft side daylight. One ordinary prop that shows the moment.', ar: 'الملصق الحقيقي والكمية الحقيقية. ضوء نهار جانبي ناعم. وحاجة عادية واحدة بتحكي اللحظة.' },
              avoidText: { en: 'Stock models and borrowed styles. Dark night shots where the pack loses its colour.', ar: 'موديلز الستوك والأساليب المنقولة. ولقطات الليل الضلمة اللي العبوة بتفقد فيها لونها.' },
              do: [D + 'photo-do-p04.webp', D + 'photo-do-p06.webp', D + 'photo-do-p08.webp', D + 'photo-do-p12.webp'], avoid: [D + 'photo-avoid-p05.webp', D + 'photo-avoid-p10.webp'] },
            { type: 'divider', label: { en: 'The brand in use', ar: 'العلامة وهي شغالة' }, title: { en: 'The brand in use.', ar: 'العلامة وهي شغالة.' } },
            { type: 'instagram', label: { en: 'Instagram', ar: 'انستجرام' }, title: { en: 'The first thing she’s seen in.', ar: 'أول حاجة بتتشاف فيها.' },
              text: { en: 'The client asked for this first: the bio and the highlights. A profile people can read in three seconds.', ar: 'العميلة طلبت ده الأول: البايو والهايلايتس. بروفايل يتقري في تلات ثواني.' },
              handle: 'deabeauty.egypt', avatar: D + 'social-01-profile-picture-1080x1080.webp',
              bio: ['DÉA', 'Pharmaceutical skincare, formulated by a pharmacist.', 'Results speak louder.', 'La Crème Main · Hyalu Cica Serum', 'Order by DM'],
              highlights: [['Products', D + 'social-02-highlight-products-1080x1920.webp'], ['Clients', D + 'social-03-highlight-clients-1080x1920.webp'], ['Reviews', D + 'social-04-highlight-reviews-1080x1920.webp'], ['Routine', D + 'social-05-highlight-routine-1080x1920.webp']] },
            { type: 'grid', label: { en: 'The social grid', ar: 'شبكة السوشيال' }, title: { en: 'One grid for every post.', ar: 'شبكة واحدة لكل بوست.' },
              text: { en: '90 px margin on a 1080 px post. Headline at the top, product in the middle, label and logo on one bottom line. Drag the line to see the grid.',
                      ar: 'هامش 90 بكسل على بوست 1080. العنوان فوق، والمنتج في النص، والكلام الصغير واللوجو على خط واحد تحت. اسحب الخط عشان تشوف الشبكة.' },
              pairs: [[D + 'grid-1-hero-en-1080x1350_annotated.webp', D + 'social-v2_1-hero-en-1080x1350.webp'], [D + 'grid-2-hero-ar-1080x1350_annotated.webp', D + 'social-v2_2-hero-ar-1080x1350.webp']] },
            { type: 'gallery', label: { en: 'Templates', ar: 'التمبلتس' }, title: { en: 'Ready to use.', ar: 'جاهزة للاستخدام.' },
              text: { en: 'Seventeen templates at real size, with live text in English and Arabic.', ar: 'سبعتاشر تمبلت بالمقاس الحقيقي، والكلام فيهم قابل للتعديل بالعربي والإنجليزي.' },
              images: [D + 'social-v2_1-hero-en-1080x1350.webp', D + 'social-v2_2-hero-ar-1080x1350.webp', D + 'social-v2_3-product-detail-1080x1350.webp', D + 'social-v2_4-statement-bilingual-1080x1350.webp', D + 'social-v2_5-story-ar-1080x1920.webp', D + 'social-v2_6-carousel-cover-1080x1350.webp'] },
            { type: 'close', quote: 'Within reach.', credit: { en: 'Brand identity by Abdelmoneim Diab at Triora Agency · December 2026', ar: 'الهوية البصرية: عبدالمنعم دياب مع <bdi dir="ltr">Triora Agency</bdi> · ديسمبر 2026' } }
          ]
        } });
    })();
    /* ReFit Clinic (physical therapy & rehabilitation, past client): YouTube Shorts, in the order the owner sent them.
       16-20 are the newest (sent 2026-12-10) and lead `fresh`. */
    ['R4QW5o111gk', 'axvKysU1BeI', '2m5FOftvp9Q', 'IrZem50OGYQ', 'FpoDZrwiEMg', 'GSBiqlptKS4', 'hIgFJFUP-nQ', 'Jyvv-Wxt05k', 'CjuAAy-FJkg', '54CJP_aB_xg', 'yuw4ulpWLVs', 'eeVkWAuvHJs', 'o7hJJI9ndEk', 'D6iheMkfu5c', 'GjgZJ_A3Ngs', '-adVsYtHQ-U', 'e9XZd_2px2U', 'B2DtfJVP5-Q', 'ZxK1wYW34xw', 'EatmRLIUVKo'].forEach(function (id, i) {
      var n = String(i + 1).padStart(2, '0');
      list.push({ id: 'refit-reel-' + n, category: 'reels', type: 'video', youtube: id, ratio: '9:16', client: 'refit-clinic',
        en: { title: 'Reel ' + n, role: EDIT_EN, decision: null },
        ar: { title: 'ريلز ' + n, role: EDIT_AR, decision: null } });
    });
    /* Triora Agency: YouTube videos the owner sent (Dec 2026): two vertical reels (Shorts) and two horizontal logo animations. */
    [['triora-logo-01', 'motion', 'PAqBvAvz4Co', '16:9', ['Triora Lens: logo animation', 'تريورا لينس: لوجو أنيميشن'], ['Logo animation', 'لوجو أنيميشن']],
     ['triora-logo-02', 'motion', 'XEPvzAQblpA', '16:9', ['Triora SignalDot: logo animation', 'تريورا سيجنال دوت: لوجو أنيميشن'], ['Logo animation', 'لوجو أنيميشن']],
     ['triora-reel-01', 'reels', 'kCRGEbJupfA', '9:16', ['Reel 01', 'ريلز 01'], [EDIT_EN, EDIT_AR]],
     ['triora-reel-02', 'reels', 'q5ITYqgInYE', '9:16', ['Reel 02', 'ريلز 02'], [EDIT_EN, EDIT_AR]],
     ['triora-reel-03', 'reels', 'fpZtINNvniA', '9:16', ['Reel 03', 'ريلز 03'], [EDIT_EN, EDIT_AR]]].forEach(function (v) {
      list.push({ id: v[0], category: v[1], type: 'video', youtube: v[2], ratio: v[3], client: 'triora',
        en: { title: v[4][0], role: v[5][0], decision: null }, ar: { title: v[4][1], role: v[5][1], decision: null } });
    });
    return list;
  })(),

  /* Experience, taken from the owner's LinkedIn profile (Nov 2026), newest first.
     company: Latin brand name (shown in <bdi> in Arabic); companyName: when the name itself needs translating.
     type / place: employment type and location; summary: paragraph; points: list items. */
  experience: [
    { period: { en: 'Jul 2026 – Present', ar: 'يوليو 2026 – الآن' }, company: 'TRIORA Agency',
      type: { en: 'Part-time', ar: 'دوام جزئي' }, place: { en: 'Cairo, Egypt · Hybrid', ar: 'القاهرة، مصر · هجين' },
      en: { role: 'Multimedia Specialist',
        summary: 'Working with the creative team to develop and deliver high-quality visual and multimedia content, keeping visuals consistent and aligned with each client’s objectives and brand identity.',
        points: ['Graphic design', 'Motion graphics', 'Video editing', 'Creative visual content', 'Visual communication and content development'] },
      ar: { role: 'أخصائي مالتي ميديا',
        summary: 'بشتغل مع الفريق الإبداعي على تطوير وتقديم محتوى بصري ومالتي ميديا عالي الجودة، مع الحفاظ على اتساق الهوية البصرية وتوافقها مع أهداف كل عميل وهويته.',
        points: ['تصميم جرافيك', 'موشن جرافيك', 'مونتاج فيديو', 'محتوى بصري إبداعي', 'تواصل بصري وتطوير محتوى'] } },

    { period: { en: 'Jul 2026 – Present', ar: 'يوليو 2026 – الآن' }, company: 'MB Engineering Group',
      type: { en: 'Full-time', ar: 'دوام كامل' }, place: { en: 'Giza, Egypt · On-site', ar: 'الجيزة، مصر · من المقر' },
      en: { role: 'Graphic Design Specialist', summary: '',
        points: [
          'Lead the visual design execution for multiple subsidiaries and brands within MB Engineering Group.',
          'Create and maintain consistent visual identities across the group’s companies and business units.',
          'Design integrated marketing campaigns, social media content, print materials, catalogs, brochures, presentations, and exhibition assets.',
          'Collaborate with marketing teams and stakeholders across different companies to deliver creative solutions aligned with each brand’s objectives.',
          'Develop creative concepts and visual communication materials while ensuring brand consistency across all touchpoints.',
          'Produce high-quality digital and print-ready designs using Adobe Creative Suite and AI-powered creative tools.'] },
      ar: { role: 'أخصائي تصميم جرافيك', summary: '',
        points: [
          'قيادة التنفيذ البصري لعدد من الشركات والعلامات التجارية التابعة لمجموعة <bdi dir="ltr">MB Engineering Group</bdi>.',
          'بناء هويات بصرية متسقة والحفاظ عليها في شركات المجموعة ووحداتها.',
          'تصميم حملات تسويقية متكاملة ومحتوى سوشيال ميديا ومطبوعات وكتالوجات وبروشورات وعروض تقديمية ومواد معارض.',
          'التعاون مع فرق التسويق وأصحاب القرار في الشركات المختلفة لتقديم حلول إبداعية تخدم أهداف كل علامة.',
          'تطوير أفكار إبداعية ومواد تواصل بصري مع ضمان اتساق الهوية في كل نقاط التواصل.',
          'إنتاج تصميمات رقمية وجاهزة للطباعة بجودة عالية باستخدام <bdi dir="ltr">Adobe Creative Suite</bdi> وأدوات إبداعية بالذكاء الاصطناعي.'] } },

    { period: { en: 'Aug 2026 – Nov 2026', ar: 'أغسطس 2026 – نوفمبر 2026' }, company: 'TRIORA Agency',
      type: { en: 'Freelance', ar: 'عمل حر' }, place: { en: 'Remote', ar: 'عن بعد' },
      en: { role: 'Multimedia Specialist',
        summary: 'Freelance multimedia support for TRIORA Agency on a project basis, especially during high-workload periods, working with the creative team on visual and multimedia projects.',
        points: ['Graphic design', 'Motion graphics', 'Video editing', 'Creative visual content'] },
      ar: { role: 'أخصائي مالتي ميديا',
        summary: 'دعم مالتي ميديا بنظام العمل الحر لوكالة <bdi dir="ltr">TRIORA Agency</bdi> حسب المشروع، خصوصًا في فترات ضغط الشغل، بالتعاون مع الفريق الإبداعي في مشاريع بصرية ومالتي ميديا.',
        points: ['تصميم جرافيك', 'موشن جرافيك', 'مونتاج فيديو', 'محتوى بصري إبداعي'] } },

    { period: { en: 'Apr 2026 – Oct 2026', ar: 'أبريل 2026 – أكتوبر 2026' }, company: null,
      companyName: { en: 'Dr. Mohamed Maghawry', ar: 'د. محمد مغاوري' },
      type: null, place: null,
      en: { role: 'Visual Identity & Video Production Specialist',
        summary: 'Built a cohesive visual presence and produced video content for Dr. Mohamed Maghawry’s religious nasheed projects, turning meaningful messages into visual experiences through design, storytelling and modern production techniques.',
        points: [] },
      ar: { role: 'أخصائي هوية بصرية وإنتاج فيديو',
        summary: 'بناء حضور بصري متكامل وإنتاج فيديوهات لمشاريع الأناشيد الدينية للدكتور محمد مغاوري، وتحويل الرسائل العميقة لتجارب بصرية مؤثرة من خلال التصميم والسرد القصصي وتقنيات الإنتاج الحديثة.',
        points: [] } },

    { period: { en: 'Nov 2025 – Jun 2026', ar: 'نوفمبر 2025 – يونيو 2026' }, company: 'AN Marketing Agency',
      type: { en: 'Full-time', ar: 'دوام كامل' }, place: null,
      en: { role: 'Multimedia Specialist', summary: '',
        points: [
          'Created multimedia content (videos, motion graphics, reels, digital visuals) that supports marketing campaigns and boosts brand presence.',
          'Edited and produced high-quality content using Adobe After Effects, Premiere Pro, Photoshop and Illustrator.',
          'Designed social media visuals and creative assets for Facebook, Instagram, TikTok and LinkedIn.',
          'Collaborated with the creative team on strong visual storytelling and consistent brand communication.'] },
      ar: { role: 'أخصائي مالتي ميديا', summary: '',
        points: [
          'إنتاج محتوى مالتي ميديا (فيديوهات، موشن جرافيك، ريلز، تصميمات رقمية) يدعم الحملات التسويقية ويقوّي حضور العلامة.',
          'مونتاج وإنتاج محتوى عالي الجودة باستخدام <bdi dir="ltr">After Effects</bdi> و <bdi dir="ltr">Premiere Pro</bdi> و <bdi dir="ltr">Photoshop</bdi> و <bdi dir="ltr">Illustrator</bdi>.',
          'تصميم محتوى السوشيال ميديا لفيسبوك وإنستجرام وتيك توك ولينكدإن.',
          'التعاون مع الفريق الإبداعي لتقديم سرد بصري قوي وتواصل متسق للعلامة.'] } },

    { period: { en: 'Jul 2025 – Oct 2026', ar: 'يوليو 2025 – أكتوبر 2026' }, company: null,
      companyName: { en: 'Foreign Trade Training Centre (FTTC), Ministry of Investment and Foreign Trade', ar: 'مركز تدريب التجارة الخارجية، وزارة الاستثمار والتجارة الخارجية' },
      type: { en: 'Part-time', ar: 'دوام جزئي' }, place: { en: 'Remote', ar: 'عن بعد' },
      en: { role: 'Visual & Multimedia Consultant',
        summary: 'Creative consulting and remote design support for the Foreign Trade Training Centre: visual identity, multimedia design and communication materials for official programmes and training initiatives, with consistent branding across all digital platforms.',
        points: [] },
      ar: { role: 'استشاري بصري ومالتي ميديا',
        summary: 'استشارات إبداعية ودعم تصميم عن بعد لمركز تدريب التجارة الخارجية: تطوير الهوية البصرية وتصميم المالتي ميديا ومواد التواصل للبرامج الرسمية والمبادرات التدريبية، مع هوية متسقة على كل المنصات الرقمية.',
        points: [] } },

    { period: { en: 'Aug 2025 – Nov 2025', ar: 'أغسطس 2025 – نوفمبر 2025' }, company: null,
      companyName: { en: 'Foreign Trade Training Centre (FTTC)', ar: 'مركز تدريب التجارة الخارجية' },
      type: { en: 'Full-time', ar: 'دوام كامل' }, place: { en: 'Egypt · Hybrid', ar: 'مصر · هجين' },
      en: { role: 'Graphic Design Specialist', summary: '',
        points: [
          'Designed advertising campaigns for professional training programmes, raising brand visibility.',
          'Developed graphics for external conferences.',
          'Created social media content that increased audience engagement by 30%.'] },
      ar: { role: 'أخصائي تصميم جرافيك', summary: '',
        points: [
          'تصميم حملات إعلانية للبرامج التدريبية المهنية زوّدت من ظهور العلامة.',
          'تصميم الجرافيك الخاص بالمؤتمرات الخارجية.',
          'إنتاج محتوى سوشيال ميديا رفع تفاعل الجمهور بنسبة 30%.'] } },

    { period: { en: 'Nov 2025', ar: 'نوفمبر 2025' }, company: null,
      companyName: { en: 'Career break', ar: 'فترة انتقال مهني' },
      type: null, place: null,
      en: { role: 'Career transition',
        summary: 'A focused shift from general graphic design to creative direction and multimedia production, through practical projects, self-learning and professional collaborations.',
        points: [] },
      ar: { role: 'انتقال مهني',
        summary: 'فترة ركّزت فيها على الانتقال من التصميم الجرافيكي العام لاتجاه إبداعي وإنتاج مالتي ميديا متخصص، من خلال مشاريع عملية وتعلم ذاتي وتعاونات مهنية.',
        points: [] } },

    { period: { en: 'Aug 2022 – Aug 2025', ar: 'أغسطس 2022 – أغسطس 2025' }, company: null,
      companyName: { en: 'Freelance, self-employed', ar: 'عمل حر' },
      type: { en: 'Freelance', ar: 'عمل حر' }, place: { en: 'Egypt · Remote', ar: 'مصر · عن بعد' },
      en: { role: 'Motion Graphic Designer', summary: '', points: [] },
      ar: { role: 'مصمم موشن جرافيك', summary: '', points: [] } },

    { period: { en: 'May 2021 – Jun 2026', ar: 'مايو 2021 – يونيو 2026' }, company: 'VARRO Band',
      type: { en: 'Contract', ar: 'تعاقد' }, place: { en: 'New Cairo, Egypt · Hybrid', ar: 'القاهرة الجديدة، مصر · هجين' },
      en: { role: 'Creative Media Lead',
        summary: 'Built and managed the band’s visual and media presence, connecting its identity with its audience through strategic multimedia work.',
        points: ['Social media design and visual content', 'Music cover artwork', 'Video editing and promotional reels', 'Concert media planning and creative direction',
                 'Event visual identity and campaign preparation', 'Audience engagement content strategy', 'Backstage and live event coverage', 'Brand consistency across digital platforms'] },
      ar: { role: 'قائد الإعلام الإبداعي',
        summary: 'بناء وإدارة الحضور البصري والإعلامي للفرقة، وربط هويتها بجمهورها من خلال شغل مالتي ميديا مخطط.',
        points: ['تصميم السوشيال ميديا والمحتوى البصري', 'تصميم أغلفة الأغاني', 'مونتاج الفيديو والريلز الدعائية', 'تخطيط إعلام الحفلات والتوجيه الإبداعي',
                 'الهوية البصرية للفعاليات وتجهيز الحملات', 'استراتيجية محتوى لتفاعل الجمهور', 'تغطية الكواليس والحفلات الحية', 'اتساق الهوية على المنصات الرقمية'] } }
  ],

  // Contact: taken from the design brief. The old site listed different details; confirm before launch.
  contact: {
    email: 'abdelmoneimashrafdiab@gmail.com',
    phone: '+20 115 074 1729',
    tel: 'tel:+201150741729',
    whatsappNumber: '+20 120 803 0992',
    whatsapp: 'https://wa.me/201208030992',
    socials: [
      { name: 'Behance', url: 'https://www.behance.net/bodadiab' },
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/abdelmoneimdiab/' },
      { name: 'Instagram', url: 'https://www.instagram.com/a_b_d_e_l_moneimdiab_/' },
      { name: 'YouTube', url: 'https://www.youtube.com/@abdelmoneimashraf' },
      { name: 'TikTok', url: 'https://www.tiktok.com/@abdelmoneimdiab' }
    ],
    reel: 'https://drive.google.com/drive/folders/1jIKtJWc1zTp2mR-sIEPpgVQG-CTPOdEz?usp=sharing'
  },

  /* Toolkit (home, after About): each tool with what it is used for. Names stay in English in both languages. */
  tools: {
    apps: [
      { name: 'After Effects', mark: 'Ae', use: { en: 'Motion graphics', ar: 'موشن جرافيك' } },
      { name: 'Premiere Pro', mark: 'Pr', use: { en: 'Editing', ar: 'مونتاج' } },
      { name: 'DaVinci Resolve', mark: 'Dv', use: { en: 'Colour grading', ar: 'تلوين' } },
      { name: 'Photoshop', mark: 'Ps', use: { en: 'Retouching and compositing', ar: 'ريتاتش وتركيب' } },
      { name: 'Illustrator', mark: 'Ai', use: { en: 'Vector and brand assets', ar: 'فيكتور وعناصر الهوية' } },
      { name: 'InDesign', mark: 'Id', use: { en: 'Print and layouts', ar: 'طباعة ولياوت' } },
      { name: 'Blender', mark: 'Bl', use: { en: '3D', ar: 'ثري دي' } }
    ],
    ai: [
      { name: 'ChatGPT', mark: 'Gpt', use: { en: 'Ideas and scripts', ar: 'أفكار وسكريبتات' } },
      { name: 'Claude', mark: 'Cl', use: { en: 'Workflows and planning', ar: 'ورك فلو وتنظيم التاسكات' } },
      { name: 'Gemini', mark: 'Ge', use: { en: 'Research', ar: 'بحث' } },
      { name: 'Google Flow / Veo', mark: 'Veo', use: { en: 'AI video', ar: 'فيديو بالذكاء الاصطناعي' } },
      { name: 'Kling', mark: 'Kl', use: { en: 'AI video', ar: 'فيديو بالذكاء الاصطناعي' } },
      { name: 'Higgsfield', mark: 'Hf', use: { en: 'Cinematic camera moves', ar: 'حركات كاميرا سينمائية' } },
      { name: 'Runway', mark: 'Rw', use: { en: 'AI video and editing', ar: 'فيديو ومونتاج بالذكاء الاصطناعي' } }
    ]
  },

  /* Fresh off the timeline (home): the newest work, newest first. Each entry points at a project in
     `projects` and carries the month it was finished.
     Kept equal to the list picked in the admin dashboard (Supabase), 2026-12-10. */
  fresh: [
    { id: 'triora-logo-01', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'triora-reel-02', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'triora-logo-02', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'triora-reel-01', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'dea-identity', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'refit-reel-16', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'refit-reel-17', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'refit-reel-18', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'refit-reel-19', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'refit-reel-20', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'mw-reel-01', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'whwm-video-07', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'whwm-video-17', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'mw-reel-02', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'mw-reel-03', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'whwm-video-21', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'mw-reel-04', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'an-reel-04', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'ag-reel-02', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } },
    { id: 'ag-reel-04', date: { en: 'Dec 2026', ar: 'ديسمبر 2026' } }
  ],

  /* The rig (#/rig): the owner's workstation, read from the machine on 2026-12-08.
     part ids match the meshes in the 3D case (assets/js/rig-3d.js). */
  rig: [
    { part: 'gpu', en: { k: 'Graphics card', v: 'NVIDIA GeForce RTX 5070 Ti', d: '16 GB GDDR7. GPU rendering, AI video and local models on CUDA.' },
      ar: { k: 'كارت الشاشة', v: 'NVIDIA GeForce RTX 5070 Ti', d: '16 جيجا GDDR7. رندر على الكارت، فيديو بالذكاء الاصطناعي، وموديلات شغالة على الجهاز.' } },
    { part: 'cpu', en: { k: 'Processor', v: 'Intel Core i5-12600K', d: '10 cores, 16 threads. Encoding, exports and multitasking.' },
      ar: { k: 'البروسيسور', v: 'Intel Core i5-12600K', d: '10 أنوية و16 ثريد. تصدير وإنكودنج وشغل على كذا برنامج مع بعض.' } },
    { part: 'ram', en: { k: 'Memory', v: '48 GB DDR4-3200', d: 'Four sticks. Long timelines, heavy comps and big Photoshop files.' },
      ar: { k: 'الرامات', v: '48 GB DDR4-3200', d: 'أربع رامات. تايم لاين طويل، كومبوزيشن تقيلة، وملفات فوتوشوب كبيرة.' } },
    { part: 'board', en: { k: 'Motherboard', v: 'MSI PRO Z690-A DDR4', d: 'Z690 chipset, PCIe 4.0 NVMe slots.' },
      ar: { k: 'المازربورد', v: 'MSI PRO Z690-A DDR4', d: 'شيبست Z690 ومداخل NVMe بسرعة PCIe 4.0.' } },
    { part: 'ssd', en: { k: 'Storage', v: 'Corsair MP600 PRO NH 1 TB NVMe', d: 'Plus a 250 GB NVMe, a 4 TB hard drive and a 4 TB external for archives.' },
      ar: { k: 'التخزين', v: 'Corsair MP600 PRO NH 1 TB NVMe', d: 'ومعاه NVMe ‏250 جيجا، وهارد 4 تيرا، وهارد خارجي 4 تيرا للأرشيف.' } }
  ],

  ui: {
    en: {
      title: 'Abdelmoneim Diab | Visual & Motion Lab',
      nav: { home: 'Home', work: 'Work', experience: 'Experience', contact: 'Contact', rig: 'The rig' },
      seeWork: 'See the work',
      getInTouch: 'Get in touch',
      clientsLabel: 'Selected clients',
      aboutTitle: 'About me',
      city: 'Cairo',
      available: 'Available for new projects',
      scroll: 'Scroll',
      hello: 'Hi there',
      edition: 'Portfolio 2026',
      menu: 'Menu',
      menuClose: 'Close',
      navSig: { home: 'H{O}ME', work: 'W{O}RK', experience: 'EXPER{I}ENCE', contact: 'C{O}NTACT', rig: 'THE R{I}G' },
      workGiant: 'W{O}RK',
      selected: 'Selected pieces',
      footName: 'ABDEL M{O}NEIM ASHR{A}F',
      rights: 'All rights reserved.',
      circleTitle: 'CREATIVE C{I}RCLE',
      clientsTitle: 'Clients & industries',
      groupCount: 'companies', groupOpen: 'See the companies', groupClose: 'Close',
      clientsIntro: 'The companies I have worked with, and the industries they work in. Open one to see what I made for it.',
      open: 'Open',
      back: '← Back to Home',
      aboutCompany: 'About the company',
      industry: 'Industry',
      myRole: 'My role',
      pending: 'To be added',
      storyPending: 'The story behind this work is being written: the challenge, why it was made, and how it was produced with the team.',
      itemsPending: 'Work for this category is being prepared.',
      producedFor: 'Produced for',
      workTitle: 'Work',
      workIntro: 'Five kinds of work, each shown in the format it was made for.',
      all: 'All',
      client: 'Client',
      role: 'Role',
      decision: 'Visual decision',
      toAdd: 'To be added',
      independent: 'Independent',
      emptyCat: 'Projects for this category are being prepared.',
      play: 'Play',
      view: 'View',
      close: 'Close',
      experienceTitle: 'Experience',
      experienceIntro: 'Where I have worked and what I was responsible for.',
      education: 'Education',
      certsTitle: 'Licenses & certifications',
      certsIntro: 'Courses and credentials, each with its original certificate.',
      viewCredential: 'View credential',
      via: 'via',
      courses: 'courses',
      credentialId: 'Credential ID',
      viewAll: 'View all',
      openDrive: 'Open in Google Drive',
      slides: 'slides', showAll: 'Show all',
      backShort: 'Back', prevWork: 'Previous piece', nextWork: 'Next piece',
      prevSlide: 'Previous slide', nextSlide: 'Next slide', slideOf: 'Slide', moreDetails: 'Show details', lessDetails: 'Hide details',
      drag: 'Drag', prev: 'Previous', next: 'Next',
      contactTitle: 'Let’s make something people stop for.',
      contactIntro: 'For projects, roles and collaborations.',
      email: 'Email',
      phone: 'Phone',
      whatsappLabel: 'WhatsApp Business',
      elsewhere: 'Elsewhere',
      reel: 'Video reel',
      based: 'Based in Cairo, Egypt',
      ndaNote: 'Some agency and corporate work is under NDA and can be shown privately.',
      ratios: { '9:16': 'Reels', '4:5': 'Social', '16:9': 'Commercials' },
      langLabel: 'Language',
      toolsApps: 'Software', toolsAi: 'AI tools', kitTitle: 'Toolkit', kitHint: 'Point at a tool', kitClose: 'Close',
      kitLead: 'I build AI workflows that plan my tasks, speed up my edits and produce content, all running on my own machine.',
      idnKind: 'Brand identity', idnCopied: 'Copied', idnCompare: 'Show the grid',
      freshKinds: { all: 'All', video: 'Videos', identity: 'Brand identity', design: 'Design' },
      freshTitle: 'Fresh off the t{i}meline', freshIntro: 'The newest pieces, straight from the edit. Newest first.', freshNew: 'New', freshLink: 'New work',
      rigGiant: 'THE R{I}G', rigIntro: 'The machine every frame is made on. Turn it, point at a part, click to look inside.', rigWhole: 'Whole rig', rigHint: 'Drag to turn. Click a part to look inside.', rigFallback: 'The 3D view needs WebGL. Here is the full spec sheet.', rigUse: 'What it means for your project', rigUses: ['4K editing and colour grading without proxies', 'GPU rendering in Blender and After Effects', 'AI video and image tools run on my own machine, so files stay private']
    },
    ar: {
      title: 'عبد المنعم دياب | معمل بصري وموشن',
      nav: { home: 'الرئيسية', work: 'الأعمال', experience: 'الخبرات', contact: 'تواصل', rig: 'الجهاز' },
      seeWork: 'شوف الأعمال',
      getInTouch: 'تواصل معايا',
      clientsLabel: 'عملاء اشتغلت معاهم',
      aboutTitle: 'عنّي',
      city: 'القاهرة',
      available: 'متاح لمشاريع جديدة',
      scroll: 'انزل',
      hello: 'أهلًا',
      edition: 'بورتفوليو 2026',
      menu: 'القائمة',
      menuClose: 'إغلاق',
      navSig: { home: 'الرئيسية', work: 'الأعمال', experience: 'الخبرات', contact: 'تواصل', rig: 'الجهاز' },
      workGiant: 'الأعمال',
      selected: 'مختارات',
      footName: 'عبد {المنعم} أشرف',
      rights: 'كل الحقوق محفوظة.',
      circleTitle: 'شركــاء الإبــداع',
      clientsTitle: 'العملاء والمجالات',
      groupCount: 'شركات', groupOpen: 'شوف الشركات', groupClose: 'إغلاق',
      clientsIntro: 'الشركات اللي اشتغلت معاها، والمجالات اللي بتشتغل فيها. افتح أي شركة وشوف عملت لها إيه.',
      open: 'افتح',
      back: 'العودة للرئيسية →',
      aboutCompany: 'عن الشركة',
      industry: 'المجال',
      myRole: 'دوري',
      pending: 'هيتضاف قريب',
      storyPending: 'قصة الشغل ده بتتكتب: التحدي، وليه اتعمل، وإزاي اتنفّذ مع الفريق.',
      itemsPending: 'شغل القسم ده بيتجهّز.',
      producedFor: 'اتعمل لـ',
      workTitle: 'الأعمال',
      workIntro: 'خمس أنواع من الشغل، كل نوع معروض بالمقاس اللي اتعمل له.',
      all: 'الكل',
      client: 'العميل',
      role: 'دوري',
      decision: 'القرار البصري',
      toAdd: 'هيتضاف قريب',
      independent: 'شغل مستقل',
      emptyCat: 'مشاريع القسم ده بتتجهّز.',
      play: 'تشغيل',
      view: 'عرض',
      close: 'إغلاق',
      experienceTitle: 'الخبرات',
      experienceIntro: 'الأماكن اللي اشتغلت فيها وكنت مسؤول عن إيه.',
      education: 'التعليم',
      certsTitle: 'الرخص والشهادات',
      certsIntro: 'كورسات وشهادات، كل واحدة بالشهادة الأصلية بتاعتها.',
      viewCredential: 'شوف الشهادة',
      via: 'عبر',
      courses: 'كورسات',
      credentialId: 'رقم الشهادة',
      viewAll: 'شوف الكل',
      openDrive: 'افتحه على جوجل درايف',
      slides: 'سلايدات', showAll: 'شوف الكل',
      backShort: 'رجوع', prevWork: 'الشغل اللي قبله', nextWork: 'الشغل اللي بعده',
      prevSlide: 'السلايد اللي قبلها', nextSlide: 'السلايد اللي بعدها', slideOf: 'سلايد', moreDetails: 'شوف التفاصيل', lessDetails: 'اخفي التفاصيل',
      drag: 'اسحب', prev: 'السابق', next: 'التالي',
      contactTitle: 'يلا نعمل حاجة توقّف اللي بيتفرج.',
      contactIntro: 'للمشاريع والوظائف والتعاون.',
      email: 'البريد الإلكتروني',
      phone: 'التليفون',
      whatsappLabel: 'واتساب البيزنس',
      elsewhere: 'حساباتي',
      reel: 'فيديو الأعمال',
      based: 'مقيم في القاهرة، مصر',
      ndaNote: 'جزء من شغل الوكالات والشركات تحت اتفاقية سرية، وممكن أعرضه بشكل خاص.',
      ratios: { '9:16': 'ريلز', '4:5': 'سوشيال', '16:9': 'إعلانات' },
      langLabel: 'اللغة',
      toolsApps: 'البرامج', toolsAi: 'أدوات الذكاء الاصطناعي', kitTitle: 'الأدوات', kitHint: 'قف على أي أداة', kitClose: 'اقفل',
      kitLead: 'بعمل ورك فلو بالذكاء الاصطناعي بينظّم تاسكاتي، ويسرّع المونتاج، ويطلّع المحتوى، وكله شغال على جهازي.',
      idnKind: 'هوية بصرية', idnCopied: 'اتنسخ', idnCompare: 'اظهر الشبكة',
      freshKinds: { all: 'الكل', video: 'فيديوهات', identity: 'هوية بصرية', design: 'تصميم' },
      freshTitle: 'طازة من التايم لاين', freshIntro: 'أحدث الشغل، خارج من المونتاج على طول. الأحدث الأول.', freshNew: 'جديد', freshLink: 'شغل جديد',
      rigGiant: 'الجهاز', rigIntro: 'الجهاز اللي كل فريم بيتعمل عليه. لفّه، وقف على أي قطعة، ودوس عشان تدخل جواه.', rigWhole: 'الجهاز كله', rigHint: 'اسحب عشان تلف. دوس على قطعة عشان تدخل جوه.', rigFallback: 'العرض الـ 3D محتاج WebGL. دي المواصفات كاملة.', rigUse: 'ده يفرق في مشروعك إزاي', rigUses: ['مونتاج وتلوين <bdi dir="ltr">4K</bdi> من غير بروكسي', 'رندر على كارت الشاشة في <bdi dir="ltr">Blender</bdi> و <bdi dir="ltr">After Effects</bdi>', 'أدوات الفيديو والصور بالذكاء الاصطناعي شغالة على جهازي، فملفاتك بتفضل عندي']
    }
  }
};
