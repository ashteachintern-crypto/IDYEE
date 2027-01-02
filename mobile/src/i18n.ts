export type AppLanguage = 'en' | 'hi' | 'mr';

export const LANGUAGE_OPTIONS: ReadonlyArray<{
  code: AppLanguage;
  nativeLabel: string;
  englishLabel: string;
}> = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi' },
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi' },
];

type TranslationPair = { hi: string; mr: string };

const DICT: Record<string, TranslationPair> = {
  // Brand & Common
  'Secure • Simple • Smart': {
    hi: 'सुरक्षित • सरल • स्मार्ट',
    mr: 'सुरक्षित • सोपे • स्मार्ट',
  },
  'IDYEE': { hi: 'IDYEE', mr: 'IDYEE' },
  'SMART ENTRY': { hi: 'स्मार्ट एंट्री', mr: 'स्मार्ट एंट्री' },
  'Continue': { hi: 'आगे बढ़ें', mr: 'पुढे जा' },
  'Back': { hi: 'वापस', mr: 'मागे' },
  'Cancel': { hi: 'रद्द करें', mr: 'रद्द करा' },
  'Close': { hi: 'बंद करें', mr: 'बंद करा' },
  'OK': { hi: 'ठीक है', mr: 'ठीक आहे' },
  'Open': { hi: 'खोलें', mr: 'उघडा' },
  'Apply': { hi: 'लागू करें', mr: 'लागू करा' },
  'Clear': { hi: 'साफ़ करें', mr: 'साफ करा' },
  'Submit': { hi: 'जमा करें', mr: 'सबमिट करा' },
  'Save Changes': { hi: 'बदलाव सहेजें', mr: 'बदल जतन करा' },
  'Language': { hi: 'भाषा', mr: 'भाषा' },
  'LANGUAGE': { hi: 'भाषा', mr: 'भाषा' },
  'Select Language': { hi: 'भाषा चुनें', mr: 'भाषा निवडा' },
  'Search language...': { hi: 'भाषा खोजें...', mr: 'भाषा शोधा...' },
  'No matching languages': { hi: 'कोई मेल खाती भाषा नहीं मिली', mr: 'जुळणारी भाषा आढळली नाही' },
  'View': { hi: 'देखें', mr: 'पहा' },
  'Add': { hi: 'जोड़ें', mr: 'जोडा' },
  'Remove': { hi: 'हटाएं', mr: 'काढा' },

  // Welcome & Access Selection
  'Welcome to': { hi: 'स्वागत है —', mr: 'स्वागत आहे —' },
  'Welcome to IDYEE': {
    hi: 'IDYEE में आपका स्वागत है',
    mr: 'IDYEE मध्ये आपले स्वागत आहे',
  },
  'Please select your access type to continue.': {
    hi: 'आगे बढ़ने के लिए कृपया अपना एक्सेस प्रकार चुनें।',
    mr: 'पुढे जाण्यासाठी कृपया तुमचा प्रवेश प्रकार निवडा.',
  },
  'Please select your registration type to continue': {
    hi: 'आगे बढ़ने के लिए कृपया पंजीकरण का प्रकार चुनें',
    mr: 'पुढे जाण्यासाठी कृपया नोंदणीचा प्रकार निवडा',
  },
  'Individual Registration': { hi: 'व्यक्तिगत पंजीकरण', mr: 'वैयक्तिक नोंदणी' },
  'For Delivery Boys, Couriers, Parcel Services etc.': {
    hi: 'डिलीवरी कर्मियों, कूरियर और पार्सल सेवाओं आदि के लिए।',
    mr: 'डिलिव्हरी कर्मचारी, कुरिअर आणि पार्सल सेवा इत्यादींसाठी.',
  },
  'Admin Registration': { hi: 'एडमिन पंजीकरण', mr: 'प्रशासक नोंदणी' },
  'For Building, College, Office etc.': {
    hi: 'इमारत, कॉलेज, कार्यालय आदि के लिए।',
    mr: 'इमारत, महाविद्यालय, कार्यालय इत्यादींसाठी.',
  },
  'Individual': { hi: 'व्यक्तिगत', mr: 'वैयक्तिक' },
  'Visitors, Students, Delivery & Courier Services.': {
    hi: 'आगंतुक, छात्र, डिलीवरी और कूरियर सेवाएं।',
    mr: 'अभ्यागत, विद्यार्थी, डिलिव्हरी आणि कुरिअर सेवा.',
  },
  'Admin': { hi: 'एडमिन', mr: 'अॅडमिन' },
  'Residential, Commercial & College/Institute.': {
    hi: 'आवासीय, व्यावसायिक और कॉलेज/संस्थान।',
    mr: 'निवासी, व्यावसायिक आणि कॉलेज/संस्था.',
  },
  'Select your access': { hi: 'अपना एक्सेस चुनें', mr: 'तुमचा प्रवेश निवडा' },
  'Choose the type of admin access you want to continue with.': {
    hi: 'आगे बढ़ने के लिए एडमिन एक्सेस का प्रकार चुनें।',
    mr: 'पुढे जाण्यासाठी अॅडमिन प्रवेशाचा प्रकार निवडा.',
  },
  'Main Admin': { hi: 'मुख्य एडमिन', mr: 'मुख्य अॅडमिन' },
  'Primary': { hi: 'प्रमुख', mr: 'मुख्य' },
  'Manage your organization, gates, users and reports.': {
    hi: 'अपने संगठन, गेट, उपयोगकर्ताओं और रिपोर्ट का प्रबंधन करें।',
    mr: 'तुमची संस्था, गेट्स, वापरकर्ते आणि अहवाल व्यवस्थापित करा.',
  },
  'Create admin account': { hi: 'एडमिन खाता बनाएं', mr: 'अॅडमिन खाते तयार करा' },
  'Existing admin login': { hi: 'मौजूदा एडमिन लॉगिन', mr: 'विद्यमान अॅडमिन लॉगिन' },
  'Sub-Admin': { hi: 'सब-एडमिन', mr: 'सब-अॅडमिन' },
  'Sub-Admin watchman or guard to verify QR passes and log entries.': {
    hi: 'QR पास सत्यापित करने और प्रविष्टियाँ दर्ज करने के लिए चौकीदार या गार्ड।',
    mr: 'QR पास तपासण्यासाठी आणि नोंदी करण्यासाठी वॉचमन किंवा सुरक्षा रक्षक.',
  },
  'Sub Admin login': { hi: 'सब-एडमिन लॉगिन', mr: 'सब-अॅडमिन लॉगिन' },
  'Sub Event Admin': { hi: 'सब-इवेंट एडमिन', mr: 'सब-इव्हेंट अॅडमिन' },
  'Manage assigned college fest registrations and participant access.': {
    hi: 'कॉलेज फेस्ट पंजीकरण और प्रतिभागी प्रवेश का प्रबंधन करें।',
    mr: 'कॉलेज फेस्ट नोंदणी आणि सहभागी प्रवेश व्यवस्थापित करा.',
  },
  'Event admin login': { hi: 'इवेंट एडमिन लॉगिन', mr: 'इव्हेंट अॅडमिन लॉगिन' },

  // Live API Modal & Auth Forms
  'Live API Connection': { hi: 'लाइव API कनेक्शन', mr: 'लाइव्ह API कनेक्शन' },
  'IDYEE uses the live API for sign-in and app data.': {
    hi: 'IDYEE साइन-इन और ऐप डेटा के लिए लाइव API का उपयोग करता है।',
    mr: 'IDYEE साइन-इन आणि अॅप डेटासाठी लाइव्ह API वापरते.',
  },
  'Express API Base URL': { hi: 'एक्सप्रेस API बेस URL', mr: 'एक्सप्रेस API बेस URL' },
  'Save API URL': { hi: 'API URL सहेजें', mr: 'API URL जतन करा' },
  'Register Your Organization': { hi: 'अपना संगठन पंजीकृत करें', mr: 'तुमची संस्था नोंदवा' },
  'Create your Main Admin account': { hi: 'अपना मुख्य एडमिन खाता बनाएं', mr: 'तुमचे मुख्य अॅडमिन खाते तयार करा' },
  'Get started by providing your organization details': {
    hi: 'अपने संगठन का विवरण देकर शुरुआत करें',
    mr: 'तुमच्या संस्थेची माहिती देऊन सुरुवात करा',
  },
  'Organization Details': { hi: 'संगठन विवरण', mr: 'संस्थेचा तपशील' },
  'Organization Name *': { hi: 'संगठन का नाम *', mr: 'संस्थेचे नाव *' },
  'Organization Name': { hi: 'संगठन का नाम', mr: 'संस्थेचे नाव' },
  'Organization Type': { hi: 'संगठन का प्रकार', mr: 'संस्थेचा प्रकार' },
  'Select Type': { hi: 'प्रकार चुनें', mr: 'प्रकार निवडा' },
  'Full Address': { hi: 'पूरा पता', mr: 'संपूर्ण पत्ता' },
  'Enter address or tap/drag the pin on the map to locate your main gate.': {
    hi: 'अपना मुख्य गेट चिह्नित करने के लिए पता दर्ज करें या मानचित्र पर पिन टैप/ड्रैग करें।',
    mr: 'तुमचे मुख्य गेट चिन्हांकित करण्यासाठी पत्ता टाका किंवा नकाशावर पिन टॅप/ड्रॅग करा.',
  },
  'Contact Person Name *': { hi: 'संपर्क व्यक्ति का नाम *', mr: 'संपर्क व्यक्तीचे नाव *' },
  'Contact Person': { hi: 'संपर्क व्यक्ति', mr: 'संपर्क व्यक्ती' },
  'Mobile Number *': { hi: 'मोबाइल नंबर *', mr: 'मोबाईल नंबर *' },
  'Email Address *': { hi: 'ईमेल पता *', mr: 'ईमेल पत्ता *' },
  'Email Address': { hi: 'ईमेल पता', mr: 'ईमेल पत्ता' },
  'Create Password': { hi: 'पासवर्ड बनाएं', mr: 'पासवर्ड तयार करा' },
  'Password *': { hi: 'पासवर्ड *', mr: 'पासवर्ड *' },
  'Confirm Password': { hi: 'पासवर्ड की पुष्टि करें', mr: 'पासवर्डची पुष्टी करा' },
  'Create a password': { hi: 'एक पासवर्ड बनाएं', mr: 'पासवर्ड तयार करा' },
  'Confirm password': { hi: 'पासवर्ड की पुष्टि करें', mr: 'पासवर्ड पुन्हा टाका' },
  'Passwords do not match': { hi: 'पासवर्ड मेल नहीं खाते', mr: 'पासवर्ड जुळत नाहीत' },
  'Please complete required fields (password min 6 chars)': {
    hi: 'कृपया आवश्यक फ़ील्ड भरें (पासवर्ड कम से कम 6 अक्षर)',
    mr: 'कृपया आवश्यक फील्ड भरा (पासवर्ड किमान 6 अक्षरांचा)',
  },
  'Please select organization type': {
    hi: 'कृपया संगठन का प्रकार चुनें',
    mr: 'कृपया संस्थेचा प्रकार निवडा',
  },
  'Please verify your mobile number with OTP first': {
    hi: 'कृपया पहले OTP से अपना मोबाइल नंबर सत्यापित करें',
    mr: 'कृपया प्रथम OTP द्वारे तुमचा मोबाईल नंबर पडताळा',
  },
  'Registration failed': { hi: 'पंजीकरण विफल रहा', mr: 'नोंदणी अयशस्वी झाली' },
  'By registering, you agree to IDYEE policies:': {
    hi: 'पंजीकरण करके, आप IDYEE नीतियों से सहमत होते हैं:',
    mr: 'नोंदणी करून, तुम्ही IDYEE धोरणांशी सहमत आहात:',
  },
  'Register Organization': { hi: 'संगठन पंजीकृत करें', mr: 'संस्था नोंदवा' },
  'Registration Successful': { hi: 'पंजीकरण सफल', mr: 'नोंदणी यशस्वी' },
  'Open Dashboard': { hi: 'डैशबोर्ड खोलें', mr: 'डॅशबोर्ड उघडा' },
  'Admin Login': { hi: 'एडमिन लॉगिन', mr: 'अॅडमिन लॉगिन' },
  'Sign in with your Admin User ID': {
    hi: 'अपने एडमिन यूज़र आईडी से साइन इन करें',
    mr: 'तुमच्या अॅडमिन युझर आयडीने साइन इन करा',
  },
  'Admin User ID': { hi: 'एडमिन यूज़र आईडी', mr: 'अॅडमिन युझर आयडी' },
  'Password': { hi: 'पासवर्ड', mr: 'पासवर्ड' },
  'Login': { hi: 'लॉगिन', mr: 'लॉगिन' },
  'Forgot Password? Recover account': {
    hi: 'पासवर्ड भूल गए? खाता पुनर्प्राप्त करें',
    mr: 'पासवर्ड विसरलात? खाते पुनर्प्राप्त करा',
  },
  'Sub-Admin Login': { hi: 'सब-एडमिन लॉगिन', mr: 'सब-अॅडमिन लॉगिन' },
  'Gate Watchman / Security Guard access': {
    hi: 'गेट चौकीदार / सुरक्षा गार्ड एक्सेस',
    mr: 'गेट वॉचमन / सुरक्षा रक्षक प्रवेश',
  },
  'Login ID': { hi: 'लॉगिन आईडी', mr: 'लॉगिन आयडी' },
  'Event Admin Login': { hi: 'इवेंट एडमिन लॉगिन', mr: 'इव्हेंट अॅडमिन लॉगिन' },
  'Manage your assigned fest or event': {
    hi: 'अपने निर्धारित फेस्ट या इवेंट का प्रबंधन करें',
    mr: 'तुमचा नेमलेला फेस्ट किंवा इव्हेंट व्यवस्थापित करा',
  },
  'Event Admin Login ID': { hi: 'इवेंट एडमिन लॉगिन आईडी', mr: 'इव्हेंट अॅडमिन लॉगिन आयडी' },
  'Password Recovery': { hi: 'पासवर्ड पुनर्प्राप्ति', mr: 'पासवर्ड पुनर्प्राप्ती' },
  'Recover access using registered Phone & Email OTP': {
    hi: 'पंजीकृत फ़ोन और ईमेल OTP से एक्सेस पुनर्प्राप्त करें',
    mr: 'नोंदणीकृत फोन आणि ईमेल OTP वापरून प्रवेश परत मिळवा',
  },
  'Send OTP': { hi: 'OTP भेजें', mr: 'OTP पाठवा' },
  'Resend OTP': { hi: 'OTP पुनः भेजें', mr: 'OTP पुन्हा पाठवा' },
  'Verify OTP': { hi: 'OTP सत्यापित करें', mr: 'OTP तपासा' },
  'Auto-fill': { hi: 'ऑटो-फ़िल', mr: 'ऑटो-फिल' },
  'OTP Verified': { hi: 'OTP सत्यापित', mr: 'OTP पडताळणी पूर्ण' },
  'Mobile OTP Verification': { hi: 'मोबाइल OTP सत्यापन', mr: 'मोबाईल OTP पडताळणी' },
  'Phone OTP': { hi: 'फ़ोन OTP', mr: 'फोन OTP' },
  'Email OTP': { hi: 'ईमेल OTP', mr: 'ईमेल OTP' },
  'New Password': { hi: 'नया पासवर्ड', mr: 'नवीन पासवर्ड' },
  'Verify & Reset Password': {
    hi: 'सत्यापित करें और पासवर्ड रीसेट करें',
    mr: 'तपासा आणि पासवर्ड रीसेट करा',
  },
  'Individual Login': { hi: 'व्यक्तिगत लॉगिन', mr: 'वैयक्तिक लॉगिन' },
  'Sign in to continue to the scanned gate form.': {
    hi: 'स्कैन किए गए गेट फ़ॉर्म पर आगे बढ़ने के लिए साइन इन करें।',
    mr: 'स्कॅन केलेल्या गेट फॉर्मवर पुढे जाण्यासाठी साइन इन करा.',
  },
  'Visitors, students, delivery, courier & parcel services': {
    hi: 'आगंतुक, छात्र, डिलीवरी, कूरियर और पार्सल सेवाएं',
    mr: 'अभ्यागत, विद्यार्थी, डिलिव्हरी, कुरिअर आणि पार्सल सेवा',
  },
  'Full Name': { hi: 'पूरा नाम', mr: 'पूर्ण नाव' },
  'Mobile Number': { hi: 'मोबाइल नंबर', mr: 'मोबाईल नंबर' },
  'Login / Continue': { hi: 'लॉगिन / आगे बढ़ें', mr: 'लॉगिन / पुढे जा' },

  // Organization Types
  'Residential Society': { hi: 'आवासीय सोसाइटी', mr: 'निवासी सोसायटी' },
  'Office/commercial': { hi: 'कार्यालय / व्यावसायिक', mr: 'कार्यालय / व्यावसायिक' },
  'College/institute': { hi: 'कॉलेज / संस्थान', mr: 'कॉलेज / संस्था' },
  'Library': { hi: 'पुस्तकालय', mr: 'ग्रंथालय' },
  'Other': { hi: 'अन्य', mr: 'इतर' },

  // Admin Sidebar & Layout
  'WORKSPACE': { hi: 'कार्यक्षेत्र', mr: 'कार्यक्षेत्र' },
  'Dashboard': { hi: 'डैशबोर्ड', mr: 'डॅशबोर्ड' },
  'All Entries': { hi: 'सभी प्रविष्टियाँ', mr: 'सर्व नोंदी' },
  'Profile': { hi: 'प्रोफ़ाइल', mr: 'प्रोफाइल' },
  'Subscription': { hi: 'सदस्यता', mr: 'सदस्यता' },
  'Help / Support': { hi: 'सहायता / समर्थन', mr: 'मदत / समर्थन' },
  'Help & Support': { hi: 'सहायता और समर्थन', mr: 'मदत आणि समर्थन' },
  'Report': { hi: 'रिपोर्ट', mr: 'अहवाल' },
  'Notification': { hi: 'सूचनाएं', mr: 'सूचना' },
  'Secure access': { hi: 'सुरक्षित एक्सेस', mr: 'सुरक्षित प्रवेश' },
  'Live API mode': { hi: 'लाइव API मोड', mr: 'लाइव्ह API मोड' },
  'Switch View': { hi: 'व्यू बदलें', mr: 'व्ह्यू बदला' },
  'Your access overview at a glance': {
    hi: 'एक नज़र में आपका एक्सेस विवरण',
    mr: 'एका दृष्टीक्षेपात तुमचा प्रवेश आढावा',
  },

  // Desktop admin dashboard
  'Manage your gates, view entries and more': {
    hi: 'अपने गेट प्रबंधित करें, प्रविष्टियाँ देखें और बहुत कुछ करें',
    mr: 'गेट्स व्यवस्थापित करा, नोंदी पहा आणि बरेच काही करा',
  },
  'QR Code': { hi: 'QR कोड', mr: 'QR कोड' },
  'Live Update': { hi: 'लाइव अपडेट', mr: 'थेट अद्यतने' },
  'Last updated': { hi: 'अंतिम अपडेट', mr: 'शेवटचे अद्यतन' },
  'Mobile No.': { hi: 'मोबाइल नं.', mr: 'मोबाईल क्र.' },
  'Exit time': { hi: 'निकास समय', mr: 'निर्गमन वेळ' },
  'Status': { hi: 'स्थिति', mr: 'स्थिती' },
  'Exited': { hi: 'बाहर गए', mr: 'बाहेर गेले' },
  'Show all columns': { hi: 'सभी कॉलम दिखाएँ', mr: 'सर्व स्तंभ दाखवा' },
  'Show summary': { hi: 'सारांश दिखाएँ', mr: 'सारांश दाखवा' },
  'Toggle sidebar': { hi: 'साइडबार दिखाएँ या छिपाएँ', mr: 'साइडबार दाखवा किंवा लपवा' },

  // QR Showcase & Admin Dashboard
  'GATE ACCESS': { hi: 'गेट एक्सेस', mr: 'गेट प्रवेश' },
  'EVENT ACCESS': { hi: 'इवेंट एक्सेस', mr: 'इव्हेंट प्रवेश' },
  'No Gate Selected': { hi: 'कोई गेट चयनित नहीं', mr: 'कोणतेही गेट निवडलेले नाही' },
  'No Gate': { hi: 'कोई गेट नहीं', mr: 'गेट नाही' },
  '● Active': { hi: '● सक्रिय', mr: '● सक्रिय' },
  'Active': { hi: 'सक्रिय', mr: 'सक्रिय' },
  'FOR IDYEE APP': { hi: 'IDYEE ऐप के लिए', mr: 'IDYEE अॅपसाठी' },
  'FOR BROWSER': { hi: 'ब्राउज़र के लिए', mr: 'ब्राउझरसाठी' },
  'Scan through': { hi: 'स्कैन करें', mr: 'स्कॅन करा' },
  'IDYEE App': { hi: 'IDYEE ऐप', mr: 'IDYEE अॅप' },
  'Google Lens': { hi: 'गूगल लेंस', mr: 'गूगल लेन्स' },
  'Download QR': { hi: 'QR डाउनलोड करें', mr: 'QR डाउनलोड करा' },
  'Switch QR': { hi: 'QR बदलें', mr: 'QR बदला' },
  'Share QR': { hi: 'QR साझा करें', mr: 'QR शेअर करा' },
  'YOUR LOCATIONS': { hi: 'आपके स्थान', mr: 'तुमची ठिकाणे' },
  'Manage gates': { hi: 'गेट प्रबंधित करें', mr: 'गेट्स व्यवस्थापित करा' },
  'Add gate': { hi: 'गेट जोड़ें', mr: 'गेट जोडा' },
  'Search gates...': { hi: 'गेट खोजें...', mr: 'गेट शोधा...' },
  'Entry + Exit enabled': { hi: 'प्रवेश + निकास सक्षम', mr: 'प्रवेश + निर्गमन सक्षम' },
  'Entry only': { hi: 'केवल प्रवेश', mr: 'फक्त प्रवेश' },
  'No matching gates': { hi: 'कोई मेल खाता गेट नहीं', mr: 'जुळणारे गेट नाही' },
  'EVENTS': { hi: 'इवेंट्स', mr: 'इव्हेंट्स' },
  'Manage events': { hi: 'इवेंट्स प्रबंधित करें', mr: 'इव्हेंट्स व्यवस्थापित करा' },
  'Create event': { hi: 'इवेंट बनाएं', mr: 'इव्हेंट तयार करा' },
  'Manage': { hi: 'प्रबंधित करें', mr: 'व्यवस्थापित करा' },
  'No events created yet': {
    hi: 'अभी तक कोई इवेंट नहीं बनाया गया है',
    mr: 'अद्याप कोणताही इव्हेंट तयार केलेला नाही',
  },
  'LIVE ACTIVITY': { hi: 'लाइव गतिविधि', mr: 'लाइव्ह क्रियाकलाप' },
  'Recent entries': { hi: 'हाल की प्रविष्टियाँ', mr: 'अलीकडील नोंदी' },
  'Filter': { hi: 'फ़िल्टर', mr: 'फिल्टर' },
  'Add Table': { hi: 'टेबल जोड़ें', mr: 'टेबल जोडा' },
  'Manual entry': { hi: 'मैन्युअल प्रविष्टि', mr: 'मॅन्युअल नोंद' },
  'Manual Entry': { hi: 'मैन्युअल प्रविष्टि', mr: 'मॅन्युअल नोंद' },
  'No entries for this gate yet.': {
    hi: 'इस गेट के लिए अभी तक कोई प्रविष्टि नहीं है।',
    mr: 'या गेटसाठी अद्याप कोणतीही नोंद नाही.',
  },
  'No entries recorded yet.': {
    hi: 'अभी तक कोई प्रविष्टि दर्ज नहीं हुई है।',
    mr: 'अद्याप कोणतीही नोंद झालेली नाही.',
  },
  'Refreshes every 5 seconds. Scroll right for more fields.': {
    hi: 'हर 5 सेकंड में रीफ़्रेश होता है। अधिक फ़ील्ड के लिए दाईं ओर स्क्रॉल करें।',
    mr: 'दर ५ सेकंदांनी रिफ्रेश होते. अधिक फील्डसाठी उजवीकडे स्क्रोल करा.',
  },
  'View all entries': { hi: 'सभी प्रविष्टियाँ देखें', mr: 'सर्व नोंदी पहा' },

  // Modals & Fields
  'Add Gate': { hi: 'गेट जोड़ें', mr: 'गेट जोडा' },
  'Gate Name': { hi: 'गेट का नाम', mr: 'गेटचे नाव' },
  'Create Gate': { hi: 'गेट बनाएं', mr: 'गेट तयार करा' },
  'Create Event': { hi: 'इवेंट बनाएं', mr: 'इव्हेंट तयार करा' },
  'Event Name': { hi: 'इवेंट का नाम', mr: 'इव्हेंटचे नाव' },
  'Start Date': { hi: 'प्रारंभ तिथि', mr: 'सुरुवातीची तारीख' },
  'End Date': { hi: 'समाप्ति तिथि', mr: 'शेवटची तारीख' },
  'Start Time': { hi: 'प्रारंभ समय', mr: 'सुरुवातीची वेळ' },
  'End Time': { hi: 'समाप्ति समय', mr: 'शेवटची वेळ' },
  'Delete Gate': { hi: 'गेट हटाएं', mr: 'गेट हटवा' },
  'Delete Event': { hi: 'इवेंट हटाएं', mr: 'इव्हेंट हटवा' },
  'Entry Details': { hi: 'प्रविष्टि विवरण', mr: 'नोंद तपशील' },
  'Mark Exit': { hi: 'निकास दर्ज करें', mr: 'निर्गमन नोंदवा' },
  'Still inside': { hi: 'अभी अंदर हैं', mr: 'अजून आत आहेत' },
  'Inside': { hi: 'अंदर', mr: 'आत' },
  'Verified': { hi: 'सत्यापित', mr: 'पडताळलेले' },
  'Save fields': { hi: 'फ़ील्ड सहेजें', mr: 'फील्ड जतन करा' },
  'Optional Gate Features': { hi: 'वैकल्पिक गेट सुविधाएं', mr: 'पर्यायी गेट वैशिष्ट्ये' },
  'Custom Field': { hi: 'कस्टम फ़ील्ड', mr: 'कस्टम फील्ड' },
  'Custom Fields': { hi: 'कस्टम फ़ील्ड', mr: 'कस्टम फील्ड' },
  'Show Exit button on Individual screen when leaving': {
    hi: 'बाहर जाते समय व्यक्तिगत स्क्रीन पर निकास बटन दिखाएं',
    mr: 'बाहेर पडताना वैयक्तिक स्क्रीनवर निर्गमन बटण दाखवा',
  },
  'Show on the check-in form and in the gate table': {
    hi: 'चेक-इन फ़ॉर्म और गेट तालिका में दिखाएं',
    mr: 'चेक-इन फॉर्मवर आणि गेट टेबलमध्ये दाखवा',
  },
  'Filter Gate Entries': { hi: 'गेट प्रविष्टियाँ फ़िल्टर करें', mr: 'गेट नोंदी फिल्टर करा' },
  'Select Gate': { hi: 'गेट चुनें', mr: 'गेट निवडा' },
  'All Gates': { hi: 'सभी गेट', mr: 'सर्व गेट्स' },
  'Submit Entry': { hi: 'प्रविष्टि जमा करें', mr: 'नोंद सबमिट करा' },

  // Canonical Gate / Entry / Event Fields
  'Name': { hi: 'नाम', mr: 'नाव' },
  'Name *': { hi: 'नाम *', mr: 'नाव *' },
  'Number': { hi: 'मोबाइल नंबर', mr: 'मोबाईल नंबर' },
  'Number *': { hi: 'मोबाइल नंबर *', mr: 'मोबाईल नंबर *' },
  'Mobile': { hi: 'मोबाइल', mr: 'मोबाईल' },
  'Location': { hi: 'स्थान', mr: 'ठिकाण' },
  'Reason to Enter': { hi: 'आने का कारण', mr: 'येण्याचे कारण' },
  'Room Number / House Number': { hi: 'कमरा / मकान नंबर', mr: 'खोली / घर क्रमांक' },
  'Room / House No.': { hi: 'कमरा / मकान नं.', mr: 'खोली / घर क्र.' },
  'Room No.': { hi: 'कमरा नं.', mr: 'खोली क्र.' },
  'Ask for a room or house number': {
    hi: 'कमरा या मकान नंबर पूछें',
    mr: 'खोली किंवा घर क्रमांक विचारा',
  },
  'Ask why the visitor is entering': {
    hi: 'आगंतुक के आने का कारण पूछें',
    mr: 'अभ्यागत येण्याचे कारण विचारा',
  },
  'Ask for the visitor location': {
    hi: 'आगंतुक का स्थान पूछें',
    mr: 'अभ्यागताचे ठिकाण विचारा',
  },
  'Date': { hi: 'तिथि', mr: 'दिनांक' },
  'Time': { hi: 'समय', mr: 'वेळ' },
  'Exit': { hi: 'निकास', mr: 'निर्गमन' },
  'Action': { hi: 'कार्रवाई', mr: 'कृती' },
  'Gate': { hi: 'गेट', mr: 'गेट' },
  'Biometric': { hi: 'बायोमेट्रिक', mr: 'बायोमेट्रिक' },
  'Fingerprint': { hi: 'फ़िंगरप्रिंट', mr: 'बोटांचा ठसा' },
  'Face Photo': { hi: 'चेहरे की फ़ोटो', mr: 'चेहऱ्याचा फोटो' },
  'Camera capture (front camera)': {
    hi: 'कैमरा कैप्चर (फ़्रंट कैमरा)',
    mr: 'कॅमेरा कॅप्चर (समोरचा कॅमेरा)',
  },
  'Signature': { hi: 'हस्ताक्षर', mr: 'स्वाक्षरी' },
  'Digital touch / mouse signature pad': {
    hi: 'डिजिटल टच / माउस हस्ताक्षर पैड',
    mr: 'डिजिटल टच / माउस स्वाक्षरी पॅड',
  },
  'Vehicle Number': { hi: 'वाहन नंबर', mr: 'वाहन क्रमांक' },
  'Enter vehicle license plate': {
    hi: 'वाहन नंबर प्लेट दर्ज करें',
    mr: 'वाहनाची नंबर प्लेट नोंदवा',
  },
  'Vehicle Photo': { hi: 'वाहन की फ़ोटो', mr: 'वाहनाचा फोटो' },
  'Camera capture (rear camera)': {
    hi: 'कैमरा कैप्चर (रियर कैमरा)',
    mr: 'कॅमेरा कॅप्चर (मागील कॅमेरा)',
  },
  'Email': { hi: 'ईमेल', mr: 'ईमेल' },
  'College name': { hi: 'कॉलेज का नाम', mr: 'कॉलेजचे नाव' },
  'Inquiry': { hi: 'पूछताछ', mr: 'चौकशी' },
  'Personal': { hi: 'व्यक्तिगत', mr: 'वैयक्तिक' },
  'Parcel': { hi: 'पार्सल', mr: 'पार्सल' },
  'Select a reason': { hi: 'कारण चुनें', mr: 'कारण निवडा' },
  'Type a custom reason': { hi: 'अन्य कारण लिखें', mr: 'इतर कारण लिहा' },
  'Not captured yet': { hi: 'अभी कैप्चर नहीं किया गया', mr: 'अद्याप कॅप्चर केलेले नाही' },
  'Verify': { hi: 'सत्यापित करें', mr: 'पडताळणी करा' },
  'Sign': { hi: 'हस्ताक्षर करें', mr: 'स्वाक्षरी करा' },
  'Camera': { hi: 'कैमरा', mr: 'कॅमेरा' },
  'Retake': { hi: 'फिर से लें', mr: 'पुन्हा घ्या' },
  'Use Photo': { hi: 'फ़ोटो उपयोग करें', mr: 'फोटो वापरा' },
  'Capture Photo': { hi: 'फ़ोटो खींचें', mr: 'फोटो काढा' },
  'Allow Camera': { hi: 'कैमरा अनुमति दें', mr: 'कॅमेरा परवानगी द्या' },
  'Capture Face Photo': { hi: 'चेहरे की फ़ोटो लें', mr: 'चेहऱ्याचा फोटो काढा' },
  'Capture Vehicle Photo': { hi: 'वाहन की फ़ोटो लें', mr: 'वाहनाचा फोटो काढा' },
  'Align face inside the frame': {
    hi: 'चेहरे को फ़्रेम के अंदर रखें',
    mr: 'चेहरा फ्रेममध्ये ठेवा',
  },
  'Capture vehicle & license plate': {
    hi: 'वाहन और नंबर प्लेट कैप्चर करें',
    mr: 'वाहन आणि नंबर प्लेट कॅप्चर करा',
  },
  'Digital Signature': { hi: 'डिजिटल हस्ताक्षर', mr: 'डिजिटल स्वाक्षरी' },
  'Sign inside the box below using your finger, stylus, or mouse.': {
    hi: 'नीचे दिए गए बॉक्स में उंगली, स्टाइलस या माउस से हस्ताक्षर करें।',
    mr: 'खालील बॉक्समध्ये बोट, स्टायलस किंवा माउसने स्वाक्षरी करा.',
  },
  'Save Signature': { hi: 'हस्ताक्षर सहेजें', mr: 'स्वाक्षरी जतन करा' },

  // Admin Extra Screens
  'Search and review entry records across gates': {
    hi: 'सभी गेट्स के प्रवेश रिकॉर्ड खोजें और देखें',
    mr: 'सर्व गेट्समधील प्रवेश नोंदी शोधा आणि पहा',
  },
  'Entry Records': { hi: 'प्रविष्टि रिकॉर्ड', mr: 'प्रवेश नोंदी' },
  'No records found matching your filter.': {
    hi: 'आपके फ़िल्टर से मेल खाने वाला कोई रिकॉर्ड नहीं मिला।',
    mr: 'तुमच्या फिल्टरशी जुळणारी कोणतीही नोंद आढळली नाही.',
  },
  'Create login credentials for each gate and event': {
    hi: 'प्रत्येक गेट और इवेंट के लिए लॉगिन क्रेडेंशियल बनाएं',
    mr: 'प्रत्येक गेट आणि इव्हेंटसाठी लॉगिन तपशील तयार करा',
  },
  'Gates & Events': { hi: 'गेट और इवेंट', mr: 'गेट्स आणि इव्हेंट्स' },
  'Gate Sub-Admin': { hi: 'गेट सब-एडमिन', mr: 'गेट सब-अॅडमिन' },
  'Event Admin': { hi: 'इवेंट एडमिन', mr: 'इव्हेंट अॅडमिन' },
  'Edit Login': { hi: 'लॉगिन संपादित करें', mr: 'लॉगिन संपादित करा' },
  'Create Login': { hi: 'लॉगिन बनाएं', mr: 'लॉगिन तयार करा' },
  'Save Credentials': { hi: 'लॉगिन सहेजें', mr: 'तपशील जतन करा' },
  'Create a gate or event first.': {
    hi: 'पहले एक गेट या इवेंट बनाएं।',
    mr: 'आधी एक गेट किंवा इव्हेंट तयार करा.',
  },
  'Download CSV report for selected date range and gate': {
    hi: 'चयनित तिथि सीमा और गेट के लिए CSV रिपोर्ट डाउनलोड करें',
    mr: 'निवडलेल्या तारीख आणि गेटसाठी CSV अहवाल डाउनलोड करा',
  },
  'Date From': { hi: 'तिथि से', mr: 'पासून तारीख' },
  'Date To': { hi: 'तिथि तक', mr: 'पर्यंत तारीख' },
  'Download Report (CSV)': { hi: 'रिपोर्ट डाउनलोड करें (CSV)', mr: 'अहवाल डाउनलोड करा (CSV)' },
  'Organization and registered contact details': {
    hi: 'संगठन और पंजीकृत संपर्क विवरण',
    mr: 'संस्था आणि नोंदणीकृत संपर्क तपशील',
  },
  'Organization Profile': { hi: 'संगठन प्रोफ़ाइल', mr: 'संस्था प्रोफाइल' },
  'ORGANIZATION': { hi: 'संगठन', mr: 'संस्था' },
  'DANGER ZONE': { hi: 'खतरा क्षेत्र', mr: 'धोका क्षेत्र' },
  'Delete Account': { hi: 'खाता हटाएं', mr: 'खाते हटवा' },
  'Choose a plan for your organization': {
    hi: 'अपने संगठन के लिए एक योजना चुनें',
    mr: 'तुमच्या संस्थेसाठी एक योजना निवडा',
  },
  'Monthly Plan': { hi: 'मासिक योजना', mr: 'मासिक योजना' },
  'Yearly Plan': { hi: 'वार्षिक योजना', mr: 'वार्षिक योजना' },
  'Coming Soon': { hi: 'जल्द आ रहा है', mr: 'लवकरच येत आहे' },
  'How can we help?': { hi: 'हम आपकी क्या मदद कर सकते हैं?', mr: 'आम्ही तुमची कशी मदत करू शकतो?' },
  'Get answers or connect with IDYEE support.': {
    hi: 'उत्तर पाएं या IDYEE सहायता से जुड़ें।',
    mr: 'उत्तरे मिळवा किंवा IDYEE समर्थनाशी संपर्क साधा.',
  },
  'Chat with Support': { hi: 'सहायता से चैट करें', mr: 'सपोर्टशी चॅट करा' },
  'Quick Help': { hi: 'त्वरित सहायता', mr: 'त्वरित मदत' },
  'Notifications sent by IDYEE': {
    hi: 'IDYEE द्वारा भेजी गई सूचनाएं',
    mr: 'IDYEE ने पाठवलेल्या सूचना',
  },
  'New Announcement': { hi: 'नई घोषणा', mr: 'नवीन घोषणा' },
  'Send Announcement': { hi: 'घोषणा भेजें', mr: 'घोषणा पाठवा' },
  'Post Notification': { hi: 'सूचना पोस्ट करें', mr: 'सूचना पोस्ट करा' },
  'No notifications yet': { hi: 'अभी कोई सूचना नहीं है', mr: 'अद्याप कोणत्याही सूचना नाहीत' },

  // Sub-Admin Gate & Event Screens
  'GATE SUB-ADMIN DASHBOARD': { hi: 'गेट सब-एडमिन डैशबोर्ड', mr: 'गेट सब-अॅडमिन डॅशबोर्ड' },
  'Assigned Gate': { hi: 'निर्धारित गेट', mr: 'नेमलेले गेट' },
  'Logout': { hi: 'लॉगआउट', mr: 'लॉगआउट' },
  'OPERATIONS': { hi: 'संचालन', mr: 'कामकाज' },
  'Manage Gate': { hi: 'गेट प्रबंधित करें', mr: 'गेट व्यवस्थापित करा' },
  'Edit Columns': { hi: 'कॉलम संपादित करें', mr: 'कॉलम संपादित करा' },
  'LOGS': { hi: 'लॉग', mr: 'नोंदी' },
  'Back to Dashboard': { hi: 'डैशबोर्ड पर लौटें', mr: 'डॅशबोर्डवर परत जा' },
  'EVENT MANAGEMENT': { hi: 'इवेंट प्रबंधन', mr: 'इव्हेंट व्यवस्थापन' },
  'Event Details': { hi: 'इवेंट विवरण', mr: 'इव्हेंट तपशील' },
  'Copy ID': { hi: 'आईडी कॉपी करें', mr: 'आयडी कॉपी करा' },
  'Edit Schedule': { hi: 'समय बदलें', mr: 'वेळापत्रक बदला' },
  'Create / Edit Event ID Card': {
    hi: 'इवेंट आईडी कार्ड बनाएं / संपादित करें',
    mr: 'इव्हेंट आयडी कार्ड तयार / संपादित करा',
  },
  'Pending Requests': { hi: 'लंबित अनुरोध', mr: 'प्रलंबित विनंत्या' },
  'All Event Requests': { hi: 'सभी इवेंट अनुरोध', mr: 'सर्व इव्हेंट विनंत्या' },
  'All Requests': { hi: 'सभी अनुरोध', mr: 'सर्व विनंत्या' },
  'PARTICIPANT LIST': { hi: 'प्रतिभागी सूची', mr: 'सहभागी यादी' },
  'Requests': { hi: 'अनुरोध', mr: 'विनंत्या' },
  'All': { hi: 'सभी', mr: 'सर्व' },
  'Rejected': { hi: 'अस्वीकृत', mr: 'नाकारले' },
  'Back to Event': { hi: 'इवेंट पर लौटें', mr: 'इव्हेंटवर परत जा' },
  'Search name, number, roll no. or college...': {
    hi: 'नाम, नंबर, रोल नं. या कॉलेज खोजें...',
    mr: 'नाव, नंबर, रोल नं. किंवा कॉलेज शोधा...',
  },
  'View all details →': { hi: 'सभी विवरण देखें →', mr: 'सर्व तपशील पहा →' },
  'Request Details': { hi: 'अनुरोध विवरण', mr: 'विनंती तपशील' },
  'Submitted': { hi: 'जमा किया गया', mr: 'सबमिट केले' },
  'Total Participants': { hi: 'कुल प्रतिभागी', mr: 'एकूण सहभागी' },
  'Approve': { hi: 'स्वीकृत करें', mr: 'मंजूर करा' },
  'Reject': { hi: 'अस्वीकार करें', mr: 'नाकारा' },
  'No pending requests': { hi: 'कोई लंबित अनुरोध नहीं', mr: 'कोणत्याही प्रलंबित विनंत्या नाहीत' },

  // Individual App Screen
  'Home': { hi: 'होम', mr: 'होम' },
  'Activity': { hi: 'गतिविधि', mr: 'नोंदी' },
  'More': { hi: 'अधिक', mr: 'अधिक' },
  'WELCOME BACK': { hi: 'वापसी पर स्वागत है', mr: 'पुन्हा स्वागत आहे' },
  'Verified IDYEE user': { hi: 'सत्यापित IDYEE उपयोगकर्ता', mr: 'पडताळलेला IDYEE वापरकर्ता' },
  'YOUR ENTRY PASS': { hi: 'आपका एंट्री पास', mr: 'तुमचा प्रवेश पास' },
  'Active access pass': { hi: 'सक्रिय एक्सेस पास', mr: 'सक्रिय प्रवेश पास' },
  'Quick actions': { hi: 'त्वरित कार्य', mr: 'जलद कृती' },
  'Everything you need': { hi: 'आपकी सभी ज़रूरतें', mr: 'तुम्हाला हवे ते सर्व' },
  'Approved Passes': { hi: 'स्वीकृत पास', mr: 'मंजूर पास' },
  'Request pass': { hi: 'पास अनुरोध', mr: 'पास विनंती' },
  'Recent activity': { hi: 'हाल की गतिविधि', mr: 'अलीकडील नोंदी' },
  'View all →': { hi: 'सभी देखें →', mr: 'सर्व पहा →' },
  'Your gate activity will appear here.': {
    hi: 'आपकी गेट गतिविधि यहाँ दिखाई देगी।',
    mr: 'तुमच्या गेटवरील नोंदी येथे दिसतील.',
  },
  'No gate entries recorded today.': {
    hi: 'आज कोई गेट प्रविष्टि दर्ज नहीं हुई है।',
    mr: 'आज कोणतीही गेट नोंद झालेली नाही.',
  },
  'Your activity': { hi: 'आपकी गतिविधि', mr: 'तुमच्या नोंदी' },
  'All Dates': { hi: 'सभी तिथियाँ', mr: 'सर्व तारखा' },
  'Today': { hi: 'आज', mr: 'आज' },
  'Personal details': { hi: 'व्यक्तिगत विवरण', mr: 'वैयक्तिक तपशील' },
  'Edit profile': { hi: 'प्रोफ़ाइल संपादित करें', mr: 'प्रोफाइल संपादित करा' },
  'Switch View / Logout': { hi: 'व्यू बदलें / लॉगआउट', mr: 'व्ह्यू बदला / लॉगआउट' },
  'More services': { hi: 'अधिक सेवाएं', mr: 'अधिक सेवा' },
  'Scan QR Code': { hi: 'QR कोड स्कैन करें', mr: 'QR कोड स्कॅन करा' },
  'Point camera at QR code': {
    hi: 'कैमरे को QR कोड की ओर करें',
    mr: 'कॅमेरा QR कोडसमोर धरा',
  },
  'QR detected! Opening gate...': {
    hi: 'QR पहचाना गया! गेट खुल रहा है...',
    mr: 'QR ओळखला! गेट उघडत आहे...',
  },
  'QR detected! Verifying event pass...': {
    hi: 'QR पहचाना गया! इवेंट पास जाँचा जा रहा है...',
    mr: 'QR ओळखला! इव्हेंट पास तपासत आहे...',
  },
  'Retry Camera Scanner': { hi: 'कैमरा स्कैनर पुनः प्रयास करें', mr: 'कॅमेरा स्कॅनर पुन्हा प्रयत्न करा' },
  'Open Camera Scanner': { hi: 'कैमरा स्कैनर खोलें', mr: 'कॅमेरा स्कॅनर उघडा' },
  'Exit Confirmation': { hi: 'निकास पुष्टि', mr: 'निर्गमन पुष्टी' },
  'Confirm Exit': { hi: 'निकास की पुष्टि करें', mr: 'निर्गमन निश्चित करा' },
  'Event Passes & Registration': {
    hi: 'इवेंट पास और पंजीकरण',
    mr: 'इव्हेंट पास आणि नोंदणी',
  },
  'Enter Event ID': { hi: 'इवेंट आईडी दर्ज करें', mr: 'इव्हेंट आयडी प्रविष्ट करा' },
  'Send Request': { hi: 'अनुरोध भेजें', mr: 'विनंती पाठवा' },
  'Pending Requests (Pass)': { hi: 'लंबित अनुरोध', mr: 'प्रलंबित विनंत्या' },
  'Pending': { hi: 'लंबित', mr: 'प्रलंबित' },
  'Approved': { hi: 'स्वीकृत', mr: 'मंजूर' },
  'Denied': { hi: 'अस्वीकृत', mr: 'नाकारले' },
  'No approved event passes yet.': {
    hi: 'अभी तक कोई स्वीकृत इवेंट पास नहीं है।',
    mr: 'अद्याप कोणताही मंजूर इव्हेंट पास नाही.',
  },
  'Edit Profile': { hi: 'प्रोफ़ाइल संपादित करें', mr: 'प्रोफाइल संपादित करा' },
  'Default Reason to Enter': { hi: 'आने का डिफ़ॉल्ट कारण', mr: 'येण्याचे डीफॉल्ट कारण' },
  'FAQs': { hi: 'सामान्य प्रश्न', mr: 'नेहमी विचारले जाणारे प्रश्न' },
  'How IDYEE Works': { hi: 'IDYEE कैसे काम करता है', mr: 'IDYEE कसे कार्य करते' },
  'Report an Issue': { hi: 'समस्या की रिपोर्ट करें', mr: 'समस्या नोंदवा' },
  'Email Support': { hi: 'ईमेल सहायता', mr: 'ईमेल सपोर्ट' },
  'Call Support': { hi: 'फ़ोन सहायता', mr: 'कॉल सपोर्ट' },
  'Privacy Policy': { hi: 'गोपनीयता नीति', mr: 'गोपनीयता धोरण' },
  'Terms and Conditions': { hi: 'नियम और शर्तें', mr: 'अटी व शर्ती' },
  'IDYEE Version 1.0.0': { hi: 'IDYEE संस्करण 1.0.0', mr: 'IDYEE आवृत्ती 1.0.0' },
  'Participant Verified': { hi: 'प्रतिभागी सत्यापित', mr: 'सहभागी पडताळलेला' },
  'Entry Not Verified': { hi: 'प्रविष्टि सत्यापित नहीं', mr: 'प्रवेश पडताळलेला नाही' },
  'Captured': { hi: 'कैप्चर किया गया', mr: 'कॅप्चर केले' },
  'Signed': { hi: 'हस्ताक्षरित', mr: 'स्वाक्षरी केले' },
  'Fingerprint Verified': { hi: 'फ़िंगरप्रिंट सत्यापित', mr: 'बोटांचा ठसा पडताळला' },
  'Verified (Device N/A)': { hi: 'सत्यापित (डिवाइस अनुपलब्ध)', mr: 'पडताळलेले (डिव्हाइस उपलब्ध नाही)' },
  'Verified (Web / Manual)': { hi: 'सत्यापित (वेब / मैन्युअल)', mr: 'पडताळलेले (वेब / मॅन्युअल)' },
  'Verified (Manual)': { hi: 'सत्यापित (मैन्युअल)', mr: 'पडताळलेले (मॅन्युअल)' },

  // Camera & Signature Modals
  'Could not capture photo. Please try again.': {
    hi: 'फ़ोटो कैप्चर नहीं हो सकी। कृपया पुनः प्रयास करें।',
    mr: 'फोटो काढता आला नाही. कृपया पुन्हा प्रयत्न करा.',
  },
  'Camera is still starting. Please wait a moment and try again.': {
    hi: 'कैमरा अभी शुरू हो रहा है। कृपया कुछ क्षण प्रतीक्षा करें और पुनः प्रयास करें।',
    mr: 'कॅमेरा अजून सुरू होत आहे. कृपया थोडा वेळ थांबा आणि पुन्हा प्रयत्न करा.',
  },
  'Could not capture photo from camera. Please try again.': {
    hi: 'कैमरे से फ़ोटो कैप्चर नहीं हो सकी। कृपया पुनः प्रयास करें।',
    mr: 'कॅमेऱ्यातून फोटो काढता आला नाही. कृपया पुन्हा प्रयत्न करा.',
  },
  'Camera access was denied or unavailable. Browsers require HTTPS or localhost for live camera.': {
    hi: 'कैमरा एक्सेस अस्वीकार किया गया या अनुपलब्ध है। लाइव कैमरे के लिए HTTPS या localhost आवश्यक है।',
    mr: 'कॅमेरा प्रवेश नाकारला किंवा अनुपलब्ध आहे. लाइव्ह कॅमेऱ्यासाठी HTTPS किंवा localhost आवश्यक आहे.',
  },
  'Camera permission denied. Please allow camera access to capture a photo.': {
    hi: 'कैमरा अनुमति अस्वीकृत। फ़ोटो लेने के लिए कृपया कैमरा एक्सेस की अनुमति दें।',
    mr: 'कॅमेरा परवानगी नाकारली. फोटो काढण्यासाठी कृपया कॅमेरा परवानगी द्या.',
  },
  'Camera permission unavailable. Check device/browser permissions and try again.': {
    hi: 'कैमरा अनुमति उपलब्ध नहीं है। डिवाइस/ब्राउज़र अनुमतियाँ जाँचें और पुनः प्रयास करें।',
    mr: 'कॅमेरा परवानगी उपलब्ध नाही. डिव्हाइस/ब्राउझर परवानग्या तपासा आणि पुन्हा प्रयत्न करा.',
  },
  'Unable to start camera preview.': {
    hi: 'कैमरा पूर्वावलोकन शुरू करने में असमर्थ।',
    mr: 'कॅमेरा प्रीव्ह्यू सुरू करता आला नाही.',
  },
  'Opening camera...': { hi: 'कैमरा खुल रहा है...', mr: 'कॅमेरा उघडत आहे...' },
  'Allow camera access to capture a live photo.': {
    hi: 'लाइव फ़ोटो लेने के लिए कैमरा एक्सेस की अनुमति दें।',
    mr: 'लाइव्ह फोटो काढण्यासाठी कॅमेरा प्रवेशाची परवानगी द्या.',
  },

  // Admin Dashboard & Modals
  'Enter a custom field name': {
    hi: 'कस्टम फ़ील्ड का नाम दर्ज करें',
    mr: 'कस्टम फील्डचे नाव प्रविष्ट करा',
  },
  'Gate table settings saved': {
    hi: 'गेट टेबल सेटिंग्स सहेजी गईं',
    mr: 'गेट टेबल सेटिंग्ज जतन केल्या',
  },
  'Unable to save table settings': {
    hi: 'टेबल सेटिंग्स सहेजने में असमर्थ',
    mr: 'टेबल सेटिंग्ज जतन करता आल्या नाहीत',
  },
  'e.g. Company Name, Floor No., Blood Group': {
    hi: 'उदा. कंपनी का नाम, मंज़िल नं., ब्लड ग्रुप',
    mr: 'उदा. कंपनीचे नाव, मजला क्र., रक्तगट',
  },
  'Biometric verified': { hi: 'बायोमेट्रिक सत्यापित', mr: 'बायोमेट्रिक पडताळणी पूर्ण' },
  'Biometric verification cancelled': {
    hi: 'बायोमेट्रिक सत्यापन रद्द किया गया',
    mr: 'बायोमेट्रिक पडताळणी रद्द केली',
  },
  'Name and number are required': {
    hi: 'नाम और मोबाइल नंबर आवश्यक हैं',
    mr: 'नाव आणि मोबाईल नंबर आवश्यक आहेत',
  },
  'Entry recorded successfully': {
    hi: 'प्रविष्टि सफलतापूर्वक दर्ज हो गई',
    mr: 'नोंद यशस्वीरित्या जतन झाली',
  },
  'Unable to save entry': {
    hi: 'प्रविष्टि सहेजने में असमर्थ',
    mr: 'नोंद जतन करता आली नाही',
  },
  'Visitor name': { hi: 'आगंतुक का नाम', mr: 'अभ्यागताचे नाव' },
  'Mobile number': { hi: 'मोबाइल नंबर', mr: 'मोबाईल नंबर' },
  'e.g. Goregaon East': { hi: 'उदा. गोरेगांव ईस्ट', mr: 'उदा. गोरेगाव पूर्व' },
  'e.g. A-204': { hi: 'उदा. A-204', mr: 'उदा. A-204' },
  'e.g. MH-02-AB-1234': { hi: 'उदा. MH-02-AB-1234', mr: 'उदा. MH-02-AB-1234' },
  'Photo captured': { hi: 'फ़ोटो कैप्चर हो गई', mr: 'फोटो काढला गेला' },
  'Signature saved': { hi: 'हस्ताक्षर सहेजा गया', mr: 'स्वाक्षरी जतन केली' },
  'Enter visitor name': { hi: 'आगंतुक का नाम दर्ज करें', mr: 'अभ्यागताचे नाव टाका' },
  'Enter mobile number': { hi: 'मोबाइल नंबर दर्ज करें', mr: 'मोबाईल नंबर टाका' },
  'Enter location': { hi: 'स्थान दर्ज करें', mr: 'ठिकाण टाका' },
  'Enter a gate name': { hi: 'गेट का नाम दर्ज करें', mr: 'गेटचे नाव प्रविष्ट करा' },
  'Gate created': { hi: 'गेट बन गया', mr: 'गेट तयार झाले' },
  'Unable to create gate': { hi: 'गेट बनाने में असमर्थ', mr: 'गेट तयार करता आले नाही' },
  'Complete all event details': {
    hi: 'इवेंट के सभी विवरण भरें',
    mr: 'इव्हेंटचे सर्व तपशील भरा',
  },
  'End date cannot be before start date': {
    hi: 'समाप्ति तिथि प्रारंभ तिथि से पहले नहीं हो सकती',
    mr: 'शेवटची तारीख सुरुवातीच्या तारखेपूर्वीची असू शकत नाही',
  },
  'Event created': { hi: 'इवेंट बन गया', mr: 'इव्हेंट तयार झाला' },
  'Unable to create event': { hi: 'इवेंट बनाने में असमर्थ', mr: 'इव्हेंट तयार करता आला नाही' },
  'ID': { hi: 'आईडी', mr: 'आयडी' },
  'e.g. Gate 3 — Main Lobby': {
    hi: 'उदा. गेट 3 — मुख्य लॉबी',
    mr: 'उदा. गेट ३ — मुख्य लॉबी',
  },
  'e.g. Ubuntu Fest': { hi: 'उदा. उबंटू फेस्ट', mr: 'उदा. उबंटू फेस्ट' },
  'Are you sure you want to delete': {
    hi: 'क्या आप वाकई हटाना चाहते हैं',
    mr: 'तुम्हाला नक्की हटवायचे आहे का',
  },
  'All entries and sub-admin logins linked to this gate will also be removed.': {
    hi: 'इस गेट से जुड़ी सभी प्रविष्टियाँ और सब-एडमिन लॉगिन भी हटा दिए जाएंगे।',
    mr: 'या गेटशी संबंधित सर्व नोंदी आणि सब-अॅडमिन लॉगिन देखील काढले जातील.',
  },
  'Deleted': { hi: 'हटाया गया', mr: 'हटवले' },
  'Unable to delete gate': { hi: 'गेट हटाने में असमर्थ', mr: 'गेट हटवता आले नाही' },
  'All requests, participants, and scan logs for this event will be permanently removed.': {
    hi: 'इस इवेंट के सभी अनुरोध, प्रतिभागी और स्कैन लॉग स्थायी रूप से हटा दिए जाएंगे।',
    mr: 'या इव्हेंटच्या सर्व विनंत्या, सहभागी आणि स्कॅन नोंदी कायमच्या काढल्या जातील.',
  },
  'All requests, participants, and scan logs will be permanently removed.': {
    hi: 'सभी अनुरोध, प्रतिभागी और स्कैन लॉग स्थायी रूप से हटा दिए जाएंगे।',
    mr: 'सर्व विनंत्या, सहभागी आणि स्कॅन नोंदी कायमच्या काढल्या जातील.',
  },
  'Unable to delete event': { hi: 'इवेंट हटाने में असमर्थ', mr: 'इव्हेंट हटवता आला नाही' },
  'Exit time recorded': { hi: 'निकास समय दर्ज हो गया', mr: 'निर्गमन वेळ नोंदवली' },

  // Admin Extra Screens
  'Unable to load entries': {
    hi: 'प्रविष्टियाँ लोड करने में असमर्थ',
    mr: 'नोंदी लोड करता आल्या नाहीत',
  },
  'SEARCH': { hi: 'खोज', mr: 'शोध' },
  'RECORDS': { hi: 'रिकॉर्ड', mr: 'नोंदी' },
  'Unable to load sub-admins': {
    hi: 'सब-एडमिन लोड करने में असमर्थ',
    mr: 'सब-अॅडमिन लोड करता आले नाहीत',
  },
  'Enter Login ID and password (min 4 chars)': {
    hi: 'लॉगिन आईडी और पासवर्ड (कम से कम 4 अक्षर) दर्ज करें',
    mr: 'लॉगिन आयडी आणि पासवर्ड (किमान ४ अक्षरे) टाका',
  },
  'Login credentials saved': {
    hi: 'लॉगिन विवरण सहेजे गए',
    mr: 'लॉगिन तपशील जतन केले',
  },
  'Unable to save login': { hi: 'लॉगिन सहेजने में असमर्थ', mr: 'लॉगिन जतन करता आले नाही' },
  'No login yet': { hi: 'अभी कोई लॉगिन नहीं', mr: 'अद्याप लॉगिन नाही' },
  'Set password (min 4 chars)': {
    hi: 'पासवर्ड सेट करें (कम से कम 4 अक्षर)',
    mr: 'पासवर्ड सेट करा (किमान ४ अक्षरे)',
  },
  'Report downloaded as CSV': {
    hi: 'रिपोर्ट CSV के रूप में डाउनलोड हो गई',
    mr: 'अहवाल CSV स्वरूपात डाउनलोड झाला',
  },
  'Report exported': { hi: 'रिपोर्ट निर्यात हो गई', mr: 'अहवाल एक्सपोर्ट झाला' },
  'Unable to export report': {
    hi: 'रिपोर्ट निर्यात करने में असमर्थ',
    mr: 'अहवाल एक्सपोर्ट करता आला नाही',
  },
  'Exported CSV Preview': {
    hi: 'निर्यातित CSV पूर्वावलोकन',
    mr: 'एक्सपोर्ट केलेला CSV प्रीव्ह्यू',
  },
  'Profile updated': { hi: 'प्रोफ़ाइल अपडेट हो गई', mr: 'प्रोफाइल अपडेट झाली' },
  'Unable to update profile': {
    hi: 'प्रोफ़ाइल अपडेट करने में असमर्थ',
    mr: 'प्रोफाइल अपडेट करता आली नाही',
  },
  'Editing requires verification of the registered phone and email in production. Current build allows saving directly.': {
    hi: 'प्रोडक्शन में संपादन के लिए पंजीकृत फ़ोन और ईमेल का सत्यापन आवश्यक होता है। वर्तमान बिल्ड में सीधे सहेजना संभव है।',
    mr: 'प्रोडक्शनमध्ये संपादनासाठी नोंदणीकृत फोन आणि ईमेलची पडताळणी आवश्यक असते. सध्याच्या आवृत्तीत थेट जतन करता येते.',
  },
  'Permanently delete your organization account along with all gates, entries, events, and sub-admin logins. This cannot be undone.': {
    hi: 'अपने संगठन खाते के साथ-साथ सभी गेट, प्रविष्टियाँ, इवेंट और सब-एडमिन लॉगिन स्थायी रूप से हटाएं। इसे पूर्ववत नहीं किया जा सकता।',
    mr: 'तुमचे संस्थेचे खाते तसेच सर्व गेट्स, नोंदी, इव्हेंट्स आणि सब-अॅडमिन लॉगिन कायमचे हटवा. हे पूर्ववत करता येणार नाही.',
  },
  'Are you sure you want to permanently delete': {
    hi: 'क्या आप वाकई स्थायी रूप से हटाना चाहते हैं',
    mr: 'तुम्हाला खरोखर कायमचे हटवायचे आहे का',
  },
  'your account': { hi: 'आपका खाता', mr: 'तुमचे खाते' },
  'All data will be removed immediately.': {
    hi: 'सभी डेटा तुरंत हटा दिया जाएगा।',
    mr: 'सर्व डेटा तात्काळ काढला जाईल.',
  },
  'Account deleted': { hi: 'खाता हटा दिया गया', mr: 'खाते हटवले गेले' },
  'Unable to delete account': {
    hi: 'खाता हटाने में असमर्थ',
    mr: 'खाते हटवता आले नाही',
  },
  'PLAN PREVIEW': { hi: 'प्लान पूर्वावलोकन', mr: 'प्लॅन प्रीव्ह्यू' },
  'Monthly subscription details will be available before Play Store billing launches.': {
    hi: 'Play Store बिलिंग शुरू होने से पहले मासिक सदस्यता का विवरण उपलब्ध होगा।',
    mr: 'Play Store बिलिंग सुरू होण्यापूर्वी मासिक सदस्यता तपशील उपलब्ध होतील.',
  },
  'Yearly subscription details will be available later with discounted billing.': {
    hi: 'वार्षिक सदस्यता का विवरण बाद में छूट वाले शुल्क के साथ उपलब्ध होगा।',
    mr: 'वार्षिक सदस्यता तपशील नंतर सवलतीच्या शुल्कासह उपलब्ध होतील.',
  },
  'Unlimited gates & QR codes': {
    hi: 'असीमित गेट और QR कोड',
    mr: 'अमर्यादित गेट्स आणि QR कोड',
  },
  'Sub-admin guard logins': { hi: 'सब-एडमिन गार्ड लॉगिन', mr: 'सब-अॅडमिन गार्ड लॉगिन' },
  'CSV entry reports': { hi: 'CSV प्रविष्टि रिपोर्ट', mr: 'CSV नोंद अहवाल' },
  'Event ID cards': { hi: 'इवेंट आईडी कार्ड', mr: 'इव्हेंट आयडी कार्ड' },
  'Everything in Monthly': { hi: 'मासिक प्लान की सभी सुविधाएं', mr: 'मासिक प्लॅनमधील सर्व सुविधा' },
  'Priority support': { hi: 'प्राथमिकता सहायता', mr: 'प्राधान्य सपोर्ट' },
  'Multi-location analytics': { hi: 'मल्टी-लोकेशन एनालिटिक्स', mr: 'मल्टी-लोकेशन अॅनालिटिक्स' },
  'Custom branding': { hi: 'कस्टम ब्रांडिंग', mr: 'कस्टम ब्रँडिंग' },
  'Please describe the issue': { hi: 'कृपया समस्या का वर्णन करें', mr: 'कृपया समस्येचे वर्णन करा' },
  'Support request submitted': { hi: 'सहायता अनुरोध भेज दिया गया', mr: 'सपोर्ट विनंती पाठवली' },
  'Unable to send request': { hi: 'अनुरोध भेजने में असमर्थ', mr: 'विनंती पाठवता आली नाही' },
  'RESOURCES': { hi: 'संसाधन', mr: 'साधने' },
  'Official email and phone details will be added before Play Store publication.': {
    hi: 'Play Store प्रकाशन से पहले आधिकारिक ईमेल और फ़ोन विवरण जोड़े जाएंगे।',
    mr: 'Play Store प्रकाशनापूर्वी अधिकृत ईमेल आणि फोन तपशील जोडले जातील.',
  },
  'Live support chat is coming soon. Leave a message below to log a support ticket.': {
    hi: 'लाइव सपोर्ट चैट जल्द आ रही है। सहायता टिकट दर्ज करने के लिए नीचे संदेश छोड़ें।',
    mr: 'लाइव्ह सपोर्ट चॅट लवकरच येत आहे. सपोर्ट तिकीट नोंदवण्यासाठी खाली संदेश लिहा.',
  },
  'Frequently Asked Questions': { hi: 'अक्सर पूछे जाने वाले प्रश्न', mr: 'नेहमी विचारले जाणारे प्रश्न' },
  'IDYEE streamlines QR-based gate and event entry for colleges, societies, offices, and libraries.': {
    hi: 'IDYEE कॉलेजों, सोसाइटियों, कार्यालयों और पुस्तकालयों के लिए QR-आधारित गेट और इवेंट प्रवेश को सरल बनाता है।',
    mr: 'IDYEE कॉलेज, सोसायटी, कार्यालये आणि ग्रंथालयांसाठी QR-आधारित गेट आणि इव्हेंट प्रवेश सोपा करते.',
  },
  'Create gates or events, print or display QR codes, and scan using the IDYEE mobile app to record verified entry & exit.': {
    hi: 'गेट या इवेंट बनाएं, QR कोड प्रिंट या प्रदर्शित करें, और सत्यापित प्रवेश व निकास दर्ज करने के लिए IDYEE मोबाइल ऐप से स्कैन करें।',
    mr: 'गेट्स किंवा इव्हेंट्स तयार करा, QR कोड प्रिंट करा किंवा दाखवा आणि पडताळलेले प्रवेश व निर्गमन नोंदवण्यासाठी IDYEE अॅपने स्कॅन करा.',
  },
  'Describe any issue below and our team will review it.': {
    hi: 'नीचे किसी भी समस्या का वर्णन करें और हमारी टीम उसकी समीक्षा करेगी।',
    mr: 'खाली कोणतीही समस्या लिहा आणि आमची टीम त्याची तपासणी करेल.',
  },
  'Official support email will be added before Play Store release.': {
    hi: 'Play Store रिलीज़ से पहले आधिकारिक सहायता ईमेल जोड़ा जाएगा।',
    mr: 'Play Store प्रकाशनापूर्वी अधिकृत सपोर्ट ईमेल जोडला जाईल.',
  },
  'Official support phone number will be added before Play Store release.': {
    hi: 'Play Store रिलीज़ से पहले आधिकारिक सहायता फ़ोन नंबर जोड़ा जाएगा।',
    mr: 'Play Store प्रकाशनापूर्वी अधिकृत सपोर्ट फोन नंबर जोडला जाईल.',
  },
  'Camera permission is used only for scanning gate/event QR codes. Location is used only when pinning an organization address. Visitor logs are stored securely in PostgreSQL.': {
    hi: 'कैमरा अनुमति का उपयोग केवल गेट/इवेंट QR कोड स्कैन करने के लिए होता है। लोकेशन केवल संगठन का पता पिन करने के लिए उपयोग की जाती है। आगंतुक लॉग सुरक्षित रूप से PostgreSQL में सहेजे जाते हैं।',
    mr: 'कॅमेरा परवानगी फक्त गेट/इव्हेंट QR कोड स्कॅन करण्यासाठी वापरली जाते. लोकेशन फक्त संस्थेचा पत्ता पिन करण्यासाठी वापरले जाते. अभ्यागतांच्या नोंदी PostgreSQL मध्ये सुरक्षित ठेवल्या जातात.',
  },
  'Organizations agree to manage visitor data responsibly and comply with applicable privacy laws.': {
    hi: 'संगठन आगंतुक डेटा का जिम्मेदारी से प्रबंधन करने और लागू गोपनीयता कानूनों का पालन करने के लिए सहमत हैं।',
    mr: 'संस्था अभ्यागतांचा डेटा जबाबदारीने हाताळण्यास आणि लागू गोपनीयता कायद्यांचे पालन करण्यास सहमत आहेत.',
  },
  'Message': { hi: 'संदेश', mr: 'संदेश' },
  'Describe your issue or question': {
    hi: 'अपनी समस्या या प्रश्न लिखें',
    mr: 'तुमची समस्या किंवा प्रश्न लिहा',
  },
  'Reply Email / Mobile': { hi: 'उत्तर ईमेल / मोबाइल', mr: 'उत्तरासाठी ईमेल / मोबाईल' },
  'Optional contact info': { hi: 'वैकल्पिक संपर्क जानकारी', mr: 'पर्यायी संपर्क माहिती' },
  'Submit Ticket': { hi: 'टिकट सबमिट करें', mr: 'तिकीट सबमिट करा' },
  'Enter a title and message': { hi: 'शीर्षक और संदेश दर्ज करें', mr: 'शीर्षक आणि संदेश प्रविष्ट करा' },
  'Notification posted': { hi: 'सूचना पोस्ट की गई', mr: 'सूचना पोस्ट केली' },
  'Unable to send notification': {
    hi: 'सूचना भेजने में असमर्थ',
    mr: 'सूचना पाठवता आली नाही',
  },
  'Title': { hi: 'शीर्षक', mr: 'शीर्षक' },
  'e.g. Gate 2 Maintenance': { hi: 'उदा. गेट 2 रखरखाव', mr: 'उदा. गेट २ देखभाल' },
  'Announcement details...': { hi: 'घोषणा विवरण...', mr: 'घोषणेचा तपशील...' },

  // Sub-Admin & Event Screens
  'Unable to share QR': { hi: 'QR साझा करने में असमर्थ', mr: 'QR शेअर करता आला नाही' },
  'QR downloaded': { hi: 'QR डाउनलोड हुआ', mr: 'QR डाउनलोड झाला' },
  'Unable to download QR': { hi: 'QR डाउनलोड करने में असमर्थ', mr: 'QR डाउनलोड करता आला नाही' },
  'Guard Login': { hi: 'गार्ड लॉगिन', mr: 'गार्ड लॉगिन' },
  'Enter valid dates in YYYY-MM-DD format': {
    hi: 'YYYY-MM-DD प्रारूप में मान्य तिथियाँ दर्ज करें',
    mr: 'YYYY-MM-DD स्वरूपात वैध तारखा प्रविष्ट करा',
  },
  'Enter valid times in HH:MM format': {
    hi: 'HH:MM प्रारूप में मान्य समय दर्ज करें',
    mr: 'HH:MM स्वरूपात वैध वेळ प्रविष्ट करा',
  },
  'End time must be after start time when both dates match': {
    hi: 'दोनों तिथियाँ समान होने पर समाप्ति समय प्रारंभ समय के बाद होना चाहिए',
    mr: 'दोन्ही तारखा सारख्या असल्यास शेवटची वेळ सुरुवातीच्या वेळेनंतरची असावी',
  },
  'Event schedule updated': { hi: 'इवेंट समय अपडेट हुआ', mr: 'इव्हेंट वेळापत्रक अपडेट झाले' },
  'Unable to update event schedule': {
    hi: 'इवेंट समय अपडेट करने में असमर्थ',
    mr: 'इव्हेंट वेळापत्रक अपडेट करता आले नाही',
  },
  'Add at least one field': { hi: 'कम से कम एक फ़ील्ड जोड़ें', mr: 'किमान एक फील्ड जोडा' },
  'Event ID card fields saved': {
    hi: 'इवेंट आईडी कार्ड फ़ील्ड सहेजे गए',
    mr: 'इव्हेंट आयडी कार्ड फील्ड जतन केले',
  },
  'Unable to save fields': { hi: 'फ़ील्ड सहेजने में असमर्थ', mr: 'फील्ड जतन करता आले नाही' },
  'Participant approved': { hi: 'प्रतिभागी स्वीकृत', mr: 'सहभागी मंजूर' },
  'Request rejected': { hi: 'अनुरोध अस्वीकृत', mr: 'विनंती नाकारली' },
  'Unable to update request': { hi: 'अनुरोध अपडेट करने में असमर्थ', mr: 'विनंती अपडेट करता आली नाही' },
  'Event ID copied': { hi: 'इवेंट आईडी कॉपी हो गई', mr: 'इव्हेंट आयडी कॉपी केला' },
  'Unable to copy Event ID': {
    hi: 'इवेंट आईडी कॉपी करने में असमर्थ',
    mr: 'इव्हेंट आयडी कॉपी करता आला नाही',
  },
  'No event selected.': { hi: 'कोई इवेंट चयनित नहीं।', mr: 'कोणताही इव्हेंट निवडलेला नाही.' },
  'Event ID': { hi: 'इवेंट आईडी', mr: 'इव्हेंट आयडी' },
  'SCHEDULE': { hi: 'समय-सारणी', mr: 'वेळापत्रक' },
  'Start': { hi: 'प्रारंभ', mr: 'सुरुवात' },
  'End': { hi: 'समाप्ति', mr: 'शेवट' },
  'Event ID Code': { hi: 'इवेंट आईडी कोड', mr: 'इव्हेंट आयडी कोड' },
  'Required ID Card Fields': { hi: 'आवश्यक आईडी कार्ड फ़ील्ड', mr: 'आवश्यक आयडी कार्ड फील्ड' },
  'None yet': { hi: 'अभी कुछ नहीं', mr: 'अद्याप काही नाही' },
  'APPROVALS': { hi: 'अनुमोदन', mr: 'मंजुरी' },
  'No requests match this filter.': {
    hi: 'इस फ़िल्टर से कोई अनुरोध मेल नहीं खाता।',
    mr: 'या फिल्टरशी कोणतीही विनंती जुळत नाही.',
  },
  'ROSTER': { hi: 'सूची', mr: 'यादी' },
  'No participants match this filter.': {
    hi: 'इस फ़िल्टर से कोई प्रतिभागी मेल नहीं खाता।',
    mr: 'या फिल्टरशी कोणताही सहभागी जुळत नाही.',
  },
  'No approved participants yet.': {
    hi: 'अभी तक कोई स्वीकृत प्रतिभागी नहीं है।',
    mr: 'अद्याप कोणतेही मंजूर सहभागी नाहीत.',
  },
  'Only approved participants for this event will receive this notification.': {
    hi: 'केवल इस इवेंट के स्वीकृत प्रतिभागियों को यह सूचना प्राप्त होगी।',
    mr: 'फक्त या इव्हेंटमधील मंजूर सहभागींनाच ही सूचना मिळेल.',
  },
  'e.g. Gate / Schedule Update': {
    hi: 'उदा. गेट / समय अपडेट',
    mr: 'उदा. गेट / वेळापत्रक अपडेट',
  },
  'ATTENDANCE LOG': { hi: 'उपस्थिति लॉग', mr: 'उपस्थिती नोंद' },
  'No event scans match this filter.': {
    hi: 'इस फ़िल्टर से कोई इवेंट स्कैन मेल नहीं खाता।',
    mr: 'या फिल्टरशी कोणतेही इव्हेंट स्कॅन जुळत नाहीत.',
  },
  'Verified event QR scans will appear here.': {
    hi: 'सत्यापित इवेंट QR स्कैन यहाँ दिखाई देंगे।',
    mr: 'पडताळलेले इव्हेंट QR स्कॅन येथे दिसतील.',
  },
  'Add all details required from participants.': {
    hi: 'प्रतिभागियों से आवश्यक सभी विवरण जोड़ें।',
    mr: 'सहभागींकडून आवश्यक असलेले सर्व तपशील जोडा.',
  },
  'e.g. Department, Roll No.': { hi: 'उदा. विभाग, रोल नं.', mr: 'उदा. विभाग, रोल क्र.' },
  'Required': { hi: 'आवश्यक', mr: 'आवश्यक' },
  'No fields added': { hi: 'कोई फ़ील्ड नहीं जोड़ा गया', mr: 'कोणतेही फील्ड जोडलेले नाही' },
  'Save Fields': { hi: 'फ़ील्ड सहेजें', mr: 'फील्ड जतन करा' },
  'Edit Event Schedule': { hi: 'इवेंट समय संपादित करें', mr: 'इव्हेंट वेळापत्रक संपादित करा' },
  'Update when this event starts and ends.': {
    hi: 'यह इवेंट कब शुरू और समाप्त होता है, इसे अपडेट करें।',
    mr: 'हा इव्हेंट कधी सुरू होतो आणि संपतो ते अपडेट करा.',
  },
  'Save Schedule': { hi: 'समय सहेजें', mr: 'वेळापत्रक जतन करा' },
  'Filter Pending Requests': { hi: 'लंबित अनुरोध फ़िल्टर करें', mr: 'प्रलंबित विनंत्या फिल्टर करा' },
  'Filter Event Scans': { hi: 'इवेंट स्कैन फ़िल्टर करें', mr: 'इव्हेंट स्कॅन फिल्टर करा' },
  'Filter Participants': { hi: 'प्रतिभागी फ़िल्टर करें', mr: 'सहभागी फिल्टर करा' },
  'Clear Filter': { hi: 'फ़िल्टर साफ़ करें', mr: 'फिल्टर साफ करा' },
  'Apply Filter': { hi: 'फ़िल्टर लागू करें', mr: 'फिल्टर लागू करा' },
  'Actions': { hi: 'कार्रवाइयाँ', mr: 'कृती' },
  'Participant': { hi: 'प्रतिभागी', mr: 'सहभागी' },

  // Individual Screen Extra
  'Unable to load activity': {
    hi: 'गतिविधि लोड करने में असमर्थ',
    mr: 'नोंदी लोड करता आल्या नाहीत',
  },
  'No new notifications': { hi: 'कोई नई सूचना नहीं', mr: 'कोणत्याही नवीन सूचना नाहीत' },
  'User': { hi: 'उपयोगकर्ता', mr: 'वापरकर्ता' },
  'Loading approved passes...': {
    hi: 'स्वीकृत पास लोड हो रहे हैं...',
    mr: 'मंजूर पास लोड होत आहेत...',
  },
  'Camera permission denied. Please allow camera access to scan QR codes.': {
    hi: 'कैमरा अनुमति अस्वीकृत। QR कोड स्कैन करने के लिए कृपया कैमरा एक्सेस दें।',
    mr: 'कॅमेरा परवानगी नाकारली. QR कोड स्कॅन करण्यासाठी कृपया कॅमेरा प्रवेश द्या.',
  },
  'Camera is not available on this device/browser.': {
    hi: 'इस डिवाइस/ब्राउज़र पर कैमरा उपलब्ध नहीं है।',
    mr: 'या डिव्हाइस/ब्राउझरवर कॅमेरा उपलब्ध नाही.',
  },
  'Scan failed': { hi: 'स्कैन विफल रहा', mr: 'स्कॅन अयशस्वी झाले' },
  'Event scan failed': { hi: 'इवेंट स्कैन विफल रहा', mr: 'इव्हेंट स्कॅन अयशस्वी झाले' },
  'Unrecognized QR code. Point at an IDYEE Gate or Event QR.': {
    hi: 'अमान्य QR कोड। कृपया IDYEE गेट या इवेंट QR की ओर दिखाएं।',
    mr: 'अनोळखी QR कोड. कृपया IDYEE गेट किंवा इव्हेंट QR कडे कॅमेरा धरा.',
  },
  'The gate form was updated. Review the new fields before submitting.': {
    hi: 'गेट फ़ॉर्म अपडेट किया गया है। जमा करने से पहले नए फ़ील्ड जांचें।',
    mr: 'गेट फॉर्म अपडेट केला आहे. सबमिट करण्यापूर्वी नवीन फील्ड तपासा.',
  },
  'The gate fields changed. Review the updated form and submit again.': {
    hi: 'गेट फ़ील्ड बदल गए हैं। अपडेट किया गया फ़ॉर्म देखें और पुनः जमा करें।',
    mr: 'गेट फील्ड बदलले आहेत. अपडेट केलेला फॉर्म तपासा आणि पुन्हा सबमिट करा.',
  },
  'Unable to record entry': { hi: 'प्रविष्टि दर्ज करने में असमर्थ', mr: 'नोंद करता आली नाही' },
  'Entry recorded, but Room Number and Reason were not saved to your profile': {
    hi: 'प्रविष्टि दर्ज हो गई, लेकिन कमरा नंबर और कारण आपकी प्रोफ़ाइल में सहेजे नहीं जा सके',
    mr: 'नोंद झाली, परंतु खोली क्रमांक आणि कारण तुमच्या प्रोफाइलमध्ये जतन झाले नाहीत',
  },
  'Entry recorded at': { hi: 'प्रविष्टि दर्ज हुई', mr: 'येथे नोंद झाली' },
  'Check In': { hi: 'चेक-इन', mr: 'चेक-इन' },
  'Your city / area': { hi: 'आपका शहर / क्षेत्र', mr: 'तुमचे शहर / परिसर' },
  'Existing entry found at': { hi: 'यहाँ मौजूदा प्रविष्टि मिली', mr: 'येथे विद्यमान नोंद आढळली' },
  'Entry time': { hi: 'प्रवेश समय', mr: 'प्रवेश वेळ' },
  'Registration': { hi: 'पंजीकरण', mr: 'नोंदणी' },
  'Event ID not found': { hi: 'इवेंट आईडी नहीं मिली', mr: 'इव्हेंट आयडी सापडला नाही' },
  'Request sent to Admin': { hi: 'एडमिन को अनुरोध भेजा गया', mr: 'अॅडमिनकडे विनंती पाठवली' },
  'Changing mobile requires OTP verification in production.': {
    hi: 'प्रोडक्शन में मोबाइल बदलने के लिए OTP सत्यापन आवश्यक है।',
    mr: 'प्रोडक्शनमध्ये मोबाईल बदलण्यासाठी OTP पडताळणी आवश्यक आहे.',
  },
  'Are you sure you want to permanently delete your account': {
    hi: 'क्या आप वाकई अपना खाता स्थायी रूप से हटाना चाहते हैं',
    mr: 'तुम्हाला तुमचे खाते खरोखर कायमचे हटवायचे आहे का',
  },
  'This cannot be undone.': { hi: 'इसे पूर्ववत नहीं किया जा सकता।', mr: 'हे पूर्ववत करता येणार नाही.' },
  'Describe your issue...': { hi: 'अपनी समस्या लिखें...', mr: 'तुमच्या समस्येचे वर्णन करा...' },
  'Enter a short message': { hi: 'कृपया एक संक्षिप्त संदेश लिखें', mr: 'कृपया एक छोटा संदेश लिहा' },
  'Submitted to IDYEE support': { hi: 'IDYEE सहायता को भेजा गया', mr: 'IDYEE सपोर्टकडे पाठवले' },
  'Information will appear here before Play Store release.': {
    hi: 'Play Store रिलीज़ से पहले जानकारी यहाँ दिखाई जाएगी।',
    mr: 'Play Store प्रकाशनापूर्वी माहिती येथे दिसेल.',
  },

  // Location Map Picker
  'Pin on Map': { hi: 'मानचित्र पर पिन करें', mr: 'नकाशावर पिन करा' },
  'Tap map to pin': { hi: 'पिन करने के लिए मानचित्र टैप करें', mr: 'पिन करण्यासाठी नकाशावर टॅप करा' },
  'Search or tap Find for Full Address': {
    hi: 'पूरे पते के लिए खोजें या ढूंढें टैप करें',
    mr: 'संपूर्ण पत्त्यासाठी शोधा किंवा शोधा वर टॅप करा',
  },
  'Search street or city...': { hi: 'सड़क या शहर खोजें...', mr: 'रस्ता किंवा शहर शोधा...' },
  'Find': { hi: 'ढूंढें', mr: 'शोधा' },
  'Use My GPS': { hi: 'मेरा GPS उपयोग करें', mr: 'माझा GPS वापरा' },
  'Expand Map': { hi: 'मानचित्र बड़ा करें', mr: 'नकाशा मोठा करा' },
  'Open Maps': { hi: 'मैप्स खोलें', mr: 'मॅप्स उघडा' },
  'Type an address, city, or landmark to search': {
    hi: 'खोजने के लिए पता, शहर या लैंडमार्क लिखें',
    mr: 'शोधण्यासाठी पत्ता, शहर किंवा लँडमार्क लिहा',
  },
  'Location not found — try a broader address or drag the pin': {
    hi: 'स्थान नहीं मिला — बड़ा पता लिखें या पिन खींचें',
    mr: 'ठिकाण सापडले नाही — मोठा पत्ता लिहा किंवा पिन ड्रॅग करा',
  },
  'Pin moved to searched location': {
    hi: 'पिन खोजे गए स्थान पर ले जाया गया',
    mr: 'पिन शोधलेल्या ठिकाणी हलवला',
  },
  'Unable to search address right now': {
    hi: 'अभी पता खोजने में असमर्थ',
    mr: 'सध्या पत्ता शोधता आला नाही',
  },
  'Location permission denied — tap the map directly to place your pin': {
    hi: 'स्थान अनुमति अस्वीकृत — पिन लगाने के लिए मानचित्र पर सीधे टैप करें',
    mr: 'लोकेशन परवानगी नाकारली — पिन लावण्यासाठी थेट नकाशावर टॅप करा',
  },
  'GPS location pinned': { hi: 'GPS स्थान पिन किया गया', mr: 'GPS ठिकाण पिन केले' },
  'GPS unavailable — centered on default map pin (drag to adjust)': {
    hi: 'GPS अनुपलब्ध — डिफ़ॉल्ट पिन पर केंद्रित (समायोजित करने के लिए खींचें)',
    mr: 'GPS अनुपलब्ध — डीफॉल्ट पिनवर केंद्रित (बदलण्यासाठी ड्रॅग करा)',
  },
  'Unable to open external map app': {
    hi: 'बाहरी मैप ऐप खोलने में असमर्थ',
    mr: 'बाहेरील मॅप अॅप उघडता आले नाही',
  },
  'Full Address updated from map pin': {
    hi: 'मानचित्र पिन से पूरा पता अपडेट हो गया',
    mr: 'नकाशा पिनवरून संपूर्ण पत्ता अपडेट झाला',
  },
  'Use detected address': { hi: 'पहचाना गया पता उपयोग करें', mr: 'ओळखलेला पत्ता वापरा' },
  'Tap anywhere on the map or drag the red pin to mark your exact gate.': {
    hi: 'अपने सटीक गेट को चिह्नित करने के लिए मानचित्र पर कहीं भी टैप करें या लाल पिन खींचें।',
    mr: 'तुमचा अचूक गेट चिन्हांकित करण्यासाठी नकाशावर कुठेही टॅप करा किंवा लाल पिन ड्रॅग करा.',
  },
  'Adjust Map Pin': { hi: 'मानचित्र पिन समायोजित करें', mr: 'नकाशा पिन समायोजित करा' },
  'Selected': { hi: 'चयनित', mr: 'निवडलेले' },
  'Tap anywhere to drop your pin': {
    hi: 'पिन रखने के लिए कहीं भी टैप करें',
    mr: 'पिन ठेवण्यासाठी कुठेही टॅप करा',
  },
  'Done': { hi: 'पूर्ण', mr: 'पूर्ण झाले' },
  'Search address or landmark...': {
    hi: 'पता या लैंडमार्क खोजें...',
    mr: 'पत्ता किंवा लँडमार्क शोधा...',
  },
  'GPS': { hi: 'GPS', mr: 'GPS' },
};

/** Translates a UI label into the active language (English, Hindi, or Marathi). */
export function translate(language: AppLanguage, text: string): string {
  if (language === 'en') return text;
  const hit = DICT[text];
  if (hit) return hit[language];
  return text;
}

/** Translates dynamic UI phrases containing counts or entity names. */
export function formatTranslated(
  language: AppLanguage,
  pattern:
    | 'recentEntriesTitle'
    | 'addTableTitle'
    | 'manualEntryTitle'
    | 'checkInTitle'
    | 'gateSummary'
    | 'enterField'
    | 'gateEntriesCount'
    | 'eventScansCount'
    | 'showingRange'
    | 'searchField'
    | 'idBreadcrumb',
  params: Record<string, string | number>,
): string {
  if (pattern === 'recentEntriesTitle') {
    const gate = params.gate ? ` • ${params.gate}` : '';
    return `${translate(language, 'Recent entries')}${gate}`;
  }
  if (pattern === 'addTableTitle') {
    return `${translate(language, 'Add Table')} • ${params.gate}`;
  }
  if (pattern === 'manualEntryTitle') {
    return `${translate(language, 'Manual Entry')} • ${params.gate}`;
  }
  if (pattern === 'checkInTitle') {
    const prefix = language === 'hi' ? 'चेक-इन' : language === 'mr' ? 'चेक-इन' : 'Check In';
    return `${prefix} • ${params.gate}`;
  }
  if (pattern === 'gateSummary') {
    const status = params.exitEnabled ? translate(language, 'Entry + Exit enabled') : translate(language, 'Entry only');
    const count = Number(params.count ?? 0);
    const unit =
      language === 'hi'
        ? 'फ़ील्ड'
        : language === 'mr'
          ? 'फील्ड'
          : count === 1
            ? 'field'
            : 'fields';
    return `${status} • ${count} ${unit}`;
  }
  if (pattern === 'enterField') {
    const fieldLabel = translate(language, String(params.field));
    if (language === 'hi') return `${fieldLabel} दर्ज करें`;
    if (language === 'mr') return `${fieldLabel} प्रविष्ट करा`;
    return `Enter ${fieldLabel}`;
  }
  if (pattern === 'gateEntriesCount') {
    if (language === 'hi') return `गेट प्रविष्टियाँ (${params.count})`;
    if (language === 'mr') return `गेट नोंदी (${params.count})`;
    return `Gate Entries (${params.count})`;
  }
  if (pattern === 'eventScansCount') {
    if (language === 'hi') return `इवेंट प्रवेश स्कैन (${params.count})`;
    if (language === 'mr') return `इव्हेंट प्रवेश स्कॅन (${params.count})`;
    return `Event Entry Scans (${params.count})`;
  }
  if (pattern === 'showingRange') {
    const shown = Number(params.shown ?? 0);
    const total = Number(params.total ?? 0);
    if (shown <= 0 || total <= 0) {
      if (language === 'hi') return `0 में से 0 दिख रहे हैं`;
      if (language === 'mr') return `0 पैकी 0 दिसत आहेत`;
      return 'Showing 0 of 0';
    }
    if (language === 'hi') return `${total} में से 1–${shown} दिख रहे हैं`;
    if (language === 'mr') return `${total} पैकी 1–${shown} दिसत आहेत`;
    return `Showing 1–${shown} of ${total}`;
  }
  if (pattern === 'searchField') {
    const fieldLabel = translate(language, String(params.field));
    if (language === 'hi') return `${fieldLabel} खोजें`;
    if (language === 'mr') return `${fieldLabel} शोधा`;
    return `Search ${fieldLabel}`;
  }
  return `IDYEE / ${translate(language, String(params.title)).toUpperCase()}`;
}
