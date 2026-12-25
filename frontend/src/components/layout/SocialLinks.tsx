import { Globe } from 'lucide-react';
import SmartLink from '../ui/SmartLink';
import { useContent } from '../../content/useContent';
import { socialIcons } from './icons';

const SocialLinks = ({ only }: { only?: string[] }) => {
  const links = useContent().settings.socialLinks.filter((l) => !only || only.includes(l.platform));
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((link) => {
        const Icon = socialIcons[link.platform] ?? Globe;
        return (
          <li key={link.url}>
            <SmartLink url={link.url} label={link.platform} className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-muted transition hover:border-fg/40 hover:text-fg">
              <Icon className="h-[18px] w-[18px]" />
            </SmartLink>
          </li>
        );
      })}
    </ul>
  );
};

export default SocialLinks;
