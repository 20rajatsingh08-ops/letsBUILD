import React, { useState, useEffect, useRef } from 'react';
import { Language, BuilderProfileData, BuilderWorkPost } from '../types';
import {
  saveBuilderProfileApi,
  fetchBuilderProfileApi,
  createBuilderPostApi,
  fetchBuilderPostsApi,
  enqueueOfflineAction,
  isWeakNetworkMode,
} from '../services/api';
import {
  HardHatIcon,
  TranslateIcon,
  ShieldCheckIcon,
  CheckmarkIcon,
  WalletIcon,
  BuildingIcon,
  PencilIcon,
  SearchIcon,
  EyeIcon,
  LockIcon,
  UserIcon,
  PhoneIcon,
  MapPinIcon,
  CloudUploadIcon,
  TrashIcon,
  HeartIcon,
} from '../components/Icons';
import popCeilingImg from '../assets/pop-ceiling-ref.jpg';
import familyHomeImg from '../assets/family-home.jpg';

interface BuilderWorkspaceProps {
  onBackToRoleSelection: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const AVAILABLE_TRADES = [
  'Scratch Builder (Turnkey)',
  'Mason / Rajmistri',
  'POP & False Ceiling',
  'Electrician & MEP',
  'Carpenter & Woodwork',
  'Plumber & Sanitary',
  'Tile & Granite Flooring',
  'Painting & Texture',
  'Gate, Grill & Fabrication',
  'Waterproofing',
];

export const BuilderWorkspace: React.FC<BuilderWorkspaceProps> = ({
  onBackToRoleSelection,
  language,
  onLanguageChange,
}) => {
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [isProfileSaved, setIsProfileSaved] = useState(false);
  const [showFullPhone, setShowFullPhone] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [skillSearchQuery, setSkillSearchQuery] = useState('');

  // 6 Builder Profile Form Fields
  const [name, setName] = useState('Rameshwar Mistri');
  const [email, setEmail] = useState('rameshwar.build@letsbuild.in');
  const [contact, setContact] = useState('+91 9823456710');
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(12);
  const [expertIn, setExpertIn] = useState<string[]>([
    'Mason / Rajmistri',
    'Tile & Granite Flooring',
    'Scratch Builder (Turnkey)',
  ]);
  const [address, setAddress] = useState('Anoopshahr, Bulandshahr / Whitefield, Bengaluru');

  // Saved profile cache
  const [savedProfile, setSavedProfile] = useState<BuilderProfileData | null>(null);

  // Work Post Composer State
  const [showComposer, setShowComposer] = useState(false);
  const [composerTrade, setComposerTrade] = useState('POP & False Ceiling');
  const [composerCaption, setComposerCaption] = useState(
    'Completed 1200 sq.ft gypsum POP false ceiling with concealed warm LED cove lighting and clean edge channels in 5 days. High-density plaster used for moisture resistance.'
  );
  const [composerRateType, setComposerRateType] = useState<'sqft' | 'day' | 'fixed'>('sqft');
  const [composerRateValue, setComposerRateValue] = useState('85');
  const [composerHelperNote, setComposerHelperNote] = useState('Includes 1 senior mistri + 1 helper');
  const [composerSiteLocation, setComposerSiteLocation] = useState('Anoopshahr Site');
  const [composerImages, setComposerImages] = useState<string[]>([popCeilingImg]);
  const [composerError, setComposerError] = useState('');

  // Feed Posts List
  const [workPosts, setWorkPosts] = useState<BuilderWorkPost[]>([
    {
      id: 'post-1',
      trade: 'POP & False Ceiling',
      caption:
        'Completed 1200 sq.ft gypsum POP false ceiling with concealed warm LED cove lighting and clean edge channels in 5 days. High-density plaster used for moisture resistance.',
      rateType: 'sqft',
      rateValue: '85',
      helperWageNote: 'Includes 1 senior mistri + 1 helper',
      siteLocation: 'Anoopshahr Site',
      images: [popCeilingImg],
      timestamp: '2 days ago',
    },
    {
      id: 'post-2',
      trade: 'Mason / Rajmistri',
      caption:
        'Independent duplex structural brickwork & 9-inch load-bearing exterior walls with M-20 grade RCC lintels. Completed column casting and slab curing on schedule.',
      rateType: 'day',
      rateValue: '850',
      helperWageNote: 'Master mason wage • 8hr standard shift',
      siteLocation: 'Whitefield Project',
      images: [familyHomeImg],
      timestamp: '1 week ago',
    },
  ]);

  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  const profileSetupRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load initial builder profile and work experience posts from FastAPI with fallback
  useEffect(() => {
    let isMounted = true;
    async function loadBuilderData() {
      try {
        const [profileRes, postsRes] = await Promise.all([
          fetchBuilderProfileApi(),
          fetchBuilderPostsApi(),
        ]);
        if (!isMounted) return;

        if (profileRes && profileRes.name) {
          setName(profileRes.name);
          setEmail(profileRes.email);
          setContact(profileRes.contact);
          setYearsOfExperience(profileRes.experience_years);
          if (profileRes.expert_in?.length) {
            setExpertIn(profileRes.expert_in);
          }
          setAddress(profileRes.address);
        }

        if (postsRes && postsRes.length > 0) {
          const mappedPosts: BuilderWorkPost[] = postsRes.map((p) => ({
            id: p.id,
            trade: p.trade,
            caption: p.caption,
            rateType: (p.rate_type as 'sqft' | 'day' | 'fixed') || 'sqft',
            rateValue: p.rate_amount ? String(p.rate_amount) : p.rate_label?.replace(/\D/g, '') || '85',
            helperWageNote: p.wage_note,
            siteLocation: p.site_location || p.city,
            images: p.photos && p.photos.length > 0 ? p.photos : [popCeilingImg],
            timestamp: p.timestamp || 'Just now • Verified Karigar Site',
          }));

          setWorkPosts((prev) => {
            const existingIds = new Set(mappedPosts.map((m) => m.id));
            const uniqueLocal = prev.filter((item) => !existingIds.has(item.id));
            return [...mappedPosts, ...uniqueLocal];
          });
        }
      } catch {
        // Fallbacks already in API client
      }
    }
    loadBuilderData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenProfileSetup = () => {
    setShowProfileSetup(true);
    setTimeout(() => {
      profileSetupRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleToggleSkill = (trade: string) => {
    setExpertIn((prev) =>
      prev.includes(trade) ? prev.filter((t) => t !== trade) : [...prev, trade]
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || expertIn.length === 0) {
      setValidationError(
        language === 'hi'
          ? 'कृपया अपना नाम, संपर्क नंबर और कम से कम एक ट्रेड अवश्य चुनें।'
          : 'Please enter your Name, Contact number, and choose at least one skill.'
      );
      return;
    }

    setValidationError('');
    const profilePayload = {
      name: name.trim(),
      email: email.trim(),
      contact: contact.trim(),
      experience_years: Number(yearsOfExperience) || 1,
      expert_in: expertIn,
      address: address.trim(),
    };

    // If simulated weak network mode is active, queue action directly
    if (isWeakNetworkMode()) {
      enqueueOfflineAction('builder_profile', profilePayload);
    }

    try {
      const res = await saveBuilderProfileApi(profilePayload);
      if (res.fromFallback && !isWeakNetworkMode()) {
        enqueueOfflineAction('builder_profile', profilePayload);
      }

      const newProfile: BuilderProfileData = {
        name: res.name || name.trim(),
        email: res.email || email.trim(),
        contact: res.contact || contact.trim(),
        yearsOfExperience: res.experience_years || Number(yearsOfExperience) || 1,
        expertIn: res.expert_in || expertIn,
        address: res.address || address.trim(),
        isSaved: true,
      };

      setSavedProfile(newProfile);
      setIsProfileSaved(true);
      setComposerTrade(expertIn[0] || 'Mason / Rajmistri');
    } catch {
      enqueueOfflineAction('builder_profile', profilePayload);
      const fallbackProfile: BuilderProfileData = {
        name: name.trim(),
        email: email.trim(),
        contact: contact.trim(),
        yearsOfExperience: Number(yearsOfExperience) || 1,
        expertIn,
        address: address.trim(),
        isSaved: true,
      };
      setSavedProfile(fallbackProfile);
      setIsProfileSaved(true);
      setComposerTrade(expertIn[0] || 'Mason / Rajmistri');
    }

    setTimeout(() => {
      profileSetupRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleEditProfile = () => {
    setIsProfileSaved(false);
  };

  // Composer Handlers
  const handleOpenComposer = () => {
    setShowComposer(true);
    setTimeout(() => {
      composerRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const fileList = Array.from(e.target.files);
      const newUrls = fileList.map((file) => URL.createObjectURL(file));
      setComposerImages((prev) => [...prev, ...newUrls]);
    }
  };

  const handleAddSampleImage = (imgSrc: string) => {
    if (!composerImages.includes(imgSrc)) {
      setComposerImages((prev) => [...prev, imgSrc]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setComposerImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerCaption.trim() || !composerRateValue.trim()) {
      setComposerError(
        language === 'hi'
          ? 'कृपया कार्य का विवरण (कैप्शन) और पारदर्शी दर अवश्य दर्ज करें।'
          : 'Please provide both work caption and pricing/wage rate.'
      );
      return;
    }

    if (composerImages.length === 0) {
      setComposerError(
        language === 'hi'
          ? 'कृपया कम से कम एक कार्य फोटो अवश्य अपलोड या चुनें।'
          : 'Please attach at least one work photo or specimen.'
      );
      return;
    }

    setComposerError('');

    const rateNum = parseFloat(composerRateValue.replace(/[^\d.]/g, '')) || undefined;
    const rateLabel =
      composerRateType === 'sqft'
        ? `₹${composerRateValue.trim()} / sq.ft`
        : composerRateType === 'day'
        ? `₹${composerRateValue.trim()} / day`
        : `₹${composerRateValue.trim()} (Fixed)`;

    const postPayload = {
      builder_name: name.trim() || 'Rameshwar Mistri',
      trade: composerTrade,
      city: address.split('/')[0]?.trim() || 'Anoopshahr',
      site_location: composerSiteLocation.trim() || address.split('/')[0]?.trim() || 'Local Site',
      caption: composerCaption.trim(),
      rate_type: composerRateType,
      rate_amount: rateNum,
      rate_label: rateLabel,
      wage_note: composerHelperNote.trim() || 'Standard shift wage',
      photos: composerImages,
    };

    if (isWeakNetworkMode()) {
      enqueueOfflineAction('builder_post', postPayload);
    }

    try {
      const res = await createBuilderPostApi(postPayload);
      if (res.fromFallback && !isWeakNetworkMode()) {
        enqueueOfflineAction('builder_post', postPayload);
      }

      const newPost: BuilderWorkPost = {
        id: res.id,
        trade: res.trade,
        caption: res.caption,
        rateType: (res.rate_type as 'sqft' | 'day' | 'fixed') || composerRateType,
        rateValue: res.rate_amount ? String(res.rate_amount) : composerRateValue.trim(),
        helperWageNote: res.wage_note || composerHelperNote.trim(),
        siteLocation: res.site_location || composerSiteLocation.trim() || address.split('/')[0]?.trim() || 'Local Site',
        images: res.photos && res.photos.length > 0 ? res.photos : composerImages,
        timestamp: res.timestamp || 'Just now • Verified Karigar Site',
      };

      setWorkPosts((prev) => [newPost, ...prev.filter((p) => p.id !== newPost.id)]);
      setShowComposer(false);

      // Reset default form values
      setComposerCaption('');
      setComposerRateValue('');
      setComposerHelperNote('');
      setComposerImages([popCeilingImg]);
    } catch {
      enqueueOfflineAction('builder_post', postPayload);
      const fallbackPost: BuilderWorkPost = {
        id: `post-${Date.now()}`,
        trade: composerTrade,
        caption: composerCaption.trim(),
        rateType: composerRateType,
        rateValue: composerRateValue.trim(),
        helperWageNote: composerHelperNote.trim(),
        siteLocation: composerSiteLocation.trim() || address.split('/')[0]?.trim() || 'Local Site',
        images: composerImages,
        timestamp: 'Just now • Verified Karigar Site',
      };
      setWorkPosts((prev) => [fallbackPost, ...prev]);
      setShowComposer(false);

      // Reset default form values
      setComposerCaption('');
      setComposerRateValue('');
      setComposerHelperNote('');
      setComposerImages([popCeilingImg]);
    }
  };

  const handleDeletePost = (id: string) => {
    setWorkPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleToggleLike = (id: string) => {
    setLikedPosts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredTrades = AVAILABLE_TRADES.filter((trade) =>
    trade.toLowerCase().includes(skillSearchQuery.toLowerCase())
  );

  const maskedPhoneString = contact
    ? contact.replace(/^(\+91\s*\d{2})\d{6}(\d{2})$/, '$1 •••••• $2')
    : '+91 98 •••••• 10';

  const t = {
    en: {
      brandTagline: 'Builder & Craft Partner Workspace',
      switchRole: '← Role Selection',
      heroPill: 'Dedicated to Indian Karigars & Craftsmen',
      heroHeading: "Your hands build India's homes — get direct work with dignity and zero middlemen.",
      heroSub:
        'Connect directly with verified local homeowners in your city who respect your craftsmanship, value quality work, and pay honest stage-wise wages.',
      stat1: '0% Broker Fee',
      stat1Sub: 'Direct homeowner contracts',
      stat2: '100% Consent-First',
      stat2Sub: 'Your number stays private',
      stat3: 'Stage Payments',
      stat3Sub: 'Clear weekly milestones',
      quotesHeading: 'Voices of Craftsmanship & Pride',
      quotesSub: 'Dedicated to the hardworking karigars who turn brick and mortar into homes.',
      quote1:
        '“Do your craft so honestly that the walls bear testimony to your integrity for decades to come.”',
      author1: '— Mistri Radheshyam, Senior Mason (28 yrs exp)',
      quote2:
        '“When craftsmanship is true and the connection with the homeowner is direct, there is no place for middlemen.”',
      author2: '— Master Carpenter Gurpreet Singh (19 yrs exp)',
      quote3:
        '“Fair value for honest work and respect on time — that is the fundamental right of every true craftsperson.”',
      author3: '— POP & Ceiling Specialist Imran Khan (14 yrs exp)',
      trustStrip:
        'Homeowners only see your profile and phone number when you explicitly tap Accept — no spam calls, zero commissions, and direct fair wages.',
      buildProfileCta: 'Build your profile →',
      ctaCaption: 'Takes only 2 minutes • Free forever for skilled karigars',
      formCardTitle: 'Builder & Karigar Profile Setup',
      formCardSub:
        'Fill your professional details. Verified profiles rank higher in local homeowner match searches.',
      f1Name: '1. Full Name',
      f1Placeholder: 'e.g., Rameshwar Mistri',
      f2Email: '2. E-mail Address',
      f2Placeholder: 'e.g., builder.demo@letsbuild.in',
      f3Contact: '3. Contact Number',
      f3Placeholder: '+91 98XXXXXXXX',
      f3Badge: 'Masked until you accept a homeowner request',
      f4Exp: '4. Years of Experience',
      f4Placeholder: 'e.g., 12',
      f5Skills: '5. Expert in',
      expertInUnnumbered: 'Expert in',
      f5SearchPlaceholder: 'Search trades (e.g. Mason, POP, Tile)...',
      f5SelectedCount: 'trades selected',
      f6Address: '6. Address / Primary Locality',
      f6Placeholder: 'e.g., Anoopshahr / Whitefield / Jaipur',
      saveProfileBtn: 'Save Profile →',
      savedCardTitle: 'Saved Builder Profile',
      savedCardBadge: 'Verified Craft Partner',
      editBtn: 'Edit Profile',
      maskToggle: 'Show unmasked phone (demo)',
      unmaskToggle: 'Mask phone number',
      phonePrivacyNote: 'Homeowners only see masked number until you accept contract.',
      portfolioSectionTitle: 'Craft Portfolio & Work Feed',
      portfolioSectionSub:
        'Showcase real work photos, site captions, and honest wage benchmarks to win direct contracts.',
      postBtn: '+ Post Work Experience',
      composerTitle: 'Post Work Experience & Real Craftsmanship',
      composerSub: 'Share real site photos and transparent pricing so nearby homeowners can evaluate your craft.',
      closeComposer: 'Cancel',
      photosLabel: '1. Work Photos (Drag & Drop or Click to Browse)',
      dragDropText: 'Drag & drop site photos or click to browse',
      samplePhotoPill1: '📷 Load Sample POP Ceiling Photo',
      samplePhotoPill2: '📷 Load Sample Duplex Brickwork Photo',
      captionLabel: '2. Caption Regarding Work',
      captionPlaceholder:
        'Describe site work, square-footage, materials used, timeline, and finish quality (e.g. Completed 1200 sq.ft gypsum POP ceiling with LED cove lighting in 5 days)...',
      pricingLabel: '3. Pricing & Wages Details',
      rateTypeLabel: 'Rate Type',
      rateTypeSqft: 'Per Sq.Ft Rate (₹/sq.ft)',
      rateTypeDay: 'Per Day Wage (₹/day)',
      rateTypeFixed: 'Fixed Estimate (₹)',
      rateValueLabel: 'Rate / Wage Amount',
      rateValuePlaceholder: 'e.g. 85 or 850',
      helperNoteLabel: 'Helper / Crew Note (Optional)',
      helperNotePlaceholder: 'e.g. Includes 1 senior mistri + 1 helper',
      locationLabel: 'Site Locality (Optional)',
      locationPlaceholder: 'e.g. Anoopshahr Site or Whitefield',
      tradeLabel: 'Trade Category for this Work',
      publishBtn: 'Publish Post →',
      feedHeading: 'Your Published Work Portfolio',
      emptyFeed: 'No work posts yet. Tap "+ Post Work Experience" to publish your first work sample!',
      verifiedBadge: 'Verified Karigar Work',
      rateBadgePrefix: 'Rate:',
      deletePost: 'Delete',
    },
    hi: {
      brandTagline: 'कारीगर व ठेकेदार कार्यक्षेत्र',
      switchRole: '← भूमिका बदलें',
      heroPill: 'भारतीय कारीगरों एवं मिस्त्रियों को समर्पित',
      heroHeading: 'आपके हाथों से बनता है भारत का हर घर — सम्मान और बिना किसी बिचौलिए के सीधा काम पाएं।',
      heroSub:
        'सीधे अपने शहर के सत्यापित गृहस्वामियों से जुड़ें जो आपके हुनर का सम्मान करते हैं, गुणवत्ता की कद्र करते हैं और पारदर्शी चरणबद्ध भुगतान देते हैं।',
      stat1: '0% दलाली',
      stat1Sub: 'सीधे गृहस्वामी से काम',
      stat2: '100% गोपनीयता',
      stat2Sub: 'नंबर हमेशा सुरक्षित',
      stat3: 'चरणबद्ध भुगतान',
      stat3Sub: 'समय पर पारदर्शी मजदूरी',
      quotesHeading: 'हुनर और स्वाभिमान की आवाज़',
      quotesSub: 'उन कर्मठ कारीगरों को सलाम जो ईंट-गारे को घर के रूप में संवारते हैं।',
      quote1: '“काम ऐसा करो कि घर की दीवारें सालों बाद भी कारीगर की ईमानदारी की गवाही दें।”',
      author1: '— मिस्त्री राधेश्याम, वरिष्ठ राजमिस्त्री (२८ वर्ष अनुभव)',
      quote2: '“जब हुनर सच्चा हो और ग्राहक से सीधा नाता हो, तो दलालों की कोई जरूरत नहीं पड़ती।”',
      author2: '— मास्टर कारपेंटर गुरप्रीत सिंह (१९ वर्ष अनुभव)',
      quote3: '“मेहनत का सही मोल और समय पर सम्मान — यही हर सच्चे कारीगर का पहला हक है।”',
      author3: '— पीओपी विशेषज्ञ इमरान खान (१४ वर्ष अनुभव)',
      trustStrip:
        'गृहस्वामी आपका प्रोफ़ाइल व फ़ोन नंबर तभी देख पाते हैं जब आप स्वयं काम स्वीकार करते हैं — कोई स्पैम नहीं, कोई दलाली नहीं, सीधा उचित मेहनताना।',
      buildProfileCta: 'अपनी प्रोफाइल बनाएं →',
      ctaCaption: 'केवल २ मिनट का समय • कुशल कारीगरों के लिए आजीवन निःशुल्क',
      formCardTitle: 'कारीगर व ठेकेदार प्रोफ़ाइल सेटअप',
      formCardSub:
        'अपने व्यावसायिक विवरण भरें। सत्यापित प्रोफाइलों को स्थानीय खोज में प्राथमिकता दी जाती है।',
      f1Name: '१. पूरा नाम',
      f1Placeholder: 'उदा. रामेश्वर मिस्त्री',
      f2Email: '२. ई-मेल पता',
      f2Placeholder: 'उदा. builder.demo@letsbuild.in',
      f3Contact: '३. संपर्क नंबर',
      f3Placeholder: '+91 98XXXXXXXX',
      f3Badge: 'अनुरोध स्वीकार करने तक नंबर पूर्णतः सुरक्षित व गुप्त रहेगा',
      f4Exp: '४. कार्य अनुभव (वर्षों में)',
      f4Placeholder: 'उदा. 12',
      f5Skills: '५. विशेषज्ञता',
      expertInUnnumbered: 'विशेषज्ञता',
      f5SearchPlaceholder: 'ट्रेड खोजें (जैसे राजमिस्त्री, पीओपी, टाइल)...',
      f5SelectedCount: 'ट्रेड चयनित',
      f6Address: '६. पता / प्राथमिक कार्यक्षेत्र',
      f6Placeholder: 'उदा. अनूपशहर / वैशाली नगर, जयपुर',
      saveProfileBtn: 'प्रोफ़ाइल सुरक्षित करें →',
      savedCardTitle: 'सत्यापित कारीगर प्रोफ़ाइल',
      savedCardBadge: 'सत्यापित कुशल भागीदार',
      editBtn: 'प्रोफ़ाइल बदलें',
      maskToggle: 'डेमो हेतु नंबर देखें',
      unmaskToggle: 'नंबर छिपाएं',
      phonePrivacyNote: 'गृहस्वामी आपकी सहमति के बाद ही मूल नंबर देख सकते हैं।',
      portfolioSectionTitle: 'हुनर पोर्टफोलियो व कार्य फ़ीड',
      portfolioSectionSub: 'वास्तविक साइट की तस्वीरें, कार्य विवरण और पारदर्शी दरें साझा करें।',
      postBtn: '+ कार्य अनुभव पोस्ट करें',
      composerTitle: 'नया कार्य अनुभव व साइट तस्वीरें पोस्ट करें',
      composerSub: 'अपनी वास्तविक साइट की तस्वीरें और पारदर्शी दरें जोड़ें ताकि स्थानीय गृहस्वामी आपके काम की परख कर सकें।',
      closeComposer: 'रद्द करें',
      photosLabel: '१. कार्य की तस्वीरें (ड्रैग करें या चुनने हेतु क्लिक करें)',
      dragDropText: 'तस्वीरें ड्रैग करें या चुनने के लिए क्लिक करें',
      samplePhotoPill1: '📷 सैंपल पीओपी सीलिंग फोटो जोड़ें',
      samplePhotoPill2: '📷 सैंपल राजमिस्त्री निर्माण फोटो जोड़ें',
      captionLabel: '२. कार्य के संबंध में विवरण (कैप्शन)',
      captionPlaceholder:
        'कार्य का विवरण, क्षेत्रफल, सामग्री, समय-सीमा और फिनिशिंग का विवरण दर्ज करें (उदा. ५ दिनों में १२०० वर्ग फीट पीओपी सीलिंग पूर्ण की)...',
      pricingLabel: '३. मूल्य व मजदूरी विवरण',
      rateTypeLabel: 'दर का प्रकार',
      rateTypeSqft: 'प्रति वर्ग-फीट दर (₹/sq.ft)',
      rateTypeDay: 'दैनिक मजदूरी (₹/दिन)',
      rateTypeFixed: 'मुश्त अनुबंध (₹)',
      rateValueLabel: 'दर / मजदूरी राशि',
      rateValuePlaceholder: 'उदा. 85 या 850',
      helperNoteLabel: 'हेल्पर / टीम विवरण (ऐच्छिक)',
      helperNotePlaceholder: 'उदा. १ मुख्य मिस्त्री + १ हेल्पर शामिल',
      locationLabel: 'साइट इलाका (ऐच्छिक)',
      locationPlaceholder: 'उदा. अनूपशहर साइट या व्हाइटफील्ड',
      tradeLabel: 'इस कार्य की ट्रेड श्रेणी',
      publishBtn: 'पोस्ट प्रकाशित करें →',
      feedHeading: 'आपका प्रकाशित कार्य पोर्टफोलियो',
      emptyFeed: 'अभी कोई पोस्ट प्रकाशित नहीं है। पहला कार्य साझा करने के लिए "+ कार्य अनुभव पोस्ट करें" पर क्लिक करें!',
      verifiedBadge: 'प्रमाणित कारीगर कार्य',
      rateBadgePrefix: 'दर:',
      deletePost: 'हटाएं',
    },
  }[language];

  return (
    <div className="w-full min-h-screen bg-[#FFFFFF] text-[#18181B] font-sans antialiased flex flex-col select-none overflow-x-hidden">
      {/* 1. Dedicated Top Navigation Header (No Left Rail) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#F5D6C0] px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 transition-all shadow-2xs">
        <div className="w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          {/* Left Brand Badge + Typographic Logo */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onBackToRoleSelection}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-[#111111] flex items-center justify-center shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer focus:outline-hidden"
              title="Return to Role Selection"
            >
              <HardHatIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[#111111]" color="#111111" />
            </button>

            <div className="flex flex-col text-left">
              <span
                onClick={onBackToRoleSelection}
                className="text-xl sm:text-2xl font-black tracking-tight cursor-pointer leading-tight"
              >
                <span className="text-[#18181B]">lets</span>
                <span className="text-[#FF6B00]">BUILD</span>
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#6B7280]">
                {t.brandTagline}
              </span>
            </div>
          </div>

          {/* Right Controls: Language Toggle & Switch Role */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            {isWeakNetworkMode() && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-xs font-bold text-[#FF6B00]">
                <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
                <span>Offline Queue Mode</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => onLanguageChange(language === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#FFF8F3] hover:bg-[#FFF8F3]/80 border border-[#F5D6C0] text-xs sm:text-sm font-bold text-[#18181B] shadow-2xs transition-colors cursor-pointer focus:outline-hidden"
              title="Toggle English / हिन्दी"
            >
              <TranslateIcon className="w-4 h-4 text-[#18181B]" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToRoleSelection}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-[#F5D6C0] hover:border-[#FF6B00] hover:text-[#FF6B00] text-xs sm:text-sm font-bold text-[#4B5563] transition-colors cursor-pointer focus:outline-hidden"
            >
              {t.switchRole}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Fluid Content Container (~5-10% Side Gaps) */}
      <main className="flex-1 w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto py-8 sm:py-10 flex flex-col gap-8 sm:gap-10">
        {/* Hero Banner Section */}
        <section className="bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-7 sm:p-9 lg:p-12 shadow-xs text-left flex flex-col gap-6 sm:gap-8">
          <div className="max-w-4xl flex flex-col gap-3.5 sm:gap-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[#FF6B00] text-white shadow-xs">
                {t.heroPill}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-[#18181B] tracking-tight leading-tight">
              {t.heroHeading}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#4B5563] leading-relaxed font-normal">
              {t.heroSub}
            </p>
          </div>

          {/* 3 Quick Value / Stat Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5 pt-2">
            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center text-[#FF6B00] shrink-0">
                <WalletIcon className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <div>
                <p className="text-sm sm:text-base font-extrabold text-[#18181B]">{t.stat1}</p>
                <p className="text-xs text-[#6B7280] font-medium">{t.stat1Sub}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center text-[#FF6B00] shrink-0">
                <ShieldCheckIcon className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <div>
                <p className="text-sm sm:text-base font-extrabold text-[#18181B]">{t.stat2}</p>
                <p className="text-xs text-[#6B7280] font-medium">{t.stat2Sub}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center text-[#FF6B00] shrink-0">
                <BuildingIcon className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <div>
                <p className="text-sm sm:text-base font-extrabold text-[#18181B]">{t.stat3}</p>
                <p className="text-xs text-[#6B7280] font-medium">{t.stat3Sub}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Inspirational Quotes Section */}
        <section className="flex flex-col gap-5 sm:gap-6 text-left">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#18181B] tracking-tight">
              {t.quotesHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] font-medium">
              {t.quotesSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <article className="bg-white rounded-2xl border border-[#F5D6C0] border-l-[3.5px] border-l-[#FF6B00] p-5 sm:p-6 shadow-2xs flex flex-col justify-between gap-4">
              <p className="text-sm sm:text-base font-bold italic text-[#18181B] leading-snug">
                {t.quote1}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] font-semibold pt-2 border-t border-[#F5D6C0]/50">
                {t.author1}
              </p>
            </article>

            <article className="bg-white rounded-2xl border border-[#F5D6C0] border-l-[3.5px] border-l-[#FF6B00] p-5 sm:p-6 shadow-2xs flex flex-col justify-between gap-4">
              <p className="text-sm sm:text-base font-bold italic text-[#18181B] leading-snug">
                {t.quote2}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] font-semibold pt-2 border-t border-[#F5D6C0]/50">
                {t.author2}
              </p>
            </article>

            <article className="bg-white rounded-2xl border border-[#F5D6C0] border-l-[3.5px] border-l-[#FF6B00] p-5 sm:p-6 shadow-2xs flex flex-col justify-between gap-4">
              <p className="text-sm sm:text-base font-bold italic text-[#18181B] leading-snug">
                {t.quote3}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] font-semibold pt-2 border-t border-[#F5D6C0]/50">
                {t.author3}
              </p>
            </article>
          </div>

          <div className="bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex items-center gap-3 shadow-2xs">
            <ShieldCheckIcon className="w-5 h-5 text-[#FF6B00] shrink-0" />
            <p className="text-xs sm:text-sm text-[#4B5563] font-medium leading-relaxed">
              {t.trustStrip}
            </p>
          </div>
        </section>

        {/* 4. Prominent "Build your profile" CTA */}
        {!showProfileSetup && !isProfileSaved && (
          <section className="w-full flex flex-col items-center text-center gap-3 py-4">
            <button
              type="button"
              onClick={handleOpenProfileSetup}
              className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-black text-base sm:text-lg shadow-md hover:shadow-lg hover:scale-[1.01] transition-all cursor-pointer inline-flex items-center justify-center gap-2.5 focus:outline-hidden"
            >
              <span>{t.buildProfileCta}</span>
            </button>
            <p className="text-xs sm:text-sm text-[#6B7280] font-medium">
              {t.ctaCaption}
            </p>
          </section>
        )}

        {/* 5. Builder Profile Form Card (Active when opened and not saved) */}
        {showProfileSetup && !isProfileSaved && (
          <section
            ref={profileSetupRef}
            className="w-full bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-6 sm:p-8 lg:p-10 shadow-xs text-left flex flex-col gap-6 sm:gap-8 animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-[#F5D6C0]">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#18181B]">
                  {t.formCardTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#4B5563] mt-1 font-medium">
                  {t.formCardSub}
                </p>
              </div>
              <span className="text-xs font-bold text-[#FF6B00] bg-white px-3 py-1.5 rounded-full border border-[#F5D6C0] shadow-2xs">
                Step W2
              </span>
            </div>

            {validationError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-bold">
                {validationError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Field 1: Name */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#18181B] mb-1.5 flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4 text-[#FF6B00]" />
                    <span>{t.f1Name} *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.f1Placeholder}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] placeholder:text-gray-400 focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                  />
                </div>

                {/* Field 2: E-mail */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#18181B] mb-1.5">
                    {t.f2Email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.f2Placeholder}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] placeholder:text-gray-400 focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                  />
                </div>

                {/* Field 3: Contact */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs sm:text-sm font-bold text-[#18181B] flex items-center gap-1.5">
                      <PhoneIcon className="w-4 h-4 text-[#FF6B00]" />
                      <span>{t.f3Contact} *</span>
                    </label>
                    <span className="text-[11px] font-medium text-[#10B981] flex items-center gap-1">
                      <LockIcon className="w-3 h-3" />
                      <span>{t.f3Badge}</span>
                    </span>
                  </div>
                  <input
                    type="tel"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t.f3Placeholder}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] placeholder:text-gray-400 focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                  />
                </div>

                {/* Field 4: Year of experience */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs sm:text-sm font-bold text-[#18181B]">
                      {t.f4Exp} *
                    </label>
                    <div className="flex items-center gap-1">
                      {[2, 5, 10, 15].map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setYearsOfExperience(yr)}
                          className="px-2 py-0.5 rounded-lg bg-white border border-[#F5D6C0] hover:border-[#FF6B00] text-[11px] font-bold text-[#4B5563] cursor-pointer"
                        >
                          {yr}+ yrs
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                    placeholder={t.f4Placeholder}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] placeholder:text-gray-400 focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                  />
                </div>

                {/* Field 5: Expert in */}
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs sm:text-sm font-bold text-[#18181B]">
                      {t.f5Skills} *
                    </label>
                    <span className="text-xs font-bold text-[#FF6B00] bg-white px-2.5 py-0.5 rounded-md border border-[#F5D6C0]">
                      {expertIn.length} {t.f5SelectedCount}
                    </span>
                  </div>

                  <div className="relative mb-2.5">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B7280]">
                      <SearchIcon className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={skillSearchQuery}
                      onChange={(e) => setSkillSearchQuery(e.target.value)}
                      placeholder={t.f5SearchPlaceholder}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#F5D6C0] text-xs sm:text-sm font-medium text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto p-3.5 rounded-2xl bg-white border border-[#F5D6C0] flex flex-wrap gap-2 shadow-2xs">
                    {filteredTrades.map((trade) => {
                      const isSelected = expertIn.includes(trade);
                      return (
                        <button
                          key={trade}
                          type="button"
                          onClick={() => handleToggleSkill(trade)}
                          className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-xs scale-[1.02]'
                              : 'bg-[#FFF8F3] text-[#4B5563] border-[#F5D6C0] hover:border-[#FF6B00]'
                          }`}
                        >
                          {isSelected && <CheckmarkIcon className="w-3.5 h-3.5 text-white" />}
                          <span>{trade}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Field 6: Address */}
                <div className="md:col-span-2">
                  <label className="block text-xs sm:text-sm font-bold text-[#18181B] mb-1.5 flex items-center gap-1.5">
                    <MapPinIcon className="w-4 h-4 text-[#FF6B00]" />
                    <span>{t.f6Address} *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.f6Placeholder}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] placeholder:text-gray-400 focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                  />
                </div>
              </div>

              {/* Save Button Row */}
              <div className="pt-4 border-t border-[#F5D6C0] flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-[#6B7280] font-medium">
                  {t.phonePrivacyNote}
                </span>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all cursor-pointer focus:outline-hidden"
                >
                  {t.saveProfileBtn}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* 6. Saved Builder Profile Summary Card */}
        {isProfileSaved && savedProfile && (
          <section
            ref={profileSetupRef}
            className="w-full bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-6 sm:p-8 lg:p-10 shadow-xs text-left flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Card Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#F5D6C0]">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center font-black text-xl shadow-xs">
                  {savedProfile.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl sm:text-2xl font-black text-[#18181B]">
                      {savedProfile.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#10B981]/15 text-[#059669] border border-[#10B981]/30">
                      ✓ {t.savedCardBadge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] font-semibold mt-0.5">
                    {savedProfile.yearsOfExperience} Years of Verified Experience
                  </p>
                </div>
              </div>

              {/* Edit Profile Action */}
              <button
                type="button"
                onClick={handleEditProfile}
                className="px-4 py-2 rounded-xl bg-white border border-[#F5D6C0] hover:border-[#FF6B00] text-xs sm:text-sm font-bold text-[#FF6B00] shadow-2xs hover:shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <PencilIcon className="w-4 h-4" />
                <span>{t.editBtn}</span>
              </button>
            </div>

            {/* Profile Attributes 3-Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-[#F5D6C0] p-4 flex flex-col justify-between gap-2 shadow-2xs">
                <span className="text-xs font-bold text-[#6B7280] flex items-center gap-1">
                  <PhoneIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Contact</span>
                </span>
                <p className="text-sm font-extrabold text-[#18181B]">
                  {showFullPhone ? savedProfile.contact : maskedPhoneString}
                </p>
                <button
                  type="button"
                  onClick={() => setShowFullPhone(!showFullPhone)}
                  className="text-[11px] font-bold text-[#FF6B00] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <EyeIcon className="w-3 h-3" />
                  <span>{showFullPhone ? t.unmaskToggle : t.maskToggle}</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-[#F5D6C0] p-4 flex flex-col justify-between gap-2 shadow-2xs">
                <span className="text-xs font-bold text-[#6B7280]">Email</span>
                <p className="text-sm font-bold text-[#18181B] truncate">
                  {savedProfile.email || '—'}
                </p>
                <span className="text-[11px] text-[#059669] font-medium">Verified channel</span>
              </div>

              <div className="bg-white rounded-2xl border border-[#F5D6C0] p-4 flex flex-col justify-between gap-2 shadow-2xs">
                <span className="text-xs font-bold text-[#6B7280] flex items-center gap-1">
                  <MapPinIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Location</span>
                </span>
                <p className="text-sm font-bold text-[#18181B] line-clamp-2">
                  {savedProfile.address}
                </p>
                <span className="text-[11px] text-[#6B7280] font-medium">Primary service area</span>
              </div>
            </div>

            {/* Selected Trade Specialties Pills */}
            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-5 shadow-2xs flex flex-col gap-2.5">
              <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">
                {t.expertInUnnumbered}
              </span>
              <div className="flex flex-wrap gap-2">
                {savedProfile.expertIn.map((skill) => (
                  <span
                    key={skill}
                    className="px-3.5 py-1.5 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold shadow-2xs"
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Craft Portfolio & Work Feed Section */}
        {isProfileSaved && (
          <section className="w-full flex flex-col gap-6 text-left animate-in fade-in duration-200">
            {/* Section Header with "+ Post Work Experience" Action */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 sm:p-7 bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] shadow-xs">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/20 mb-1.5">
                  Portfolio Showcase
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#18181B]">
                  {t.portfolioSectionTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#4B5563] font-medium mt-0.5">
                  {t.portfolioSectionSub}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenComposer}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-black text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 focus:outline-hidden"
              >
                <span>{t.postBtn}</span>
              </button>
            </div>

            {/* Interactive "Post Work Experience" Composer Modal / Inline Card */}
            {showComposer && (
              <div
                ref={composerRef}
                className="w-full bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-6 sm:p-8 lg:p-10 shadow-md text-left flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#F5D6C0]">
                  <div>
                    <h4 className="text-xl sm:text-2xl font-extrabold text-[#18181B]">
                      {t.composerTitle}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-1">
                      {t.composerSub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowComposer(false)}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#F5D6C0] text-xs font-bold text-[#6B7280] hover:text-[#18181B] cursor-pointer"
                  >
                    {t.closeComposer}
                  </button>
                </div>

                {composerError && (
                  <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-bold">
                    {composerError}
                  </div>
                )}

                <form onSubmit={handlePublishPost} className="space-y-6">
                  {/* Row: Trade Selector & Site Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-[#18181B] mb-1.5">
                        {t.tradeLabel}
                      </label>
                      <select
                        value={composerTrade}
                        onChange={(e) => setComposerTrade(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm font-semibold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00] cursor-pointer shadow-2xs"
                      >
                        {(savedProfile?.expertIn && savedProfile.expertIn.length > 0
                          ? savedProfile.expertIn
                          : AVAILABLE_TRADES
                        ).map((tr) => (
                          <option key={tr} value={tr}>
                            {tr}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-[#18181B] mb-1.5">
                        {t.locationLabel}
                      </label>
                      <input
                        type="text"
                        value={composerSiteLocation}
                        onChange={(e) => setComposerSiteLocation(e.target.value)}
                        placeholder={t.locationPlaceholder}
                        className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm font-semibold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                      />
                    </div>
                  </div>

                  {/* 1. Photos Upload & Sample Presets */}
                  <div className="space-y-3">
                    <label className="block text-xs sm:text-sm font-bold text-[#18181B]">
                      {t.photosLabel} *
                    </label>

                    {/* Drag and drop upload zone */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full p-6 sm:p-8 rounded-2xl bg-white border-2 border-dashed border-[#F5D6C0] hover:border-[#FF6B00] flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors shadow-2xs"
                    >
                      <CloudUploadIcon className="w-8 h-8 text-[#FF6B00]" />
                      <p className="text-xs sm:text-sm font-bold text-[#18181B]">
                        {t.dragDropText}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        PNG, JPG, JPEG up to 10MB each
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>

                    {/* 1-Click Sample Work Photo Presets for 100% Offline Demo Safety */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs font-semibold text-[#6B7280]">Sample Photos:</span>
                      <button
                        type="button"
                        onClick={() => handleAddSampleImage(popCeilingImg)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#F5D6C0] hover:border-[#FF6B00] text-xs font-bold text-[#FF6B00] shadow-2xs cursor-pointer"
                      >
                        {t.samplePhotoPill1}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSampleImage(familyHomeImg)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#F5D6C0] hover:border-[#FF6B00] text-xs font-bold text-[#FF6B00] shadow-2xs cursor-pointer"
                      >
                        {t.samplePhotoPill2}
                      </button>
                    </div>

                    {/* Attached Images Preview Grid */}
                    {composerImages.length > 0 && (
                      <div className="flex flex-wrap gap-3 pt-2">
                        {composerImages.map((imgSrc, idx) => (
                          <div key={idx} className="relative group w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-[#F5D6C0] shadow-xs">
                            <img src={imgSrc} alt="Work preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center text-xs font-bold cursor-pointer transition-colors"
                              title="Remove photo"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 2. Caption Regarding Work */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-[#18181B] mb-1.5">
                      {t.captionLabel} *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={composerCaption}
                      onChange={(e) => setComposerCaption(e.target.value)}
                      placeholder={t.captionPlaceholder}
                      className="w-full px-4 py-3 rounded-2xl bg-white border border-[#F5D6C0] text-sm font-medium text-[#18181B] placeholder:text-gray-400 focus:outline-hidden focus:border-[#FF6B00] shadow-2xs"
                    />
                  </div>

                  {/* 3. Pricing & Wages Details */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F5D6C0] space-y-4 shadow-2xs">
                    <label className="block text-xs sm:text-sm font-bold text-[#18181B]">
                      {t.pricingLabel} *
                    </label>

                    {/* Rate Type Selector Pills */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setComposerRateType('sqft')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                          composerRateType === 'sqft'
                            ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                            : 'bg-[#FFF8F3] text-[#4B5563] border-[#F5D6C0]'
                        }`}
                      >
                        {t.rateTypeSqft}
                      </button>
                      <button
                        type="button"
                        onClick={() => setComposerRateType('day')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                          composerRateType === 'day'
                            ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                            : 'bg-[#FFF8F3] text-[#4B5563] border-[#F5D6C0]'
                        }`}
                      >
                        {t.rateTypeDay}
                      </button>
                      <button
                        type="button"
                        onClick={() => setComposerRateType('fixed')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                          composerRateType === 'fixed'
                            ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                            : 'bg-[#FFF8F3] text-[#4B5563] border-[#F5D6C0]'
                        }`}
                      >
                        {t.rateTypeFixed}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Rate Value Input */}
                      <div>
                        <label className="block text-xs font-bold text-[#18181B] mb-1">
                          {t.rateValueLabel} *
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3.5 text-sm font-bold text-[#FF6B00]">₹</span>
                          <input
                            type="text"
                            required
                            value={composerRateValue}
                            onChange={(e) => setComposerRateValue(e.target.value)}
                            placeholder={t.rateValuePlaceholder}
                            className="w-full pl-8 pr-16 py-2.5 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                          />
                          <span className="absolute right-3.5 text-xs font-bold text-[#6B7280]">
                            {composerRateType === 'sqft'
                              ? '/ sq.ft'
                              : composerRateType === 'day'
                              ? '/ day'
                              : 'Total'}
                          </span>
                        </div>
                      </div>

                      {/* Helper / Crew Note */}
                      <div>
                        <label className="block text-xs font-bold text-[#18181B] mb-1">
                          {t.helperNoteLabel}
                        </label>
                        <input
                          type="text"
                          value={composerHelperNote}
                          onChange={(e) => setComposerHelperNote(e.target.value)}
                          placeholder={t.helperNotePlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm font-medium text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. Publish Post CTA */}
                  <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowComposer(false)}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white border border-[#F5D6C0] text-xs sm:text-sm font-bold text-[#6B7280] hover:text-[#18181B] cursor-pointer"
                    >
                      {t.closeComposer}
                    </button>
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-black text-sm sm:text-base shadow-md hover:shadow-lg transition-all cursor-pointer focus:outline-hidden"
                    >
                      {t.publishBtn}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Published Feed Cards Grid (2-Column on Desktop) */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h4 className="text-lg sm:text-xl font-black text-[#18181B]">
                  {t.feedHeading} ({workPosts.length})
                </h4>
                <span className="text-xs text-[#059669] font-bold flex items-center gap-1">
                  <CheckmarkIcon className="w-3.5 h-3.5" />
                  <span>Publicly Visible to Homeowners</span>
                </span>
              </div>

              {workPosts.length === 0 ? (
                <div className="p-8 rounded-3xl bg-[#FFF8F3] border border-[#F5D6C0] text-center text-sm text-[#6B7280] font-semibold">
                  {t.emptyFeed}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  {workPosts.map((post) => {
                    const isLiked = likedPosts[post.id];
                    return (
                      <article
                        key={post.id}
                        className="bg-white rounded-3xl border border-[#F5D6C0] p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4 text-left"
                      >
                        {/* Post Header: Trade Badge & Timestamp */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] text-xs font-extrabold shadow-2xs">
                              {post.trade}
                            </span>
                            <span className="text-xs font-semibold text-[#059669] bg-[#10B981]/10 px-2.5 py-0.5 rounded-full">
                              ✓ {t.verifiedBadge}
                            </span>
                          </div>
                          <span className="text-xs text-[#6B7280] font-medium">
                            {post.timestamp}
                          </span>
                        </div>

                        {/* Work Image Banner */}
                        {post.images.length > 0 && (
                          <div className="w-full h-48 sm:h-56 rounded-2xl overflow-hidden border border-[#F5D6C0]/70 bg-gray-100 shadow-2xs">
                            <img
                              src={post.images[0]}
                              alt="Completed site work"
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}

                        {/* Caption Paragraph */}
                        <p className="text-sm sm:text-base text-[#18181B] font-medium leading-relaxed">
                          {post.caption}
                        </p>

                        {/* Pricing & Wages Highlight Strip */}
                        <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-2xs">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#6B7280]">
                              {t.rateBadgePrefix}
                            </span>
                            <span className="px-3 py-1 rounded-xl bg-white border border-[#F5D6C0] text-[#FF6B00] font-black text-sm shadow-2xs">
                              ₹{post.rateValue}{' '}
                              <span className="text-xs font-bold text-[#6B7280]">
                                {post.rateType === 'sqft'
                                  ? '/ sq.ft'
                                  : post.rateType === 'day'
                                  ? '/ day'
                                  : 'Fixed'}
                              </span>
                            </span>
                          </div>

                          {post.helperWageNote && (
                            <span className="text-xs text-[#4B5563] font-semibold italic">
                              {post.helperWageNote}
                            </span>
                          )}
                        </div>

                        {/* Post Footer Actions */}
                        <div className="pt-2 border-t border-[#F5D6C0]/60 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(post.id)}
                            className={`flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer ${
                              isLiked ? 'text-red-500' : 'text-[#6B7280] hover:text-red-500'
                            }`}
                          >
                            <HeartIcon className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                            <span>{isLiked ? 'Liked (1)' : 'Applaud Work'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            className="text-xs font-semibold text-gray-400 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
                            title="Delete this work post"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                            <span>{t.deletePost}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
