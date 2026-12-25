import { JournalArticle, Language, ProcessStage, ServiceItem } from '../types';

export interface SiteContent {
  nav: {
    home: string;
    services: string;
    process: string;
    philosophy: string;
    journal: string;
    contact: string;
    startProject: string;
    searchPlaceholder: string;
    menuLabel: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    replayIntroLabel: string;
    studioNoteLabel: string;
    studioNoteText: string;
    scrollPrompt: string;
    summaryItems: {
      label: string;
      text: string;
    }[];
    yellowStripItems: {
      index: string;
      label: string;
      value: string;
      example: string;
    }[];
  };
  homeSections: {
    servicesIntroLabel: string;
    servicesIntroTitle: string;
    servicesIntroBody: string;
    viewAllServices: string;
    processIntroLabel: string;
    processIntroTitle: string;
    processIntroBody: string;
    viewFullProcess: string;
    philosophyQuoteLabel: string;
    philosophyHeadline: string;
    philosophyBody: string;
    philosophyPoints: { title: string; body: string }[];
    readPhilosophy: string;
    journalLabel: string;
    journalTitle: string;
    viewAllJournal: string;
    closingLabel: string;
    closingTitle: string;
    closingBody: string;
    closingCta: string;
    closingSecondary: string;
  };
  servicesPage: {
    kicker: string;
    title: string;
    subtitle: string;
    saasNoteTitle: string;
    saasNoteBody: string;
    expandHint: string;
    collapseHint: string;
    startWithService: string;
    principlesLabel: string;
    principlesTitle: string;
    principles: {
      index: string;
      title: string;
      description: string;
    }[];
  };
  services: ServiceItem[];
  processPage: {
    kicker: string;
    title: string;
    subtitle: string;
    deliverablesLabel: string;
    communicationLabel: string;
    ownershipLabel: string;
    rhythmLabel: string;
    guaranteesLabel: string;
    guaranteesTitle: string;
    guarantees: {
      index: string;
      title: string;
      body: string;
    }[];
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
  };
  processStages: ProcessStage[];
  scopeBuilder: {
    kicker: string;
    title: string;
    subtitle: string;
    stepPrefix: string;
    steps: {
      step1Title: string;
      step1Sub: string;
      step2Title: string;
      step2Sub: string;
      step3Title: string;
      step3Sub: string;
      step4Title: string;
      step4Sub: string;
    };
    projectTypes: {
      id: string;
      index: string;
      title: string;
      description: string;
    }[];
    platforms: {
      id: string;
      title: string;
      description: string;
    }[];
    timelines: {
      id: string;
      index: string;
      title: string;
      description: string;
      horizon: string;
    }[];
    form: {
      nameLabel: string;
      namePlaceholder: string;
      companyLabel: string;
      companyPlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      notesLabel: string;
      notesPlaceholder: string;
    };
    actions: {
      back: string;
      next: string;
      copyBrief: string;
      copied: string;
      submit: string;
      reset: string;
    };
    briefCard: {
      title: string;
      emptyType: string;
      emptyPlatforms: string;
      emptyTimeline: string;
      emptyContact: string;
      typeLabel: string;
      platformsLabel: string;
      timelineLabel: string;
      contactLabel: string;
      notesLabel: string;
      readyStatus: string;
    };
    validation: {
      selectType: string;
      selectPlatform: string;
      selectTimeline: string;
      enterNameEmail: string;
      validEmail: string;
    };
    submitted: {
      title: string;
      body: string;
      referenceLabel: string;
      newBrief: string;
    };
  };
  philosophyPage: {
    kicker: string;
    title: string;
    subtitle: string;
    manifestoTitle: string;
    manifestoParagraphs: string[];
    pillarsLabel: string;
    pillars: {
      index: string;
      title: string;
      body: string;
    }[];
    saasVenturesLabel: string;
    saasVenturesTitle: string;
    saasVenturesBody: string;
    saasVenturesPoints: string[];
    comparisonLabel: string;
    comparisonTitle: string;
    comparisonHeaders: {
      dimension: string;
      generic: string;
      bespoke: string;
    };
    comparisonRows: {
      dimension: string;
      generic: string;
      bespoke: string;
    }[];
  };
  journalPage: {
    kicker: string;
    title: string;
    subtitle: string;
    allCategories: string;
    readArticle: string;
    backToJournal: string;
    previousArticle: string;
    nextArticle: string;
    fontSizeLabel: string;
    closeReader: string;
  };
  articles: JournalArticle[];
  contactPage: {
    kicker: string;
    title: string;
    subtitle: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    topicLabel: string;
    topics: string[];
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    directLabel: string;
    emailTitle: string;
    locationTitle: string;
    locationValue: string;
    hoursTitle: string;
    hoursValue: string;
    scopePromptTitle: string;
    scopePromptBody: string;
    scopePromptCta: string;
    validationError: string;
    successTitle: string;
    successBody: string;
  };
  commandPalette: {
    placeholder: string;
    pagesGroup: string;
    servicesGroup: string;
    journalGroup: string;
    actionsGroup: string;
    switchLanguage: string;
    noResults: string;
    hintNavigate: string;
    hintSelect: string;
    hintClose: string;
  };
  footer: {
    tagline: string;
    sitemapTitle: string;
    capabilitiesTitle: string;
    studioTitle: string;
    localTimeLabel: string;
    istanbulLabel: string;
    copyright: string;
    openScope: string;
  };
}

export const CONTENT: Record<Language, SiteContent> = {
  tr: {
    nav: {
      home: 'Ana Sayfa',
      services: 'Hizmetler',
      process: 'Süreç',
      philosophy: 'Felsefe',
      journal: 'Günlük',
      contact: 'İletişim',
      startProject: 'Proje Başlat',
      searchPlaceholder: 'Ara veya git...',
      menuLabel: 'Menü',
    },
    hero: {
      kicker: 'PLUNZ LABS · ÖZEL YAZILIM & SAAS MÜHENDİSLİK STÜDYOSU',
      headline: 'İhtiyacınız olan yazılım, sade ve eksiksiz.',
      subtitle:
        'Plunz Labs, hazır paketlere sığmayan şirketler için sıfırdan özel yazılımlar (ERP, operasyon paneli, B2B portal, web ve mobil) ve ölçeklenebilir SaaS sistemleri geliştirir.',
      primaryCta: 'Projenizi Anlatın',
      secondaryCta: 'Nasıl Çalışıyoruz?',
      replayIntroLabel: '3B Tanıtımı İzle',
      studioNoteLabel: 'YAKLAŞIM',
      studioNoteText:
        'Hazır paketlere sığmayan iş süreçleri için sıfırdan, tam kod sahipliğiyle mühendislik.',
      scrollPrompt: 'Aşağı kaydır',
      summaryItems: [
        {
          label: 'Ne Yapıyoruz?',
          text: 'Hazır ürün satmıyoruz; iş akışınıza özel web, mobil, kurumsal yazılım ve SaaS sistemleri kodluyoruz.',
        },
        {
          label: 'Kimler İçin?',
          text: 'Operasyonunu Excel ve dağınık araçlardan kurtarmak isteyen şirketler ve yeni SaaS girişimleri.',
        },
        {
          label: 'Nasıl Teslim?',
          text: '4 şeffaf aşama, haftalık çalışan demolar ve proje sonunda %100 size ait kaynak kod.',
        },
      ],
      yellowStripItems: [
        {
          index: '01',
          label: 'ÖZEL YAZILIM',
          value: 'İş akışınıza birebir uyumlu kurumsal web, mobil ve operasyon sistemleri',
          example: 'Örn: Özel ERP, lojistik paneli, B2B sipariş portalı',
        },
        {
          index: '02',
          label: 'SAAS MÜHENDİSLİĞİ',
          value: 'Çok kiracılı bulut mimarileri ve geliştirme aşamasındaki kendi SaaS girişimlerimiz',
          example: 'Örn: Abonelik tabanlı bulut platformları, dikey SaaS',
        },
        {
          index: '03',
          label: 'SİSTEM & ARAYÜZ',
          value: 'Karmaşık süreçleri sadeleştiren okunaklı arayüzler ve sürdürülebilir mimari',
          example: 'Örn: Tasarım sistemleri, eski sistem yenileme',
        },
      ],
    },
    homeSections: {
      servicesIntroLabel: '01 / YETKİNLİKLER',
      servicesIntroTitle: 'Hazır kalıplar değil, işinize göre şekillenen yazılımlar.',
      servicesIntroBody:
        'Her kurumun çalışma biçimi farklıdır. Ekibinizi hazır yazılımların kısıtlarına uydurmak yerine, işinizi olduğu gibi hızlandıran temiz sistemler inşa ediyoruz.',
      viewAllServices: 'Tüm Hizmetleri İncele',
      processIntroLabel: '02 / ÇALIŞMA SÜRECİMİZ',
      processIntroTitle: 'İlk görüşmeden canlı kullanıma kadar şeffaf mühendislik.',
      processIntroBody:
        'Sürprizlerle dolu kapalı kutu süreçler yerine, her aşamada elinizde somut çıktılar olan sakin ve öngörülebilir bir geliştirme ritmi kuruyoruz.',
      viewFullProcess: 'Süreci Ayrıntılı Gör',
      philosophyQuoteLabel: '03 / NEDEN PLUNZ LABS?',
      philosophyHeadline:
        'Gereksiz karmaşıklık yok, hazır şablonlara zorlama yok, her satırı düşünülmüş yazılım.',
      philosophyBody:
        'İyi bir yazılım gürültü çıkarmaz; çalışanların günlük yükünü hafifletir ve büyürken sistemi kilitlemez. Mimari kararları bugünün modasına göre değil, üç yıl sonraki bakım kolaylığına göre alıyoruz.',
      philosophyPoints: [
        {
          title: 'Tam Kod Sahipliği',
          body: 'Geliştirdiğimiz her satır kod, dokümantasyon ve altyapı tanımı şeffaf biçimde kurumunuza aittir.',
        },
        {
          title: 'Zanaatkar Özen',
          body: 'Veri modelinden mikro etkileşime kadar her detayı doğrudan kıdemli mühendis ve tasarımcılarla üretiyoruz.',
        },
        {
          title: 'Ölçeklenebilir Temel',
          body: 'Gerek kurum içi özel sistemlerde gerek SaaS ürünlerinde büyümeye hazır modüler mimariler kuruyoruz.',
        },
      ],
      readPhilosophy: 'Felsefemizi Okuyun',
      journalLabel: '04 / GÜNLÜK & NOTLAR',
      journalTitle: 'Yazılım mimarisi, sade tasarım ve SaaS üzerine düşünceler.',
      viewAllJournal: 'Tüm Yazılar',
      closingLabel: '05 / PROJE KAPSAMI',
      closingTitle: 'Aklınızda bir yazılım fikri veya yenilenmesi gereken bir sistem mi var?',
      closingBody:
        'İnteraktif kapsam sihirbazı ile ihtiyacınızı birkaç dakikada yapılandırın; gereksiz toplantılar olmadan doğrudan net bir proje özetiyle başlayalım.',
      closingCta: 'Kapsam Sihirbazını Aç',
      closingSecondary: 'Doğrudan İletişime Geç',
    },
    servicesPage: {
      kicker: 'HİZMETLER / YETKİNLİKLER',
      title: 'İhtiyaca göre sıfırdan tasarlanan yazılımlar ve ölçeklenebilir SaaS sistemleri.',
      subtitle:
        'Plunz Labs paket ürün satan bir ajans değildir. Her projeyi kurumun operasyonel gerçeklerine göre sıfırdan mimariyle kurar; aynı mühendislik disiplinini kendi SaaS girişimlerimizde de uygularız.',
      saasNoteTitle: 'Kendi SaaS Girişimlerimiz & Ortak Ürün Geliştirme',
      saasNoteBody:
        'Müşterilerimiz için terzi işi sistemler geliştirmenin yanı sıra, Plunz Labs bünyesinde geliştirme aşamasında olan bağımsız SaaS girişimleri üzerinde çalışıyoruz. Bu mutfak deneyimi, iş ortaklarımız için inşa ettiğimiz bulut yazılımlarına doğrudan mimari olgunluk olarak yansıyor.',
      expandHint: 'Senaryoları ve mimari yaklaşımı gör',
      collapseHint: 'Detayı kapat',
      startWithService: 'Bu alanda proje başlat',
      principlesLabel: 'TEKNİK STANDARTLAR',
      principlesTitle: 'Her projede değişmeyen mühendislik temelleri.',
      principles: [
        {
          index: '01',
          title: 'Temiz Veri Modellemesi',
          description:
            'Arayüzler değişir ama veri modelleri yıllarca yaşar. İş kurallarını veritabanı katmanında netleştirerek sonradan oluşan teknik borcu önlüyoruz.',
        },
        {
          index: '02',
          title: 'Modüler Entegrasyon',
          description:
            'Mevcut ERP, muhasebe, depo veya ödeme sağlayıcılarıyla temiz API sözleşmeleri üzerinden güvenli ve izlenebilir bağlantı kuruyoruz.',
        },
        {
          index: '03',
          title: 'Ölçülebilir Performans',
          description:
            'Gereksiz bağımlılıklardan arındırılmış ön yüzler ve optimize edilmiş sorgularla yoğun veri ekranlarında bile akıcı tepki süreleri sağlıyoruz.',
        },
        {
          index: '04',
          title: 'Sürdürülebilir Teslim',
          description:
            'Kurulum kılavuzları, otomatik testler ve anlaşılır klasör yapısıyla şirket içi ekibinizin kolayca devralabileceği kod tabanları bırakıyoruz.',
        },
      ],
    },
    services: [
      {
        id: 'bespoke',
        index: '01',
        techLabel: '01 / ÖZEL YAZILIM GELİŞTİRME',
        title: 'Özel Yazılım Geliştirme',
        lead: 'Hazır kalıplara sığmayan iş süreçleri için sıfırdan, tam uyumlu mühendislik.',
        description:
          'Şirketlerin kendi operasyonlarına özel ERP, CRM, operasyon panelleri, otomasyon araçları, web ve mobil uygulamalar geliştiriyoruz. Ekibinizin çalışma alışkanlıklarını bozmadan hız kazandıran, sadece gerçekten kullanılan özelliklere odaklanan sistemler kuruyoruz.',
        scenariosTitle: 'Örnek Kullanım Senaryoları',
        scenarios: [
          {
            name: 'Lojistik ve Saha Operasyon Paneli',
            detail:
              'Araç, rota, teslimat onayı ve depo stok hareketlerini tek ekrandan yöneten canlı operasyon arayüzü.',
          },
          {
            name: 'B2B Sipariş ve Bayi Portalı',
            detail:
              'Özel fiyat listeleri, cari hesap takibi, onay akışları ve ERP senkronizasyonlu kurumsal sipariş sistemi.',
          },
          {
            name: 'İç Süreç Otomasyonu ve Raporlama',
            detail:
              'Dağınık tablo ve e-posta akışlarını tek bir doğrulanmış iş akışına dönüştüren kurum içi otomasyon yazılımları.',
          },
        ],
        architectureTitle: 'Teknoloji Yaklaşımı',
        architectureNote:
          'Tip güvenli TypeScript uçtan uca mimari, ilişkisel veritabanı bütünlüğü, rol tabanlı yetkilendirme ve mevcut sistemlerle kesintisiz API köprüleri.',
        stackTags: ['TypeScript', 'React & Next.js', 'Node.js / Go', 'PostgreSQL', 'Mobil Web & Native'],
        presetProjectType: 'custom-enterprise',
      },
      {
        id: 'saas',
        index: '02',
        techLabel: '02 / SAAS ÜRÜN GELİŞTİRME',
        title: 'SaaS Ürün Geliştirme',
        lead: 'Çok kiracılı bulut mimarisi, abonelik altyapısı ve ölçeklenebilir ürün mühendisliği.',
        description:
          'Şirket içi bir çözümü pazara açılabilir bir bulut ürününe dönüştürmek veya sıfırdan yeni bir SaaS inşa etmek için uçtan uca mühendislik sunuyoruz. Aynı zamanda Plunz Labs bünyesinde geliştirme aşamasında olan kendi bağımsız SaaS girişimlerimiz için de bu mimari prensipleri sürekli derinleştiriyoruz.',
        scenariosTitle: 'Örnek Kullanım Senaryoları',
        scenarios: [
          {
            name: 'Abonelik Tabanlı Bulut Yazılımı',
            detail:
              'Katmanlı paket yönetimi, otomatik faturalandırma, kullanım limitleri ve ekip daveti akışlarına sahip çok kiracılı platform.',
          },
          {
            name: 'Dikey Sektör SaaS Girişimi (MVP’den Ölçeğe)',
            detail:
              'Hızlı doğrulama için yalın çekirdek ürünle başlayan, kullanıcı sayısı arttıkça yeniden yazım gerektirmeden büyüyen bulut altyapısı.',
          },
          {
            name: 'Kurum İçi Aracın Ürüne Dönüşümü',
            detail:
              'Şirket içinde kanıtlanmış bir iş yazılımının veri izolasyonu ve self-servis kurulumla dış müşterilere açılması.',
          },
        ],
        architectureTitle: 'Teknoloji Yaklaşımı',
        architectureNote:
          'Katı veri izolasyonlu çok kiracılı (multi-tenant) yapı, ödeme ve abonelik webhook güvenliği, arka plan iş kuyrukları ve gözlemlenebilir bulut dağıtımı.',
        stackTags: ['Multi-Tenant Mimari', 'Abonelik & Ödeme', 'REST & GraphQL', 'Bulut Altyapı', 'CI/CD'],
        presetProjectType: 'saas-product',
      },
      {
        id: 'design-systems',
        index: '03',
        techLabel: '03 / ARAYÜZ & SİSTEM TASARIMI',
        title: 'Arayüz & Sistem Tasarımı',
        lead: 'Karmaşık kurumsal yazılımları bile kullanması keyifli ve zahmetsiz hale getiren tasarım sistemleri.',
        description:
          'Yoğun veri ve çok adımlı iş akışı barındıran yazılımların karmaşık görünmesi gerekmez. Bilgi mimarisini sadeleştiriyor, uzun saatler boyunca göz yormayan arayüzler ve geliştirme ekibinin hızla büyütebileceği bileşen kütüphaneleri tasarlıyoruz.',
        scenariosTitle: 'Örnek Kullanım Senaryoları',
        scenarios: [
          {
            name: 'Eski Kurumsal Arayüzün Yenilenmesi',
            detail:
              'Yıllardır kullanılan ancak öğrenme eğrisi yüksek yönetim ekranlarının modern, klavye dostu ve net iş akışlarına taşınması.',
          },
          {
            name: 'Ölçeklenebilir Tasarım Sistemi',
            detail:
              'Tasarım tokenları, erişilebilir React bileşenleri ve dokümantasyonuyla birden fazla yazılım ürününde görsel tutarlılık.',
          },
          {
            name: 'İnteraktif Prototip ve Mimari Doğrulama',
            detail:
              'Büyük geliştirme yatırımı öncesinde gerçek ekran akışlarının kullanıcılarla test edilmesini sağlayan tıklanabilir prototipler.',
          },
        ],
        architectureTitle: 'Teknoloji Yaklaşımı',
        architectureNote:
          'Tasarım ve kod arasında birebir örtüşen token yapısı, WCAG AA erişilebilirlik standartları, mikro etkileşim hassasiyeti ve bileşen odaklı mimari.',
        stackTags: ['Bilgi Mimarisi', 'Design Tokens', 'Erişilebilir Bileşenler', 'Prototipleme', 'Teknik Mimari'],
        presetProjectType: 'modernize',
      },
    ],
    processPage: {
      kicker: 'ÇALIŞMA SÜRECİMİZ / ŞEFFAF AKIŞ',
      title: 'Fikirden sürdürülebilir yazılıma dört net aşama.',
      subtitle:
        'Karmaşık terminoloji veya belirsiz takvimler yok. Her aşamanın başında ne üreteceğimizi, sonunda elinizde hangi somut çıktıların olacağını açıkça paylaşıyoruz.',
      deliverablesLabel: 'Bu Aşamada Elinize Ne Geçer?',
      communicationLabel: 'İletişim Ritmi',
      ownershipLabel: 'Sahiplik & Şeffaflık',
      rhythmLabel: 'Odak Noktası',
      guaranteesLabel: 'ÇALIŞMA İLKELERİMİZ',
      guaranteesTitle: 'Birlikte çalışırken her zaman geçerli olan sözlerimiz.',
      guarantees: [
        {
          index: '01',
          title: 'Tek muhatap, doğrudan mühendislik',
          body: 'İhtiyacınızı satış temsilcisine anlatıp farklı bir ekibe aktarılmasını beklemezsiniz; yazılımı kuran kişilerle doğrudan konuşursunuz.',
        },
        {
          index: '02',
          title: 'İlk haftadan itibaren çalışan ekranlar',
          body: 'Aylarca süren sessiz geliştirme dönemleri yerine, düzenli aralıklarla test edebileceğiniz canlı önizleme bağlantıları paylaşıyoruz.',
        },
        {
          index: '03',
          title: 'Bağımlılık yaratmayan teslimat',
          body: 'Kod depoları, tasarım dosyaları ve sunucu yapılandırmaları ilk günden itibaren kurumunuzun erişimine açık ve taşınabilir şekilde kurulur.',
        },
      ],
      ctaTitle: 'Sürecin ilk adımını şimdi başlatın.',
      ctaBody:
        'Proje kapsam aracımızla ihtiyacınızı özetleyin; ilk değerlendirme görüşmesine hazır ve somut bir taslakla gelelim.',
      ctaButton: 'Kapsam Sihirbazına Git',
    },
    processStages: [
      {
        id: 'discovery',
        number: '01',
        techLabel: '01 / DİNLEME & ANALİZ',
        title: 'Dinleme & Analiz',
        summary: 'Önce kod yazmıyoruz; iş modelinizi, darboğazları ve kullanıcı alışkanlıklarını dikkatle dinliyoruz.',
        description:
          'Gerçek ihtiyacı yüzeysel taleplerden ayırdığımız aşama. Operasyon ekibinizle konuşuyor, mevcut araçları inceliyor ve yazılımın çözmesi gereken temel problemi gereksiz özelliklerden arındırarak netleştiriyoruz.',
        deliverables: [
          'Kapsam ve önceliklendirme dokümanı',
          'Kullanıcı rolleri ve temel iş akışı haritası',
          'Mevcut sistemler için entegrasyon envanteri',
          'Aşamalı yol haritası ve net efor çerçevesi',
        ],
        communication: 'Odaklı keşif oturumları ve yazılı özet teyitleri',
        ownership: 'Tüm analiz ve iş akışı dokümanları kurumunuza teslim edilir',
        typicalRhythm: 'Problemi doğru tanımlamak, yanlış yazılımı hızlı yazmaktan değerlidir.',
      },
      {
        id: 'architecture',
        number: '02',
        techLabel: '02 / MİMARİ & PROTOTİP',
        title: 'Mimari & Prototip',
        summary: 'Tek satır üretim kodu yazmadan önce veri yapısını ve ekran akışlarını görünür kılıyoruz.',
        description:
          'Hem teknik temel hem de kullanıcı deneyimi bu adımda şekillenir. Veritabanı şeması, API sözleşmeleri ve güvenlik sınırları çizilirken; paralelinde tıklanabilir arayüz akışlarıyla kritik ekranları birlikte doğruluyoruz.',
        deliverables: [
          'Tıklanabilir ana akış prototipleri ve tasarım sistemi temeli',
          'Veri modeli ve sistem mimarisi şeması',
          'Güvenlik, yetkilendirme ve ölçeklenme planı',
          'Geliştirme kilometre taşları ve test kriterleri',
        ],
        communication: 'İnteraktif prototip incelemeleri ve mimari onay toplantısı',
        ownership: 'Tasarım dosyaları ve teknik mimari belgeleri tam erişimli',
        typicalRhythm: 'Ekranları erken görmek, geliştirme sırasında yön değişikliklerini en aza indirir.',
      },
      {
        id: 'craft',
        number: '03',
        techLabel: '03 / ZANAATKAR GELİŞTİRME',
        title: 'Zanaatkar Geliştirme',
        summary: 'Kısa, ölçülebilir döngülerle okunaklı, test edilmiş ve üretime hazır kod geliştiriyoruz.',
        description:
          'Sistemi parça parça değil, birbirine uyumlu modüller halinde kuruyoruz. Her sprint sonunda çalışan bir test ortamında gerçek senaryoları deneyebilir, geri bildirimlerinizi gecikmeden ürüne yansıtabilirsiniz.',
        deliverables: [
          'Canlı test (staging) ortamında düzenli çalışan sürümler',
          'Temiz, tip güvenli ön yüz ve arka uç kod tabanı',
          'Otomatik testler ve veri doğrulama kontrolleri',
          'Haftalık sade ilerleme özeti ve demo kayıtları',
        ],
        communication: 'Haftalık kısa demo oturumları ve eşzamansız şeffaf ilerleme takibi',
        ownership: 'Kod deposuna (Git) ilk haftadan itibaren doğrudan erişim',
        typicalRhythm: 'Sakin tempo, temiz kod ve öngörülebilir teslimatlar.',
      },
      {
        id: 'handover',
        number: '04',
        techLabel: '04 / TESLİM & SÜREKLİ DESTEK',
        title: 'Teslim & Sürekli Destek',
        summary: 'Canlıya geçiş bir bitiş değil, yazılımın gerçek kullanıcılarla olgunlaşmaya başladığı andır.',
        description:
          'Sıfır kesinti hedefiyle canlı kurulumu gerçekleştiriyor, ekip eğitimlerini tamamlıyor ve gözlemleme araçlarını devreye alıyoruz. İsterseniz iç ekibinize sorunsuz devir yapıyor, isterseniz uzun vadeli teknoloji ortağınız olarak gelişimi sürdürüyoruz.',
        deliverables: [
          'Canlı üretim ortamı kurulumu ve yedekleme politikaları',
          'Teknik dokümantasyon ve operatör kullanım rehberi',
          'İç ekip için kod devir veya birlikte bakım planı',
          'Gerçek kullanım verilerine göre iyileştirme döngüleri',
        ],
        communication: 'Canlı geçiş sonrası yakın takip ve esnek destek modeli',
        ownership: '%100 fikri mülkiyet, sunucu ve alan adı sahipliği sizde',
        typicalRhythm: 'Yazılımınız yaşarken bakımını kolay, evrimini zahmetsiz tutuyoruz.',
      },
    ],
    scopeBuilder: {
      kicker: 'İNTERAKTİF KAPSAM ARACI / 4 ADIM',
      title: 'Projenizi birlikte netleştirelim.',
      subtitle:
        'Birkaç seçimle ihtiyacınızın çerçevesini çıkarın. Sağ tarafta otomatik oluşan temiz proje özetini kopyalayabilir veya tek tıkla Plunz Labs ekibine iletebilirsiniz.',
      stepPrefix: 'ADIM',
      steps: {
        step1Title: 'Ne inşa etmek istiyorsunuz?',
        step1Sub: 'İhtiyacınıza en yakın ana çalışma alanını seçin.',
        step2Title: 'Kapsam ve platformlar',
        step2Sub: 'Sistemin çalışması gereken yüzeyleri ve entegrasyonları işaretleyin (birden fazla seçebilirsiniz).',
        step3Title: 'Öncelik ve zaman çizelgesi',
        step3Sub: 'Hedeflediğiniz ritmi ve iş birliği biçimini belirleyin.',
        step4Title: 'İletişim bilgisi ve kısa not',
        step4Sub: 'Size dönebilmemiz için temel bilgilerinizi ekleyin; özet kartınız hazır.',
      },
      projectTypes: [
        {
          id: 'custom-enterprise',
          index: '01',
          title: 'Özel Kurumsal Yazılım',
          description: 'Şirket içi operasyon paneli, ERP/CRM modülü, saha veya bayi yönetim sistemi.',
        },
        {
          id: 'saas-product',
          index: '02',
          title: 'Sıfırdan SaaS Ürünü',
          description: 'Çok kiracılı mimari, abonelik yönetimi ve bulut tabanlı bağımsız yazılım ürünü.',
        },
        {
          id: 'modernize',
          index: '03',
          title: 'Mevcut Sistemi Yenileme',
          description: 'Eski bir yazılımın mimarisini, performansını ve kullanıcı arayüzünü baştan kurgulama.',
        },
        {
          id: 'automation',
          index: '04',
          title: 'Otomasyon & Entegrasyon',
          description: 'Farklı sistemleri birbirine bağlayan API köprüleri, veri akışları ve özel araçlar.',
        },
      ],
      platforms: [
        {
          id: 'web-app',
          title: 'Web Uygulaması',
          description: 'Tarayıcı üzerinden çalışan hızlı, duyarlı modern uygulama.',
        },
        {
          id: 'mobile-app',
          title: 'Mobil Uygulama',
          description: 'Saha ekipleri veya son kullanıcılar için iOS ve Android deneyimi.',
        },
        {
          id: 'admin-panel',
          title: 'Yönetim & Operasyon Paneli',
          description: 'Rol bazlı yetkilendirme, raporlama ve kontrol ekranları.',
        },
        {
          id: 'api-integration',
          title: 'API & Sistem Entegrasyonu',
          description: 'ERP, ödeme, kargo veya üçüncü parti servis bağlantıları.',
        },
      ],
      timelines: [
        {
          id: 'mvp',
          index: '01',
          title: 'Hızlı MVP',
          description: 'Çekirdek problemi çözen yalın ilk sürümle pazara veya ekibe hızlı çıkış.',
          horizon: 'Odak: Çekirdek değer ve hızlı doğrulama',
        },
        {
          id: 'full-system',
          index: '02',
          title: 'Tam Ölçekli Sistem',
          description: 'Tüm operasyonel akışları, yetkilendirmeleri ve entegrasyonları kapsayan uçtan uca kurulum.',
          horizon: 'Odak: Eksiksiz kapsam ve uzun ömürlü mimari',
        },
        {
          id: 'partnership',
          index: '03',
          title: 'Uzun Vadeli Teknoloji Ortaklığı',
          description: 'Ürününüzü veya kurum içi yazılım ekosisteminizi aşamalı olarak birlikte büyütme.',
          horizon: 'Odak: Sürekli geliştirme ve mimari rehberlik',
        },
      ],
      form: {
        nameLabel: 'Ad Soyad',
        namePlaceholder: 'Örn. Selin Kaya',
        companyLabel: 'Şirket / Kurum (İsteğe bağlı)',
        companyPlaceholder: 'Örn. Kuzey Lojistik A.Ş.',
        emailLabel: 'İş E-postası',
        emailPlaceholder: 'selin@sirketiniz.com',
        notesLabel: 'Kısa Proje Notu (İsteğe bağlı)',
        notesPlaceholder:
          'Çözmek istediğiniz temel problem, mevcut kullandığınız araçlar veya özel bir beklentiniz varsa kısaca yazabilirsiniz...',
      },
      actions: {
        back: 'Geri',
        next: 'Devam Et',
        copyBrief: 'Özeti Kopyala',
        copied: 'Kopyalandı',
        submit: 'Plunz Labs’e Gönder',
        reset: 'Sıfırla',
      },
      briefCard: {
        title: 'Proje Özeti Kartı',
        emptyType: 'Henüz proje türü seçilmedi',
        emptyPlatforms: 'Henüz platform seçilmedi',
        emptyTimeline: 'Henüz öncelik seçilmedi',
        emptyContact: 'İletişim bilgisi bekleniyor',
        typeLabel: 'PROJE TÜRÜ',
        platformsLabel: 'KAPSAM & PLATFORM',
        timelineLabel: 'ÖNCELİK & RİTİM',
        contactLabel: 'İLETİŞİM',
        notesLabel: 'PROJE NOTU',
        readyStatus: 'Gönderime hazır özet',
      },
      validation: {
        selectType: 'Devam etmek için bir proje türü seçin.',
        selectPlatform: 'En az bir platform veya kapsam alanı seçin.',
        selectTimeline: 'Hedeflediğiniz öncelik modelini seçin.',
        enterNameEmail: 'Lütfen adınızı ve e-posta adresinizi girin.',
        validEmail: 'Lütfen geçerli bir e-posta adresi girin.',
      },
      submitted: {
        title: 'Proje özetiniz bize ulaştı.',
        body: 'Teşekkürler. Oluşturduğunuz kapsam özetini inceleyip en geç 1 iş günü içinde net sorularımız ve ilk değerlendirmemizle size dönüş yapacağız.',
        referenceLabel: 'ÖZET REFERANSI',
        newBrief: 'Yeni Bir Özet Oluştur',
      },
    },
    philosophyPage: {
      kicker: 'FELSEFE & HAKKIMIZDA',
      title: 'Sade yazılımlar tesadüfen ortaya çıkmaz; disiplinli bir eksiltme işidir.',
      subtitle:
        'Plunz Labs, karmaşık teknoloji jargonunun arkasına saklanmadan gerçekten işe yarayan, uzun ömürlü yazılımlar üretmek için kuruldu.',
      manifestoTitle: 'Neden Plunz Labs?',
      manifestoParagraphs: [
        'Birçok şirket bugün iki uç arasında sıkışıyor: Ya iş akışlarına tam uymayan, kullanılmayan onlarca menüyle dolu hazır yazılımlara uyum sağlamaya çalışıyorlar ya da bakımı imkânsız, dağınık özel kod tabanlarıyla boğuşuyorlar.',
        'Biz üçüncü bir yolun mümkün olduğuna inanıyoruz. İyi tasarlanmış bir özel yazılım, kurumun kendi dilini konuşur; ekranlarında gürültü barındırmaz, çalışanların hızını kesmez ve veri büyüdükçe ağırlaşmaz.',
        'Stüdyomuzda her projeye bir zanaat eseri gibi yaklaşırız. Gereksiz soyutlamalar yerine okunaklı mimarileri, geçici görsel trendler yerine zamansız kullanım kolaylığını tercih ederiz.',
      ],
      pillarsLabel: 'MÜHENDİSLİK İLKELERİMİZ',
      pillars: [
        {
          index: '01',
          title: 'Eksiltme Cesareti',
          body: 'Bir ekrana yeni bir düğme eklemek kolaydır; zor olan, kullanıcının gerçekten neye ihtiyacı olduğunu anlayıp geri kalanını dışarıda bırakabilmektir.',
        },
        {
          index: '02',
          title: 'Sıkıcı ve Sağlam Temeller',
          body: 'Ön yüzde modern ve akıcı deneyimler sunarken, çekirdek altyapıda kendini kanıtlamış, uzun yıllar desteklenecek güvenilir teknolojiler seçeriz.',
        },
        {
          index: '03',
          title: 'Şeffaf İletişim',
          body: 'Bir özellik riskli, gereksiz veya pahalıysa bunu açıkça söyleriz. Amacımız daha fazla geliştirme saati değil, doğru çalışan bir sistem üretmektir.',
        },
        {
          index: '04',
          title: 'Tasarım ve Kodun Birliği',
          body: 'Tasarımı koddan kopuk bir maket olarak görmeyiz. Mikro etkileşimler, yükleme durumları ve hata mesajları mühendislik sürecinin ayrılmaz parçasıdır.',
        },
      ],
      saasVenturesLabel: 'STÜDYO MUTFAĞI',
      saasVenturesTitle: 'Geliştirme aşamasındaki kendi SaaS girişimlerimiz.',
      saasVenturesBody:
        'Müşterilerimiz için kurduğumuz özel sistemlerin yanında, Plunz Labs bünyesinde belirli niş problemlere odaklanan kendi SaaS ürün fikirlerimizi de sessizce tasarlıyor ve geliştiriyoruz. Henüz halka açık bir ürün lansmanı yapmadık; çünkü olgunlaşmamış hiçbir yazılımı vitrine çıkarmıyoruz.',
      saasVenturesPoints: [
        'Çok kiracılı veri güvenliği ve abonelik akışlarını bizzat kendi altyapımızda test ediyoruz.',
        'Ürün geliştirme disiplinimiz, iş ortaklarımız için kurduğumuz SaaS projelerine doğrudan hız ve öngörü kazandırıyor.',
        'Kendi girişimlerimiz hazır olduğunda abartısız, somut faydasıyla duyuracağız.',
      ],
      comparisonLabel: 'YAKLAŞIM KARŞILAŞTIRMASI',
      comparisonTitle: 'Hazır kalıplar yerine terzi işi mühendislik ne değiştirir?',
      comparisonHeaders: {
        dimension: 'Boyut',
        generic: 'Hazır Paket / Şablon Yazılım',
        bespoke: 'Plunz Labs Özel Yaklaşımı',
      },
      comparisonRows: [
        {
          dimension: 'İş Akışı Uyumu',
          generic: 'Ekibiniz yazılımın dayattığı adımlara uymak zorunda kalır.',
          bespoke: 'Yazılım, ekibinizin gerçek operasyon akışına birebir uyarlanır.',
        },
        {
          dimension: 'Arayüz Netliği',
          generic: 'Hiç kullanmadığınız yüzlerce ayar ve karmaşık menüler.',
          bespoke: 'Yalnızca gerekli eylemleri öne çıkaran sakin ve hızlı ekranlar.',
        },
        {
          dimension: 'Entegrasyon & Veri',
          generic: 'Kısıtlı eklentiler ve dışa aktarım sınırları.',
          bespoke: 'Mevcut sistemlerinizle doğrudan konuşan tam kontrollü veri modeli.',
        },
        {
          dimension: 'Uzun Vadeli Maliyet',
          generic: 'Kullanıcı arttıkça katlanan lisans ücretleri ve platform kilidi.',
          bespoke: 'Tam kod sahipliği ve öngörülebilir bulut işletim maliyeti.',
        },
      ],
    },
    journalPage: {
      kicker: 'GÜNLÜK / YAZILAR',
      title: 'Yazılım zanaatı, mimari ve sade ürünler üzerine notlar.',
      subtitle:
        'Proje mutfağında karşılaştığımız gerçek mühendislik soruları, kurumsal yazılım tasarımı ve SaaS mimarisi üzerine uzun soluklu yazılar.',
      allCategories: 'Tümü',
      readArticle: 'Yazıyı Oku',
      backToJournal: 'Günlüğe Dön',
      previousArticle: 'Önceki Yazı',
      nextArticle: 'Sonraki Yazı',
      fontSizeLabel: 'Metin Boyutu',
      closeReader: 'Kapat',
    },
    articles: [
      {
        id: 'bespoke-vs-packaged',
        slug: 'ozel-yazilim-ne-zaman-gercekten-gereklidir',
        category: 'Özel Yazılım',
        date: '14 Kasım 2026',
        readTime: '5 dk okuma',
        title: 'Bir Şirket Ne Zaman Hazır Yazılımı Bırakıp Özel Yazılıma Geçmelidir?',
        subtitle:
          'Her problem için sıfırdan kod yazmak doğru değildir. Peki terzi işi yazılımın kendini açıkça haklı çıkardığı eşik tam olarak nerededir?',
        excerpt:
          'Elektronik tabloların arasında kaybolan onaylar, her ay büyüyen kullanıcı başı lisanslar ve ekibin sürekli dolambaçlı yollar üretmesi önemli bir işarettir.',
        sections: [
          {
            paragraphs: [
              'Özel yazılım geliştiren bir stüdyo olarak şunu en başta açıkça söylemek gerekir: Standart muhasebe, e-posta veya temel doküman paylaşımı gibi alanlarda sıfırdan yazılım yazmak kaynak israfıdır. Bu alanlarda kendini kanıtlamış hazır araçlar fazlasıyla yeterlidir.',
              'Ancak şirketin asıl rekabet avantajını oluşturan çekirdek operasyonlara gelindiğinde tablo değişir. Lojistik planlama, özel fiyatlandırma kurallarına sahip B2B sipariş akışları, üretim takibi veya çok katmanlı bayi operasyonları nadiren hazır kalıplara sığar.',
            ],
          },
          {
            heading: 'Görünmeyen maliyet: Gölge elektronik tablolar',
            paragraphs: [
              'Bir kurumda hazır yazılımın artık yetmediğini gösteren en güvenilir belirti, yazılımın etrafında büyüyen yan dosyalardır. Ekip veriyi ana sistemden dışa aktarıp kendi tablolarında düzenliyor, ardından sonucu tekrar sisteme elle giriyorsa orada sessiz ama ciddi bir verimlilik kaybı vardır.',
              'Bu dolambaçlı yollar yalnızca zaman kaybettirmez; aynı zamanda veri tutarsızlığına ve kişiye bağımlı iş bilgisine yol açar. İşin nasıl yürüdüğü sistemin kendisinde değil, birkaç deneyimli çalışanın hafızasında tutulmaya başlar.',
            ],
            pullQuote:
              'Ekibiniz yazılımı kullanmak için sürekli yan tablolar ve manuel kontrol listeleri üretiyorsa, artık araca değil aracın eksikliğine çalışıyorsunuz demektir.',
          },
          {
            heading: 'Doğru geçiş stratejisi: Her şeyi tek seferde değiştirmemek',
            paragraphs: [
              'Özel yazılıma geçmek, şirketin tüm dijital altyapısını bir gecede yıkmak anlamına gelmez. En sağlıklı yaklaşım, en yüksek sürtünmenin yaşandığı tek bir operasyonel darboğazı seçip o noktada temiz, entegre bir modül inşa etmektir.',
              'Mevcut muhasebe veya depo verileriyle API üzerinden konuşan, ancak ekibin günlük işini tek ekranda toplayan bir çekirdek uygulama hem riski düşürür hem de ilk haftalardan itibaren ölçülebilir bir rahatlama sağlar.',
            ],
          },
        ],
      },
      {
        id: 'multi-tenant-saas',
        slug: 'cok-kiracili-saas-mimarisinde-sade-kalmak',
        category: 'SaaS Mimarisi',
        date: '28 Ekim 2026',
        readTime: '6 dk okuma',
        title: 'Çok Kiracılı SaaS Mimarisinde İlk Günden Aşırı Mühendislikten Kaçınmak',
        subtitle:
          'İlk on müşterisi henüz gelmemiş bir bulut ürününü dev ölçekli mikroservislere bölmek yerine, doğru sınırlarla büyüyen bir temel nasıl kurulur?',
        excerpt:
          'Ölçeklenebilirlik çoğu zaman daha fazla sunucu veya karmaşık araç eklemek değil; veri izolasyonu ve yetki sınırlarını en baştan temiz çizmektir.',
        sections: [
          {
            paragraphs: [
              'Yeni bir SaaS ürünü tasarlarken en sık düşülen tuzaklardan biri, henüz doğrulanmamış bir ürün için devasa dağıtık mimariler kurmaya çalışmaktır. Onlarca bağımsız servis, karmaşık mesaj kuyrukları ve ağır dağıtım hatları küçük bir ekibin hareket kabiliyetini ilk aydan felç edebilir.',
              'Öte yandan "nasıl olsa sonra düzeltiriz" diyerek kiracı izolasyonunu ve veri bütünlüğünü ihmal etmek de ürün büyüdüğünde ağır bir yeniden yazım faturası çıkarır. Denge, sade ama disiplinli bir modüler monolit yapıda yatar.',
            ],
          },
          {
            heading: 'Veri izolasyonu bir sonradan ekleme değildir',
            paragraphs: [
              'Çok kiracılı bir yazılımda en kritik kural, bir kurumun verisinin başka bir kurumun sorgusuna asla sızmamasıdır. Bu güvenliği yalnızca uygulama içi kontrol bloklarına bırakmak yerine, veri erişim katmanında zorunlu kiracı bağlamı ve veritabanı seviyesinde tutarlı indeksleme kurmak gerekir.',
              'Aynı şekilde abonelik, faturalandırma ve özellik kısıtları da iş mantığının içine rastgele dağıtılmamalı; merkezi bir yetki ve plan politikası üzerinden okunmalıdır.',
            ],
            pullQuote:
              'İyi bir SaaS mimarisi, bugün tek bir ekip tarafından zahmetsizce yönetilebilen ama yarın kritik modülleri güvenle ayrıştırılabilen mimaridir.',
          },
          {
            heading: 'Gözlemlenebilirlik ve sakin operasyon',
            paragraphs: [
              'Ödeme webhook’ları, e-posta bildirimleri ve uzun süren rapor üretimleri mutlaka tekrar denenebilir (idempotent) arka plan işleri olarak tasarlanmalıdır. Bir ağ kesintisi yaşandığında sistemin kendini sessizce toparlayabilmesi, gösterişli bir mimari diyagramdan çok daha değerlidir.',
            ],
          },
        ],
      },
      {
        id: 'calm-enterprise-ui',
        slug: 'kurumsal-yazilimlarda-sakin-arayuz-tasarimi',
        category: 'Tasarım Sistemleri',
        date: '09 Ekim 2026',
        readTime: '4 dk okuma',
        title: 'Kurumsal Yazılımların Neden Sakin Arayüzlere İhtiyacı Var?',
        subtitle:
          'Günde sekiz saat kullanılan bir operasyon ekranı, vitrin sitesi gibi davranmamalı. Görsel gürültüyü azaltmak doğrudan hata oranını düşürür.',
        excerpt:
          'Renkli etiket yığınları, gereksiz gölgeler ve birbirine benzeyen onlarca düğme yerine; hiyerarşisi net, nefes alan ve klavyeyle akıcı çalışan ekranlar.',
        sections: [
          {
            paragraphs: [
              'Kurumsal yazılımlar genellikle bir özellik listesinin ekrana doğrudan yığılmasıyla şekillenir. Her yeni talep üst çubuğa bir buton, tablonun yanına bir filtre kutusu ve kartların üzerine renkli durum etiketleri ekler. Birkaç yıl sonra ekran, kimsenin dokunmaya cesaret edemediği bir kokpite dönüşür.',
              'Oysa profesyonel kullanıcıların aradığı şey süslü görseller değil, yüksek öngörülebilirliktir. Aynı eylemin her zaman aynı yerde olması, sayılar arasında hizalanmış tipografi ve tek bakışta okunan birincil aksiyonlar gün sonunda zihinsel yorgunluğu dramatik biçimde azaltır.',
            ],
          },
          {
            heading: 'Boşluk bir lüks değil, okuma aracıdır',
            paragraphs: [
              'Veri yoğun ekranlarda boşluk bırakmak çoğu zaman "ekranı verimsiz kullanmak" sanılır. Tam tersine, ilişkili bilgileri ince ayırıcılar ve bilinçli boşluklarla gruplamak gözün aradığı değeri bulma süresini kısaltır.',
              'Her metni kutuların veya renkli kapsüllerin içine hapsetmek yerine, güçlü tipografik kontrast ve tutarlı bir ızgara kullanıldığında arayüz hem daha ferah hem de daha güvenilir görünür.',
            ],
            pullQuote:
              'Sade bir arayüz daha az iş yapmaz; kullanıcının dikkatini yalnızca o an önemli olan karara odaklar.',
          },
          {
            heading: 'Mikro etkileşimlerde ölçülülük',
            paragraphs: [
              'Yumuşak geçişler ve net odak halkaları kullanıcıya sistemin tepki verdiğini hissettirir. Ancak dikkat dağıtan uzun animasyonlar günlük kullanımda hızla yorucu hale gelir. Her etkileşimin hızlı, sessiz ve amaçlı olması gerekir.',
            ],
          },
        ],
      },
      {
        id: 'code-ownership',
        slug: 'yazilim-projelerinde-kod-sahipligi-ve-surdurulebilirlik',
        category: 'Mühendislik Kültürü',
        date: '19 Eylül 2026',
        readTime: '5 dk okuma',
        title: 'Teslimattan Sonra da Yaşayan Yazılım: Kod Sahipliği Neden Önemlidir?',
        subtitle:
          'Bir yazılım projesinin gerçek başarısı lansman gününde değil, altı ay sonra yeni bir özellik eklenmek istendiğinde ölçülür.',
        excerpt:
          'Anlaşılır klasör yapısı, gereksiz sihir barındırmayan tip tanımları ve bağımlılık yaratmayan teslim kültürü kurumları nasıl özgürleştirir?',
        sections: [
          {
            paragraphs: [
              'Yazılım geliştirmede en pahalı dönem genellikle ilk sürümün yazıldığı aylar değil, sonraki yıllarda yapılan bakım ve genişletme dönemidir. Sadece onu yazan kişinin anlayabildiği karmaşık soyutlamalar, kurum için gizli bir riske dönüşür.',
              'Plunz Labs’te bir projeyi tasarlarken kendimize hep şu soruyu sorarız: "Bu kod tabanını bir yıl sonra ilk kez açan yetkin bir mühendis, yarım saat içinde temel akışı anlayıp güvenle değişiklik yapabilir mi?"',
            ],
          },
          {
            heading: 'Açık sözleşmeler ve okunabilirlik',
            paragraphs: [
              'Kısa yoldan zekice görünen kodlar yerine, ilk bakışta niyetini belli eden açık yapıları tercih ediyoruz. Veri modelleri, API uç noktaları ve arayüz bileşenleri arasındaki sözleşmeler tip sistemiyle güvence altına alındığında, refactoring korkutucu bir iş olmaktan çıkar.',
            ],
            pullQuote:
              'Gerçek teknoloji ortaklığı, müşteriyi kendinize mecbur bırakmak değil; ona istediği zaman tek başına yürüyebileceği kadar temiz bir sistem teslim etmektir.',
          },
          {
            heading: 'Dokümantasyon son gün yazılmaz',
            paragraphs: [
              'Mimari kararların neden alındığını kısaca kaydeden notlar, yerel kurulum adımları ve ortam değişkeni şablonları projenin son haftasında aceleyle eklenmemeli; geliştirme sürecinin doğal bir parçası olarak canlı tutulmalıdır.',
            ],
          },
        ],
      },
    ],
    contactPage: {
      kicker: 'İLETİŞİM / DOĞRUDAN MESAJ',
      title: 'Sakin ve net bir ilk görüşme için bize yazın.',
      subtitle:
        'Aklınızdaki proje henüz taslak aşamasında olsa bile paylaşabilirsiniz. İhtiyacınızı dinler, gerçekten özel yazılım gerekip gerekmediğini açıkça konuşuruz.',
      formTitle: 'Mesaj Gönderin',
      nameLabel: 'Ad Soyad',
      namePlaceholder: 'Adınız ve soyadınız',
      emailLabel: 'E-posta Adresi',
      emailPlaceholder: 'ornek@sirketiniz.com',
      companyLabel: 'Şirket / Kurum (İsteğe bağlı)',
      companyPlaceholder: 'Kurum adınız',
      topicLabel: 'Konu',
      topics: [
        'Özel Yazılım Projesi',
        'SaaS Ürün Geliştirme',
        'Mevcut Sistem Yenileme',
        'Arayüz & Tasarım Sistemi',
        'Genel Tanışma',
      ],
      messageLabel: 'Mesajınız',
      messagePlaceholder: 'Kısaca ne üzerinde çalıştığınızı ve nasıl yardımcı olabileceğimizi paylaşın...',
      submitButton: 'Mesajı Gönder',
      directLabel: 'DOĞRUDAN KANALLAR',
      emailTitle: 'E-posta',
      locationTitle: 'Stüdyo',
      locationValue: 'İstanbul, Türkiye · Uzaktan & Hibrit Çalışma',
      hoursTitle: 'Yanıt Süresi',
      hoursValue: 'Hafta içi 09:30 – 18:30 (TRT) · Genellikle 1 iş günü içinde',
      scopePromptTitle: 'Önce projenizin kapsamını netleştirmek ister misiniz?',
      scopePromptBody:
        'Kapsam Sihirbazı ile platform, öncelik ve hedeflerinizi birkaç adımda seçip düzenli bir proje özeti oluşturabilirsiniz.',
      scopePromptCta: 'Kapsam Sihirbazını Aç',
      validationError: 'Lütfen adınızı, geçerli bir e-posta adresini ve kısa mesajınızı doldurun.',
      successTitle: 'Mesajınız iletildi.',
      successBody:
        'En kısa sürede inceleyip verdiğiniz e-posta adresi üzerinden size dönüş yapacağız.',
    },
    commandPalette: {
      placeholder: 'Sayfa, hizmet veya yazı ara...',
      pagesGroup: 'SAYFALAR',
      servicesGroup: 'HİZMETLER',
      journalGroup: 'GÜNLÜK YAZILARI',
      actionsGroup: 'HIZLI EYLEMLER',
      switchLanguage: 'Dili İngilizce (EN) olarak değiştir',
      noResults: 'Aramanızla eşleşen sonuç bulunamadı.',
      hintNavigate: 'Gezin',
      hintSelect: 'Aç',
      hintClose: 'Kapat',
    },
    footer: {
      tagline: 'Şirketler için sıfırdan özel yazılımlar ve ölçeklenebilir SaaS mühendisliği.',
      sitemapTitle: 'HARİTA',
      capabilitiesTitle: 'YETKİNLİKLER',
      studioTitle: 'STÜDYO',
      localTimeLabel: 'YEREL SAAT',
      istanbulLabel: 'İSTANBUL / TRT',
      copyright: '© 2026 plunz labs. Tüm hakları saklıdır.',
      openScope: 'Proje Kapsam Aracı',
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      process: 'Process',
      philosophy: 'Philosophy',
      journal: 'Journal',
      contact: 'Contact',
      startProject: 'Start a Project',
      searchPlaceholder: 'Search or jump to...',
      menuLabel: 'Menu',
    },
    hero: {
      kicker: 'PLUNZ LABS · BESPOKE SOFTWARE & SAAS ENGINEERING STUDIO',
      headline: 'The software you need, calm and complete.',
      subtitle:
        'Plunz Labs builds bespoke software from scratch (ERP, operations panels, B2B portals, web & mobile apps) and scalable cloud SaaS platforms for companies that outgrow generic tools.',
      primaryCta: 'Describe Your Project',
      secondaryCta: 'How We Work',
      replayIntroLabel: 'Watch 3D Intro',
      studioNoteLabel: 'APPROACH',
      studioNoteText:
        'Bespoke engineering from scratch with full code ownership for workflows that outgrow off-the-shelf tools.',
      scrollPrompt: 'Scroll down',
      summaryItems: [
        {
          label: 'What We Do',
          text: 'No off-the-shelf packages—we engineer custom web, mobile, enterprise tools, and cloud SaaS.',
        },
        {
          label: 'Who It Is For',
          text: 'Teams replacing fragmented spreadsheets and founders launching scalable SaaS products.',
        },
        {
          label: 'How We Deliver',
          text: '4 transparent stages, weekly live demos, and 100% source code ownership upon handover.',
        },
      ],
      yellowStripItems: [
        {
          index: '01',
          label: 'BESPOKE SOFTWARE',
          value: 'Custom web, mobile, and operational systems shaped around your exact workflow',
          example: 'e.g. Custom ERP, logistics panel, B2B dealer portal',
        },
        {
          index: '02',
          label: 'SAAS ENGINEERING',
          value: 'Multi-tenant cloud architectures alongside our own in-development SaaS ventures',
          example: 'e.g. Subscription cloud apps, vertical SaaS MVPs',
        },
        {
          index: '03',
          label: 'INTERFACE & SYSTEMS',
          value: 'Readable interfaces and maintainable architecture that simplify complex operations',
          example: 'e.g. Design systems, legacy software modernization',
        },
      ],
    },
    homeSections: {
      servicesIntroLabel: '01 / CAPABILITIES',
      servicesIntroTitle: 'Software shaped around your business, never forced into templates.',
      servicesIntroBody:
        'Every organization operates differently. Rather than bending your team around generic software limits, we craft clean systems built to accelerate how you actually work.',
      viewAllServices: 'Explore All Services',
      processIntroLabel: '02 / OUR PROCESS',
      processIntroTitle: 'Transparent engineering from first conversation to production.',
      processIntroBody:
        'No opaque black-box timelines. We work in a calm, predictable cadence with tangible deliverables you can inspect at every stage.',
      viewFullProcess: 'View Full Process',
      philosophyQuoteLabel: '03 / WHY PLUNZ LABS?',
      philosophyHeadline:
        'No unnecessary complexity, no rigid templates—software where every line has a reason.',
      philosophyBody:
        'Great software stays quiet; it removes daily friction for your team and scales without locking you in. We make architectural decisions for clarity three years from now, not passing trends.',
      philosophyPoints: [
        {
          title: 'Full Code Ownership',
          body: 'Every line of source code, documentation, and infrastructure definition belongs transparently to your company.',
        },
        {
          title: 'Craftsman Precision',
          body: 'From relational data modeling to tactile micro-interactions, senior engineers and designers build your product directly.',
        },
        {
          title: 'Built to Scale',
          body: 'Modular foundations ready to grow—whether powering internal operations or multi-tenant SaaS platforms.',
        },
      ],
      readPhilosophy: 'Read Our Philosophy',
      journalLabel: '04 / JOURNAL & ESSAYS',
      journalTitle: 'Notes on software architecture, calm interfaces, and SaaS craft.',
      viewAllJournal: 'All Articles',
      closingLabel: '05 / PROJECT SCOPE',
      closingTitle: 'Have a software idea in mind or a legacy system ready for renewal?',
      closingBody:
        'Use our interactive Scope Builder to structure your requirements in minutes—so our very first conversation starts from a clear, actionable brief.',
      closingCta: 'Open Scope Builder',
      closingSecondary: 'Get in Touch Directly',
    },
    servicesPage: {
      kicker: 'SERVICES / CAPABILITIES',
      title: 'Purpose-built bespoke software and scalable SaaS engineering.',
      subtitle:
        'Plunz Labs does not sell repackaged templates. We architect each system around your operational reality, applying the same engineering rigor to our own independent SaaS initiatives.',
      saasNoteTitle: 'Our In-Development SaaS Ventures & Partner Engineering',
      saasNoteBody:
        'Alongside crafting custom software for clients, Plunz Labs quietly builds independent SaaS ventures currently in development. That hands-on product discipline directly informs the cloud architectures we deliver for our partners.',
      expandHint: 'View example scenarios & architecture',
      collapseHint: 'Hide details',
      startWithService: 'Start a project in this area',
      principlesLabel: 'TECHNICAL STANDARDS',
      principlesTitle: 'Engineering fundamentals that stay consistent across every project.',
      principles: [
        {
          index: '01',
          title: 'Clean Data Modeling',
          description:
            'Interfaces evolve while data models endure for years. We enforce business invariants at the schema level to prevent structural debt.',
        },
        {
          index: '02',
          title: 'Modular Integration',
          description:
            'Reliable, observable API bridges connecting cleanly with your existing ERP, accounting, warehouse, or payment providers.',
        },
        {
          index: '03',
          title: 'Measured Performance',
          description:
            'Lean frontends free of bloated dependencies and well-indexed queries that keep data-heavy workflows responsive.',
        },
        {
          index: '04',
          title: 'Maintainable Handover',
          description:
            'Clear folder conventions, automated tests, and setup guides so your internal engineers can step in effortlessly.',
        },
      ],
    },
    services: [
      {
        id: 'bespoke',
        index: '01',
        techLabel: '01 / BESPOKE SOFTWARE DEVELOPMENT',
        title: 'Bespoke Software Development',
        lead: 'From-scratch engineering built to fit workflows that generic tools cannot accommodate.',
        description:
          'We design and build custom ERP modules, CRM tools, operations panels, internal automation software, and tailored web or mobile applications. Every screen focuses strictly on what your team needs to move faster.',
        scenariosTitle: 'Example Use Scenarios',
        scenarios: [
          {
            name: 'Logistics & Field Operations Panel',
            detail:
              'Unified dispatch, route oversight, delivery confirmation, and warehouse stock tracking in one responsive workspace.',
          },
          {
            name: 'B2B Ordering & Dealer Portal',
            detail:
              'Custom pricing tiers, account ledgers, approval flows, and live ERP synchronization for wholesale networks.',
          },
          {
            name: 'Internal Workflow Automation & Reporting',
            detail:
              'Replacing fragmented spreadsheets and email threads with a single validated operational pipeline.',
          },
        ],
        architectureTitle: 'Technical Approach',
        architectureNote:
          'End-to-end type-safe TypeScript architecture, relational database integrity, granular role-based permissions, and resilient API integrations.',
        stackTags: ['TypeScript', 'React & Next.js', 'Node.js / Go', 'PostgreSQL', 'Web & Mobile'],
        presetProjectType: 'custom-enterprise',
      },
      {
        id: 'saas',
        index: '02',
        techLabel: '02 / SAAS PRODUCT ENGINEERING',
        title: 'SaaS Product Engineering',
        lead: 'Multi-tenant cloud architecture, subscription infrastructure, and resilient product foundations.',
        description:
          'Whether turning an internal operational tool into a commercial cloud product or building a new SaaS platform from day one, we engineer clean multi-tenant foundations. We continually sharpen these practices through our own in-development SaaS ventures at Plunz Labs.',
        scenariosTitle: 'Example Use Scenarios',
        scenarios: [
          {
            name: 'Subscription-Based Cloud Platform',
            detail:
              'Tiered plans, automated billing, usage limits, workspace invitations, and strict tenant data isolation.',
          },
          {
            name: 'Vertical SaaS Venture (MVP to Scale)',
            detail:
              'Starting with a focused core release for rapid validation on an architecture that scales without a rewrite.',
          },
          {
            name: 'Internal Tool Commercialization',
            detail:
              'Transforming a proven in-house system into a self-serve, multi-organization cloud service.',
          },
        ],
        architectureTitle: 'Technical Approach',
        architectureNote:
          'Strict tenant data isolation, idempotent billing webhooks, background job queues, and observable cloud deployments.',
        stackTags: ['Multi-Tenant Core', 'Billing & Subscriptions', 'REST & GraphQL', 'Cloud Infra', 'CI/CD'],
        presetProjectType: 'saas-product',
      },
      {
        id: 'design-systems',
        index: '03',
        techLabel: '03 / INTERFACE & SYSTEM DESIGN',
        title: 'Interface & System Design',
        lead: 'Design systems and clean technical architecture that make complex software effortless to use.',
        description:
          'Data-dense enterprise software does not need to feel exhausting. We untangle complex information architecture into calm, readable interfaces backed by reusable component libraries your team can build on for years.',
        scenariosTitle: 'Example Use Scenarios',
        scenarios: [
          {
            name: 'Legacy Enterprise Interface Renewal',
            detail:
              'Modernizing high-friction internal software into keyboard-friendly, clear, low-error daily workspaces.',
          },
          {
            name: 'Scalable Design System',
            detail:
              'Shared design tokens, accessible React primitives, and clear documentation ensuring consistency across multiple tools.',
          },
          {
            name: 'Interactive Prototyping & Validation',
            detail:
              'Clickable product flows that let teams validate critical workflows with real users before committing full build effort.',
          },
        ],
        architectureTitle: 'Technical Approach',
        architectureNote:
          'Direct design-to-code token alignment, WCAG AA accessibility compliance, restrained motion, and modular component primitives.',
        stackTags: ['Information Architecture', 'Design Tokens', 'Accessible UI', 'Prototyping', 'System Architecture'],
        presetProjectType: 'modernize',
      },
    ],
    processPage: {
      kicker: 'OUR PROCESS / TRANSPARENT FLOW',
      title: 'Four clear stages from initial need to enduring software.',
      subtitle:
        'No vague timelines or technical fog. At the start of every phase, you know exactly what we are building and what tangible outputs you will hold at the end.',
      deliverablesLabel: 'What You Receive in This Stage',
      communicationLabel: 'Communication Cadence',
      ownershipLabel: 'Ownership & Transparency',
      rhythmLabel: 'Guiding Principle',
      guaranteesLabel: 'WORKING PRINCIPLES',
      guaranteesTitle: 'Commitments we uphold in every engagement.',
      guarantees: [
        {
          index: '01',
          title: 'Direct access to the builders',
          body: 'You never brief a salesperson only to be handed off to strangers—you collaborate directly with the engineers and designers crafting your system.',
        },
        {
          index: '02',
          title: 'Working software from early on',
          body: 'Instead of months of silence, we publish regular staging builds so you can click through real progress and steer early.',
        },
        {
          index: '03',
          title: 'Zero lock-in handover',
          body: 'Repositories, design files, and cloud configurations are structured transparently so your organization retains complete autonomy.',
        },
      ],
      ctaTitle: 'Take the first step with clarity.',
      ctaBody:
        'Outline your requirements in our Scope Builder so we can enter our first conversation with concrete structure.',
      ctaButton: 'Open Scope Builder',
    },
    processStages: [
      {
        id: 'discovery',
        number: '01',
        techLabel: '01 / LISTENING & ANALYSIS',
        title: 'Listening & Analysis',
        summary: 'We do not rush into code—we listen closely to your business model, friction points, and daily workflows.',
        description:
          'We separate genuine operational needs from surface requests. By speaking with the people who will actually use the software and auditing existing tools, we define a crisp scope free of bloat.',
        deliverables: [
          'Scoped requirements and priority matrix',
          'User roles and core workflow diagrams',
          'Integration inventory for existing software',
          'Phased roadmap and transparent effort outline',
        ],
        communication: 'Focused discovery workshops with written summaries',
        ownership: 'All research and workflow documentation delivered directly to you',
        typicalRhythm: 'Defining the right problem is worth far more than building the wrong solution fast.',
      },
      {
        id: 'architecture',
        number: '02',
        techLabel: '02 / ARCHITECTURE & PROTOTYPE',
        title: 'Architecture & Prototype',
        summary: 'Before writing production code, we make both the data foundation and screen flows visible.',
        description:
          'Database schemas, API contracts, and permission boundaries are designed in parallel with interactive interface prototypes—allowing your team to validate critical screens before heavy engineering begins.',
        deliverables: [
          'Interactive prototypes and design system foundation',
          'Relational data model and technical architecture map',
          'Security, authentication, and scaling blueprint',
          'Milestone plan and acceptance criteria',
        ],
        communication: 'Interactive prototype walkthroughs and architecture sign-off',
        ownership: 'Full access to design files and architectural specifications',
        typicalRhythm: 'Seeing real screens early eliminates costly mid-project surprises.',
      },
      {
        id: 'craft',
        number: '03',
        techLabel: '03 / CRAFTSMAN DEVELOPMENT',
        title: 'Craftsman Development',
        summary: 'Short, measurable iterations producing clean, tested, production-grade code.',
        description:
          'We assemble the system as cohesive modules rather than fragile patches. At the end of each cycle, you can test working software in a live staging environment and share feedback while changes are effortless.',
        deliverables: [
          'Regular working releases on a live staging environment',
          'Clean, type-safe frontend and backend codebase',
          'Automated validation and test coverage for core logic',
          'Concise weekly progress notes and demo walkthroughs',
        ],
        communication: 'Short weekly demos and transparent async progress updates',
        ownership: 'Direct Git repository visibility from week one',
        typicalRhythm: 'Calm pace, readable code, predictable releases.',
      },
      {
        id: 'handover',
        number: '04',
        techLabel: '04 / DELIVERY & CONTINUOUS SUPPORT',
        title: 'Delivery & Continuous Support',
        summary: 'Launch is not the finish line—it is where software matures alongside real users.',
        description:
          'We handle smooth production deployment, monitoring setup, and team onboarding. From there, we can cleanly hand the codebase to your in-house team or continue evolving the system as your long-term technology partner.',
        deliverables: [
          'Production deployment with backup and recovery policies',
          'Technical documentation and operator onboarding guides',
          'Structured handover or ongoing maintenance plan',
          'Iterative refinements guided by real usage feedback',
        ],
        communication: 'Close post-launch care and flexible ongoing partnership',
        ownership: '100% intellectual property, infrastructure, and domain ownership',
        typicalRhythm: 'Software designed to stay easy to maintain and calm to evolve.',
      },
    ],
    scopeBuilder: {
      kicker: 'INTERACTIVE SCOPE BUILDER / 4 STEPS',
      title: 'Clarify your project scope in minutes.',
      subtitle:
        'Select your goals step by step. A clean, copyable Project Brief Card updates automatically on the right—ready to share with Plunz Labs in one click.',
      stepPrefix: 'STEP',
      steps: {
        step1Title: 'What would you like to build?',
        step1Sub: 'Choose the primary engagement type that best fits your need.',
        step2Title: 'Scope & platforms',
        step2Sub: 'Select every surface and integration your system requires (multi-select).',
        step3Title: 'Priority & timeline',
        step3Sub: 'Choose the pace and collaboration model that fits your goals.',
        step4Title: 'Contact details & short note',
        step4Sub: 'Add where we can reach you—your structured brief is ready to send.',
      },
      projectTypes: [
        {
          id: 'custom-enterprise',
          index: '01',
          title: 'Bespoke Enterprise Software',
          description: 'Internal operations panel, custom ERP/CRM module, field or dealer management platform.',
        },
        {
          id: 'saas-product',
          index: '02',
          title: 'SaaS Product from Scratch',
          description: 'Multi-tenant architecture, subscription workflows, and scalable cloud product.',
        },
        {
          id: 'modernize',
          index: '03',
          title: 'Modernize Existing System',
          description: 'Re-architecting and redesigning legacy software for speed, clarity, and maintainability.',
        },
        {
          id: 'automation',
          index: '04',
          title: 'Automation & Integration',
          description: 'Custom API bridges, automated data flows, and tailored internal engineering tools.',
        },
      ],
      platforms: [
        {
          id: 'web-app',
          title: 'Web Application',
          description: 'Fast, responsive browser-based application for teams or customers.',
        },
        {
          id: 'mobile-app',
          title: 'Mobile Application',
          description: 'Dedicated iOS and Android experience for field teams or end users.',
        },
        {
          id: 'admin-panel',
          title: 'Operations & Admin Panel',
          description: 'Role-based permissions, reporting, and daily operational controls.',
        },
        {
          id: 'api-integration',
          title: 'API & System Integration',
          description: 'Connections with ERP, billing, logistics, or third-party platforms.',
        },
      ],
      timelines: [
        {
          id: 'mvp',
          index: '01',
          title: 'Focused MVP',
          description: 'A lean first release solving the core problem quickly for early validation.',
          horizon: 'Focus: Core value and rapid real-world feedback',
        },
        {
          id: 'full-system',
          index: '02',
          title: 'Full-Scale System',
          description: 'Complete end-to-end delivery covering full workflows, permissions, and integrations.',
          horizon: 'Focus: Comprehensive scope and long-term architecture',
        },
        {
          id: 'partnership',
          index: '03',
          title: 'Long-Term Technology Partner',
          description: 'Iterative roadmap execution growing your software ecosystem side by side.',
          horizon: 'Focus: Continuous evolution and architectural stewardship',
        },
      ],
      form: {
        nameLabel: 'Full Name',
        namePlaceholder: 'e.g. Alex Mercer',
        companyLabel: 'Company / Organization (Optional)',
        companyPlaceholder: 'e.g. Northwind Logistics',
        emailLabel: 'Work Email',
        emailPlaceholder: 'alex@company.com',
        notesLabel: 'Brief Project Note (Optional)',
        notesPlaceholder:
          'Share the core problem you want to solve, existing tools in use, or any specific context...',
      },
      actions: {
        back: 'Back',
        next: 'Continue',
        copyBrief: 'Copy Brief',
        copied: 'Copied',
        submit: 'Send to Plunz Labs',
        reset: 'Reset',
      },
      briefCard: {
        title: 'Project Brief Card',
        emptyType: 'No project type selected yet',
        emptyPlatforms: 'No platforms selected yet',
        emptyTimeline: 'No priority selected yet',
        emptyContact: 'Waiting for contact details',
        typeLabel: 'PROJECT TYPE',
        platformsLabel: 'SCOPE & PLATFORMS',
        timelineLabel: 'PRIORITY & CADENCE',
        contactLabel: 'CONTACT',
        notesLabel: 'PROJECT NOTE',
        readyStatus: 'Brief ready to send',
      },
      validation: {
        selectType: 'Please select a project type to continue.',
        selectPlatform: 'Please choose at least one platform or scope area.',
        selectTimeline: 'Please select a priority and timeline option.',
        enterNameEmail: 'Please enter your name and email address.',
        validEmail: 'Please enter a valid email address.',
      },
      submitted: {
        title: 'Your project brief is in our hands.',
        body: 'Thank you. We will review your structured scope and reply within one business day with focused questions and clear next steps.',
        referenceLabel: 'BRIEF REFERENCE',
        newBrief: 'Create Another Brief',
      },
    },
    philosophyPage: {
      kicker: 'PHILOSOPHY & ABOUT',
      title: 'Calm software never happens by accident—it is an act of disciplined subtraction.',
      subtitle:
        'Plunz Labs was founded to build enduring, genuinely useful software without hiding behind buzzwords or inflated complexity.',
      manifestoTitle: 'Why Plunz Labs?',
      manifestoParagraphs: [
        'Too many organizations feel trapped between two poor choices: forcing their teams into bloated off-the-shelf software full of unused menus, or inheriting fragile custom codebases that nobody dares to modify.',
        'We believe in a calmer third path. Well-crafted bespoke software speaks the exact language of your organization—free of visual noise, effortless for daily operators, and structurally ready for growth.',
        'We treat software engineering as a craft. We prefer readable architecture over clever abstractions, and lasting usability over fleeting aesthetic gimmicks.',
      ],
      pillarsLabel: 'ENGINEERING PRINCIPLES',
      pillars: [
        {
          index: '01',
          title: 'Courage to Subtract',
          body: 'Adding another button is easy. The real craft is understanding what truly matters to the user and deliberately leaving everything else out.',
        },
        {
          index: '02',
          title: 'Proven, Dependable Foundations',
          body: 'While interfaces feel tactile and modern, our core infrastructure relies on mature, well-supported technologies chosen for decade-long reliability.',
        },
        {
          index: '03',
          title: 'Honest Counsel',
          body: 'If a feature adds risk without real business value, we say so plainly. Our goal is a system that works cleanly, not padded development hours.',
        },
        {
          index: '04',
          title: 'Unity of Design and Code',
          body: 'Design is never a detached mockup thrown over a wall. Loading states, error recovery, and keyboard ergonomics are built right into the architecture.',
        },
      ],
      saasVenturesLabel: 'INSIDE THE STUDIO',
      saasVenturesTitle: 'Our own SaaS ventures in development.',
      saasVenturesBody:
        'Beyond client engagements, Plunz Labs quietly researches and engineers independent SaaS concepts focused on specific operational gaps. We do not list unlaunched products as finished offerings—nothing enters the world until it meets our own craft standard.',
      saasVenturesPoints: [
        'We test multi-tenant security and billing patterns firsthand in our own lab environments.',
        'Building products internally gives us sharper architectural intuition for partner SaaS builds.',
        'When our independent ventures are ready, we will introduce them plainly on their own merits.',
      ],
      comparisonLabel: 'APPROACH COMPARISON',
      comparisonTitle: 'What changes when software is tailored rather than forced?',
      comparisonHeaders: {
        dimension: 'Dimension',
        generic: 'Off-the-Shelf Template',
        bespoke: 'Plunz Labs Bespoke Craft',
      },
      comparisonRows: [
        {
          dimension: 'Workflow Fit',
          generic: 'Your team rearranges habits to match software constraints.',
          bespoke: 'The software adapts cleanly to your real operational flow.',
        },
        {
          dimension: 'Interface Clarity',
          generic: 'Cluttered settings and menus your team never touches.',
          bespoke: 'Calm, focused screens highlighting only essential actions.',
        },
        {
          dimension: 'Integration & Data',
          generic: 'Rigid plugins and restrictive data export ceilings.',
          bespoke: 'Direct integration with existing tools and a clean data model.',
        },
        {
          dimension: 'Long-Term Economics',
          generic: 'Escalating per-seat license fees and vendor lock-in.',
          bespoke: 'Full code ownership and predictable cloud operating costs.',
        },
      ],
    },
    journalPage: {
      kicker: 'JOURNAL / ESSAYS',
      title: 'Notes on software craft, architecture, and calm products.',
      subtitle:
        'Long-form writing from our studio on real engineering trade-offs, bespoke operational tools, and scalable SaaS architecture.',
      allCategories: 'All',
      readArticle: 'Read Essay',
      backToJournal: 'Back to Journal',
      previousArticle: 'Previous Essay',
      nextArticle: 'Next Essay',
      fontSizeLabel: 'Text Size',
      closeReader: 'Close',
    },
    articles: [
      {
        id: 'bespoke-vs-packaged',
        slug: 'when-does-a-company-truly-need-bespoke-software',
        category: 'Bespoke Software',
        date: 'November 14, 2026',
        readTime: '5 min read',
        title: 'When Should a Company Outgrow Off-the-Shelf Tools for Bespoke Software?',
        subtitle:
          'Building from scratch is not right for every problem. Where exactly is the threshold where tailored software pays for itself in clarity?',
        excerpt:
          'Shadow spreadsheets multiplying around core tools, growing per-seat fees, and teams inventing manual workarounds are unmistakable signals.',
        sections: [
          {
            paragraphs: [
              'Even as a studio dedicated to bespoke engineering, it is worth saying plainly: rebuilding commodity tools like email, basic accounting, or document storage from scratch makes little sense. Mature off-the-shelf software solves those problems well.',
              'The calculus shifts when you reach the core operations that define your company’s edge. Dispatch logic, multi-tier B2B ordering rules, specialized production tracking, or custom approval workflows rarely fit comfortably inside generic software.',
            ],
          },
          {
            heading: 'The hidden tax of shadow spreadsheets',
            paragraphs: [
              'The clearest signal that packaged software has reached its ceiling is the ring of manual spreadsheets orbiting it. When staff export data, clean it by hand, reconcile rules in another sheet, and re-enter totals, an organization pays a quiet daily tax.',
              'Beyond lost hours, those workarounds erode trust in data. Institutional knowledge migrates out of the system and into the habits of a few key employees.',
            ],
            pullQuote:
              'When your team constantly invents spreadsheets to work around your software, you are no longer served by the tool—you are compensating for it.',
          },
          {
            heading: 'Start with the sharpest bottleneck',
            paragraphs: [
              'Moving to bespoke software does not require ripping out every system overnight. The calmest path is identifying the highest-friction workflow and building a focused, API-connected application around it—delivering immediate relief while keeping risk low.',
            ],
          },
        ],
      },
      {
        id: 'multi-tenant-saas',
        slug: 'staying-calm-in-multi-tenant-saas-architecture',
        category: 'SaaS Architecture',
        date: 'October 28, 2026',
        readTime: '6 min read',
        title: 'Avoiding Premature Over-Engineering in Multi-Tenant SaaS Architecture',
        subtitle:
          'How to build a disciplined cloud foundation that scales smoothly without burying an early team under dozens of microservices.',
        excerpt:
          'Scalability rarely comes from adding more infrastructure layers on day one—it comes from clean tenant isolation and explicit boundaries.',
        sections: [
          {
            paragraphs: [
              'One of the most common traps when launching a SaaS platform is designing for hypothetical traffic spikes before validating real customer workflows. Splitting an early product into sprawling microservices slows down iteration and turns simple schema updates into coordination exercises.',
              'Yet treating tenant boundaries casually creates an equally painful future rewrite. The sweet spot is a clean, well-structured modular monolith where domain boundaries are respected in code and data.',
            ],
          },
          {
            heading: 'Tenant isolation is never an afterthought',
            paragraphs: [
              'In multi-tenant software, ensuring one organization can never see another’s records is non-negotiable. Enforcing tenant context systematically in the data-access layer and indexing queries around tenant boundaries prevents entire classes of mistakes.',
              'Similarly, subscription entitlements and plan limits belong in a single policy layer rather than scattered across interface conditionals.',
            ],
            pullQuote:
              'A strong SaaS architecture is simple enough for a small team to ship with calm speed today, yet modular enough to extract hot paths cleanly tomorrow.',
          },
          {
            heading: 'Design background work to recover quietly',
            paragraphs: [
              'Billing webhooks, notifications, and report generation should always run as idempotent background jobs. A system that recovers gracefully from brief network blips earns far more trust than a flashy architecture slide.',
            ],
          },
        ],
      },
      {
        id: 'calm-enterprise-ui',
        slug: 'why-enterprise-software-deserves-calm-interfaces',
        category: 'Design Systems',
        date: 'October 9, 2026',
        readTime: '4 min read',
        title: 'Why Enterprise Software Deserves Calm Interfaces',
        subtitle:
          'An operational workspace used eight hours a day should never behave like a noisy billboard. Reducing visual friction directly lowers operator errors.',
        excerpt:
          'Replacing cluttered badge stacks and competing buttons with clear typography, breathing room, and predictable keyboard ergonomics.',
        sections: [
          {
            paragraphs: [
              'Internal tools frequently accumulate features like geological strata. Each stakeholder request adds another top-bar button, another filter chip, and another colored status label until screens resemble a crowded cockpit.',
              'Daily operators do not want ornament—they want rhythm and legibility. When actions live in predictable places, figures align cleanly in tabular columns, and visual noise steps aside, people make faster decisions with fewer mistakes.',
            ],
          },
          {
            heading: 'Whitespace is an operational tool',
            paragraphs: [
              'Giving data room to breathe is often mistaken for wasted screen space. In reality, deliberate spacing and subtle hairline dividers shorten scan time far better than boxing every field inside nested borders.',
            ],
            pullQuote:
              'A calm interface does not remove capability—it focuses human attention solely on the decision that matters right now.',
          },
          {
            heading: 'Restraint in motion',
            paragraphs: [
              'Subtle tactile feedback confirms that the system heard your action, whereas slow theatrical animations quickly become irritating during repetitive daily tasks. Every transition should feel immediate, quiet, and intentional.',
            ],
          },
        ],
      },
      {
        id: 'code-ownership',
        slug: 'software-that-lives-beyond-launch-code-ownership',
        category: 'Engineering Culture',
        date: 'September 19, 2026',
        readTime: '5 min read',
        title: 'Software That Outlives Launch Day: Why Code Ownership Matters',
        subtitle:
          'The true measure of an engineering project is not launch week—it is how confidently a team can extend it six months later.',
        excerpt:
          'Readable folder layouts, explicit type contracts, and lock-in-free handovers give organizations genuine technical freedom.',
        sections: [
          {
            paragraphs: [
              'In software, the most expensive chapter is rarely the initial build—it is the years of iteration that follow. Clever abstractions that only their original author understands quietly turn into an organizational liability.',
              'At Plunz Labs, we test our own code against a simple standard: could a capable engineer opening this repository a year from now understand the core flow in thirty minutes and ship a safe change?',
            ],
          },
          {
            heading: 'Explicit contracts over hidden magic',
            paragraphs: [
              'We favor straightforward, type-checked structures over opaque frameworks. When data models, API boundaries, and UI components share clear contracts, evolving features remains calm and predictable.',
            ],
            pullQuote:
              'Real technology partnership is never about making a client dependent on you—it is delivering a system clean enough that they are free to run with it anytime.',
          },
          {
            heading: 'Living documentation',
            paragraphs: [
              'Short architectural decision records, clear local setup instructions, and environment templates should grow alongside the code—not be rushed together on the final afternoon of a project.',
            ],
          },
        ],
      },
    ],
    contactPage: {
      kicker: 'CONTACT / DIRECT INQUIRY',
      title: 'Write to us for a calm, straightforward first conversation.',
      subtitle:
        'Even if your idea is still an early sketch, feel free to share it. We listen carefully and tell you honestly whether bespoke engineering is the right fit.',
      formTitle: 'Send a Message',
      nameLabel: 'Full Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@company.com',
      companyLabel: 'Company / Organization (Optional)',
      companyPlaceholder: 'Your organization',
      topicLabel: 'Topic',
      topics: [
        'Bespoke Software Project',
        'SaaS Product Engineering',
        'Existing System Renewal',
        'Interface & Design System',
        'General Introduction',
      ],
      messageLabel: 'Message',
      messagePlaceholder: 'Tell us briefly what you are working on and how we might help...',
      submitButton: 'Send Message',
      directLabel: 'DIRECT CHANNELS',
      emailTitle: 'Email',
      locationTitle: 'Studio',
      locationValue: 'Istanbul, Turkey · Remote & Hybrid Worldwide',
      hoursTitle: 'Response Time',
      hoursValue: 'Weekdays 09:30 – 18:30 (TRT) · Usually within 1 business day',
      scopePromptTitle: 'Prefer to structure your project scope first?',
      scopePromptBody:
        'Use our interactive Scope Builder to pick your platforms, priorities, and timeline—and generate a clean project brief automatically.',
      scopePromptCta: 'Open Scope Builder',
      validationError: 'Please provide your name, a valid email address, and a short message.',
      successTitle: 'Your message has been sent.',
      successBody: 'We will review your note and get back to you via email shortly.',
    },
    commandPalette: {
      placeholder: 'Search pages, services, or essays...',
      pagesGroup: 'PAGES',
      servicesGroup: 'SERVICES',
      journalGroup: 'JOURNAL ESSAYS',
      actionsGroup: 'QUICK ACTIONS',
      switchLanguage: 'Switch language to Turkish (TR)',
      noResults: 'No matching results found.',
      hintNavigate: 'Navigate',
      hintSelect: 'Open',
      hintClose: 'Close',
    },
    footer: {
      tagline: 'Bespoke software engineering and scalable SaaS architecture built from scratch.',
      sitemapTitle: 'SITEMAP',
      capabilitiesTitle: 'CAPABILITIES',
      studioTitle: 'STUDIO',
      localTimeLabel: 'LOCAL TIME',
      istanbulLabel: 'ISTANBUL / TRT',
      copyright: '© 2026 plunz labs. All rights reserved.',
      openScope: 'Project Scope Builder',
    },
  },
};
