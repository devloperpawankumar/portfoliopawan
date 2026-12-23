import { Facebook, Github, Globe, Instagram, Laptop2, Linkedin, Mail, Twitter, Youtube, type LucideIcon } from 'lucide-react';
import SmartLink from './SmartLink';
import { useContent } from '../content/useContent';
import type { Section } from '../content/types';

const icons: Record<string, LucideIcon> = {
  LinkedIn: Linkedin, GitHub: Github, Instagram, Email: Mail, Twitter, YouTube: Youtube, Facebook, Website: Globe,
};

const Footer = ({ sections }: { sections: Section[] }) => {
  const { settings } = useContent();
  const scrollToSection = (href: string) => {
    const element = document.getElementById(href.slice(1));
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = sections
    .filter((s) => s.showInNav)
    .map((s) => ({ label: s.navLabel || s.title, href: `#${s.slug}` }));

  return (
    <footer className="bg-black/40 backdrop-blur-sm border-t border-white/10 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
              <Laptop2 className="w-8 h-8 text-purple-400" />
              <span className="text-white font-bold text-xl">{settings.brand}</span>
            </div>
            <p className="text-purple-200 max-w-xs mx-auto md:mx-0">{settings.footerText}</p>
          </div>

          {/* Navigation */}
          <div className="text-center">
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => scrollToSection(item.href)}
                  className="block w-full text-purple-200 hover:text-white transition-colors duration-200"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          

          {/* Social Links */}
          <div className="text-center md:text-right">
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <div className="flex justify-center md:justify-end space-x-4">
              {settings.socialLinks.map((link) => {
                const Icon = icons[link.platform] ?? Globe;
                return (
                  <SmartLink
                    key={link.url}
                    url={link.url}
                    label={link.platform}
                    className="bg-white/5 hover:bg-white/10 text-purple-200 hover:text-white p-3 rounded-full transition-all duration-300 transform hover:scale-110 border border-white/10"
                  >
                    <Icon className="w-5 h-5" />
                  </SmartLink>
                );
              })}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/10 pt-8 text-center">
          <p className="text-purple-300 text-sm mt-2">{settings.copyright.replace('{year}', String(new Date().getFullYear()))}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;