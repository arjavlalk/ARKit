export interface LangStrings {
  code: string;
  label: string;
  heroTitle: string;
  heroSub: string;
  allTools: string;
  pipeline: string;
  favorites: string;
  browseAll: string;
  localBadge: string;
  dropTitle: string;
  chooseFile: string;
  searchPlaceholder: string;
}

export const LANGUAGES: LangStrings[] = [
  { code: 'en', label: 'English', heroTitle: 'Every file & dev tool, right in your browser.', heroSub: 'Images, PDFs, code, data, CSS, writing, security, media, archives, and calculators. Fast, offline-ready, and zero uploads.', allTools: 'All Tools', pipeline: 'Pipeline Studio', favorites: 'Favorites', browseAll: 'Browse all tools', localBadge: 'Local · Private', dropTitle: 'Drop any file to see matching tools', chooseFile: 'Choose File', searchPlaceholder: 'Search tools...' },
  { code: 'es', label: 'Español', heroTitle: 'Todas las herramientas en tu navegador.', heroSub: 'Imágenes, PDF, código, datos, CSS, texto, seguridad y multimedia. Rápido, sin conexión y sin subir archivos.', allTools: 'Herramientas', pipeline: 'Pipeline Studio', favorites: 'Favoritos', browseAll: 'Explorar todo', localBadge: 'Local · Privado', dropTitle: 'Suelta cualquier archivo para ver herramientas', chooseFile: 'Elegir archivo', searchPlaceholder: 'Buscar herramientas...' },
  { code: 'fr', label: 'Français', heroTitle: 'Tous vos outils fichiers et dev dans le navigateur.', heroSub: 'Images, PDF, code, données, CSS, texte, sécurité et média. Rapide, hors ligne et sans envoi serveur.', allTools: 'Tous les outils', pipeline: 'Pipeline Studio', favorites: 'Favoris', browseAll: 'Parcourir tout', localBadge: 'Local · Privé', dropTitle: 'Déposez un fichier pour voir les outils adaptés', chooseFile: 'Choisir un fichier', searchPlaceholder: 'Rechercher...' },
  { code: 'de', label: 'Deutsch', heroTitle: 'Jedes Datei- & Dev-Tool direkt im Browser.', heroSub: 'Bilder, PDF, Code, Daten, CSS, Text, Sicherheit und Medien. Schnell, offlinefähig und ohne Upload.', allTools: 'Alle Tools', pipeline: 'Pipeline Studio', favorites: 'Favoriten', browseAll: 'Alle durchsuchen', localBadge: 'Lokal · Privat', dropTitle: 'Datei ablegen für passende Tools', chooseFile: 'Datei wählen', searchPlaceholder: 'Tools suchen...' },
  { code: 'pt', label: 'Português', heroTitle: 'Todas as ferramentas direto no navegador.', heroSub: 'Imagens, PDFs, código, dados, CSS, texto, segurança e mídia. Rápido, offline e sem uploads.', allTools: 'Ferramentas', pipeline: 'Pipeline Studio', favorites: 'Favoritos', browseAll: 'Explorar tudo', localBadge: 'Local · Privado', dropTitle: 'Solte qualquer arquivo para ver ferramentas', chooseFile: 'Escolher arquivo', searchPlaceholder: 'Buscar...' },
  { code: 'it', label: 'Italiano', heroTitle: 'Ogni strumento file e dev nel tuo browser.', heroSub: 'Immagini, PDF, codice, dati, CSS, testo, sicurezza e media. Veloce, offline e zero caricamenti.', allTools: 'Tutti gli strumenti', pipeline: 'Pipeline Studio', favorites: 'Preferiti', browseAll: 'Sfoglia tutto', localBadge: 'Locale · Privato', dropTitle: 'Trascina un file per vedere gli strumenti', chooseFile: 'Scegli file', searchPlaceholder: 'Cerca...' },
  { code: 'nl', label: 'Nederlands', heroTitle: 'Elke bestands- en dev-tool in je browser.', heroSub: 'Afbeeldingen, PDF, code, data, CSS, tekst, beveiliging en media. Snel, offline en zonder uploads.', allTools: 'Alle tools', pipeline: 'Pipeline Studio', favorites: 'Favorieten', browseAll: 'Alles bekijken', localBadge: 'Lokaal · Privé', dropTitle: 'Sleep een bestand voor passende tools', chooseFile: 'Kies bestand', searchPlaceholder: 'Zoeken...' },
  { code: 'pl', label: 'Polski', heroTitle: 'Wszystkie narzędzia w Twojej przeglądarce.', heroSub: 'Obrazy, PDF, kod, dane, CSS, tekst, bezpieczeństwo i media. Szybko, offline i bez wysyłania.', allTools: 'Narzędzia', pipeline: 'Pipeline Studio', favorites: 'Ulubione', browseAll: 'Przeglądaj', localBadge: 'Lokalnie', dropTitle: 'Upuść plik, aby dopasować narzędzia', chooseFile: 'Wybierz plik', searchPlaceholder: 'Szukaj...' },
  { code: 'ru', label: 'Русский', heroTitle: 'Все инструменты для файлов и кода в браузере.', heroSub: 'Изображения, PDF, код, данные, CSS, текст, безопасность и медиа. Быстро, офлайн и без загрузки на сервер.', allTools: 'Все инструменты', pipeline: 'Конвейер', favorites: 'Избранное', browseAll: 'Все категории', localBadge: 'Локально', dropTitle: 'Перетащите файл для подбора инструментов', chooseFile: 'Выбрать файл', searchPlaceholder: 'Поиск...' },
  { code: 'tr', label: 'Türkçe', heroTitle: 'Her dosya ve geliştirici aracı tarayıcınızda.', heroSub: 'Görseller, PDF, kod, veri, CSS, metin, güvenlik ve medya. Hızlı, çevrimdışı ve yükleme yok.', allTools: 'Tüm Araçlar', pipeline: 'Pipeline Studio', favorites: 'Favoriler', browseAll: 'Tümünü gör', localBadge: 'Yerel · Gizli', dropTitle: 'Uygun araçlar için dosya bırakın', chooseFile: 'Dosya Seç', searchPlaceholder: 'Ara...' },
  { code: 'ar', label: 'العربية', heroTitle: 'جميع أدوات الملفات والمطورين داخل متصفحك.', heroSub: 'الصور وPDF والبرمجة والبيانات والتصميم والأمان والوسائط. سريع ويعمل محلياً بدون رفع.', allTools: 'كل الأدوات', pipeline: 'استوديو المهام', favorites: 'المفضلة', browseAll: 'تصفح الكل', localBadge: 'محلي · خاص', dropTitle: 'أسقط أي ملف لعرض الأدوات المناسبة', chooseFile: 'اختر ملفاً', searchPlaceholder: 'ابحث...' },
  { code: 'hi', label: 'हिन्दी', heroTitle: 'हर फ़ाइल और डेव टूल, सीधे आपके ब्राउज़र में।', heroSub: 'इमेज, PDF, कोड, डेटा, CSS, टेक्स्ट, सिक्योरिटी और मीडिया। तेज़, ऑफ़लाइन और बिना अपलोड के।', allTools: 'सभी टूल्स', pipeline: 'पाइपलाइन स्टूडियो', favorites: 'पसंदीदा', browseAll: 'सभी देखें', localBadge: 'लोकल · प्राइवेट', dropTitle: 'मैचिंग टूल्स देखने के लिए कोई फ़ाइल छोड़ें', chooseFile: 'फ़ाइल चुनें', searchPlaceholder: 'खोजें...' },
  { code: 'bn', label: 'বাংলা', heroTitle: 'সব ফাইল ও ডেভ টুল সরাসরি ব্রাউজারে।', heroSub: 'ছবি, PDF, কোড, ডেটা, CSS, টেক্সট, নিরাপত্তা ও মিডিয়া। দ্রুত, অফলাইন ও আপলোড ছাড়া।', allTools: 'সব টুল', pipeline: 'পাইপলাইন', favorites: 'প্রিয়', browseAll: 'সব দেখুন', localBadge: 'লোকাল', dropTitle: 'ম্যাচিং টুল দেখতে ফাইল ড্রপ করুন', chooseFile: 'ফাইল বেছে নিন', searchPlaceholder: 'খুঁজুন...' },
  { code: 'id', label: 'Indonesia', heroTitle: 'Semua alat file & dev langsung di browser.', heroSub: 'Gambar, PDF, kode, data, CSS, teks, keamanan, dan media. Cepat, offline, tanpa unggahan.', allTools: 'Semua Alat', pipeline: 'Pipeline Studio', favorites: 'Favorit', browseAll: 'Jelajahi', localBadge: 'Lokal · Privat', dropTitle: 'Letakkan file untuk melihat alat yang cocok', chooseFile: 'Pilih File', searchPlaceholder: 'Cari...' },
  { code: 'vi', label: 'Tiếng Việt', heroTitle: 'Mọi công cụ tệp & lập trình ngay trên trình duyệt.', heroSub: 'Ảnh, PDF, mã nguồn, dữ liệu, CSS, văn bản, bảo mật và media. Nhanh, ngoại tuyến, không tải lên.', allTools: 'Tất cả công cụ', pipeline: 'Pipeline Studio', favorites: 'Yêu thích', browseAll: 'Xem tất cả', localBadge: 'Cục bộ', dropTitle: 'Thả tệp bất kỳ để chọn công cụ phù hợp', chooseFile: 'Chọn tệp', searchPlaceholder: 'Tìm kiếm...' },
  { code: 'th', label: 'ไทย', heroTitle: 'ทุกเครื่องมือไฟล์และนักพัฒนาในเบราว์เซอร์ของคุณ', heroSub: 'รูปภาพ PDF โค้ด ข้อมูล CSS ข้อความ ความปลอดภัย และสื่อ ทำงานออฟไลน์และไม่อัปโหลดไฟล์', allTools: 'เครื่องมือทั้งหมด', pipeline: 'Pipeline Studio', favorites: 'รายการโปรด', browseAll: 'ดูทั้งหมด', localBadge: 'ทำงานในเครื่อง', dropTitle: 'วางไฟล์เพื่อดูเครื่องมือที่ตรงกัน', chooseFile: 'เลือกไฟล์', searchPlaceholder: 'ค้นหา...' },
  { code: 'ja', label: '日本語', heroTitle: 'あらゆるファイル＆開発ツールをブラウザ上で。', heroSub: '画像、PDF、コード、データ、CSS、テキスト、セキュリティ、メディア。高速・オフライン・アップロード不要。', allTools: 'すべてのツール', pipeline: 'パイプライン', favorites: 'お気に入り', browseAll: '一覧を見る', localBadge: 'ローカル完結', dropTitle: 'ファイルをドロップして対応ツールを表示', chooseFile: 'ファイルを選択', searchPlaceholder: '検索...' },
  { code: 'ko', label: '한국어', heroTitle: '모든 파일과 개발 도구를 브라우저에서 바로.', heroSub: '이미지, PDF, 코드, 데이터, CSS, 텍스트, 보안, 미디어. 빠르고 오프라인 지원, 업로드 없음.', allTools: '모든 도구', pipeline: '파이프라인', favorites: '즐겨찾기', browseAll: '전체 보기', localBadge: '로컬 · 비공개', dropTitle: '파일을 끌어다 놓아 맞춤 도구 보기', chooseFile: '파일 선택', searchPlaceholder: '검색...' },
  { code: 'zh-CN', label: '简体中文', heroTitle: '所有文件与开发工具，尽在浏览器本地运行。', heroSub: '图片、PDF、代码、数据、CSS、文本、安全与媒体工具。极速、离线可用、零上传。', allTools: '全部工具', pipeline: '流水线工作室', favorites: '收藏夹', browseAll: '浏览全部', localBadge: '本地 · 隐私', dropTitle: '拖放任意文件以匹配对应工具', chooseFile: '选择文件', searchPlaceholder: '搜索工具...' },
  { code: 'zh-TW', label: '繁體中文', heroTitle: '所有檔案與開發工具，皆在瀏覽器本地運行。', heroSub: '圖片、PDF、程式碼、資料、CSS、文字、安全與媒體工具。快速、離線可用、零上傳。', allTools: '全部工具', pipeline: '流水線', favorites: '我的最愛', browseAll: '瀏覽全部', localBadge: '本地 · 隱私', dropTitle: '拖放任意檔案以查看相符工具', chooseFile: '選擇檔案', searchPlaceholder: '搜尋...' },
  { code: 'sv', label: 'Svenska', heroTitle: 'Varje fil- och dev-verktyg direkt i webbläsaren.', heroSub: 'Bilder, PDF, kod, data, CSS, text, säkerhet och media. Snabbt, offline och utan uppladdning.', allTools: 'Alla verktyg', pipeline: 'Pipeline Studio', favorites: 'Favoriter', browseAll: 'Bläddra', localBadge: 'Lokalt · Privat', dropTitle: 'Släpp en fil för matchande verktyg', chooseFile: 'Välj fil', searchPlaceholder: 'Sök...' },
  { code: 'uk', label: 'Українська', heroTitle: 'Усі інструменти для файлів і коду у браузері.', heroSub: 'Зображення, PDF, код, дані, CSS, текст, безпека та медіа. Швидко, офлайн і без завантаження.', allTools: 'Усі інструменти', pipeline: 'Конвеєр', favorites: 'Вибране', browseAll: 'Усі категорії', localBadge: 'Локально', dropTitle: 'Перетягніть файл для підбору інструментів', chooseFile: 'Обрати файл', searchPlaceholder: 'Пошук...' }
];

const LANG_KEY = 'arkit:lang';
export function getStoredLang(): string {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v && LANGUAGES.some((l) => l.code === v)) return v;
  } catch {}
  return 'en';
}
export function setStoredLang(code: string): void {
  try { localStorage.setItem(LANG_KEY, code); } catch {}
}
export function getLangStrings(code: string): LangStrings {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}
