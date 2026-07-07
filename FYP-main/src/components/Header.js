import React from 'react';

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-primary-800 to-primary-600 text-white py-6 shadow-lg">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-2">
          Cricket Analytics System
        </h1>
        <p className="text-center text-primary-100 text-lg">
          Sri Lanka Squad Selection vs India
        </p>
      </div>
    </header>
  );
};

export default Header;
