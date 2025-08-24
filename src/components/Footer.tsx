import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white p-6 mt-12">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Kolumna 1: O firmie */}
        <div>
          <h4 className="text-lg font-bold mb-4">O nas</h4>
          <p className="text-gray-400 text-sm">
            Jesteśmy platformą społecznościową, która łączy ludzi z całego świata. Dziel się swoimi
            myślami, zdjęciami i doświadczeniami.
          </p>
        </div>

        {/* Kolumna 2: Szybkie linki */}
        <div>
          <h4 className="text-lg font-bold mb-4">Linki</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/" className="text-gray-400 hover:text-white transition-colors duration-200">
                Strona Główna
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-gray-400 hover:text-white transition-colors duration-200">
                O mnie
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-gray-400 hover:text-white transition-colors duration-200">
                Kontakt
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors duration-200">
                Polityka prywatności
              </Link>
            </li>
          </ul>
        </div>

        {/* Kolumna 3: Kontakt */}
        <div>
          <h4 className="text-lg font-bold mb-4">Kontakt</h4>
          <p className="text-gray-400 text-sm">
            Email: kontakt@projekt.pl
            <br />
            Telefon: +48 123 456 789
          </p>
          <div className="flex space-x-4 mt-4">
            {/* Tutaj możesz dodać ikony mediów społecznościowych, np. z Heroicons */}
          </div>
        </div>
      </div>
      <div className="text-center text-sm text-gray-500 border-t border-gray-700 mt-6 pt-6">
        &copy; {currentYear} PROJEKT. Wszelkie prawa zastrzeżone.
      </div>
    </footer>
  );
}

export default Footer;