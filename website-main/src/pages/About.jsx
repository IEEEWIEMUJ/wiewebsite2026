import React from "react";
import { motion } from "framer-motion";
import { Users, Globe, Code2, Award, Zap, TrendingUp, Lightbulb, Rocket, Shield, ArrowRight, Sparkles } from "lucide-react";
import AboutHero from "../components/AboutHero";
import CountUp from "../components/CountUp"; // Ensure this matches actual file name
import ParticlesBackground from "../components/ParticlesBackground";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.8,
      ease: "easeOut",
    },
  }),
};

export default function About() {
  return (
    <div className="min-h-screen text-white relative font-sans overflow-x-hidden">

      {/* Floating dots run through the whole page, so the sections flow into each other */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ParticlesBackground />
      </div>

      {/* --- SECTION 1: HERO --- */}
      <AboutHero />

      {/* --- CONTENT BELOW HERO --- */}
      <div className="relative w-full">
        {/* --- SECTION 2: Empowering Women --- */}
        <section className="py-20 px-6 md:px-20 max-w-6xl mx-auto relative z-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-[#e0aaff] mb-6 leading-tight">Empowering Women.<br />Inspiring Innovation.</h2>
            <p className="text-[#c77dff] text-lg leading-relaxed mb-8 font-light">
              IEEE Women in Engineering (WIE) is one of IEEE's largest global affinity groups, dedicated to advancing women in engineering and technology. By connecting students, professionals, researchers, and mentors across the world, WIE creates opportunities for learning, leadership, networking, and professional growth while fostering an inclusive engineering community.
            </p>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
            custom={2}
            className="space-y-4"
          >
            {[
              { icon: TrendingUp, text: "Leadership Development" },
              { icon: Globe, text: "Global Networking" },
              { icon: Award, text: "Technical Excellence" }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 bg-[#240046]/40 border border-[#5a189a] p-5 rounded-xl shadow-lg hover:bg-[#3c096c]/40 transition-colors">
                <div className="bg-[#7b2cbf] p-3 rounded-lg text-white">
                  <item.icon size={24} />
                </div>
                <span className="text-xl font-semibold text-[#e0aaff]">{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* --- SECTION 3: Building Engineers --- */}
      <section className="py-20 px-6 md:px-20 max-w-6xl mx-auto relative z-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-[#e0aaff] mb-6 leading-tight">Building Engineers.<br />Creating Leaders.</h2>
          <p className="text-[#c77dff] text-lg leading-relaxed font-light">
            At IEEE WIE MUJ, every initiative is designed to inspire innovation, encourage collaboration, and empower future leaders. Through impactful events, technical workshops, industry interactions, international collaborations, and knowledge-sharing platforms, we create experiences that extend far beyond the classroom.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          custom={2}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {[
            { num: 20, suffix: "+", label: "Technical Events" },
            { num: 25, suffix: "+", label: "Published Blogs" },
            { num: 1000, suffix: "+", label: "Participants Engaged" },
            { num: 7, suffix: "+", label: "International Collaborations" }
          ].map((stat, i) => (
            <div key={i} className="text-center bg-[#10002b]/60 border border-[#3c096c] p-3 sm:p-6 md:p-8 rounded-2xl shadow-[0_0_20px_rgba(60,9,108,0.3)] hover:-translate-y-2 transition-transform duration-300">
              <div className="text-3xl sm:text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#e0aaff] to-[#9d4edd] mb-2 sm:mb-3 flex justify-center items-center">
                <CountUp to={stat.num} duration={1} separator="" />{stat.suffix}
              </div>
              <div className="text-xs sm:text-sm md:text-base text-[#c77dff] font-medium leading-tight">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* --- SECTION 4: Innovation Meets Opportunity --- */}
      <section className="py-20 px-6 md:px-20 max-w-6xl mx-auto relative z-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-[#e0aaff] mb-6 leading-tight text-balance">Innovation Meets Opportunity</h2>
          <p className="text-[#c77dff] text-lg leading-relaxed font-light">
            At Manipal University Jaipur, IEEE WIE serves as a platform where innovation meets opportunity. From hands-on workshops and hackathons to research initiatives, speaker sessions, technical competitions, and community outreach, we encourage students—especially young women in engineering—to explore emerging technologies while developing the confidence to lead meaningful change.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          custom={2}
          className="grid md:grid-cols-2 gap-8"
        >
          {[
            {
              icon: Sparkles,
              title: "Innovation & Research",
              desc: "Creating solutions through technology, creativity, and collaboration."
            },
            {
              icon: Users,
              title: "Leadership & Community",
              desc: "Building confident leaders through mentorship, teamwork, and impactful initiatives."
            }
          ].map((card, i) => (
            <div key={i} className="text-center bg-[#10002b]/80 border border-[#7b2cbf] p-8 rounded-2xl shadow-[0_0_30px_rgba(123,44,191,0.2)] hover:shadow-[0_0_40px_rgba(199,125,255,0.4)] transition-shadow duration-300">
              <div className="bg-[#3c096c] inline-block p-4 rounded-xl text-[#e0aaff] mb-6">
                <card.icon size={32} />
              </div>
              <h3 className="text-2xl font-bold text-[#e0aaff] mb-3">{card.title}</h3>
              <p className="text-[#c77dff] text-lg font-light text-balance">{card.desc}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* --- SECTION 5: More Than A Chapter --- */}
      <section className="py-24 px-6 md:px-20 max-w-4xl mx-auto text-center relative z-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
        >
          <h2 className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#e0aaff] to-[#c77dff] mb-8 leading-tight">More Than A Chapter</h2>
          <p className="text-xl md:text-2xl text-[#c77dff] leading-relaxed font-light">
            We believe engineering thrives when diverse perspectives come together. IEEE WIE MUJ is more than a technical chapter—it is a supportive community where curiosity is encouraged, ideas are celebrated, and leadership is nurtured. We welcome everyone who shares our vision of empowering women in engineering while building technology that creates meaningful change.
          </p>
        </motion.div>
      </section>

      {/* --- SECTION 6: CTA --- */}
      <section className="py-20 px-6 md:px-20 max-w-3xl mx-auto text-center relative z-20 mb-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          className="bg-gradient-to-b from-[#3c096c]/40 to-[#10002b]/80 border border-[#7b2cbf] rounded-3xl p-10 md:p-16 shadow-[0_0_50px_rgba(90,24,154,0.3)] relative overflow-hidden"
        >
          {/* Subtle background glow for CTA */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[#9d4edd]/10 blur-[80px] -z-10" />

          <h2 className="text-3xl md:text-4xl font-bold text-[#e0aaff] mb-6">Ready to Innovate With Us?</h2>
          <p className="text-[#c77dff] text-lg mb-10 font-light">
            Join a community that's empowering women in engineering, nurturing innovation, and shaping the future of technology! One idea, one project, and one leader at a time.
          </p>
          <a
            href="https://www.instagram.com/ieee.wiemuj/" target="_blank" rel="noopener noreferrer"
            className="inline-block bg-[#7b2cbf] hover:bg-[#9d4edd] text-white font-bold py-4 px-10 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(157,78,221,0.5)] hover:shadow-[0_0_30px_rgba(199,125,255,0.7)] hover:-translate-y-1"
          >
            Join IEEE WIE MUJ
          </a>
        </motion.div>
      </section>
      
      </div>
    </div>
  );
}
