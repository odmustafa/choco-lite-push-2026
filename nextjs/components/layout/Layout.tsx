import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="site-wrapper">
      {/* Skip to main content for accessibility */}
      <a href="#main-content" className="sr-only sr-only-focusable">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="main-content" role="main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
