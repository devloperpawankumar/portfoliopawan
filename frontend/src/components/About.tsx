import React from 'react';
import { Code, Database, Globe, Zap } from 'lucide-react';

const About: React.FC = () => {
  const skills = [
    { name: 'Frontend', icon: Globe, items: ['React', "React-Redux", 'Next.js', 'Tailwind CSS',"Bootstrap"] },
    { name: 'Backend & Database', icon: Database, items: ['Node.js', 'Express', 'Mongoose ODM', 'MongoDB', 'MySql'] },
    { name: 'Tools', icon: Code, items: ['Git', 'GitHub', 'AWS', 'PostMan', 'GitBash', 'VS Code'] },
    { name: 'Other', icon: Zap, items: ['Vercel', 'REST APIs', 'Testing', 'Cloudinary', 'Netlify',"JWT token","Express-Validator"] },
  ];

  return (
    <section id="about" className="md:py-20 py-0 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center text-white mb-16">
          About <span className="bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text text-transparent">Me</span>
        </h2>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Image */}
          <div className="relative">
            <div className="bg-gradient-to-br from-purple-500/20 to-teal-500/20 rounded-2xl p-8 backdrop-blur-sm border border-white/10">
              <img
                src="/images/GoldMedalist.jpg"
                alt="Developer at work"
                className="w-full h-100 object-cover rounded-xl shadow-lg"
              />
              <div className="absolute md:-bottom-7 md:-right-7 -bottom-5 -right-1 flex items-center gap-3 drop-shadow-2xl animate-tada z-20">
             
                <div className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-500 px-2 py-1 md:px-6 md:py-4 rounded-2xl shadow-xl border border-yellow-300 flex flex-col items-start relative">
                  <span className="absolute -top-4 -right-4 text-yellow-400 animate-bounce text-3xl drop-shadow-lg">✨</span>
                  <span className="uppercase md:text-lg md:text-xl font-extrabold tracking-widest text-yellow-900 flex items-center gap-2 drop-shadow">
                    <svg className="md:w-7 md:h-7 w-4 h-4 text-yellow-500 animate-wiggle inline" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2.5L12.309 8.233L18.541 8.765L13.769 12.847L15.272 18.931L10 15.327L4.728 18.931L6.231 12.847L1.459 8.765L7.691 8.233L10 2.5Z"/></svg>
                    Gold Medalist
                  </span>
                  <span className="mt-1 text-[9px] md:text-[13px] text-yellow-900 font-semibold tracking-wide">
                    <span className="bg-yellow-100/80 rounded px-2 py-0.5">🏆 Dept. Computer Science, NED 🏆</span>
                  </span>
                  <span className="mt-2 flex items-center gap-1 text-xs text-yellow-800 font-mono italic">
                    <svg className="w-4 h-4 text-yellow-600 animate-twinkle" fill="#facc15" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>
                    Highest CGPA Awarded
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Bio and Skills */}
          <div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 mb-8">
              <h3 className="text-2xl font-bold text-white mb-6">Full-Stack Developer & Digital Craftsman</h3>
              <p className="text-purple-200 text-lg leading-relaxed mb-6">
                With over 3 years of experience in web development, I specialize in creating dynamic, scalable web applications using the MERN stack. My journey began with a curiosity for how websites work, 
                which evolved into a passion for building exceptional digital experiences.

    </p>

 <p className="text-purple-200 text-lg leading-relaxed">
               I believe in writing clean, maintainable code and staying up-to-date with the 
latest industry trends. My approach combines technical expertise with creative problem-solving 
to deliver solutions that not only meet requirements but exceed expectations.
              </p>
          
<br />

              <p className="text-purple-200 text-lg leading-relaxed">
                When I'm not coding, you'll find me exploring new technologies, contributing to open-source projects, 
                or sharing knowledge with the developer community.
              </p>
            </div>

            {/* Skills Grid */}
            <div className="grid grid-cols-2 gap-4">
              {skills.map((skill) => {
                const IconComponent = skill.icon;
                return (
                  <div
                    key={skill.name}
                    className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <IconComponent className="w-6 h-6 text-purple-400" />
                      <h4 className="font-semibold text-white">{skill.name}</h4>
                    </div>
                    <div className="space-y-1">
                      {skill.items.map((item) => (
                        <span
                          key={item}
                          className="text-sm text-purple-200 block"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;