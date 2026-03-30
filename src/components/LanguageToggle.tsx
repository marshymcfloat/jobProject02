import { useTranslation } from 'react-i18next';

const LanguageToggle = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language;

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => i18n.changeLanguage('no')}
        className={`w-5 h-5 rounded-full overflow-hidden transition-opacity duration-200 ${currentLang === 'no' ? 'opacity-100' : 'opacity-50'}`}
        aria-label="Norsk"
      >
        <img src="/flags/no.svg" alt="NO" className="w-full h-full object-cover" loading="lazy" />
      </button>
      <button
        onClick={() => i18n.changeLanguage('en')}
        className={`w-5 h-5 rounded-full overflow-hidden transition-opacity duration-200 ${currentLang === 'en' ? 'opacity-100' : 'opacity-50'}`}
        aria-label="English"
      >
        <img src="/flags/en.svg" alt="EN" className="w-full h-full object-cover" loading="lazy" />
      </button>
    </div>
  );
};

export default LanguageToggle;
