import { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ExploreProducts from './pages/ExploreProducts';
import ProductDetails from './pages/ProductDetails';
import Alternatives from './pages/Alternatives';
import CompareAndRecipe from './pages/CompareAndRecipe';
import LabelReader from './pages/LabelReader';
import Recipes from './pages/Recipes';
import RecipeDetail from './pages/RecipeDetail';
import DishSuggester from './pages/DishSuggester';
import About from './pages/About';
import MyProfile from './pages/MyProfile';
import NaturalFoodDetails from './pages/NaturalFoodDetails';
import { LanguageProvider } from './context/LanguageContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<ExploreProducts />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/natural/:id" element={<NaturalFoodDetails />} />
        <Route path="/alternatives" element={<Alternatives />} />
        <Route path="/alternatives/:productId" element={<Alternatives />} />
        <Route path="/compare/:productId/:alternativeId" element={<CompareAndRecipe />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/recipes/:id" element={<RecipeDetail />} />
        <Route path="/dish-suggester" element={<DishSuggester />} />
        <Route path="/scan" element={<LabelReader />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <HashRouter>
          <ScrollToTop />
          <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#FAFBF8] text-[#142018]">
            <Navbar />
            <main className="min-w-0 flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
        </HashRouter>
      </LanguageProvider>
    </MotionConfig>
  );
}
