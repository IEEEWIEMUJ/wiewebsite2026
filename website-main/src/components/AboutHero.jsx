import React from "react";
import { motion } from "framer-motion";
import { Brain, Wifi, ShieldCheck, Cloud, Bot, Cpu, ChartLine, Users } from "lucide-react";
import LivingPortrait from "./LivingPortrait";
import "./mainButton.css";
import "./AboutHero.css";

// Angle on the ring, clockwise from the top
const TOPICS = [
  { name: "Robotics", Icon: Bot, angle: 54 },
  { name: "Electronics", Icon: Cpu, angle: 78 },
  { name: "Data Science", Icon: ChartLine, angle: 102 },
  { name: "Leadership", Icon: Users, angle: 126 },
  { name: "Cloud Computing", Icon: Cloud, angle: 234 },
  { name: "Cybersecurity", Icon: ShieldCheck, angle: 258 },
  { name: "IoT", Icon: Wifi, angle: 282 },
  { name: "AI & ML", Icon: Brain, angle: 306 },
];

const TURN = 20; // seconds, same as the ring in AboutHero.css

const place = (angle) => {
  const a = (angle * Math.PI) / 180;
  return {
    "--x": (50 + 30 * Math.sin(a)).toFixed(2),
    "--y": (43 - 30 * Math.cos(a)).toFixed(2),
    "--delay": `${((angle / 360 - 1) * TURN).toFixed(2)}s`,
  };
};

export default function AboutHero() {
  return (
    <section className="about-hero">
      <div className="about-hero-inner">
        <motion.div
          className="about-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="about-title">
            <span>IEEE Women</span> <span>in Engineering</span>
          </h1>
          <h2 className="about-place">Manipal University Jaipur</h2>
          <p className="about-text">
            Empowering women in technology through innovation, leadership, collaboration, and a shared passion for engineering.
          </p>
          <a className="main-button" href="https://www.instagram.com/ieee.wiemuj/" target="_blank" rel="noopener noreferrer">
            Join Us
          </a>
        </motion.div>

        <motion.div
          className="about-stage"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
        >
          <div className="about-word" aria-hidden="true">
            <span>IEEE</span>
            <span>WIE</span>
          </div>
          <p className="about-tagline">The Future is Inclusive</p>
          <div className="about-ring" />
          <LivingPortrait alt="Woman holding a glowing globe" />
          <ul className="about-topics">
            {TOPICS.map(({ name, Icon, angle }) => (
              <li key={name} className={`about-topic ${angle < 180 ? "is-right" : "is-left"}`} style={place(angle)}>
                <i><Icon aria-hidden="true" /></i>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
