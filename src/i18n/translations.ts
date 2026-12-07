import { Locale, VideoCategory } from '../types/cinema';

export interface TranslationStrings {
  brand: string;
  nav: {
    home: string;
    movies: string;
    trailers: string;
    upcoming: string;
    signIn: string;
  };
  hero: {
    editorsPick: string;
    watchNow: string;
    addByLink: string;
    director: string;
    youtubeLaunch: string;
    highlightLabel: string;
  };
  recent: {
    title: string;
    subtitle: string;
    scrollLeft: string;
    scrollRight: string;
    justAdded: string;
  };
  continueWatching: {
    title: string;
    resume: string;
    watchedRecently: string;
  };
  recommended: {
    title: string;
    subtitlePrefix: string;
    emptyTitle: string;
    emptySubtitle: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    addLinkButton: string;
    allGenres: string;
    sortLabel: string;
    sortNewest: string;
    sortOldest: string;
    sortHighestRated: string;
    sortShortest: string;
    loadErrorTitle: string;
    loadErrorSubtitle: string;
    cachedCatalogNotice: string;
    retryButton: string;
    emptyTitle: string;
    emptySubtitle: string;
    emptyHistorySubtitle: string;
    emptySearchTitle: string;
    emptySearchSubtitle: string;
    emptySavedTitle: string;
    emptySavedSubtitle: string;
    clearHistory: string;
    resetFilters: string;
    tabs: {
      all: string;
      movie: string;
      trailer: string;
      upcoming: string;
      saved: string;
      history: string;
    };
  };
  card: {
    save: string;
    removeSave: string;
    share: string;
    copiedToast: string;
    categories: Record<VideoCategory, string>;
  };
  rating: {
    label: string;
    yourRating: string;
    noRatings: string;
    votesOne: string;
    votesMany: string;
    starAriaPrefix: string;
    savedToast: string;
    savedLocalToast: string;
  };
  infoModal: {
    watch: string;
    next: string;
    close: string;
    director: string;
    duration: string;
    year: string;
    releaseNote: string;
    share: string;
    save: string;
    saved: string;
    remind: string;
    reminded: string;
    addToCalendar: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    allDates: string;
    selectedDayEmpty: string;
    notificationsBtn: string;
    remindMe: string;
    reminded: string;
    exportIcs: string;
    googleCal: string;
    countdownPrefix: string;
    months: string[];
    weekdays: string[];
  };
  notifications: {
    title: string;
    subtitle: string;
    pushTitle: string;
    pushGranted: string;
    pushDefault: string;
    pushBlocked: string;
    pushUnsupported: string;
    enablePush: string;
    testPush: string;
    testSentTitle: string;
    testSentBody: string;
    activeReminders: string;
    noReminders: string;
    reminderEnabledToast: string;
    reminderRemovedToast: string;
    icsDownloadedToast: string;
  };
  theater: {
    connecting: string;
    save: string;
    saved: string;
    dimLights: string;
    lightsOn: string;
    fullscreen: string;
    exitFullscreen: string;
    director: string;
    upNext: string;
    prev: string;
    next: string;
    close: string;
  };
  addModal: {
    title: string;
    subtitle: string;
    urlLabel: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    genreLabel: string;
    durationLabel: string;
    directorLabel: string;
    releaseDateLabel: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    autoFetching: string;
    autoFilled: string;
    invalidUrlHint: string;
    errorInvalidUrl: string;
    errorEmptyTitle: string;
    cancel: string;
    submit: string;
  };
  profileModal: {
    title: string;
    tabProfile: string;
    tabSettings: string;
    tabDeploy: string;
    signOut: string;
    savedCount: string;
    signInDescription: string;
    continueGoogle: string;
    continueAdminPreview: string;
    adminBadge: string;
    openAdminPanel: string;
    signingInGoogle: string;
    popupWaiting: string;
    openGoogleTab: string;
    redirectUrlLabel: string;
    copyRedirectUrl: string;
    welcomeToastPrefix: string;
    supabaseConnected: string;
    supabasePreview: string;
    themeHeading: string;
    themeSubheading: string;
    themeLight: string;
    themeLightDesc: string;
    themeAmoled: string;
    themeAmoledDesc: string;
    languageHeading: string;
    languageSubheading: string;
    copySql: string;
    copiedSql: string;
    deployStep1Title: string;
    deployStep1Body: string;
    deployStep2Title: string;
    deployStep2Body: string;
  };
  admin: {
    buttonLabel: string;
    title: string;
    subtitleSupabase: string;
    subtitlePreview: string;
    newVideoBtn: string;
    refreshBtn: string;
    statsTotal: string;
    statsPublished: string;
    statsDrafts: string;
    statsFeatured: string;
    searchPlaceholder: string;
    filterAll: string;
    filterDrafts: string;
    emptyTitle: string;
    emptySubtitle: string;
    statusPublished: string;
    statusDraft: string;
    heroPinned: string;
    pinHero: string;
    unpinHero: string;
    publishAction: string;
    unpublishAction: string;
    editAction: string;
    deleteAction: string;
    confirmDelete: string;
    cancelDelete: string;
    formCreateTitle: string;
    formEditTitle: string;
    formBack: string;
    urlLabel: string;
    titleLabel: string;
    subtitleLabel: string;
    subtitlePlaceholder: string;
    categoryLabel: string;
    statusLabel: string;
    genreLabel: string;
    yearLabel: string;
    durationLabel: string;
    directorLabel: string;
    posterUrlLabel: string;
    posterUrlPlaceholder: string;
    releaseDateLabel: string;
    releaseNoteLabel: string;
    releaseNotePlaceholder: string;
    featuredCheckbox: string;
    descriptionLabel: string;
    saveChanges: string;
    publishVideo: string;
    saving: string;
    savedToast: string;
    deletedToast: string;
    errorInvalidUrl: string;
    errorEmptyTitle: string;
    errorInvalidPosterUrl: string;
    autoFillBtn: string;
    autoFetching: string;
    autoFilledToast: string;
  };
  footer: {
    tagline: string;
    addLink: string;
    settings: string;
    deployGuide: string;
  };
  pwa: {
    installBtn: string;
    installShort: string;
    installHeading: string;
    installDesc: string;
    installedBadge: string;
    iosBtn: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineNotice: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationStrings> = {
  ru: {
    brand: 'HayWey',
    nav: {
      home: 'Главная',
      movies: 'Фильмы',
      trailers: 'Трейлеры',
      upcoming: 'Нарезки',
      signIn: 'Войти с Google',
    },
    hero: {
      editorsPick: 'Выбор редакции',
      watchNow: 'Смотреть сейчас',
      addByLink: 'Добавить по ссылке',
      director: 'Режиссёр',
      youtubeLaunch: 'Запуск в кинозале через YouTube',
      highlightLabel: 'Подборка эфира',
    },
    recent: {
      title: 'Недавние добавления',
      subtitle: 'Три последних фильма, трейлера или нарезки в коллекции',
      scrollLeft: 'Прокрутить влево',
      scrollRight: 'Прокрутить вправо',
      justAdded: 'Новое',
    },
    continueWatching: {
      title: 'Продолжить просмотр',
      resume: 'Продолжить',
      watchedRecently: 'Недавно открыто в кинозале',
    },
    recommended: {
      title: 'Рекомендуем вам',
      subtitlePrefix: 'Похожие жанры на основе вашего избранного',
      emptyTitle: 'Пока нет рекомендаций',
      emptySubtitle:
        'Сохраните любой фильм или трейлер в избранное, чтобы мы подобрали похожие жанры.',
    },
    catalog: {
      title: 'Коллекция кинозала',
      subtitle:
        'Фильмы, свежие трейлеры и эксклюзивные нарезки будущих выпусков через YouTube.',
      searchPlaceholder: 'Поиск фильмов и нарезок…',
      addLinkButton: 'Вставить YouTube-ссылку',
      allGenres: 'Все жанры',
      sortLabel: 'Сортировка',
      sortNewest: 'Сначала новые',
      sortOldest: 'Сначала старые',
      sortHighestRated: 'С высоким рейтингом',
      sortShortest: 'Короткие сначала',
      loadErrorTitle: 'Не удалось загрузить каталог',
      loadErrorSubtitle: 'Проверьте подключение и попробуйте ещё раз.',
      cachedCatalogNotice:
        'Показан сохранённый каталог. Не удалось получить обновления.',
      retryButton: 'Повторить',
      emptyTitle: 'Ничего не найдено',
      emptySubtitle:
        'Попробуйте изменить поисковый запрос или добавьте ролик по ссылке YouTube.',
      emptyHistorySubtitle:
        'Откройте любой фильм, трейлер или нарезку в кинозале — последние 10 просмотров появятся здесь.',
      emptySearchTitle: 'По запросу ничего не найдено',
      emptySearchSubtitle:
        'Проверьте написание или попробуйте другое название, жанр или режиссёра.',
      emptySavedTitle: 'В избранном пока ничего нет',
      emptySavedSubtitle:
        'Нажмите кнопку закладки на карточке фильма, чтобы сохранить его здесь.',
      clearHistory: 'Очистить историю',
      resetFilters: 'Показать весь каталог',
      tabs: {
        all: 'Все',
        movie: 'Фильмы',
        trailer: 'Трейлеры',
        upcoming: 'Будущие выпуски',
        saved: 'Избранное',
        history: 'История',
      },
    },
    card: {
      save: 'Сохранить в избранное',
      removeSave: 'Убрать из избранного',
      share: 'Поделиться ссылкой на видео',
      copiedToast: 'Скопировано!',
      categories: {
        movie: 'Фильм',
        trailer: 'Трейлер',
        upcoming: 'Нарезка',
      },
    },
    rating: {
      label: 'Рейтинг зрителей',
      yourRating: 'Ваша оценка',
      noRatings: 'Пока без оценок',
      votesOne: 'оценка',
      votesMany: 'оценок',
      starAriaPrefix: 'Поставить оценку',
      savedToast: 'Оценка сохранена',
      savedLocalToast: 'Оценка сохранена локально (войдите для синхронизации)',
    },
    infoModal: {
      watch: 'Смотреть',
      next: 'Далее',
      close: 'Закрыть',
      director: 'Режиссёр',
      duration: 'Длительность',
      year: 'Год',
      releaseNote: 'Премьера',
      share: 'Поделиться',
      save: 'В избранное',
      saved: 'В избранном',
      remind: 'Напомнить',
      reminded: 'Напомню',
      addToCalendar: 'В календарь (.ics)',
    },
    calendar: {
      title: 'Календарь будущих выпусков',
      subtitle:
        'Следите за ближайшими премьерами, включайте напоминания и сохраняйте даты в свой календарь.',
      allDates: 'Все ближайшие даты',
      selectedDayEmpty: 'На выбранную дату премьер нет — показаны все ближайшие.',
      notificationsBtn: 'Уведомления',
      remindMe: 'Напомнить',
      reminded: 'Напомню',
      exportIcs: '.ics',
      googleCal: 'Google',
      countdownPrefix: 'До выхода',
      months: [
        'Январь',
        'Февраль',
        'Март',
        'Апрель',
        'Май',
        'Июнь',
        'Июль',
        'Август',
        'Сентябрь',
        'Октябрь',
        'Ноябрь',
        'Декабрь',
      ],
      weekdays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    },
    notifications: {
      title: 'Центр уведомлений',
      subtitle: 'Управление напоминаниями о выходе новых выпусков и трейлеров.',
      pushTitle: 'Браузерные уведомления',
      pushGranted: 'Разрешены — браузер предупредит вас в момент выхода выпуска.',
      pushDefault: 'Включите уведомления, чтобы не пропустить премьеру.',
      pushBlocked: 'Заблокированы в настройках браузера — работают внутрисайтовые напоминания.',
      pushUnsupported: 'Недоступны в текущем окне — работают внутрисайтовые напоминания.',
      enablePush: 'Включить уведомления',
      testPush: 'Тестовое уведомление',
      testSentTitle: 'HayWey · Скоро премьера',
      testSentBody: 'Напоминание работает! Вы будете получать алерты о новых выпусках.',
      activeReminders: 'Ваши подписки на выходы',
      noReminders: 'Нажмите «Напомнить» на любом будущем выпуске в календаре.',
      reminderEnabledToast: 'Напоминание о выходе включено',
      reminderRemovedToast: 'Напоминание отключено',
      icsDownloadedToast: 'Событие сохранено в .ics календарь',
    },
    theater: {
      connecting: 'Подключение YouTube-плеера…',
      save: 'Сохранить',
      saved: 'В избранном',
      dimLights: 'Приглушить свет',
      lightsOn: 'Включить свет',
      fullscreen: 'На весь экран',
      exitFullscreen: 'Выйти из полного экрана',
      director: 'Режиссёр',
      upNext: 'Далее в программе',
      prev: 'Назад',
      next: 'Следующее',
      close: 'Закрыть окно просмотра',
    },
    addModal: {
      title: 'Добавить видео по ссылке YouTube',
      subtitle: 'Поддерживаются обычные ссылки, youtu.be и Shorts.',
      urlLabel: 'Ссылка на YouTube',
      titleLabel: 'Название',
      titlePlaceholder: 'Например: Тизер 7 выпуска',
      categoryLabel: 'Раздел каталога',
      genreLabel: 'Жанр',
      durationLabel: 'Хронометраж',
      directorLabel: 'Режиссёр / Канал',
      releaseDateLabel: 'Дата выхода (необязательно)',
      descriptionLabel: 'Краткое описание',
      descriptionPlaceholder:
        'О чём этот фильм или сцена из будущего выпуска...',
      autoFetching: 'Получаем название и канал из YouTube…',
      autoFilled: 'Название и канал заполнены из YouTube',
      invalidUrlHint: 'Ссылка не распознана — проверьте формат URL YouTube.',
      errorInvalidUrl:
        'Не удалось распознать ссылку. Вставьте URL вида youtube.com/watch?v=... или youtu.be/...',
      errorEmptyTitle: 'Укажите название фильма, трейлера или нарезки.',
      cancel: 'Отмена',
      submit: 'Добавить в зал',
    },
    profileModal: {
      title: 'Профиль и настройки',
      tabProfile: 'Профиль',
      tabSettings: 'Настройки',
      tabDeploy: 'Supabase',
      signOut: 'Выйти',
      savedCount: 'Избранное',
      signInDescription:
        'Войдите через Google-аккаунт, чтобы синхронизировать список избранных фильмов и отмечать будущие выпуски между устройствами.',
      continueGoogle: 'Продолжить с Google',
      continueAdminPreview: 'Войти как Администратор (предпросмотр)',
      adminBadge: 'Администратор',
      openAdminPanel: 'Открыть админ-панель',
      signingInGoogle: 'Открытие окна Google…',
      popupWaiting: 'Завершите вход в открывшемся окне Google. Если окно заблокировано браузером, нажмите кнопку ниже:',
      openGoogleTab: 'Открыть вход Google вручную',
      redirectUrlLabel: 'Redirect URL для Supabase Auth:',
      copyRedirectUrl: 'Копировать URL',
      welcomeToastPrefix: 'Вы вошли как',
      supabaseConnected:
        'Подключён ваш проект Supabase: OAuth через Google и каталог синхронизируются в реальном времени.',
      supabasePreview:
        'Переменные VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY ещё не заданы — активен локальный режим предпросмотра.',
      themeHeading: 'Оформление экрана',
      themeSubheading: 'Выберите светлую дневную тему или чистый чёрный AMOLED.',
      themeLight: 'Светлая',
      themeLightDesc: 'Дневной мягкий контраст',
      themeAmoled: 'AMOLED',
      themeAmoledDesc: 'Абсолютный чёрный #000',
      languageHeading: 'Язык интерфейса',
      languageSubheading: 'Мгновенное переключение без перезагрузки страницы.',
      copySql: 'Копировать SQL',
      copiedSql: 'Скопировано',
      deployStep1Title: '1. GitHub Pages + Custom Domain:',
      deployStep1Body:
        'добавьте Redirect URL вашего домена в Supabase Auth, а также внесите свой email в таблицу admin_users.',
      deployStep2Title: '2. Таблицы, Админ-доступ и RLS:',
      deployStep2Body:
        'выполните этот SQL в Supabase SQL Editor — обычные зрители смогут только читать, а вы получите права на выпуск и удаление.',
    },
    admin: {
      buttonLabel: 'Админ-панель',
      title: 'Управление контентом',
      subtitleSupabase: 'Подключено к Supabase · Изменения видны всем зрителям',
      subtitlePreview: 'Предпросмотр · Подключите Supabase для глобальной публикации',
      newVideoBtn: 'Выпустить видео',
      refreshBtn: 'Обновить',
      statsTotal: 'Всего видео',
      statsPublished: 'Опубликовано',
      statsDrafts: 'Черновики',
      statsFeatured: 'В Hero',
      searchPlaceholder: 'Поиск по названию, режиссёру, YouTube ID…',
      filterAll: 'Все',
      filterDrafts: 'Черновики',
      emptyTitle: 'Список пуст',
      emptySubtitle: 'Измените фильтр или нажмите «Выпустить видео», чтобы добавить первый ролик.',
      statusPublished: 'Опубликовано',
      statusDraft: 'Черновик',
      heroPinned: 'В Hero',
      pinHero: 'Закрепить в Hero',
      unpinHero: 'Убрать из Hero',
      publishAction: 'Опубликовать',
      unpublishAction: 'В черновик',
      editAction: 'Изменить',
      deleteAction: 'Удалить',
      confirmDelete: 'Подтвердить',
      cancelDelete: 'Отмена',
      formCreateTitle: 'Новый выпуск',
      formEditTitle: 'Редактирование видео',
      formBack: 'К списку',
      urlLabel: 'Ссылка на YouTube или ID (11 символов)',
      titleLabel: 'Название',
      subtitleLabel: 'Подзаголовок (для баннера)',
      subtitlePlaceholder: 'Например: Премьера недели в 4K',
      categoryLabel: 'Категория',
      statusLabel: 'Статус публикации',
      genreLabel: 'Жанр',
      yearLabel: 'Год',
      durationLabel: 'Длительность (ММ:СС)',
      directorLabel: 'Режиссёр / Канал',
      posterUrlLabel: 'Своя обложка (URL, необязательно)',
      posterUrlPlaceholder: 'https://... (по умолчанию берётся превью YouTube)',
      releaseDateLabel: 'Дата и время выхода',
      releaseNoteLabel: 'Подпись релиза',
      releaseNotePlaceholder: 'Например: Выход 28 ноября',
      featuredCheckbox: 'Показывать в главном баннере Hero на старте сайта',
      descriptionLabel: 'Описание',
      saveChanges: 'Сохранить изменения',
      publishVideo: 'Выпустить в каталог',
      saving: 'Сохранение…',
      savedToast: 'Видео сохранено в каталоге',
      deletedToast: 'Видео удалено',
      errorInvalidUrl: 'Укажите корректную ссылку YouTube или 11-значный ID ролика.',
      errorEmptyTitle: 'Введите название видео.',
      errorInvalidPosterUrl: 'Ссылка на обложку должна начинаться с https://, http:// или /.',
      autoFillBtn: 'Из YouTube',
      autoFetching: 'Загрузка…',
      autoFilledToast: 'Данные видео подтянуты из YouTube',
    },
    footer: {
      tagline: 'HayWey · Фильмы, трейлеры и будущие выпуски',
      addLink: 'Добавить YouTube-ссылку',
      settings: 'Тема и язык',
      deployGuide: 'Настройка Supabase и GitHub Pages',
    },
    pwa: {
      installBtn: 'Установить приложение',
      installShort: 'Установить',
      installHeading: 'Приложение HayWey',
      installDesc: 'Установите HayWey на главный экран для быстрого запуска как отдельное приложение.',
      installedBadge: 'Установлено на устройство',
      iosBtn: 'На экран iPhone / iPad',
      iosTitle: 'Установка на iPhone / iPad',
      iosStep1: '1. Нажмите кнопку «Поделиться» в нижней или верхней панели Safari.',
      iosStep2: '2. Прокрутите меню вниз и выберите «На экран «Домой»».',
      close: 'Закрыть',
      offlineNotice: 'Офлайн-режим',
    },
  },
  kg: {
    brand: 'HayWey',
    nav: {
      home: 'Башкы бет',
      movies: 'Тасмалар',
      trailers: 'Трейлерлер',
      upcoming: 'Үзүндүлөр',
      signIn: 'Google менен кирүү',
    },
    hero: {
      editorsPick: 'Редакция тандоосу',
      watchNow: 'Азыр көрүү',
      addByLink: 'Шилтеме аркылуу кошуу',
      director: 'Режиссёр',
      youtubeLaunch: 'YouTube аркылуу кинозалда көрүү',
      highlightLabel: 'Эфир тандоосу',
    },
    recent: {
      title: 'Соңку кошулгандар',
      subtitle: 'Коллекцияга акыркы кошулган 3 тасма, трейлер же үзүндү',
      scrollLeft: 'Солго жылдыруу',
      scrollRight: 'Оңго жылдыруу',
      justAdded: 'Жаңы',
    },
    continueWatching: {
      title: 'Көрүүнү улантуу',
      resume: 'Улантуу',
      watchedRecently: 'Жакында кинозалда ачылган',
    },
    recommended: {
      title: 'Сизге сунушталат',
      subtitlePrefix: 'Тандалмаларыңызга окшош жанрлар',
      emptyTitle: 'Азырынча сунуштар жок',
      emptySubtitle:
        'Окшош жанрларды көрүү үчүн каалаган тасманы же трейлерди тандалмаларга кошуңуз.',
    },
    catalog: {
      title: 'Кинозал коллекциясы',
      subtitle:
        'YouTube аркылуу тасмалар, жаңы трейлерлер жана келечектеги чыгарылыштардын үзүндүлөрү.',
      searchPlaceholder: 'Тасмаларды жана үзүндүлөрдү издөө…',
      addLinkButton: 'YouTube шилтемесин кошуу',
      allGenres: 'Бардык жанрлар',
      sortLabel: 'Иреттөө',
      sortNewest: 'Жаңылары алдыда',
      sortOldest: 'Эскилери алдыда',
      sortHighestRated: 'Жогорку рейтингдүүлөр',
      sortShortest: 'Кыскалары алдыда',
      loadErrorTitle: 'Каталог жүктөлгөн жок',
      loadErrorSubtitle: 'Интернетти текшерип, кайра аракет кылыңыз.',
      cachedCatalogNotice:
        'Сакталган каталог көрсөтүлүүдө. Жаңыртууларды алуу мүмкүн болгон жок.',
      retryButton: 'Кайра аракет кылуу',
      emptyTitle: 'Эч нерсе табылган жок',
      emptySubtitle:
        'Издөө сөзүн өзгөртүп көрүңүз же YouTube шилтемеси аркылуу жаңы видео кошуңуз.',
      emptyHistorySubtitle:
        'Кинозалда каалаган тасманы же үзүндүнү ачыңыз — акыркы 10 көрүү ушул жерде сакталат.',
      emptySearchTitle: 'Суроо боюнча эч нерсе табылган жок',
      emptySearchSubtitle:
        'Жазылышын текшерип көрүңүз же башка аталышты, жанрды же режиссердин атын жазып көрүңүз.',
      emptySavedTitle: 'Тандалмалар азырынча бош',
      emptySavedSubtitle:
        'Тасманын карточкасындагы кыстарма баскычын басып, аны бул жерге сактаңыз.',
      clearHistory: 'Тарыхты тазалоо',
      resetFilters: 'Бардык каталогду көрсөтүү',
      tabs: {
        all: 'Баары',
        movie: 'Тасмалар',
        trailer: 'Трейлерлер',
        upcoming: 'Келечектегилер',
        saved: 'Тандалмалар',
        history: 'Тарых',
      },
    },
    card: {
      save: 'Тандалмаларга сактоо',
      removeSave: 'Тандалмалардан алуу',
      share: 'Видео шилтемеси менен бөлүшүү',
      copiedToast: 'Көчүрүлдү!',
      categories: {
        movie: 'Тасма',
        trailer: 'Трейлер',
        upcoming: 'Үзүндү',
      },
    },
    rating: {
      label: 'Көрүүчүлөрдүн баасы',
      yourRating: 'Сиздин бааңыз',
      noRatings: 'Азырынча баа жок',
      votesOne: 'баа',
      votesMany: 'баа',
      starAriaPrefix: 'Баа коюу:',
      savedToast: 'Бааңыз сакталды',
      savedLocalToast: 'Баа локалдуу сакталды (сактоо үчүн кириңиз)',
    },
    infoModal: {
      watch: 'Көрүү',
      next: 'Кийинки',
      close: 'Жабуу',
      director: 'Режиссёр',
      duration: 'Узактыгы',
      year: 'Жылы',
      releaseNote: 'Чыгарылыш',
      share: 'Бөлүшүү',
      save: 'Сактоо',
      saved: 'Тандалмада',
      remind: 'Эскертүү',
      reminded: 'Эскертилет',
      addToCalendar: 'Календарга (.ics)',
    },
    calendar: {
      title: 'Келечектеги чыгарылыштар календары',
      subtitle:
        'Жакынкы премьераларды көзөмөлдөп, эскертүүлөрдү күйгүзүңүз жана даталарды календарыңызга сактаңыз.',
      allDates: 'Бардык жакынкы даталар',
      selectedDayEmpty: 'Бул күнү премьера жок — бардык жакынкылар көрсөтүлүүдө.',
      notificationsBtn: 'Билдирүүлөр',
      remindMe: 'Эскертүү',
      reminded: 'Эскертилет',
      exportIcs: '.ics',
      googleCal: 'Google',
      countdownPrefix: 'Чыгуусуна',
      months: [
        'Үчтүн айы',
        'Бирдин айы',
        'Жалган куран',
        'Чын куран',
        'Бугу',
        'Кулжа',
        'Теке',
        'Баш оона',
        'Аяк оона',
        'Тогуздун айы',
        'Жетинин айы',
        'Бештин айы',
      ],
      weekdays: ['Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш', 'Жш'],
    },
    notifications: {
      title: 'Билдирүүлөр борбору',
      subtitle: 'Жаңы чыгарылыштар жана трейлерлер боюнча эскертүүлөрдү башкаруу.',
      pushTitle: 'Браузер билдирүүлөрү',
      pushGranted: 'Уруксат берилген — чыгарылыш убагында эскертүү аласыз.',
      pushDefault: 'Премьераны өткөрүп жибербөө үчүн билдирүүлөрдү күйгүзүңүз.',
      pushBlocked: 'Браузерде өчүрүлгөн — сайт ичиндеги эскертүүлөр иштейт.',
      pushUnsupported: 'Бул терезеде колдоолбойт — сайт ичиндеги эскертүүлөр иштейт.',
      enablePush: 'Билдирүүнү күйгүзүү',
      testPush: 'Тест билдирүү',
      testSentTitle: 'HayWey · Премьера жакында',
      testSentBody: 'Эскертүүлөр иштеп жатат! Жаңы чыгарылыштар тууралуу кабар аласыз.',
      activeReminders: 'Жазылган чыгарылыштарыңыз',
      noReminders: 'Календардан каалаган чыгарылышка «Эскертүү» баскычын басыңыз.',
      reminderEnabledToast: 'Чыгарылыш эскертүүсү күйгүзүлдү',
      reminderRemovedToast: 'Эскертүү өчүрүлдү',
      icsDownloadedToast: 'Окуя .ics календарына сакталды',
    },
    theater: {
      connecting: 'YouTube ойноткучу туташууда…',
      save: 'Сактоо',
      saved: 'Сакталды',
      dimLights: 'Жарыкты өчүрүү',
      lightsOn: 'Жарыкты жандыруу',
      fullscreen: 'Толук экран',
      exitFullscreen: 'Толук экрандан чыгуу',
      director: 'Режиссёр',
      upNext: 'Кийинки программада',
      prev: 'Мурунку',
      next: 'Кийинки',
      close: 'Көрүү терезесин жабуу',
    },
    addModal: {
      title: 'YouTube шилтемеси аркылуу видео кошуу',
      subtitle: 'Кадимки шилтемелер, youtu.be жана Shorts колдоого алынат.',
      urlLabel: 'YouTube шилтемеси',
      titleLabel: 'Аталышы',
      titlePlaceholder: 'Мисалы: 7-чыгарылыштын тизери',
      categoryLabel: 'Каталог бөлүмү',
      genreLabel: 'Жанры',
      durationLabel: 'Узактыгы',
      directorLabel: 'Режиссёр / Канал',
      releaseDateLabel: 'Чыгуу датасы (милдеттүү эмес)',
      descriptionLabel: 'Кыскача сүрөттөмө',
      descriptionPlaceholder:
        'Бул тасма же келечектеги чыгарылыштын үзүндүсү тууралуу...',
      autoFetching: 'YouTube маалыматтары жүктөлүүдө…',
      autoFilled: 'Аталышы жана канал YouTubeдан алынды',
      invalidUrlHint: 'Шилтеме таанылган жок — YouTube URL форматын текшериңиз.',
      errorInvalidUrl:
        'Шилтемени окуу мүмкүн болбоду. youtube.com/watch?v=... же youtu.be/... коюңуз',
      errorEmptyTitle: 'Тасманын, трейлердин же үзүндүнүн аталышын жазыңыз.',
      cancel: 'Жокко чыгаруу',
      submit: 'Залга кошуу',
    },
    profileModal: {
      title: 'Профиль жана жөндөөлөр',
      tabProfile: 'Профиль',
      tabSettings: 'Жөндөөлөр',
      tabDeploy: 'Supabase',
      signOut: 'Чыгуу',
      savedCount: 'Тандалмалар',
      signInDescription:
        'Тандалган тасмалар тизмесин шайкештештирүү жана келечектеги чыгарылыштарды белгилөө үчүн Google аккаунту аркылуу кириңиз.',
      continueGoogle: 'Google менен улантуу',
      continueAdminPreview: 'Администратор катары кирүү (алдын ала көрүү)',
      adminBadge: 'Администратор',
      openAdminPanel: 'Админ-панелди ачуу',
      signingInGoogle: 'Google терезеси ачылууда…',
      popupWaiting: 'Ачылган Google терезесинде кирүүнү аяктаңыз. Эгер браузер бөгөттөсө, төмөнкү шилтемени басыңыз:',
      openGoogleTab: 'Google кирүүсүн кол менен ачуу',
      redirectUrlLabel: 'Supabase Auth үчүн Redirect URL:',
      copyRedirectUrl: 'URL көчүрүү',
      welcomeToastPrefix: 'Сиз кирдиңиз:',
      supabaseConnected:
        'Supabase долбоору туташкан: Google кирүүсү жана каталог реалдуу убакытта жаңыланат.',
      supabasePreview:
        'VITE_SUPABASE_URL жана VITE_SUPABASE_ANON_KEY коюла элек — локалдуу алдын ала көрүү режими иштеп жатат.',
      themeHeading: 'Экран темасы',
      themeSubheading: 'Күндүзгү жарык же таза кара AMOLED темасын тандаңыз.',
      themeLight: 'Жарык',
      themeLightDesc: 'Жумшак күндүзгү фон',
      themeAmoled: 'AMOLED',
      themeAmoledDesc: 'Таза кара #000',
      languageHeading: 'Интерфейс тили',
      languageSubheading: 'Баракчаны жаңылабастан дароо которуу.',
      copySql: 'SQL көчүрүү',
      copiedSql: 'Көчүрүлдү',
      deployStep1Title: '1. GitHub Pages + Custom Domain:',
      deployStep1Body:
        'Supabase Redirect URLs тизмесине домениңизди кошуп, admin_users таблицасына өз emailиңизди киргизиңиз.',
      deployStep2Title: '2. Supabase таблицалары жана RLS:',
      deployStep2Body:
        'төмөнкү SQL-схеманы иштетиңиз — көрүүчүлөр каталогду окуй алат, ал эми администратор гана өзгөртө алат.',
    },
    admin: {
      buttonLabel: 'Админ-панель',
      title: 'Контентти башкаруу',
      subtitleSupabase: 'Supabase туташты · Өзгөртүүлөр бардык көрүүчүлөргө көрүнөт',
      subtitlePreview: 'Алдын ала көрүү · Жалпы жарыялоо үчүн Supabase туташтырыңыз',
      newVideoBtn: 'Видео чыгаруу',
      refreshBtn: 'Жаңылоо',
      statsTotal: 'Бардык видеолор',
      statsPublished: 'Жарыяланды',
      statsDrafts: 'Долбоорлор',
      statsFeatured: 'Hero ичинде',
      searchPlaceholder: 'Аталышы, режиссёр, YouTube ID боюнча издөө…',
      filterAll: 'Баары',
      filterDrafts: 'Долбоорлор',
      emptyTitle: 'Тизме бош',
      emptySubtitle: 'Чыпканы өзгөртүңүз же жаңы ролик кошуу үчүн «Видео чыгаруу» басыңыз.',
      statusPublished: 'Жарыяланды',
      statusDraft: 'Долбоор',
      heroPinned: 'Hero',
      pinHero: 'Heroго бекитүү',
      unpinHero: 'Heroдон алуу',
      publishAction: 'Жарыялоо',
      unpublishAction: 'Долбоорго',
      editAction: 'Өзгөртүү',
      deleteAction: 'Өчүрүү',
      confirmDelete: 'Ырастоо',
      cancelDelete: 'Жокко чыгаруу',
      formCreateTitle: 'Жаңы чыгарылыш',
      formEditTitle: 'Видеону түзөтүү',
      formBack: 'Тизмеге',
      urlLabel: 'YouTube шилтемеси же ID',
      titleLabel: 'Аталышы',
      subtitleLabel: 'Кошумча аталыш',
      subtitlePlaceholder: 'Мисалы: Аптанын 4K премьерасы',
      categoryLabel: 'Категория',
      statusLabel: 'Жарыялоо статусу',
      genreLabel: 'Жанры',
      yearLabel: 'Жылы',
      durationLabel: 'Узактыгы (ММ:СС)',
      directorLabel: 'Режиссёр / Канал',
      posterUrlLabel: 'Кошумча сүрөт (URL, милдеттүү эмес)',
      posterUrlPlaceholder: 'https://... (бош болсо YouTube сүрөтү алынат)',
      releaseDateLabel: 'Чыгуу датасы',
      releaseNoteLabel: 'Чыгарылыш эскертмеси',
      releaseNotePlaceholder: 'Мисалы: Чыгуусу 28-ноябрь',
      featuredCheckbox: 'Башкы Hero баннеринде көрсөтүү',
      descriptionLabel: 'Сүрөттөмө',
      saveChanges: 'Өзгөртүүнү сактоо',
      publishVideo: 'Каталогго чыгаруу',
      saving: 'Сакталууда…',
      savedToast: 'Видео сакталды',
      deletedToast: 'Видео өчүрүлдү',
      errorInvalidUrl: 'Туура YouTube шилтемесин же 11 белгилүү ID жазыңыз.',
      errorEmptyTitle: 'Видеонун аталышын жазыңыз.',
      errorInvalidPosterUrl: 'Сүрөт шилтемеси https://, http:// же / менен башталышы керек.',
      autoFillBtn: 'YouTubeдан',
      autoFetching: 'Жүктөлүүдө…',
      autoFilledToast: 'Видео маалыматтары YouTubeдан толтурулду',
    },
    footer: {
      tagline: 'HayWey · Тасмалар, трейлерлер жана жаңы үзүндүлөр',
      addLink: 'YouTube шилтемесин кошуу',
      settings: 'Тема жана тил',
      deployGuide: 'Supabase жана GitHub Pages жөндөөсү',
    },
    pwa: {
      installBtn: 'Тиркемени орнотуу',
      installShort: 'Орнотуу',
      installHeading: 'HayWey тиркемеси',
      installDesc: 'Тез ачуу үчүн HayWey сайтын телефонуңуздун же компьютериңиздин экранына орнотуңуз.',
      installedBadge: 'Түзмөккө орнотулду',
      iosBtn: 'iPhone / iPad экранына',
      iosTitle: 'iPhone / iPad орнотуу',
      iosStep1: '1. Safari браузериндеги «Бөлүшүү» баскычын басыңыз.',
      iosStep2: '2. Тизмеден «Башкы экранга кошуу» пунктун тандаңыз.',
      close: 'Жабуу',
      offlineNotice: 'Оффлайн режим',
    },
  },
  en: {
    brand: 'HayWey',
    nav: {
      home: 'Home',
      movies: 'Movies',
      trailers: 'Trailers',
      upcoming: 'Clips',
      signIn: 'Sign in with Google',
    },
    hero: {
      editorsPick: "Editor's Pick",
      watchNow: 'Watch Now',
      addByLink: 'Add via Link',
      director: 'Director',
      youtubeLaunch: 'Plays in theater via YouTube',
      highlightLabel: 'Featured Reel',
    },
    recent: {
      title: 'Recently Added',
      subtitle: 'The 3 latest films, trailers, or upcoming clips in your hall',
      scrollLeft: 'Scroll left',
      scrollRight: 'Scroll right',
      justAdded: 'New',
    },
    continueWatching: {
      title: 'Continue Watching',
      resume: 'Resume',
      watchedRecently: 'Recently opened in theater',
    },
    recommended: {
      title: 'Recommended for you',
      subtitlePrefix: 'Similar genres from your watchlist',
      emptyTitle: 'No recommendations yet',
      emptySubtitle:
        'Save a movie, trailer, or clip to your watchlist to discover similar genres.',
    },
    catalog: {
      title: 'Screening Catalog',
      subtitle:
        'Short films, fresh trailers, and exclusive upcoming episode clips powered by YouTube.',
      searchPlaceholder: 'Search films and clips…',
      addLinkButton: 'Paste YouTube Link',
      allGenres: 'All genres',
      sortLabel: 'Sort by',
      sortNewest: 'Newest first',
      sortOldest: 'Oldest first',
      sortHighestRated: 'Highest rated',
      sortShortest: 'Shortest first',
      loadErrorTitle: 'Could not load the catalog',
      loadErrorSubtitle: 'Check your connection and try again.',
      cachedCatalogNotice:
        'Showing the saved catalog. Updates could not be loaded.',
      retryButton: 'Retry',
      emptyTitle: 'Nothing found',
      emptySubtitle:
        'Try another search query or add a new video directly from a YouTube URL.',
      emptyHistorySubtitle:
        'Open any movie, trailer, or clip in the theater — your last 10 watched videos will appear here.',
      emptySearchTitle: 'No matches for this search',
      emptySearchSubtitle:
        'Check the spelling or try another title, genre or director.',
      emptySavedTitle: 'Your watchlist is empty',
      emptySavedSubtitle:
        'Use the bookmark button on any movie card to save it here.',
      clearHistory: 'Clear history',
      resetFilters: 'Show full catalog',
      tabs: {
        all: 'All',
        movie: 'Movies',
        trailer: 'Trailers',
        upcoming: 'Upcoming Clips',
        saved: 'Watchlist',
        history: 'History',
      },
    },
    card: {
      save: 'Save to watchlist',
      removeSave: 'Remove from watchlist',
      share: 'Share video link',
      copiedToast: 'Copied!',
      categories: {
        movie: 'Movie',
        trailer: 'Trailer',
        upcoming: 'Clip',
      },
    },
    rating: {
      label: 'Audience rating',
      yourRating: 'Your rating',
      noRatings: 'No ratings yet',
      votesOne: 'rating',
      votesMany: 'ratings',
      starAriaPrefix: 'Rate',
      savedToast: 'Rating saved',
      savedLocalToast: 'Saved locally (sign in to sync)',
    },
    infoModal: {
      watch: 'Watch',
      next: 'Next',
      close: 'Close',
      director: 'Director',
      duration: 'Duration',
      year: 'Year',
      releaseNote: 'Release',
      share: 'Share',
      save: 'Watchlist',
      saved: 'Saved',
      remind: 'Remind me',
      reminded: 'Reminded',
      addToCalendar: 'Calendar (.ics)',
    },
    calendar: {
      title: 'Upcoming Release Calendar',
      subtitle:
        'Track upcoming episodes and premieres, set reminders, and export dates straight to your calendar.',
      allDates: 'All upcoming dates',
      selectedDayEmpty: 'No releases on this day — showing all upcoming premieres.',
      notificationsBtn: 'Notifications',
      remindMe: 'Remind me',
      reminded: 'Reminded',
      exportIcs: '.ics',
      googleCal: 'Google',
      countdownPrefix: 'Drops in',
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
      weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    },
    notifications: {
      title: 'Notification Center',
      subtitle: 'Manage your release alerts for upcoming episodes and trailers.',
      pushTitle: 'Browser Push Alerts',
      pushGranted: 'Enabled — your browser will notify you when an episode drops.',
      pushDefault: 'Enable browser notifications so you never miss a premiere.',
      pushBlocked: 'Blocked in browser settings — in-app reminders remain active.',
      pushUnsupported: 'Unavailable in embedded frame — in-app reminders remain active.',
      enablePush: 'Enable Notifications',
      testPush: 'Send Test Alert',
      testSentTitle: 'HayWey · Premiere Alert',
      testSentBody: 'Notifications are active! You will be alerted for upcoming drops.',
      activeReminders: 'Subscribed Releases',
      noReminders: 'Click "Remind me" on any upcoming item in the calendar.',
      reminderEnabledToast: 'Release reminder enabled',
      reminderRemovedToast: 'Reminder removed',
      icsDownloadedToast: 'Saved event to .ics calendar',
    },
    theater: {
      connecting: 'Connecting YouTube player…',
      save: 'Save',
      saved: 'Saved',
      dimLights: 'Dim lights',
      lightsOn: 'Lights on',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit fullscreen',
      director: 'Director',
      upNext: 'Up Next',
      prev: 'Previous',
      next: 'Next',
      close: 'Close theater',
    },
    addModal: {
      title: 'Add Video from YouTube URL',
      subtitle: 'Supports standard links, youtu.be, and Shorts.',
      urlLabel: 'YouTube URL',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. Episode 07 Teaser',
      categoryLabel: 'Section',
      genreLabel: 'Genre',
      durationLabel: 'Duration',
      directorLabel: 'Director / Channel',
      releaseDateLabel: 'Release date (optional)',
      descriptionLabel: 'Short description',
      descriptionPlaceholder:
        'What is this film or upcoming episode scene about...',
      autoFetching: 'Fetching title and channel from YouTube…',
      autoFilled: 'Title and channel auto-filled from YouTube',
      invalidUrlHint: 'Unrecognized link — check your YouTube URL format.',
      errorInvalidUrl:
        'Could not parse URL. Paste youtube.com/watch?v=... or youtu.be/...',
      errorEmptyTitle: 'Enter a title for the movie, trailer, or clip.',
      cancel: 'Cancel',
      submit: 'Add to Hall',
    },
    profileModal: {
      title: 'Profile & Settings',
      tabProfile: 'Profile',
      tabSettings: 'Settings',
      tabDeploy: 'Supabase',
      signOut: 'Sign out',
      savedCount: 'Watchlist',
      signInDescription:
        'Sign in with Google to sync your watchlist and bookmark upcoming episode clips across devices.',
      continueGoogle: 'Continue with Google',
      continueAdminPreview: 'Sign in as Admin (Preview)',
      adminBadge: 'Administrator',
      openAdminPanel: 'Open Admin Studio',
      signingInGoogle: 'Opening Google Sign-In…',
      popupWaiting: 'Finish signing in inside the Google window. If your browser blocked the popup, use the link below:',
      openGoogleTab: 'Open Google Sign-In manually',
      redirectUrlLabel: 'Redirect URL for Supabase Auth:',
      copyRedirectUrl: 'Copy URL',
      welcomeToastPrefix: 'Signed in as',
      supabaseConnected:
        'Supabase is connected: Google OAuth and the global catalog stay synced in real time.',
      supabasePreview:
        'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not set yet — running local preview mode.',
      themeHeading: 'Appearance',
      themeSubheading: 'Switch between daylight Light mode and pure black AMOLED.',
      themeLight: 'Light',
      themeLightDesc: 'Crisp daylight paper',
      themeAmoled: 'AMOLED',
      themeAmoledDesc: 'True black #000',
      languageHeading: 'Interface Language',
      languageSubheading: 'Instant switching without reloading.',
      copySql: 'Copy SQL',
      copiedSql: 'Copied',
      deployStep1Title: '1. GitHub Pages + Custom Domain:',
      deployStep1Body:
        'allowlist your domain in Supabase Redirect URLs and insert your email into public.admin_users.',
      deployStep2Title: '2. Supabase Tables, Admin & RLS:',
      deployStep2Body:
        'run this SQL in Supabase SQL Editor — visitors can read published videos while only admins can publish, edit, or delete.',
    },
    admin: {
      buttonLabel: 'Admin Studio',
      title: 'Catalog Management',
      subtitleSupabase: 'Connected to Supabase · Changes go live for all viewers',
      subtitlePreview: 'Local preview · Connect Supabase env vars to publish globally',
      newVideoBtn: 'Release Video',
      refreshBtn: 'Refresh',
      statsTotal: 'Total Videos',
      statsPublished: 'Published',
      statsDrafts: 'Drafts',
      statsFeatured: 'In Hero',
      searchPlaceholder: 'Search by title, director, YouTube ID…',
      filterAll: 'All',
      filterDrafts: 'Drafts',
      emptyTitle: 'No items match',
      emptySubtitle: 'Adjust filters or click "Release Video" to publish your first entry.',
      statusPublished: 'Published',
      statusDraft: 'Draft',
      heroPinned: 'Hero',
      pinHero: 'Pin to Hero',
      unpinHero: 'Unpin from Hero',
      publishAction: 'Publish',
      unpublishAction: 'Move to draft',
      editAction: 'Edit',
      deleteAction: 'Delete',
      confirmDelete: 'Confirm',
      cancelDelete: 'Cancel',
      formCreateTitle: 'New Release',
      formEditTitle: 'Edit Video',
      formBack: 'Back to list',
      urlLabel: 'YouTube URL or 11-char Video ID',
      titleLabel: 'Title',
      subtitleLabel: 'Subtitle (optional Hero kicker)',
      subtitlePlaceholder: 'e.g. Premiere of the Week in 4K',
      categoryLabel: 'Category',
      statusLabel: 'Publish Status',
      genreLabel: 'Genre',
      yearLabel: 'Year',
      durationLabel: 'Duration (MM:SS)',
      directorLabel: 'Director / Channel',
      posterUrlLabel: 'Custom Poster URL (optional)',
      posterUrlPlaceholder: 'https://... (defaults to YouTube thumbnail)',
      releaseDateLabel: 'Release Date & Time',
      releaseNoteLabel: 'Release Note',
      releaseNotePlaceholder: 'e.g. Drops Nov 28',
      featuredCheckbox: 'Feature in main Hero Spotlight at top of site',
      descriptionLabel: 'Description',
      saveChanges: 'Save Changes',
      publishVideo: 'Publish to Catalog',
      saving: 'Saving…',
      savedToast: 'Video saved to catalog',
      deletedToast: 'Video deleted',
      errorInvalidUrl: 'Enter a valid YouTube link or 11-character video ID.',
      errorEmptyTitle: 'Enter a title for this video.',
      errorInvalidPosterUrl: 'Poster URL must start with https://, http://, or /.',
      autoFillBtn: 'Auto-fill',
      autoFetching: 'Fetching…',
      autoFilledToast: 'Fetched video details from YouTube',
    },
    footer: {
      tagline: 'HayWey · Movies, Trailers & Upcoming Clips',
      addLink: 'Add YouTube Link',
      settings: 'Theme & Language',
      deployGuide: 'Supabase & GitHub Pages Setup',
    },
    pwa: {
      installBtn: 'Install App',
      installShort: 'Install',
      installHeading: 'HayWey App',
      installDesc: 'Install HayWey to your home screen for instant, full-screen cinema playback.',
      installedBadge: 'Installed on this device',
      iosBtn: 'Add to iPhone / iPad',
      iosTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in the Safari toolbar.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      close: 'Close',
      offlineNotice: 'Offline mode',
    },
  },
};
