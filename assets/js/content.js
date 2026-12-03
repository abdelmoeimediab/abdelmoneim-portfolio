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
    { image: 'assets/circle/heba.webp', nameEn: 'Heba', nameAr: 'هبه', roleEn: 'Marketing Specialist', roleAr: 'أخصائية تسويق' }
  ],

  /* Clients the owner works with right now (ids from `companies`). The About list counts these as "Current clients";
     "Clients" counts every company in `companies`, so adding a company (with or without its logo) updates both numbers. */
  currentClients: ['triora', 'mb-engineering', 'sha7en', 'mb-logistics', 'mb-industrial', 'mb-electrical', 'beta-electric', 'hd-hyundai-electric', 'matador'],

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
        roleEn: '', roleAr: '' }, logo('hd-hyundai-electric')),
      co({ id: 'matador', nameEn: 'E-Matador', nameAr: 'إي ماتادور (<bdi dir="ltr">E-Matador</bdi>)',
        industryEn: 'Electrical Products Marketplace', industryAr: 'منصة بيع المنتجات الكهربائية',
        aboutEn: 'An Egyptian online marketplace for the electrical industry, founded in 2022 in Dokki, Giza, where buyers and sellers trade electrical products with fast delivery and flexible payment options.',
        aboutAr: 'منصة مصرية للبيع والشراء أونلاين في قطاع الكهرباء، تأسست عام 2022 في الدقي بالجيزة، بتجمع البائعين والمشترين للمنتجات الكهربائية مع توصيل سريع وطرق دفع مرنة.',
        roleEn: '', roleAr: '' }, logo('matador')),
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
      co({ id: 'sky-city', nameEn: 'Sky City El Galala', nameAr: 'سكاي سيتي الجلالة (<bdi dir="ltr">Sky City El Galala</bdi>)',
        industryEn: 'Mountain Tourism Resort & Real Estate', industryAr: 'منتجع سياحي وتطوير عقاري',
        aboutEn: 'An integrated 282-acre mountain-top residential and tourism resort by Pyramids Developments on the Galala Plateau in Ain Sokhna, situated 750 meters above sea level with panoramic Red Sea views, lagoons, and terraced architecture.',
        aboutAr: 'منتجع سياحي وسكني متكامل على مساحة 282 فداناً من تطوير <bdi dir="ltr">Pyramids Developments</bdi> على هضبة الجلالة بالعين السخنة بارتفاع 750 متراً فوق سطح البحر بإطلالات بانورامية على البحر الأحمر وبحيرات صناعية ومصاطب متدرجة.',
        roleEn: '', roleAr: '' }, logo('sky-city')),
      co({ id: 'whwm', short: 'WHWM', nameEn: 'World Hotel World Management (WHWM)', nameAr: 'وورلد هوتيل وورلد مانجمنت (<bdi dir="ltr">WHWM</bdi>)',
        industryEn: 'Hospitality & Facility Management', industryAr: 'إدارة الفنادق والضيافة والمنشآت',
        aboutEn: 'A French-Egyptian hospitality and facility management company based at Grand Square Mall in Cairo, specializing in operating and managing hotels, resorts, commercial buildings, and residential destinations to French hospitality standards.',
        aboutAr: 'شركة مصرية فرنسية لإدارة الفنادق والمنشآت مقرها <bdi dir="ltr">Grand Square Mall</bdi>، متخصصة في تشغيل وإدارة الفنادق والمنتجعات والمباني التجارية والسكنية وفق معايير الضيافة الفرنسية.',
        roleEn: '', roleAr: '' }),
      co({ id: 'essec-solar', nameEn: 'ESSEC Solar Engineering', nameAr: 'إيسيك للطاقة الشمسية (<bdi dir="ltr">ESSEC Solar</bdi>)',
        industryEn: 'Renewable Energy & Solar Engineering', industryAr: 'الطاقة المتجددة وهندسة الطاقة الشمسية',
        aboutEn: 'An Egyptian solar energy engineering firm delivering end-to-end design, installation, and maintenance for grid-tied and off-grid solar plants, solar irrigation pumps, solar water heating, desalination, and backup UPS systems.',
        aboutAr: 'شركة مصرية متخصصة في هندسة وحلول الطاقة الشمسية، تقدم خدمات التصميم والتركيب والصيانة لمحطات الطاقة الشمسية وطلمبات الري بالطاقة الشمسية وسخانات المياه الشمسية وأنظمة التحلية والطاقة الاحتياطية.',
        roleEn: '', roleAr: '',
        categories: [
          { key: 'videos', labelEn: 'Reels', labelAr: 'ريلز', introEn: '', introAr: '', items: ['essec-reel-01', 'essec-reel-02', 'essec-reel-03', 'essec-reel-04', 'essec-reel-05', 'essec-reel-06', 'essec-reel-07', 'essec-reel-08', 'essec-reel-09', 'essec-reel-10', 'essec-reel-11', 'essec-reel-12', 'essec-reel-13', 'essec-reel-14', 'essec-reel-15', 'essec-reel-16', 'essec-reel-17', 'essec-reel-18', 'essec-reel-19', 'essec-reel-20', 'essec-reel-21', 'essec-reel-22', 'essec-reel-23', 'essec-reel-24', 'essec-reel-25'] },
          { key: 'social', labelEn: 'Social media', labelAr: 'سوشيال ميديا', introEn: '', introAr: '', items: ['essec-gif-01'] }
        ] }),
      co({ id: 'rentex', nameEn: 'Rentex', nameAr: 'رنتكس لتأجير السيارات (<bdi dir="ltr">Rentex</bdi>)',
        industryEn: 'Car Rental & Corporate Fleet Services', industryAr: 'تأجير السيارات وخدمات الأساطيل',
        aboutEn: 'Founded in 2015 in 6th of October City, Rentex is an Egyptian car rental company providing daily, monthly, and corporate vehicle rentals with or without a driver across Greater Cairo and Giza branches.',
        aboutAr: 'شركة مصرية لتأجير السيارات تأسست عام 2015 في 6 أكتوبر، تقدم خدمات التأجير اليومي والشهري وتأجير أساطيل الشركات بسائق أو بدون عبر فروعها في القاهرة الكبرى والجيزة.',
        roleEn: '', roleAr: '' }),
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
        roleEn: 'Multimedia Specialist (part-time): the agency’s own visual identity and motion campaigns.', roleAr: 'أخصائي مالتي ميديا (دوام جزئي): الهوية البصرية للوكالة نفسها وحملات الموشن.' }),
      co({ id: 'kosharista', nameEn: 'Kosharista', nameAr: 'كشريستا (<bdi dir="ltr">Kosharista</bdi>)',
        industryEn: 'Food & Beverage — Egyptian Restaurant', industryAr: 'مطاعم ومأكولات مصرية',
        aboutEn: 'A modern Egyptian koshary restaurant located in Champs Elysees Mall in the New Administrative Capital, serving signature koshary portions for dine-in, plaza seating, and delivery.',
        aboutAr: 'مطعم كشري مصري عصري يقع في مول شانزليزيه بالعاصمة الإدارية الجديدة، يقدم الكشري المصري بأحجام متنوعة مع خدمة الصالة والجلسات الخارجية والتوصيل.',
        roleEn: '', roleAr: '' }, logo('kosharista')),
      co({ id: 'lafah-w-lazah', nameEn: 'Lafah w Lazah', nameAr: 'لفة ولذة (<bdi dir="ltr">Lafah w Lazah</bdi>)',
        industryEn: 'Food & Beverage — Fast-Casual Street Food', industryAr: 'مطاعم ومأكولات سريعة',
        aboutEn: 'An Egyptian fast-casual restaurant at Champs Elysees Mall in the New Administrative Capital, specializing in freshly pan-cooked spiced meat and signature Egyptian street-food sandwiches.',
        aboutAr: 'مطعم مأكولات سريعة مصرية في مول شانزليزيه بالعاصمة الإدارية الجديدة، متخصص في الساندوتشات المصرية الطازجة والمطبوخة على الجريل بخلطات وصوصات مميزة.',
        roleEn: '', roleAr: '' }),
      co({ id: 'planet-of-skills', nameEn: 'Planet of Skills', nameAr: 'كوكب المهارات (<bdi dir="ltr">Planet of Skills</bdi>)',
        industryEn: 'Kids’ Education & Animated Digital Media', industryAr: 'تعليم الأطفال والإعلام الرقمي التفاعلي',
        aboutEn: 'An Egyptian kids’ educational media brand producing short-form animated podcast episodes and visual explainers that teach children life skills, social awareness, healthy habits, and science concepts in Arabic and English.',
        aboutAr: 'علامة إعلامية تعليمية مصرية للأطفال تنتج حلقات بودكاست قصيرة وفيديوهات أنيميشن تفاعلية لتنمية المهارات الحياتية والاجتماعية وتبسيط المفاهيم العلمية للأطفال بالعربية والإنجليزية.',
        roleEn: '', roleAr: '' }),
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
  featured: ['social-01', 'ag-reel-01', 'social-02', 'ag-reel-05', 'social-03', 'ag-reel-09', 'social-04', 'ag-reel-14'],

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
    var social = [
      { file: 'social-01', en: 'Life is commitment', ar: 'الحياة التزام' },
      { file: 'social-02', en: 'Mastery and discipline', ar: 'السيادة والانضباط' },
      { file: 'social-03', en: 'Ambition and speed', ar: 'الطموح والسرعة' },
      { file: 'social-04', en: 'Action and hope', ar: 'العمل والأمل' }
    ];
    social.forEach(function (s) {
      list.push({
        id: s.file, category: 'social', type: 'image', src: 'assets/work/' + s.file + '.webp', ratio: '1:1', client: null,
        en: { title: s.en, role: 'Arabic typography and layout', decision: null },
        ar: { title: s.ar, role: 'تايبوجرافي عربي وتنسيق', decision: null }
      });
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
      '1xppjtNsFwxtH2ePKgfX8WcM3zzS1In-i'
    ], 'Reel', 'ريلز', EDIT_EN, EDIT_AR);
    drive('essec-solar', 'essec-gif', 'social', 'image', '1:1', [
      '1SVQhhyN85WBz9kbm5Z8FSd77NPd0afgg'
    ], 'Animated post', 'بوست متحرك', 'Motion design', 'موشن ديزاين');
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
    email: 'abdelmoneim.ashraf.diab@gmail.com',
    phone: '+20 112 202 6078',
    whatsapp: 'https://wa.me/201122026078',
    socials: [
      { name: 'Behance', url: 'https://www.behance.net/bodadiab' },
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/abdelmoneimdiab/' },
      { name: 'Instagram', url: 'https://www.instagram.com/a_b_d_e_l_moneimdiab_/' },
      { name: 'YouTube', url: 'https://www.youtube.com/@abdelmoneimashraf' },
      { name: 'TikTok', url: 'https://www.tiktok.com/@abdelmoneimdiab' }
    ],
    reel: 'https://drive.google.com/drive/folders/1jIKtJWc1zTp2mR-sIEPpgVQG-CTPOdEz?usp=sharing'
  },

  ui: {
    en: {
      title: 'Abdelmoneim Diab | Visual & Motion Lab',
      nav: { home: 'Home', work: 'Work', experience: 'Experience', contact: 'Contact' },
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
      navSig: { home: 'H{O}ME', work: 'W{O}RK', experience: 'EXPER{I}ENCE', contact: 'C{O}NTACT' },
      workGiant: 'W{O}RK',
      selected: 'Selected pieces',
      footName: 'ABDEL M{O}NEIM ASHR{A}F',
      rights: 'All rights reserved.',
      circleTitle: 'CREATIVE C{I}RCLE',
      clientsTitle: 'Clients & industries',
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
      drag: 'Drag', prev: 'Previous', next: 'Next',
      contactTitle: 'Let’s make something people stop for.',
      contactIntro: 'For projects, roles and collaborations.',
      email: 'Email',
      phone: 'Phone and WhatsApp',
      elsewhere: 'Elsewhere',
      reel: 'Video reel',
      based: 'Based in Cairo, Egypt',
      ndaNote: 'Some agency and corporate work is under NDA and can be shown privately.',
      ratios: { '9:16': 'Reels', '4:5': 'Social', '16:9': 'Commercials' },
      langLabel: 'Language'
    },
    ar: {
      title: 'عبد المنعم دياب | معمل بصري وموشن',
      nav: { home: 'الرئيسية', work: 'الأعمال', experience: 'الخبرات', contact: 'تواصل' },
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
      navSig: { home: 'الرئيسية', work: 'الأعمال', experience: 'الخبرات', contact: 'تواصل' },
      workGiant: 'الأعمال',
      selected: 'مختارات',
      footName: 'عبد {المنعم} أشرف',
      rights: 'كل الحقوق محفوظة.',
      circleTitle: 'شركــاء الإبــداع',
      clientsTitle: 'العملاء والمجالات',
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
      drag: 'اسحب', prev: 'السابق', next: 'التالي',
      contactTitle: 'يلا نعمل حاجة توقّف اللي بيتفرج.',
      contactIntro: 'للمشاريع والوظائف والتعاون.',
      email: 'البريد الإلكتروني',
      phone: 'التليفون وواتساب',
      elsewhere: 'حساباتي',
      reel: 'فيديو الأعمال',
      based: 'مقيم في القاهرة، مصر',
      ndaNote: 'جزء من شغل الوكالات والشركات تحت اتفاقية سرية، وممكن أعرضه بشكل خاص.',
      ratios: { '9:16': 'ريلز', '4:5': 'سوشيال', '16:9': 'إعلانات' },
      langLabel: 'اللغة'
    }
  }
};
