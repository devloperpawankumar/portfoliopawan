import { ArrowRight, Mail } from 'lucide-react';
import SmartLink from './SmartLink';
import { asset } from '../config';
import { useContent } from '../content/useContent';
import type { Section } from '../content/types';

const styles = {
  primary: 'bg-gradient-to-r from-accent to-accent2 hover:shadow-lg hover:shadow-accent/25 transform hover:scale-105',
  secondary: 'bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20',
};

const Hero = ({ section }: { section: Section }) => {
  const { settings: s } = useContent();

  return (
    <section id={section.slug} className="relative min-h-screen flex items-center justify-center px-4 pt-16">
      <div className="absolute top-20 left-10 w-20 h-20 bg-accent/20 rounded-full animate-bounce" />
      <div className="max-w-4xl mx-auto text-center">
        {s.heroImage && (
          <img src={asset(s.heroImage)} alt={s.heroName} className="w-32 h-32 rounded-full object-cover mx-auto mb-6 ring-4 ring-accent/40" />
        )}
        {s.availability && (
          <p className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-white mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            {s.availability}
          </p>
        )}
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
          {s.heroGreeting}{' '}
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-teal-400 bg-clip-text text-transparent">{s.heroName}</span>
        </h1>
        <p className="text-xl md:text-2xl text-purple-200 mb-8 max-w-2xl mx-auto">{s.heroTagline}</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {s.heroButtons.map((button) => {
            const primary = button.style !== 'secondary';
            const Icon = primary ? ArrowRight : Mail;
            return (
              <SmartLink
                key={button.label}
                url={button.url}
                className={`text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 ${styles[primary ? 'primary' : 'secondary']}`}
              >
                {button.label}
                <Icon className="w-5 h-5" />
              </SmartLink>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero;
