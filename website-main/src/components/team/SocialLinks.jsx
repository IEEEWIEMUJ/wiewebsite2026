import { FaInstagram, FaLinkedin, FaGithub } from 'react-icons/fa';

const NETWORKS = [
  { key: 'instagram', label: 'Instagram', icon: <FaInstagram /> },
  { key: 'linkedin', label: 'LinkedIn', icon: <FaLinkedin /> },
  { key: 'github', label: 'GitHub', icon: <FaGithub /> },
];

export default function SocialLinks({ member }) {
  return (
    <div className="tm-links">
      {NETWORKS.filter(({ key }) => member[key]).map(({ key, label, icon }) => (
        <a
          key={key}
          href={member[key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on ${label}`}
          onClick={(e) => e.stopPropagation()}
        >
          {icon}
        </a>
      ))}
    </div>
  );
}
