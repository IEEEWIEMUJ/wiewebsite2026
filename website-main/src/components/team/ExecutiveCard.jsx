import SocialLinks from './SocialLinks';
import { hoverLight } from '../hoverLight';
import { thumbSrc } from './teamPhotos';
import './team.css';

// These two portraits need a closer crop to match the others
const PHOTO_SCALE = { 'Sarath Mohanraj': 1.15, 'Akshat Raheja': 1.2 };

/** Starts face down; the Team page turns `innerRef` over as the section scrolls in. */
export default function ExecutiveCard({ member, innerRef, textRef }) {
  return (
    <div className="tm-exec" {...hoverLight}>
      <div ref={innerRef} className="tm-exec__inner">
        <div className="tm-exec__face" />
        <div className="tm-exec__face tm-exec__face--photo">
          <img
            src={thumbSrc(member.img)}
            alt={member.name}
            fetchPriority="low"
            decoding="async"
            style={{ scale: PHOTO_SCALE[member.name] }}
          />
          <span className="tm-light" />
          <div ref={textRef} className="tm-exec__text">
            <h3>{member.name}</h3>
            <p>{member.designation}</p>
            <SocialLinks member={member} />
          </div>
        </div>
      </div>
    </div>
  );
}
