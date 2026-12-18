/* ==========================================================================
   MY REALITY · MOTEUR MULTILINGUE COMPLET (15 LANGUES PRINCIPALES)
   - Traduit intégralement l'Agenda (mois, jours Lun–Dim, mini-calendrier,
     vues Mois/Semaine/24h, studio de créneaux), la barre latérale, les onglets,
     le Cockpit, les Notes, Alertes & Rappels, Paramètres et l'Installeur .exe.
   - Persistance fiable dans localStorage + appData.settings.language
   - Changement instantané sans rechargement, 100 % réversible vers le Français.
   ========================================================================== */
(function (global) {
    'use strict';

    const STORAGE_LANG_KEY = 'mr_app_language_v1';

    const LANGUAGES = [
        { code: 'fr', locale: 'fr-FR', name: 'Français', english: 'French', badge: 'FR' },
        { code: 'en', locale: 'en-US', name: 'English', english: 'English', badge: 'EN' },
        { code: 'es', locale: 'es-ES', name: 'Español', english: 'Spanish', badge: 'ES' },
        { code: 'de', locale: 'de-DE', name: 'Deutsch', english: 'German', badge: 'DE' },
        { code: 'it', locale: 'it-IT', name: 'Italiano', english: 'Italian', badge: 'IT' },
        { code: 'pt', locale: 'pt-PT', name: 'Português', english: 'Portuguese', badge: 'PT' },
        { code: 'nl', locale: 'nl-NL', name: 'Nederlands', english: 'Dutch', badge: 'NL' },
        { code: 'ru', locale: 'ru-RU', name: 'Русский', english: 'Russian', badge: 'RU' },
        { code: 'ar', locale: 'ar-SA', name: 'العربية', english: 'Arabic', badge: 'AR' },
        { code: 'zh', locale: 'zh-CN', name: '中文 (简体)', english: 'Chinese', badge: 'ZH' },
        { code: 'ja', locale: 'ja-JP', name: '日本語', english: 'Japanese', badge: 'JA' },
        { code: 'ko', locale: 'ko-KR', name: '한국어', english: 'Korean', badge: 'KO' },
        { code: 'tr', locale: 'tr-TR', name: 'Türkçe', english: 'Turkish', badge: 'TR' },
        { code: 'pl', locale: 'pl-PL', name: 'Polski', english: 'Polish', badge: 'PL' },
        { code: 'hi', locale: 'hi-IN', name: 'हिन्दी', english: 'Hindi', badge: 'HI' }
    ];

    const LANG_MAP = {};
    LANGUAGES.forEach((l) => { LANG_MAP[l.code] = l; });

    // Clés de phrases françaises exactes -> traductions pour les 14 autres langues
    // (ordre: en, es, de, it, pt, nl, ru, ar, zh, ja, ko, tr, pl, hi)
    const ORDER = ['en', 'es', 'de', 'it', 'pt', 'nl', 'ru', 'ar', 'zh', 'ja', 'ko', 'tr', 'pl', 'hi'];

    const PHRASE_TABLE = {
        // Navigation principale & onglets du haut
        "Agenda": ["Calendar", "Agenda", "Kalender", "Agenda", "Agenda", "Agenda", "Календарь", "التقويم", "日程表", "カレンダー", "캘린더", "Takvim", "Kalendarz", "कैलेंडर"],
        "Cockpit": ["Cockpit", "Panel", "Cockpit", "Cruscotto", "Cockpit", "Cockpit", "Пульт", "لوحة التحكم", "驾驶舱", "コックピット", "콕핏", "Kokpit", "Kokpit", "कॉकपिट"],
        "Projets de Vie & Workflows": ["Life Projects & Workflows", "Proyectos y Flujos", "Lebensprojekte & Workflows", "Progetti e Workflow", "Projetos e Fluxos", "Projecten & Workflows", "Проекты и процессы", "المشاريع وسير العمل", "人生项目与工作流", "プロジェクト＆ワークフロー", "프로젝트 & 워크플로우", "Projeler & İş Akışları", "Projekty i Przepływy", "प्रोजेक्ट्स और वर्कफ़्लो"],
        "Développement Personnel": ["Personal Growth", "Desarrollo Personal", "Persönliche Entwicklung", "Crescita Personale", "Desenvolvimento Pessoal", "Persoonlijke Groei", "Личное развитие", "التطوير الشخصي", "个人成长", "自己啓発", "자기계발", "Kişisel Gelişim", "Rozwój Osobisty", "व्यक्तिगत विकास"],
        "Notes": ["Notes", "Notas", "Notizen", "Note", "Notas", "Notities", "Заметки", "الملاحظات", "笔记", "ノート", "노트", "Notlar", "Notatki", "नोट्स"],

        // Barre latérale gauche
        "Rechercher des produits": ["Search modules", "Buscar módulos", "Module suchen", "Cerca moduli", "Pesquisar módulos", "Zoek modules", "Поиск модулей", "البحث في الوحدات", "搜索模块", "モジュールを検索", "모듈 검색", "Modül ara", "Szukaj modułów", "मॉड्यूल खोजें"],
        "Vue d'ensemble du pr...": ["Project Overview", "Resumen del proyecto", "Projektübersicht", "Panoramica progetto", "Visão geral", "Projectoverzicht", "Обзор проекта", "نظرة عامة", "项目总览", "プロジェクト概要", "프로젝트 개요", "Proje Özeti", "Przegląd projektu", "प्रोजेक्ट अवलोकन"],
        "Vue d'ensemble du projet": ["Project Overview", "Resumen del proyecto", "Projektübersicht", "Panoramica progetto", "Visão geral do projeto", "Projectoverzicht", "Обзор проекта", "نظرة عامة على المشروع", "项目总览", "プロジェクト概要", "프로젝트 개요", "Proje Özeti", "Przegląd projektu", "प्रोजेक्ट अवलोकन"],
        "Paramètres": ["Settings", "Ajustes", "Einstellungen", "Impostazioni", "Definições", "Instellingen", "Настройки", "الإعدادات", "设置", "設定", "설정", "Ayarlar", "Ustawienia", "सेटिंग्स"],
        "Paramètres du projet": ["Project Settings", "Ajustes del proyecto", "Projekteinstellungen", "Impostazioni progetto", "Definições do projeto", "Projectinstellingen", "Настройки проекта", "إعدادات المشروع", "项目设置", "プロジェクト設定", "프로젝트 설정", "Proje Ayarları", "Ustawienia projektu", "प्रोजेक्ट सेटिंग्स"],
        "Général": ["General", "General", "Allgemein", "Generale", "Geral", "Algemeen", "Общие", "عام", "常规", "一般", "일반", "Genel", "Ogólne", "सामान्य"],
        "Raccourcis de projet": ["Project Shortcuts", "Accesos directos", "Projekt-Shortcuts", "Scorciatoie progetto", "Atalhos do projeto", "Projectsnelkoppelingen", "Ярлыки проекта", "اختصارات المشروع", "项目快捷方式", "ショートカット", "바로가기", "Kısayollar", "Skróty projektu", "प्रोजेक्ट शॉर्टकट"],
        "To-Do Liste": ["To-Do List", "Lista de Tareas", "Aufgabenliste", "Lista Cose da Fare", "Lista de Tarefas", "Takenlijst", "Список задач", "قائمة المهام", "待办事项", "To-Do リスト", "할 일 목록", "Yapılacaklar", "Lista zadań", "टू-डू सूची"],
        "Outils": ["Tools", "Herramientas", "Werkzeuge", "Strumenti", "Ferramentas", "Hulpmiddelen", "Инструменты", "الأدوات", "工具", "ツール", "도구", "Araçlar", "Narzędzia", "उपकरण"],
        "Stockage principal": ["Main Storage", "Almacenamiento", "Hauptspeicher", "Archivio principale", "Armazenamento", "Hoofdopslag", "Основное хранилище", "التخزين الرئيسي", "主存储", "メインストレージ", "기본 저장소", "Ana Depolama", "Główna pamięć", "मुख्य स्टोरेज"],
        "Catégories de produits": ["Product Categories", "Categorías", "Kategorien", "Categorie", "Categorias", "Categorieën", "Категории", "الفئات", "产品分类", "カテゴリー", "카테고리", "Kategoriler", "Kategorie", "श्रेणियाँ"],
        "Analytics": ["Analytics", "Analítica", "Analysen", "Analisi", "Análises", "Statistieken", "Аналитика", "التحليلات", "数据分析", "アナリティクス", "분석", "Analitik", "Analityka", "एनालिटिक्स"],
        "Alertes & Rappels": ["Alerts & Reminders", "Alertas y Recordatorios", "Warnungen & Erinnerungen", "Avvisi e Promemoria", "Alertas e Lembretes", "Meldingen & Herinneringen", "Уведомления и напоминания", "التنبيهات والتذكيرات", "警报与提醒", "アラート＆リマインダー", "알림 및 리마인더", "Uyarılar & Hatırlatıcılar", "Alerty i Przypomnienia", "अलर्ट और रिमाइंडर"],
        "Knowledge Graph": ["Knowledge Graph", "Grafo de Conocimiento", "Wissensgraph", "Grafo Conoscenza", "Grafo de Conhecimento", "Kennisgrafiek", "Граф знаний", "رسم المعرفة", "知识图谱", "ナレッジグラフ", "지식 그래프", "Bilgi Grafiği", "Graf Wiedzy", "नॉलेज ग्राफ"],
        "Programmes & Protocoles": ["Programs & Protocols", "Programas y Protocolos", "Programme & Protokolle", "Programmi e Protocolli", "Programas e Protocolos", "Programma's & Protocollen", "Программы и протоколы", "البرامج والبروتوكولات", "计划与方案", "プログラム＆プロトコル", "프로그램 & 프로토콜", "Programlar & Protokoller", "Programy i Protokoły", "प्रोग्राम और प्रोटोकॉल"],
        "Assistant IA": ["AI Assistant", "Asistente IA", "KI-Assistent", "Assistente IA", "Assistente IA", "AI-Assistent", "ИИ-ассистент", "المساعد الذكي", "AI 助手", "AI アシスタント", "AI 어시스턴트", "Yapay Zeka Asistanı", "Asystent AI", "AI सहायक"],
        "Confidentialité des données": ["Data Privacy", "Privacidad de datos", "Datenschutz", "Privacy dei dati", "Privacidade de dados", "Gegevensprivacy", "Конфиденциальность", "خصوصية البيانات", "数据隐私", "データプライバシー", "데이터 개인정보", "Veri Gizliliği", "Prywatność danych", "डेटा गोपनीयता"],
        "Compte My Reality": ["My Reality Account", "Cuenta My Reality", "My Reality-Konto", "Account My Reality", "Conta My Reality", "My Reality-account", "Аккаунт My Reality", "حساب My Reality", "My Reality 账户", "My Reality アカウント", "My Reality 계정", "My Reality Hesabı", "Konto My Reality", "My Reality खाता"],

        // Agenda (barre du haut, vues, mini-calendrier, badges, studio créneau)
        "Aujourd'hui": ["Today", "Hoy", "Heute", "Oggi", "Hoje", "Vandaag", "Сегодня", "اليوم", "今天", "今日", "오늘", "Bugün", "Dzisiaj", "आज"],
        "Aujourd’hui": ["Today", "Hoy", "Heute", "Oggi", "Hoje", "Vandaag", "Сегодня", "اليوم", "今天", "今日", "오늘", "Bugün", "Dzisiaj", "आज"],
        "Demain": ["Tomorrow", "Mañana", "Morgen", "Domani", "Amanhã", "Morgen", "Завтра", "غداً", "明天", "明日", "내일", "Yarın", "Jutro", "कल"],
        "AUJOURD'HUI": ["TODAY", "HOY", "HEUTE", "OGGI", "HOJE", "VANDAAG", "СЕГОДНЯ", "اليوم", "今天", "今日", "오늘", "BUGÜN", "DZISIAJ", "आज"],
        "DEMAIN": ["TOMORROW", "MAÑANA", "MORGEN", "DOMANI", "AMANHÃ", "MORGEN", "ЗАВТРА", "غداً", "明天", "明日", "내일", "YARIN", "JUTRO", "कल"],
        "AUJ.": ["TDY", "HOY", "HEU", "OGG", "HOJ", "VND", "СЕГ", "اليوم", "今日", "今日", "오늘", "BGN", "DZIŚ", "आज"],
        "Mois": ["Month", "Mes", "Monat", "Mese", "Mês", "Maand", "Месяц", "شهر", "月", "月", "월", "Ay", "Miesiąc", "महीना"],
        "Semaine": ["Week", "Semana", "Woche", "Settimana", "Semana", "Week", "Неделя", "أسبوع", "周", "週", "주", "Hafta", "Tydzień", "सप्ताह"],
        "Jour": ["Day", "Día", "Tag", "Giorno", "Dia", "Dag", "День", "يوم", "日", "日", "일", "Gün", "Dzień", "दिन"],
        "Mois vierge": ["Empty month", "Mes vacío", "Leerer Monat", "Mese vuoto", "Mês vazio", "Lege maand", "Пустой месяц", "شهر فارغ", "本月无日程", "予定なし", "일정 없음", "Boş ay", "Pusty miesiąc", "खाली महीना"],
        "Créneaux": ["Events", "Bloques", "Termine", "Eventi", "Blocos", "Blokken", "Слоты", "المواعيد", "日程", "予定", "일정", "Etkinlikler", "Bloki", "इवेंट्स"],
        "Victoires": ["Wins", "Victorias", "Siege", "Vittorie", "Vitórias", "Overwinningen", "Победы", "الإنجازات", "目标", "勝利", "승리", "Zaferler", "Zwycięstwa", "जीत"],
        "Planifier": ["Schedule", "Planificar", "Planen", "Pianifica", "Agendar", "Plannen", "Запланировать", "جدولة", "安排", "予定を追加", "일정 추가", "Planla", "Zaplanuj", "शेड्यूल करें"],
        "+ Planifier": ["+ Schedule", "+ Planificar", "+ Planen", "+ Pianifica", "+ Agendar", "+ Plannen", "+ Добавить", "+ جدولة", "+ 安排", "+ 追加", "+ 일정 추가", "+ Planla", "+ Zaplanuj", "+ जोड़ें"],
        "+ Créneau": ["+ Slot", "+ Bloque", "+ Termin", "+ Evento", "+ Bloco", "+ Blok", "+ Слот", "+ موعد", "+ 日程", "+ 予定", "+ 일정", "+ Etkinlik", "+ Blok", "+ स्लॉट"],
        "Aucun créneau": ["No events", "Sin bloques", "Keine Termine", "Nessun evento", "Sem blocos", "Geen afspraken", "Нет событий", "لا توجد مواعيد", "暂无日程", "予定なし", "일정 없음", "Etkinlik yok", "Brak bloków", "कोई स्लॉट नहीं"],
        "Planifier un créneau": ["Schedule a slot", "Planificar un bloque", "Termin planen", "Pianifica un evento", "Agendar um bloco", "Afspraak plannen", "Запланировать слот", "جدولة موعد", "安排日程", "予定を作成", "일정 예약", "Etkinlik planla", "Zaplanuj blok", "स्लॉट शेड्यूल करें"],
        "Modifier le créneau": ["Edit slot", "Editar bloque", "Termin bearbeiten", "Modifica evento", "Editar bloco", "Afspraak bewerken", "Изменить слот", "تعديل الموعد", "编辑日程", "予定を編集", "일정 수정", "Etkinliği düzenle", "Edytuj blok", "स्लॉट संपादित करें"],
        "Retour au planning": ["Back to schedule", "Volver a la agenda", "Zurück zum Plan", "Torna al calendario", "Voltar à agenda", "Terug naar agenda", "Назад к расписанию", "العودة للجدول", "返回日程", "予定に戻る", "일정으로 돌아가기", "Takvime dön", "Powrót do planu", "शेड्यूल पर लौटें"],
        "TITRE DU CRÉNEAU": ["EVENT TITLE", "TÍTULO DEL BLOQUE", "TERMINTITEL", "TITOLO EVENTO", "TÍTULO DO BLOCO", "TITEL", "НАЗВАНИЕ", "عنوان الموعد", "日程标题", "タイトル", "제목", "BAŞLIK", "TYTUŁ", "शीर्षक"],
        "DESCRIPTION & DIRECTIVES": ["DESCRIPTION & NOTES", "DESCRIPCIÓN Y NOTAS", "BESCHREIBUNG & NOTIZEN", "DESCRIZIONE E NOTE", "DESCRIÇÃO E NOTAS", "BESCHRIJVING", "ОПИСАНИЕ И ЗАМЕТКИ", "الوصف والملاحظات", "描述与说明", "説明・メモ", "설명 및 메모", "AÇIKLAMA VE NOTLAR", "OPIS I NOTATKI", "विवरण और नोट्स"],
        "PLAGE HORAIRE": ["TIME RANGE", "HORARIO", "ZEITRAUM", "ORARIO", "HORÁRIO", "TIJDSTIP", "ВРЕМЯ", "الفترة الزمنية", "时间段", "時間帯", "시간대", "SAAT ARALIĞI", "PRZEDZIAŁ CZASOWY", "समय अवधि"],
        "DÉBUT": ["START", "INICIO", "BEGINN", "INIZIO", "INÍCIO", "START", "НАЧАЛО", "البداية", "开始", "開始", "시작", "BAŞLANGIÇ", "START", "शुरू"],
        "FIN": ["END", "FIN", "ENDE", "FINE", "FIM", "EINDE", "КОНЕЦ", "النهاية", "结束", "終了", "종료", "BİTİŞ", "KONIEC", "समाप्त"],
        "Durée rapide": ["Quick duration", "Duración rápida", "Schnelldauer", "Durata rapida", "Duração rápida", "Snelle duur", "Быстрая длительность", "مدة سريعة", "快速时长", "クイック時間", "빠른 시간", "Hızlı süre", "Szybki czas", "त्वरित अवधि"],
        "Alarme Téléphone (ntfy)": ["Phone Alarm (ntfy)", "Alarma Teléfono (ntfy)", "Handy-Alarm (ntfy)", "Allarme Telefono (ntfy)", "Alarme Telemóvel (ntfy)", "Telefoonalarm (ntfy)", "Будильник телефона (ntfy)", "منبه الهاتف (ntfy)", "手机闹钟 (ntfy)", "スマホアラーム (ntfy)", "휴대폰 알람 (ntfy)", "Telefon Alarmı (ntfy)", "Alarm telefonu (ntfy)", "फ़ोन अलार्म (ntfy)"],
        "Heure exacte de l'alarme": ["Exact alarm time", "Hora exacta de alarma", "Genaue Alarmzeit", "Ora esatta allarme", "Hora exata do alarme", "Exacte alarmtijd", "Точное время будильника", "وقت المنبه الدقيق", "准确闹钟时间", "アラーム時刻", "정확한 알람 시간", "Kesin alarm saati", "Dokładna godzina alarmu", "सटीक अलार्म समय"],
        "Rappel la veille": ["Day-before reminder", "Recordatorio día anterior", "Erinnerung am Vortag", "Promemoria giorno prima", "Lembrete no dia anterior", "Herinnering dag ervoor", "Напоминание накануне", "تذكير في اليوم السابق", "提前一天提醒", "前日リマインダー", "전날 알림", "Bir gün önce hatırlat", "Przypomnienie dzień wcześniej", "एक दिन पहले रिमाइंडर"],
        "Enregistrer le créneau": ["Save event", "Guardar bloque", "Termin speichern", "Salva evento", "Guardar bloco", "Opslaan", "Сохранить", "حفظ الموعد", "保存日程", "保存", "일정 저장", "Kaydet", "Zapisz", "सहेजें"],
        "Annuler": ["Cancel", "Cancelar", "Abbrechen", "Annulla", "Cancelar", "Annuleren", "Отмена", "إلغاء", "取消", "キャンセル", "취소", "İptal", "Anuluj", "रद्द करें"],
        "Supprimer": ["Delete", "Eliminar", "Löschen", "Elimina", "Eliminar", "Verwijderen", "Удалить", "حذف", "删除", "削除", "삭제", "Sil", "Usuń", "हटाएं"],
        "Modifier": ["Edit", "Editar", "Bearbeiten", "Modifica", "Editar", "Bewerken", "Изменить", "تعديل", "编辑", "編集", "수정", "Düzenle", "Edytuj", "संपादित करें"],
        "Fermer": ["Close", "Cerrar", "Schließen", "Chiudi", "Fechar", "Sluiten", "Закрыть", "إغلاق", "关闭", "閉じる", "닫기", "Kapat", "Zamknij", "बंद करें"],
        "PIÈCE JOINTE": ["ATTACHMENT", "ARCHIVO ADJUNTO", "ANHANG", "ALLEGATO", "ANEXO", "BIJLAGE", "ВЛОЖЕНИЕ", "مرفق", "附件", "添付ファイル", "첨부 파일", "EK DOSYA", "ZAŁĄCZNIK", "अटैचमेंट"],
        "Joindre un fichier": ["Attach a file", "Adjuntar archivo", "Datei anhängen", "Allega file", "Anexar ficheiro", "Bestand bijvoegen", "Прикрепить файл", "إرفاق ملف", "添加附件", "ファイルを添付", "파일 첨부", "Dosya ekle", "Załącz plik", "फ़ाइल संलग्न करें"],
        "Aucun fichier sélectionné": ["No file selected", "Ningún archivo", "Keine Datei gewählt", "Nessun file", "Nenhum ficheiro", "Geen bestand", "Файл не выбран", "لم يتم اختيار ملف", "未选择文件", "ファイル未選択", "선택된 파일 없음", "Dosya seçilmedi", "Nie wybrano pliku", "कोई फ़ाइल नहीं चुनी"],
        "TO-DO DU JOUR": ["TODAY'S TO-DO", "TAREAS DE HOY", "HEUTE ZU TUN", "COSE DA FARE", "TAREFAS DO DIA", "TAKEN VANDAAG", "ЗАДАЧИ ДНЯ", "مهام اليوم", "今日待办", "今日のタスク", "오늘의 할 일", "GÜNÜN GÖREVLERİ", "ZADANIA NA DZIŚ", "आज के कार्य"],
        "TIMER FOCUS": ["FOCUS TIMER", "TEMPORIZADOR", "FOKUS-TIMER", "TIMER FOCUS", "TIMER DE FOCO", "FOCUSTIMER", "ТАЙМЕР ФОКУСА", "مؤقت التركيز", "专注计时器", "集中タイマー", "집중 타이머", "ODAK ZAMANLAYICI", "TIMER SKUPIENIA", "फ़ोकस टाइमर"],
        "Démarrer": ["Start", "Iniciar", "Starten", "Avvia", "Iniciar", "Starten", "Старт", "بدء", "开始", "開始", "시작", "Başlat", "Start", "शुरू करें"],
        "Pause": ["Pause", "Pausa", "Pause", "Pausa", "Pausa", "Pauze", "Пауза", "إيقاف مؤقت", "暂停", "一時停止", "일시정지", "Duraklat", "Pauza", "रोकें"],
        "Réinitialiser": ["Reset", "Restablecer", "Zurücksetzen", "Ripristina", "Repor", "Resetten", "Сбросить", "إعادة ضبط", "重置", "リセット", "초기화", "Sıfırla", "Resetuj", "रीसेट"],
        "Comment ça marche ?": ["How it works?", "¿Cómo funciona?", "Wie funktioniert es?", "Come funziona?", "Como funciona?", "Hoe werkt het?", "Как это работает?", "كيف يعمل؟", "如何使用？", "使い方", "사용 방법", "Nasıl çalışır?", "Jak to działa?", "यह कैसे काम करता है?"],
        "Alertes Téléphone": ["Phone Alerts", "Alertas Móvil", "Handy-Alarme", "Avvisi Telefono", "Alertas Telemóvel", "Telefoonmeldingen", "Оповещения", "تنبيهات الهاتف", "手机提醒", "スマホ通知", "휴대폰 알림", "Telefon Uyarıları", "Alerty telefonu", "फ़ोन अलर्ट"],

        // Cockpit
        "Planifier demain": ["Plan tomorrow", "Planificar mañana", "Morgen planen", "Pianifica domani", "Planear amanhã", "Morgen plannen", "Спланировать завтра", "خطط للغد", "规划明天", "明日を計画", "내일 계획하기", "Yarını planla", "Zaplanuj jutro", "कल की योजना बनाएं"],
        "Planifier demain (J+1)": ["Plan tomorrow (D+1)", "Planificar mañana (D+1)", "Morgen planen (T+1)", "Pianifica domani (G+1)", "Planear amanhã (D+1)", "Morgen plannen (D+1)", "План на завтра (Д+1)", "تخطيط الغد", "规划明天 (J+1)", "明日の計画", "내일 계획 (D+1)", "Yarını planla", "Zaplanuj jutro", "कल की योजना"],
        "Victoires du Jour": ["Daily Wins", "Victorias del día", "Tagessiege", "Vittorie del giorno", "Vitórias do dia", "Dagelijkse winst", "Победы дня", "إنجازات اليوم", "今日目标", "今日の勝利", "오늘의 승리", "Günün Zaferleri", "Zwycięstwa dnia", "आज की जीत"],
        "Date réelle": ["Real date", "Fecha real", "Echtes Datum", "Data reale", "Data real", "Echte datum", "Текущая дата", "التاريخ الفعلي", "真实日期", "今日の日付", "실제 날짜", "Gerçek tarih", "Dzisiejsza data", "वास्तविक तिथि"],
        "Top 3 Victoires du Jour": ["Top 3 Daily Wins", "Top 3 Victorias del Día", "Top 3 Tagessiege", "Top 3 Vittorie", "Top 3 Vitórias", "Top 3 Overwinningen", "Топ-3 победы дня", "أهم 3 إنجازات اليوم", "今日三大核心目标", "今日の3大目標", "오늘의 핵심 목표 3가지", "Günün 3 Büyük Hedefi", "Top 3 cele dnia", "आज की शीर्ष 3 जीत"],
        "To-Do Liste du Jour": ["Today's To-Do List", "Tareas de Hoy", "Heutige Aufgaben", "Attività di oggi", "Tarefas de Hoje", "Taken van vandaag", "Список задач на сегодня", "قائمة مهام اليوم", "今日待办清单", "今日のTo-Doリスト", "오늘의 할 일 목록", "Günün Yapılacaklar Listesi", "Dzisiejsza lista zadań", "आज की कार्य सूची"],
        "Note Stratégique & Directives du Jour": ["Strategic Note & Daily Directives", "Nota Estratégica y Directrices", "Strategische Notiz & Fokus", "Nota Strategica del Giorno", "Nota Estratégica do Dia", "Strategische Notitie", "Стратегическая заметка", "الملاحظة الاستراتيجية لليوم", "每日战略笔记与指令", "今日の戦略メモ", "오늘의 전략 메모", "Stratejik Not ve Yönergeler", "Notatka strategiczna dnia", "रणनीतिक नोट और निर्देश"],

        // Notes & Dessin
        "Notes & Pages Libres": ["Notes & Free Pages", "Notas y Páginas", "Notizen & Seiten", "Note e Pagine", "Notas e Páginas", "Notities & Pagina's", "Заметки и страницы", "الملاحظات والصفحات", "笔记与自由页面", "ノート＆ページ", "노트 및 페이지", "Notlar & Sayfalar", "Notatki i Strony", "नोट्स और पेज"],
        "+ Nouvelle Page": ["+ New Page", "+ Nueva Página", "+ Neue Seite", "+ Nuova Pagina", "+ Nova Página", "+ Nieuwe Pagina", "+ Новая страница", "+ صفحة جديدة", "+ 新建页面", "+ 新規ページ", "+ 새 페이지", "+ Yeni Sayfa", "+ Nowa strona", "+ नया पेज"],
        "Blanche": ["Blank", "Blanca", "Weiß", "Bianca", "Branca", "Blanco", "Чистый", "بيضاء", "空白", "白紙", "백지", "Boş", "Biała", "सादा"],
        "Carreaux": ["Grid", "Cuadrícula", "Kariert", "Quadretti", "Quadriculado", "Ruitjes", "Клетка", "مربعات", "方格", "方眼", "모눈", "Kareli", "Kratka", "ग्रिड"],
        "Portrait": ["Portrait", "Vertical", "Hochformat", "Verticale", "Vertical", "Staand", "Книжная", "عمودي", "纵向", "縦向き", "세로", "Dikey", "Pionowo", "पोर्ट्रेट"],
        "Horizontal": ["Landscape", "Horizontal", "Querformat", "Orizzontale", "Horizontal", "Liggend", "Альбомная", "أفقي", "横向", "横向き", "가로", "Yatay", "Poziomo", "क्षैतिज"],
        "Dessiner": ["Draw", "Dibujar", "Zeichnen", "Disegna", "Desenhar", "Tekenen", "Рисовать", "رسم", "绘图", "描画", "그리기", "Çiz", "Rysuj", "ड्रॉ करें"],
        "Manuscrite": ["Handwriting", "Manuscrita", "Handschrift", "Manoscritta", "Manuscrita", "Handschrift", "Рукописный", "خط يدوي", "手写体", "手書き", "손글씨", "El yazısı", "Pismo odręczne", "हस्तलेखन"],
        "Feuille entière": ["Full sheet", "Hoja completa", "Ganze Seite", "Pagina intera", "Folha inteira", "Hele pagina", "Весь лист", "الصفحة كاملة", "整页视图", "全体表示", "전체 페이지", "Tam sayfa", "Cała strona", "पूर्ण पृष्ठ"],
        "Télécharger": ["Download", "Descargar", "Herunterladen", "Scarica", "Descarregar", "Downloaden", "Скачать", "تنزيل", "下载", "ダウンロード", "다운로드", "İndir", "Pobierz", "डाउनलोड"],
        "Mes Pages": ["My Pages", "Mis Páginas", "Meine Seiten", "Le Mie Pagine", "Minhas Páginas", "Mijn Pagina's", "Мои страницы", "صفحاتي", "我的页面", "マイページ", "내 페이지", "Sayfalarım", "Moje strony", "मेरे पेज"],
        "Tout afficher": ["Show all", "Mostrar todo", "Alle anzeigen", "Mostra tutto", "Mostrar tudo", "Alles tonen", "Показать все", "عرض الكل", "显示全部", "すべて表示", "전체 보기", "Tümünü göster", "Pokaż wszystko", "सभी दिखाएं"],
        "★ Épinglées": ["★ Pinned", "★ Fijadas", "★ Angepinnt", "★ Fissate", "★ Fixadas", "★ Vastgezet", "★ Закреплённые", "★ المثبتة", "★ 已置顶", "★ ピン留め", "★ 고정됨", "★ Sabitlenenler", "★ Przypięte", "★ पिन किए गए"],
        "Tableau ▾": ["Table ▾", "Tabla ▾", "Tabelle ▾", "Tabella ▾", "Tabela ▾", "Tabel ▾", "Таблица ▾", "جدول ▾", "表格 ▾", "表 ▾", "표 ▾", "Tablo ▾", "Tabela ▾", "तालिका ▾"],
        "Formes & Blocs ▾": ["Shapes & Blocks ▾", "Formas y Bloques ▾", "Formen & Blöcke ▾", "Forme e Blocchi ▾", "Formas e Blocos ▾", "Vormen & Blokken ▾", "Фигуры и блоки ▾", "أشكال وكتل ▾", "形状与模块 ▾", "図形＆ブロック ▾", "도형 및 블록 ▾", "Şekiller & Bloklar ▾", "Kształty i Bloki ▾", "आकार और ब्लॉक ▾"],
        "Vers Projet / Workflow": ["To Project / Workflow", "A Proyecto / Flujo", "Zu Projekt / Workflow", "A Progetto / Workflow", "Para Projeto / Fluxo", "Naar Project / Workflow", "В проект / процесс", "إلى مشروع / سير عمل", "转入项目/工作流", "プロジェクトへ転送", "프로젝트 / 워크플로우로", "Proje / İş Akışına", "Do Projektu / Workflow", "प्रोजेक्ट / वर्कफ़्लो में"],
        "Vers Workflow": ["To Workflow", "A Flujo", "Zu Workflow", "A Workflow", "Para Fluxo", "Naar Workflow", "В процесс", "إلى سير العمل", "转入工作流", "ワークフローへ", "워크플로우로", "İş Akışına", "Do Workflow", "वर्कफ़्लो में"],
        "+ Workflow": ["+ Workflow", "+ Flujo", "+ Workflow", "+ Workflow", "+ Fluxo", "+ Workflow", "+ Процесс", "+ سير عمل", "+ 工作流", "+ ワークフロー", "+ 워크플로우", "+ İş Akışı", "+ Workflow", "+ वर्कफ़्लो"],
        "↻ MàJ Workflow": ["↻ Sync Workflow", "↻ Act. Flujo", "↻ Workflow-Update", "↻ Agg. Workflow", "↻ At. Fluxo", "↻ Update Workflow", "↻ Обновить", "↻ تحديث", "↻ 更新工作流", "↻ 更新を同期", "↻ 동기화", "↻ Güncelle", "↻ Aktualizuj", "↻ अपडेट करें"],
        "✓ Workflow": ["✓ Workflow", "✓ Flujo", "✓ Workflow", "✓ Workflow", "✓ Fluxo", "✓ Workflow", "✓ В процессе", "✓ متصل", "✓ 已同步", "✓ 同期済み", "✓ 연동됨", "✓ Bağlı", "✓ Zsynchroniz.", "✓ सिंक"],
        "Nouveau Dossier": ["New Folder", "Nueva Carpeta", "Neuer Ordner", "Nuova Cartella", "Nova Pasta", "Nieuwe Map", "Новая папка", "مجلد جديد", "新建文件夹", "新規フォルダ", "새 폴더", "Yeni Klasör", "Nowy folder", "नया फ़ोल्डर"],
        "Nouvelle Feuille seule": ["New Standalone Sheet", "Nueva Hoja Suelta", "Neues Einzelblatt", "Nuovo Foglio Singolo", "Nova Folha Individual", "Nieuw Los Blad", "Новый отдельный лист", "صفحة فردية جديدة", "新建独立页面", "新規単独シート", "새 단독 시트", "Yeni Tekil Sayfa", "Nowy osobny arkusz", "नया एकल पेज"],

        // Alertes & Rappels
        "Nouveau rappel": ["New reminder", "Nuevo recordatorio", "Neue Erinnerung", "Nuovo promemoria", "Novo lembrete", "Nieuwe herinnering", "Новое напоминание", "تذكير جديد", "新建提醒", "新規リマインダー", "새 알림", "Yeni hatırlatıcı", "Nowe przypomnienie", "नया रिमाइंडर"],
        "Rappels & Rituels": ["Reminders & Rituals", "Recordatorios y Rituales", "Erinnerungen & Rituale", "Promemoria e Rituali", "Lembretes e Rituais", "Herinneringen & Rituelen", "Напоминания и ритуалы", "التذكيرات والطقوس", "提醒与习惯仪式", "リマインダー＆習慣", "리마인더 및 루틴", "Hatırlatıcılar & Rutinler", "Przypomnienia i Rytuały", "रिमाइंडर और रिचुअल्स"],
        "Alertes d’Agenda": ["Calendar Alerts", "Alertas de Agenda", "Kalender-Alarme", "Avvisi Calendario", "Alertas da Agenda", "Agendameldingen", "Сигналы календаря", "تنبيهات التقويم", "日程闹钟", "カレンダーアラーム", "캘린더 알림", "Takvim Uyarıları", "Alerty kalendarza", "कैलेंडर अलर्ट"],
        "Modèles rapides": ["Quick Templates", "Plantillas rápidas", "Schnellvorlagen", "Modelli rapidi", "Modelos rápidos", "Snelle sjablonen", "Быстрые шаблоны", "قوالب سريعة", "快捷模板", "テンプレート", "빠른 템플릿", "Hızlı Şablonlar", "Szybkie szablony", "त्वरित टेम्पलेट्स"],
        "Rappels actifs": ["Active Reminders", "Recordatorios activos", "Aktive Erinnerungen", "Promemoria attivi", "Lembretes ativos", "Actieve herinneringen", "Активные напоминания", "التذكيرات النشطة", "启用中的提醒", "有効なリマインダー", "활성 리마인더", "Aktif Hatırlatıcılar", "Aktywne przypomnienia", "सक्रिय रिमाइंडर"],
        "Prochaine notification": ["Next Notification", "Próxima notificación", "Nächste Benachrichtigung", "Prossima notifica", "Próxima notificação", "Volgende melding", "Следующее уведомление", "الإشعار القادم", "下一次通知", "次の通知", "다음 알림", "Sonraki Bildirim", "Następne powiadomienie", "अगली सूचना"],
        "Tester le téléphone": ["Test Phone", "Probar teléfono", "Handy testen", "Testa telefono", "Testar telemóvel", "Telefoon testen", "Тест телефона", "اختبار الهاتف", "测试手机推送", "スマホへテスト送信", "휴대폰 테스트", "Telefonu Test Et", "Testuj telefon", "फ़ोन टेस्ट करें"],
        "Tous les jours": ["Every day", "Todos los días", "Jeden Tag", "Ogni giorno", "Todos os dias", "Elke dag", "Каждый день", "كل يوم", "每天", "毎日", "매일", "Her gün", "Codziennie", "हर दिन"],
        "Lun – Ven": ["Mon – Fri", "Lun – Vie", "Mo – Fr", "Lun – Ven", "Seg – Sex", "Ma – Vr", "Пн – Пт", "الإثنين – الجمعة", "周一至周五", "月〜金", "월–금", "Pzt – Cum", "Pn – Pt", "सोम – शुक्र"],
        "Sam – Dim": ["Sat – Sun", "Sáb – Dom", "Sa – So", "Sab – Dom", "Sáb – Dom", "Za – Zo", "Сб – Вс", "السبت – الأحد", "周末", "土日", "주말", "Cmt – Paz", "Sob – Nd", "शनि – रवि"],

        // Paramètres & Langue
        "Langue de l'application": ["Application Language", "Idioma de la aplicación", "Sprache der Anwendung", "Lingua dell'applicazione", "Idioma da aplicação", "Taal van de applicatie", "Язык приложения", "لغة التطبيق", "应用语言", "アプリの言語", "앱 언어", "Uygulama Dili", "Język aplikacji", "ऐप की भाषा"],
        "Apparence globale & couleurs de l'interface": ["Global Appearance & Interface Colors", "Apariencia global y colores", "Design & Farben der Oberfläche", "Aspetto globale e colori", "Aparência global e cores", "Uiterlijk en kleuren", "Оформление и цвета", "المظهر العام والألوان", "全局外观与界面配色", "外観とテーマカラー", "테마 및 인터페이스 색상", "Görünüm ve Renkler", "Wygląd i kolory", "वैश्विक स्वरूप और रंग"],
        "Votre projet": ["Your Project", "Tu proyecto", "Dein Projekt", "Il tuo progetto", "O seu projeto", "Jouw project", "Ваш проект", "مشروعك", "你的项目", "プロジェクト情報", "내 프로젝트", "Projeniz", "Twój projekt", "आपका प्रोजेक्ट"],

        // Installeur Windows (.exe)
        "Choisissez la langue d'installation": ["Choose Installation Language", "Elige el idioma de instalación", "Installationssprache wählen", "Scegli la lingua di installazione", "Escolha o idioma de instalação", "Kies de installatietaal", "Выберите язык установки", "اختر لغة التثبيت", "选择安装语言", "インストール言語を選択", "설치 언어 선택", "Kurulum Dilini Seçin", "Wybierz język instalacji", "इंस्टॉलेशन भाषा चुनें"],
        "Suivant >": ["Next >", "Siguiente >", "Weiter >", "Avanti >", "Seguinte >", "Volgende >", "Далее >", "التالي >", "下一步 >", "次へ >", "다음 >", "İleri >", "Dalej >", "अगला >"],
        "< Précédent": ["< Back", "< Atrás", "< Zurück", "< Indietro", "< Anterior", "< Vorige", "< Назад", "< السابق", "< 上一步", "< 戻る", "< 이전", "< Geri", "< Wstecz", "< पिछला"],
        "Installer": ["Install", "Instalar", "Installieren", "Installa", "Instalar", "Installeren", "Установить", "تثبيت", "安装", "インストール", "설치", "Kur", "Zainstaluj", "इंस्टॉल करें"],
        "Bienvenue dans l'assistant d'installation de My Reality Agenda": ["Welcome to the My Reality Agenda Setup Wizard", "Bienvenido al asistente de instalación de My Reality Agenda", "Willkommen beim My Reality Agenda Installationsassistenten", "Benvenuto nella configurazione guidata di My Reality Agenda", "Bem-vindo ao assistente de instalação do My Reality Agenda", "Welkom bij de My Reality Agenda installatiewizard", "Добро пожаловать в мастер установки My Reality Agenda", "مرحباً بك في معالج تثبيت My Reality Agenda", "欢迎使用 My Reality Agenda 安装向导", "My Reality Agenda セットアップウィザードへようこそ", "My Reality Agenda 설치 마법사에 오신 것을 환영합니다", "My Reality Agenda Kurulum Sihirbazına Hoş Geldiniz", "Witamy w kreatorze instalacji My Reality Agenda", "My Reality Agenda सेटअप विज़ार्ड में आपका स्वागत है"],
        "Exécuter l'installeur >": ["Run Installer >", "Ejecutar instalador >", "Installer ausführen >", "Avvia installazione >", "Executar instalador >", "Installatie starten >", "Запустить установщик >", "تشغيل المثبت >", "运行安装程序 >", "インストーラーを実行 >", "설치 프로그램 실행 >", "Yükleyiciyi Çalıştır >", "Uruchom instalator >", "इंस्टॉलर चलाएं >"],
        "Exécuter maintenant >": ["Run now >", "Ejecutar ahora >", "Jetzt ausführen >", "Avvia ora >", "Executar agora >", "Nu uitvoeren >", "Запустить сейчас >", "تشغيل الآن >", "立即运行 >", "今すぐ実行 >", "지금 실행 >", "Şimdi çalıştır >", "Uruchom teraz >", "अभी चलाएं >"],
        "Accès rapide": ["Quick Access", "Acceso rápido", "Schnellzugriff", "Accesso rapido", "Acesso rápido", "Snelle toegang", "Быстрый доступ", "دخول سريع", "快速进入", "クイックアクセス", "빠른 접근", "Hızlı Erişim", "Szybki dostęp", "त्वरित प्रवेश"],
        "Conditions d'utilisation, dossier et raccourcis": ["License Agreement, Folder & Shortcuts", "Términos, carpeta y accesos directos", "Lizenz, Zielordner & Verknüpfungen", "Licenza, cartella e collegamenti", "Termos, pasta e atalhos", "Voorwaarden, map en snelkoppelingen", "Условия, папка и ярлыки", "الشروط والمجلد والاختصارات", "许可协议、安装目录与快捷方式", "利用規約・フォルダ・ショートカット", "이용약관, 폴더 및 바로가기", "Koşullar, Klasör ve Kısayollar", "Warunki, folder i skróty", "शर्तें, फ़ोल्डर और शॉर्टकट"],
        "Dossier de destination": ["Destination Folder", "Carpeta de destino", "Zielordner", "Cartella di destinazione", "Pasta de destino", "Doelmap", "Папка установки", "مجلد التثبيت", "目标文件夹", "インストール先フォルダ", "설치 폴더", "Hedef Klasör", "Folder docelowy", "गंतव्य फ़ोल्डर"],
        "Parcourir...": ["Browse...", "Examinar...", "Durchsuchen...", "Sfoglia...", "Procurar...", "Bladeren...", "Обзор...", "استعراض...", "浏览...", "参照...", "찾아보기...", "Gözat...", "Przeglądaj...", "ब्राउज़ करें..."],
        "Créer un raccourci sur le bureau": ["Create a desktop shortcut", "Crear un acceso directo en el escritorio", "Desktop-Verknüpfung erstellen", "Crea collegamento sul desktop", "Criar atalho no ambiente de trabalho", "Snelkoppeling op bureaublad maken", "Создать ярлык на рабочем столе", "إنشاء اختصار على سطح المكتب", "创建桌面快捷方式", "デスクトップにショートカットを作成", "바탕화면에 바로가기 만들기", "Masaüstü kısayolu oluştur", "Utwórz skrót na pulpicie", "डेस्कटॉप शॉर्टकट बनाएं"]
    };

    // Construction d'index rapide par langue
    const DICT_BY_LANG = {};
    ORDER.forEach((code, idx) => {
        const map = {};
        Object.keys(PHRASE_TABLE).forEach((frKey) => {
            const val = PHRASE_TABLE[frKey][idx];
            if (val) map[frKey] = val;
        });
        DICT_BY_LANG[code] = map;
    });

    // Jours & Mois via Intl.DateTimeFormat (fiable et exact pour les 15 langues)
    function capFirst(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function getLang() {
        try {
            const saved = global.localStorage && global.localStorage.getItem(STORAGE_LANG_KEY);
            if (saved && LANG_MAP[saved]) return saved;
        } catch (e) { }
        const data = (typeof global.getAppData === 'function' ? global.getAppData() : global.appData);
        if (data && data.settings && data.settings.language && LANG_MAP[data.settings.language]) {
            return data.settings.language;
        }
        return 'fr';
    }

    function getLangMeta(code) {
        return LANG_MAP[code || getLang()] || LANG_MAP.fr;
    }

    function getLocale(code) {
        return getLangMeta(code).locale;
    }

    function getMonthNames(code) {
        const c = code || getLang();
        if (c === 'fr') {
            return ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        }
        const loc = getLocale(c);
        const out = [];
        for (let m = 0; m < 12; m++) {
            try {
                const s = new Intl.DateTimeFormat(loc, { month: 'long' }).format(new Date(2026, m, 15));
                out.push(capFirst(s));
            } catch (e) {
                out.push(String(m + 1));
            }
        }
        return out;
    }

    function getMonthShortNames(code) {
        const c = code || getLang();
        if (c === 'fr') {
            return ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
        }
        const loc = getLocale(c);
        const out = [];
        for (let m = 0; m < 12; m++) {
            try {
                const s = new Intl.DateTimeFormat(loc, { month: 'short' }).format(new Date(2026, m, 15));
                out.push(capFirst(s));
            } catch (e) {
                out.push(String(m + 1));
            }
        }
        return out;
    }

    // Lundi (0) -> Dimanche (6)
    function getWeekdayShortMon(code) {
        const c = code || getLang();
        if (c === 'fr') return ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
        const loc = getLocale(c);
        const out = [];
        // 2026-01-05 est un Lundi
        for (let i = 0; i < 7; i++) {
            try {
                const s = new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(new Date(2026, 0, 5 + i));
                out.push(capFirst(s.replace(/\.$/, '')));
            } catch (e) {
                out.push(String(i + 1));
            }
        }
        return out;
    }

    function getWeekdayFullMon(code) {
        const c = code || getLang();
        if (c === 'fr') return ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        const loc = getLocale(c);
        const out = [];
        for (let i = 0; i < 7; i++) {
            try {
                const s = new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(new Date(2026, 0, 5 + i));
                out.push(capFirst(s));
            } catch (e) {
                out.push(String(i + 1));
            }
        }
        return out;
    }

    // Dimanche (0) -> Samedi (6) pour Date.getDay()
    function getWeekdayShortSun(code) {
        const mon = getWeekdayShortMon(code);
        return [mon[6], mon[0], mon[1], mon[2], mon[3], mon[4], mon[5]];
    }

    function getWeekdayFullSun(code) {
        const mon = getWeekdayFullMon(code);
        return [mon[6], mon[0], mon[1], mon[2], mon[3], mon[4], mon[5]];
    }

    function formatDateLocalized(dateStr, code) {
        try {
            const parts = String(dateStr || '').split('-').map(Number);
            if (parts.length !== 3) return dateStr;
            const d = new Date(parts[0], parts[1] - 1, parts[2]);
            const loc = getLocale(code);
            const str = d.toLocaleDateString(loc, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            return capFirst(str);
        } catch (e) {
            return dateStr;
        }
    }

    function translateText(text, code) {
        const lang = code || getLang();
        if (lang === 'fr' || !text) return text;
        const dict = DICT_BY_LANG[lang];
        if (!dict) return text;

        const leadWs = text.match(/^\s*/)[0];
        const trailWs = text.match(/\s*$/)[0];
        const core = text.trim();
        if (!core) return text;

        if (dict[core]) return leadWs + dict[core] + trailWs;

        // Motifs dynamiques courants de l'Agenda
        let m;
        if ((m = core.match(/^(\d+)\s+créneaux?$/))) {
            const slotWord = dict["Créneaux"] || "Events";
            return `${leadWs}${m[1]} ${slotWord.toLowerCase()}${trailWs}`;
        }
        if ((m = core.match(/^(\d+)\s+crén\.\s*(.*)$/))) {
            const slotWord = dict["Créneaux"] || "Events";
            return `${leadWs}${m[1]} ${slotWord.toLowerCase()} ${m[2]}${trailWs}`;
        }
        return text;
    }

    // Traducteur DOM non destructif (conserve l'original FR pour réversibilité parfaite)
    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'SVG']);
    let observer = null;
    let mutateTimer = null;
    let isTranslating = false;

    function shouldSkipNode(node) {
        let p = node.parentElement;
        while (p) {
            if (SKIP_TAGS.has(p.tagName)) return true;
            if (p.isContentEditable) return true;
            if (p.hasAttribute('data-i18n-skip')) return true;
            p = p.parentElement;
        }
        return false;
    }

    function translateSubtree(root, lang) {
        if (!root || !global.document) return;
        const activeLang = lang || getLang();
        isTranslating = true;
        try {
            const walker = global.document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = walker.nextNode())) {
                if (!n.nodeValue || !n.nodeValue.trim()) continue;
                if (shouldSkipNode(n)) continue;
                if (n.__mrOrigText === undefined) {
                    n.__mrOrigText = n.nodeValue;
                }
                if (activeLang === 'fr') {
                    if (n.nodeValue !== n.__mrOrigText) n.nodeValue = n.__mrOrigText;
                } else {
                    const translated = translateText(n.__mrOrigText, activeLang);
                    if (translated !== n.nodeValue) n.nodeValue = translated;
                }
            }

            if (root.querySelectorAll) {
                root.querySelectorAll('[placeholder], [title]').forEach((el) => {
                    if (el.hasAttribute('data-i18n-skip') || el.isContentEditable) return;
                    const ph = el.getAttribute('placeholder');
                    if (ph !== null) {
                        if (el.dataset.mrOrigPh === undefined) el.dataset.mrOrigPh = ph;
                        const nextPh = activeLang === 'fr' ? el.dataset.mrOrigPh : translateText(el.dataset.mrOrigPh, activeLang);
                        if (nextPh !== ph) el.setAttribute('placeholder', nextPh);
                    }
                    const ti = el.getAttribute('title');
                    if (ti !== null) {
                        if (el.dataset.mrOrigTitle === undefined) el.dataset.mrOrigTitle = ti;
                        const nextTi = activeLang === 'fr' ? el.dataset.mrOrigTitle : translateText(el.dataset.mrOrigTitle, activeLang);
                        if (nextTi !== ti) el.setAttribute('title', nextTi);
                    }
                });
            }
        } finally {
            isTranslating = false;
        }
    }

    function setLang(code, options) {
        const next = LANG_MAP[code] ? code : 'fr';
        try {
            if (global.localStorage) global.localStorage.setItem(STORAGE_LANG_KEY, next);
        } catch (e) { }
        const data = (typeof global.getAppData === 'function' ? global.getAppData() : global.appData);
        if (data && data.settings) {
            data.settings.language = next;
            if ((!options || options.save !== false) && typeof global.saveToStorage === 'function') {
                try { global.saveToStorage(true); } catch (e) { }
            }
        }
        if (global.document && global.document.documentElement) {
            global.document.documentElement.lang = next;
        }

        // Re-rendre dynamiquement les vues dépendantes de la locale (Agenda, Paramètres, Alertes)
        if (!options || options.rerender !== false) {
            if (typeof global.renderRealityAgenda === 'function') {
                try { global.renderRealityAgenda(); } catch (e) { }
            }
            if (typeof global.renderProjectSettingsPage === 'function' && global.activeTabId === 'tab-settings') {
                try { global.renderProjectSettingsPage(); } catch (e) { }
            }
            if (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.render === 'function') {
                try { global.AlertsRemindersHub.render(); } catch (e) { }
            }
        }

        if (global.document && global.document.body) {
            translateSubtree(global.document.body, next);
        }

        if ((!options || options.toast !== false) && global.NtfyAgendaPush && typeof global.NtfyAgendaPush.showToast === 'function') {
            const meta = getLangMeta(next);
            global.NtfyAgendaPush.showToast(`${meta.name} (${meta.badge})`, 'ok');
        }
        return next;
    }

    /* ==========================================================================
       CARTE SÉLECTEUR 15 LANGUES DANS PARAMÈTRES (GÉNÉRAL)
       ========================================================================== */
    function renderSettingsLanguageCardHtml() {
        const cur = getLang();
        const curMeta = getLangMeta(cur);
        const buttonsHtml = LANGUAGES.map((l) => {
            const active = l.code === cur;
            return `
                <button type="button"
                    data-i18n-skip="1"
                    onclick="window.MR_I18N && window.MR_I18N.setLang('${l.code}')"
                    style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:8px;border:1px solid ${active ? 'rgba(96,165,250,0.75)' : 'rgba(255,255,255,0.09)'};background:${active ? 'rgba(37,99,235,0.22)' : '#0c0f16'};color:${active ? '#ffffff' : '#cbd5e1'};cursor:pointer;text-align:left;transition:all 0.14s ease;">
                    <div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
                        <span style="font-size:0.82rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.name}</span>
                        <span style="font-size:0.67rem;color:${active ? '#93c5fd' : '#64748b'};">${l.english}</span>
                    </div>
                    <span style="font-size:0.66rem;font-weight:800;padding:2px 6px;border-radius:4px;background:${active ? '#2563eb' : 'rgba(255,255,255,0.06)'};color:${active ? '#ffffff' : '#94a3b8'};">${l.badge}</span>
                </button>
            `;
        }).join('');

        return `
            <div class="ps-section-top">
                <span class="ps-section-label">Langue de l'application</span>
                <span data-i18n-skip="1" style="font-size:0.74rem;color:#93c5fd;font-weight:700;">${curMeta.name} (${curMeta.badge}) · ${LANGUAGES.length} langues</span>
            </div>
            <div class="ps-card">
                <div class="ps-card-block">
                    <p style="margin:0 0 12px 0;font-size:0.78rem;color:#94a3b8;">
                        Changez instantanément la langue de l’agenda complet (mois, jours Lun–Dim, créneaux, barres latérales et paramètres).
                    </p>
                    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px;">
                        ${buttonsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    function startObserver() {
        if (observer || !global.document || !global.document.body || typeof MutationObserver !== 'function') return;
        observer = new MutationObserver(() => {
            if (isTranslating) return;
            const lang = getLang();
            if (lang === 'fr') return;
            if (mutateTimer) clearTimeout(mutateTimer);
            mutateTimer = setTimeout(() => {
                mutateTimer = null;
                if (getLang() !== 'fr' && global.document && global.document.body) {
                    translateSubtree(global.document.body, getLang());
                }
            }, 60);
        });
        observer.observe(global.document.body, { childList: true, subtree: true });
    }

    function init() {
        const lang = getLang();
        if (global.document && global.document.documentElement) {
            global.document.documentElement.lang = lang;
        }
        startObserver();
        if (lang !== 'fr') {
            setTimeout(() => {
                if (global.document && global.document.body) translateSubtree(global.document.body, lang);
                if (typeof global.renderRealityAgenda === 'function') {
                    try { global.renderRealityAgenda(); } catch (e) { }
                }
            }, 120);
        }
    }

    global.MR_I18N = {
        LANGUAGES,
        getLang,
        getLangMeta,
        getLocale,
        setLang,
        t: translateText,
        getMonthNames,
        getMonthShortNames,
        getWeekdayShortMon,
        getWeekdayFullMon,
        getWeekdayShortSun,
        getWeekdayFullSun,
        formatDateLocalized,
        translateSubtree,
        renderSettingsLanguageCardHtml,
        init
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        setTimeout(init, 40);
    }
})(typeof window !== 'undefined' ? window : this);
