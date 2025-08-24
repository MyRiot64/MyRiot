import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bars3Icon, XMarkIcon, UserIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from "react-i18next";
import { BellIcon } from '@heroicons/react/24/outline';
import ReactCountryFlag from "react-country-flag";
import men from "../assets/men.jpg";
import women from "../assets/women.jpg";

export function Header() {
  const { user, logout } = useAuth();



  
  const [openNav, setOpenNav] = useState(false);
  const [openUserPanel, setOpenUserPanel] = useState(false);
  const [openSearchMobile, setOpenSearchMobile] = useState(false);
  const { t, i18n } = useTranslation();
  const languages = [
  { code: 'pl', label: 'PL', flag: <ReactCountryFlag countryCode="PL" svg style={{ width: '1.5em', height: '1.5em' }} /> },
  { code: 'en', label: 'EN', flag: <ReactCountryFlag countryCode="GB" svg style={{ width: '1.5em', height: '1.5em' }} /> },
  { code: 'de', label: 'DE', flag: <ReactCountryFlag countryCode="DE" svg style={{ width: '1.5em', height: '1.5em' }} /> }
];

const [openLangMenu, setOpenLangMenu] = useState(false);

const langMenuRefDesktop = useRef<HTMLDivElement>(null);


const changeLanguage = (lng: string) => {
  i18n.changeLanguage(lng);
  setOpenLangMenu(false);
};

  // Poprawione typowanie refów
  const navRef = useRef<HTMLDivElement>(null);
  const userPanelRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLDivElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

   const fallbackMale = (men);
   const fallbackFemale = (women);



  // Zamknięcie paneli przy zmianie rozmiaru
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 960) {
        setOpenNav(false);
        setOpenUserPanel(false);
        setOpenSearchMobile(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Kliknięcie poza element zamyka panele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Używamy "instanceof" do sprawdzenia, czy target jest elementem,
      // a następnie rzutujemy na HTMLElement, aby użyć closest()
      const targetElement = event.target instanceof HTMLElement ? event.target : null;
      if (langMenuRefDesktop.current && !langMenuRefDesktop.current.contains(event.target as Node)) {
        setOpenLangMenu(false);
      }
      
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenNav(false);
      }

      if (
        userPanelRef.current &&
        !userPanelRef.current.contains(event.target as Node) &&
        targetElement && !targetElement.closest('button[onClick*="setOpenUserPanel"]')
      ) {
        setOpenUserPanel(false);
      }

      if (
        searchPanelRef.current &&
        !searchPanelRef.current.contains(event.target as Node) &&
        searchButtonRef.current &&
        !searchButtonRef.current.contains(event.target as Node)
      ) {
        setOpenSearchMobile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openNav, openUserPanel, openSearchMobile]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setOpenUserPanel(false);
  };

  

  const navList = (
    <ul className="flex flex-col gap-2 text-gray-800 lg:flex-row lg:items-center lg:gap-6">
      {[
        { to: '/', label: t("home") },
        { to: '/about', label: t("about") },
        { to: '/contact', label: t("contact") }
      ].map((item) => (
        <li key={item.to} className="capitalize">
          <Link
            to={item.to}
            className="flex items-center gap-1 p-2 font-semibold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            onClick={() => setOpenNav(false)}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );

  const [imgSrc, setImgSrc] = useState<string>(
      user?.avatar || (user?.gender === "women" ? fallbackFemale : fallbackMale));

      // Aktualizacja jeśli user.avatar zmieni się po zalogowaniu
  useEffect(() => {
    setImgSrc(user?.avatar || (user?.gender === "women" ? fallbackFemale : fallbackMale));
  }, [user]);
  
  const userPanelContent = (
    
    <div className="flex flex-col p-8 gap-4 bg-white/90">
      {user && (
        <div className="flex items-center bg-white/90 gap-4 border-b border-gray-200 pb-4">
          <img
            src={imgSrc}
              alt="profil"
              className="h-16 w-16 rounded-full object-cover shadow-lg"
              onError={() =>
                setImgSrc(
                  user?.gender === "women" ? fallbackFemale : fallbackMale
                )
              }
          />
          <div>
            <p className="text-xl bg-white/90 font-bold text-gray-800">
              Witaj, {user.email || user.username}! 👋
            </p>

            <p className="text-sm bg-white/90 text-gray-500">Zobacz swój profil</p>
            <p className="text-sm bg-white/90 text-gray-700">Saldo : 300 pkt</p>
          </div>
        </div>
      )}
      <Link
        to="/profile"
        className="flex items-center bg-white/90 gap-2 p-3 text-gray-800 font-semibold hover:bg-gray-100 rounded-lg transition-colors duration-200"
        onClick={() => setOpenUserPanel(false)}
      >
        <UserIcon className="h-5 w-5" />
        Mój profil
      </Link>
      <Link
        to="/settings"
        className="flex items-center bg-white/90 gap-8 p-3 text-gray-800 font-semibold hover:bg-gray-100 rounded-lg transition-colors duration-200"
        onClick={() => setOpenUserPanel(false)}
      >
        ⚙ Portfel
  
      </Link>
      <Link
        to="/portfel"
        className="flex items-center bg-white/90 gap-2 p-3 text-gray-800 font-semibold hover:bg-gray-100 rounded-lg transition-colors duration-200"
        onClick={() => setOpenUserPanel(false)}
      >
        ⚙ Ustawienia
        
      </Link>
      <Link
        to="/settings"
        className="flex items-center bg-white/90 gap-2 p-3 text-gray-800 font-semibold hover:bg-gray-100 rounded-lg transition-colors duration-200"
        onClick={() => setOpenUserPanel(false)}
      >
        ⚙ Ustawienia
      </Link>
      <button
        onClick={handleLogout}
        className="flex items-center bg-white/90 gap-2 p-3 text-left text-red-500 font-semibold hover:bg-gray-100 rounded-lg transition-colors duration-200"
      >
        ⎋ Wyloguj się
      </button>
    </div>
  );

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md shadow-md p-4">
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo + search (mobile) */}
        <div className="flex items-center gap-2">
          <Link to="/">
            <div className="text-xl font-bold text-blue-600">PROJEKT</div>
          </Link>
          {user && (
            <div className="lg:hidden" ref={searchButtonRef}>
              <button
                onClick={() => setOpenSearchMobile(!openSearchMobile)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-800 transition-colors duration-200"
              >
                <MagnifyingGlassIcon className="h-6 w-6" />
              </button>
            </div>
          )}
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex lg:items-center lg:gap-6">
          {navList}
          <div className="flex items-center space-x-4" ref={langMenuRefDesktop}>
            {/* Język */}
            <div className="relative">
              <button
                onClick={() => setOpenLangMenu(!openLangMenu)}
                className="px-3 py-1 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors duration-200"
              >
                🌐 {i18n.language.toUpperCase()}
              </button>

              {openLangMenu && (
                <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-100 transition-colors duration-200"
                    >
                      <span>{lang.flag}</span> {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Powiadomienia */}
            <button className="relative p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
              <BellIcon className="h-6 w-6 text-gray-700" />
              {/* Liczba powiadomień */}
              <span className="absolute top-0 right-0 inline-flex items-center justify-center h-4 w-4 text-xs font-bold text-white bg-red-500 rounded-full">
                3
              </span>
            </button>
          </div>
          {user ? (
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="search"
                  placeholder="Szukaj..."
                  className="pr-10 pl-4 py-2 border border-gray-300 rounded-full bg-gray-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-64"
                />
                <button className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-blue-500">
                  <MagnifyingGlassIcon className="h-5 w-5" />
                </button>
                
              </div>
            </div>
          ) : (

            


            <div className="flex items-center gap-2">
              <div className="flex items-center space-x-4" ref={langMenuRefDesktop}>
                  {/* Język */}
                  <div className="relative">
                    <button
                      onClick={() => setOpenLangMenu(!openLangMenu)}
                      className="px-3 py-1 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors duration-200"
                    >
                      🌐 {i18n.language.toUpperCase()}
                    </button>

                    {openLangMenu && (
                      <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                        {languages.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => changeLanguage(lang.code)}
                            className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-100 transition-colors duration-200"
                          >
                            <span>{lang.flag}</span> {lang.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Powiadomienia */}
                  <button className="relative p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
                    <BellIcon className="h-6 w-6 text-gray-700" />
                    {/* Liczba powiadomień */}
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center h-4 w-4 text-xs font-bold text-white bg-red-500 rounded-full">
                      3
                    </span>
                  </button>
                </div>
              <Link to="/login">
                <button className="px-4 py-2 text-blue-600 font-bold hover:text-blue-800 transition-colors duration-200">
                  Zaloguj się
                </button>
              </Link>
              <Link to="/register">
                <button className="px-4 py-2 bg-blue-500 text-white rounded-full font-bold hover:bg-blue-600 transition-colors duration-200">
                  Zarejestruj się
                </button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex items-center space-x-4" ref={langMenuRefDesktop}>
              {/* Język */}
              <div className="relative">
                <button
                  onClick={() => setOpenLangMenu(!openLangMenu)}
                  className="px-3 py-1 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors duration-200"
                >
                  🌐 {i18n.language.toUpperCase()}
                </button>

                {openLangMenu && (
                  <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-100 transition-colors duration-200"
                      >
                        <span>{lang.flag}</span> {lang.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Powiadomienia */}
              <button className="relative p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
                <BellIcon className="h-6 w-6 text-gray-700" />
                {/* Liczba powiadomień */}
                <span className="absolute top-0 right-0 inline-flex items-center justify-center h-4 w-4 text-xs font-bold text-white bg-red-500 rounded-full">
                  3
                </span>
              </button>
            </div>
          {user ? (
            <div className="relative">
              <button onClick={() => setOpenUserPanel(!openUserPanel)}>
                  <img
                    src="http://localhost:3000/uploads/2/profile/avatar.jpg"
                    alt="profil"
                    className="h-10 w-10 rounded-full object-cover"
                    onError={() =>
                      setImgSrc(user?.gender === "women" ? fallbackFemale : fallbackMale)
                    }
                  />
                </button>
            </div>
          ) : (
            <Link to="/login">
              <button className="p-2 rounded-full hover:bg-gray-100 text-gray-800 transition-colors duration-200">
                <UserIcon className="h-6 w-6" />
              </button>
            </Link>
          )}
          <button
            className="p-2 rounded-full hover:bg-gray-100 text-gray-800 transition-colors duration-200"
            onClick={() => setOpenNav(!openNav)}
          >
            {openNav ? (
              <XMarkIcon strokeWidth={2} className="h-6 w-6" />
            ) : (
              <Bars3Icon strokeWidth={2} className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobilne menu jako overlay */}
      {openNav && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setOpenNav(false)}></div>
          <div
            ref={navRef}
            className="fixed top-0 left-0 w-full mt-16 p-4 bg-white/80 backdrop-blur-md shadow-lg z-50 lg:hidden animate-slideDown"
          >
            {navList}
            {user && (
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-red-500 font-semibold hover:text-red-700 transition-colors duration-200 mt-4"
              >
                Wyloguj się
              </button>
            )}
            {!user && (
              <div className="flex flex-col gap-2 mt-4">
                <Link to="/login">
                  <button className="w-full px-4 py-2 text-blue-600 font-bold hover:text-blue-800 transition-colors duration-200">
                    Zaloguj się
                  </button>
                </Link>
                <Link to="/register">
                  <button className="w-full px-4 py-2 bg-blue-500 text-white rounded-full font-bold hover:bg-blue-600 transition-colors duration-200">
                    Zarejestruj się
                  </button>
                </Link>
              </div>
            )}
          </div>
        </>
      )}

      {/* Mobile Search */}
      {openSearchMobile && (
        <div
          className="lg:hidden mt-4 bg-white/70 backdrop-blur-md p-4 shadow-md rounded-b-lg"
          ref={searchPanelRef}
        >
          <input
            type="search"
            placeholder="Szukaj..."
            className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-full bg-gray-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Mobile User Panel */}
      <div
        ref={userPanelRef}
        className={`fixed top-0 left-0 h-full w-2/3 bg-white/95 shadow-xl z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          openUserPanel ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="text-xl font-bold text-gray-800">Menu użytkownika</div>
          <button onClick={() => setOpenUserPanel(false)}>
            <XMarkIcon className="h-6 w-6 text-gray-500 hover:text-gray-800 transition-colors" />
          </button>
        </div>
        {userPanelContent}
      </div>

      {/* Overlay dla panelu użytkownika */}
      {openUserPanel && (
        <div
          className="fixed top-0 left-0 w-full h-full bg-black/30 z-40 lg:hidden"
          onClick={() => setOpenUserPanel(false)}
        ></div>
      )}
    </nav>
  );
}

export default Header;