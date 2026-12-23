import { Download } from 'lucide-react';
import SectionShell from './SectionShell';
import { asset } from '../config';
import { icon } from '../content/icons';
import { useContent } from '../content/useContent';
import type { ResumeEntry, Section } from '../content/types';

const Resume = ({ section }: { section: Section }) => {
  const { settings, collections } = useContent();

  // Columns appear in the order their first entry appears.
  const columns = new Map<string, ResumeEntry[]>();
  for (const entry of collections.resume) {
    columns.set(entry.group, [...(columns.get(entry.group) ?? []), entry]);
  }

  return (
    <SectionShell section={section} shaded>
      {settings.resumeFile && (
        <div className="text-center mb-16">
          <a
            href={asset(settings.resumeFile)}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="bg-gradient-to-r from-accent to-accent2 text-white px-8 py-4 rounded-full font-semibold text-lg hover:shadow-lg hover:shadow-accent/25 transition-all duration-300 transform hover:scale-105 inline-flex items-center gap-3"
          >
            <Download className="w-5 h-5" />
            Download Resume
          </a>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        {[...columns].map(([group, entries]) => {
          const Icon = icon(entries[0].icon);
          return (
            <div key={group} className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-gradient-to-r from-accent to-accent2 p-3 rounded-xl">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">{group}</h3>
              </div>
              <div className="space-y-6">
                {entries.map((item) => (
                  <div key={item.id} className="border-l-2 border-purple-400/30 pl-6">
                    <h4 className="font-semibold text-white text-lg mb-1">{item.title}</h4>
                    <p className="text-purple-300 font-medium mb-1">{item.institution}</p>
                    <p className="text-purple-400 text-sm mb-2">{item.year}</p>
                    <p className="text-purple-200 text-sm">{item.details}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </SectionShell>
  );
};

export default Resume;
