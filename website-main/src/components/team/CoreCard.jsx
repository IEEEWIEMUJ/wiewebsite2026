import SocialLinks from './SocialLinks';
import { blurOf } from '../../data/teamBlur';
import { cardSrc } from './teamPhotos';

export default function CoreCard({ member }) {
  return (
    <div className="tm-core" style={{ backgroundImage: blurOf(member.img) }}>
      <img src={cardSrc(member.img)} alt={member.name} loading="lazy" decoding="async" draggable="false" />
      <span className="tm-light" />
      <div className="tm-core__text">
        <h4>{member.name}</h4>
        <p>{member.designation}</p>
        <SocialLinks member={member} />
      </div>
    </div>
  );
}
