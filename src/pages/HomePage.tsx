import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useAuth } from '../context/AuthContext';
import Home from '../components/homeComp';
import Post from '../components/post';
import Sessions from '../components/Sessions';
import { Routes, Route } from "react-router-dom";
import AuthContent from '../context/AuthContentProps';
import CommentsThread from '../components/commentsThread';
import { Link } from "react-router-dom";


type SidebarSectionProps = {
  title: string;
  items: React.ReactNode[];
  defaultVisible?: number;
};

const SidebarSection = ({ title, items, defaultVisible = 2 }: SidebarSectionProps) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex justify-between items-center p-3 bg-amber-50 rounded-lg shadow cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="font-semibold text-gray-700">{title}</span>
        <span className="text-amber-500">{expanded ? "▲" : "▼"}</span>
      </div>
      <div className="flex flex-col pl-4 gap-1">
        {(expanded ? items : items.slice(0, defaultVisible)).map((item, idx) => (
          <div key={idx} className="p-2 hover:bg-gray-100 rounded cursor-pointer">
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};

const SidebarProfile = () => {
  const { user, logout } = useAuth();
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex items-center justify-between p-4 bg-amber-50 rounded-lg shadow cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <img
            src={
              user
                ? "https://i.pravatar.cc/40"
                : "https://i.pravatar.cc/40?u=guest"
            }
            alt="avatar"
            className="w-10 h-10 rounded-full"
          />
          <span className="font-semibold text-gray-700">
            {user ? user.email : "Nie zalogowany"}
          </span>
        </div>
        <span className="text-amber-500">{expanded ? "▲" : "▼"}</span>
      </div>
      {expanded && (
        <div className="flex flex-col gap-1 pl-4">
          {user ? (
            <>
              <button
                onClick={() => alert("Moje wpisy")}
                className="p-2 text-left hover:bg-gray-100 rounded"
              >
                Moje wpisy
              </button>
              <button
                onClick={() => alert("Ustawienia")}
                className="p-2 text-left hover:bg-gray-100 rounded"
              >
                Ustawienia
              </button>
              <button
                onClick={logout}
                className="p-2 text-left hover:bg-gray-100 rounded"
              >
                Wyloguj się
              </button>
            </>
          ) : (
            <button
              onClick={() => alert("Zaloguj się")}
              className="p-2 text-left hover:bg-gray-100 rounded"
            >
              Zaloguj się
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default function HomePage() {
  const carouselImages = [
    { src: "https://picsum.photos/800/300?random=4", caption: "Profesjonalne sesje tarota" },
    { src: "https://picsum.photos/800/300?random=5", caption: "Prowadzone medytacje i praca z energią" },
    { src: "https://picsum.photos/800/300?random=6", caption: "Warsztaty rozwoju duchowego" },
  ];

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile, sidebarOpen]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white flex flex-col gap-10">
      {/* Pasek dynamicznych zdjęć */}
      <div className="w-full overflow-hidden relative h-60 bg-gray-50 border-b border-gray-200">
        <motion.div
          className="flex absolute"
          animate={{ x: [0, -800] }}
          transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
        >
          {[...carouselImages, ...carouselImages].map((img, idx) => (
            <motion.div
              key={idx}
              className="relative min-w-[800px] h-60 overflow-hidden"
              initial={{ opacity: 0.8, scale: 1 }}
              animate={{ opacity: 1, scale: 1.05 }}
              transition={{ duration: 3, repeat: Infinity, repeatType: "mirror" }}
            >
              <img src={img.src} alt={img.caption} className="w-full h-full object-cover" />
              <div className="absolute top-0 left-[-75%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent transform skew-x-[-20deg] animate-shine" />
              <div className="absolute bottom-0 left-0 w-full bg-white/60 text-center py-2 text-amber-600 font-semibold">
                {img.caption}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Przyciskowa sekcja */}
      <div className="flex justify-center gap-4 flex-wrap px-6">
        {['Tarot', 'Numerologia', 'Matryca Losu', 'Reiki', 'Uzdrawianie'].map((btn, idx) => (
          <button key={idx} className="px-4 py-2 bg-amber-100 text-amber-700 rounded-xl shadow hover:bg-amber-200 transition-all">
            {btn}
          </button>
        ))}
      </div>
      
      {/* Główny content + boczne panele */}
      <div className="flex flex-col md:flex-row relative">
        
        {/* Lewy panel boczny - Zmiana: Ukryty na md, widoczny tylko na lg */}
        <div className="hidden lg:flex flex-col gap-6 lg:w-64 p-6 bg-white border-r border-amber-100 shadow-2xl z-20">
          <SidebarSection
            title="Szybkie Linki"
            items={[
              <Link to="/" key="home">Strona Główna</Link>,
              <Link to="/about" key="about">O Mnie</Link>,
              <Link to="/contact" key="contact">Kontakt</Link>,
            ]}
          />
          <SidebarSection
            title="Popularne kategorie"
            items={["Tarot", "Astrologia", "Medytacja"]}
          />
        </div>

        {/* Środkowy content */}
        <div className="flex-1 flex flex-col gap-10 z-10 px-6">
          <Routes>
            <Route path="*" element={<Home />} />
            <Route path="about" element={<Post />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="contact" element={<CommentsThread initialComments={[]} onReply={function (commentId: string, authorName: string): void {
              throw new Error("Function not implemented.");
            } } onEdit={function (commentId: string, initialText: string): void {
              throw new Error("Function not implemented.");
            } } />} /> 
            <Route path="*" element={<div>Wybierz sekcję z menu</div>} />
          </Routes>
        </div>

        {/* Prawy panel boczny - Warunkowe renderowanie - Zmiana: Ukryty na mobilnym, widoczny na md i lg */}
        {isMobile ? (
          <motion.div
            ref={sidebarRef}
            initial={{ x: '100%' }}
            animate={{ x: sidebarOpen ? 0 : '100%' }}
            transition={{ type: 'spring', stiffness: 120 }}
            className="fixed right-0 top-0 h-full w-72 bg-white border-l border-amber-100 shadow-2xl p-6 flex flex-col gap-6 z-20 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold text-lg">Menu</span>
              <button onClick={() => setSidebarOpen(false)} className="text-gray-500 hover:text-gray-700">&times;</button>
            </div>
            <SidebarProfile />
            <SidebarSection
              title="Wpisy z DDD"
              items={[
                "Wpis 1",
                "Wpis 2",
                <AuthContent
                  fallback={<span key="fallback">Zaloguj się, aby zobaczyć wszystko.</span>}
                  key="auth-items"
                >
                  <>
                    <p>Wpis 3</p>
                    <p>Wpis 4</p>
                    <p>Wpis 5</p>
                  </>
                </AuthContent>,
              ]}
            />
            <SidebarSection
              title="Mini Kalendarz"
              items={["Kalendarz 1", "Kalendarz 2", "Kalendarz 3", "Kalendarz 4", "Kalendarz 5"]}
            />
            <SidebarSection
              title="Inne informacje"
              items={["Info 1", "Info 2", "Info 3", "Info 4", "Info 5"]}
            />
          </motion.div>
        ) : (
          <div className="flex flex-col gap-6 w-1/3 md:w-1/4 lg:w-64 p-6 bg-white border-l border-amber-100 shadow-2xl z-20">
            <SidebarProfile />
            <SidebarSection
              title="Wpisy z DDD"
              items={[
                "Wpis 1",
                "Wpis 2",
                <AuthContent
                  fallback={<span key="fallback">Zaloguj się, aby zobaczyć wszystko.</span>}
                  key="auth-items"
                >
                  <>
                    <p>Wpis 3</p>
                    <p>Wpis 4</p>
                    <p>Wpis 5</p>
                  </>
                </AuthContent>,
              ]}
            />
            <SidebarSection
              title="Mini Kalendarz"
              items={["Kalendarz 1", "Kalendarz 2", "Kalendarz 3", "Kalendarz 4", "Kalendarz 5"]}
            />
            <SidebarSection
              title="Inne informacje"
              items={["Info 1", "Info 2", "Info 3", "Info 4", "Info 5"]}
            />
          </div>
        )}

        {/* Przycisk Toggle dla urządzeń mobilnych */}
        {isMobile && (
          <div
            className={`fixed bottom-4 z-30 transition-all duration-300 ${
              sidebarOpen ? 'right-[250px]' : 'right-4'
            }`}
          >
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-full shadow-xl hover:bg-amber-600 transition"
            >
              {sidebarOpen ? (
                <span>&times;</span>
              ) : (
                <>
                  <span>Otwórz menu</span>
                  <span>➤</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}