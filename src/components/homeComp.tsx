import { motion } from "framer-motion";
import { useState } from "react";

export default function Home() {
  const [sections] = useState([
    {
      title: "Kim jestem",
      content:
        "Jestem pasjonatem ezoteryki, duchowości i pracy z energiami. Od lat pomagam ludziom odnajdywać wewnętrzną harmonię i odkrywać ich prawdziwy potencjał.",
      image: "https://picsum.photos/600/400?random=1",
      link: "#kim-jestem",
    },
    {
      title: "Moja misja",
      content:
        "Moim celem jest dzielenie się wiedzą i doświadczeniem, aby każdy mógł poczuć spokój, radość i połączenie z wyższymi energiami.",
      image: "https://picsum.photos/600/400?random=2",
      link: "#moja-misja",
    },
    {
      title: "Co oferuję",
      content:
        "Prowadzę sesje tarota, medytacje prowadzone oraz warsztaty energetyczne. Tworzę również indywidualne rytuały dopasowane do Twoich potrzeb.",
      image: "https://picsum.photos/600/400?random=3",
      link: "#co-oferuje",
    },
  ]);

  return (
    <div className="flex flex-col gap-10 z-10">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-6xl mx-auto"
      >
        <h1 className="text-4xl md:text-6xl font-extrabold text-amber-500 mb-4">
          Moje Ezoteryczne Portfolio
        </h1>
        <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
          Witaj w moim świecie pełnym światła, harmonii i duchowego rozwoju. Odkryj moją historię, pasję i ofertę.
        </p>
      </motion.section>

      {/* Lista Sekcji */}
      <section className="grid gap-8 grid-cols-2">
        {sections.map((sec, idx) => (
          <motion.a
            key={idx}
            href={sec.link}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex flex-col gap-3 bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all"
          >
            <img src={sec.image} alt={sec.title} className="w-full h-40 object-cover" />
            <div className="p-4 flex flex-col gap-2">
              <h3 className="text-xl font-semibold text-amber-500">{sec.title}</h3>
              <p className="text-gray-600 text-sm">{sec.content}</p>
            </div>
          </motion.a>
        ))}
      </section>
    </div>
  );
}
