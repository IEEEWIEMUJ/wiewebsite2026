import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import TeamIntro from "../components/TeamIntro";
import DepartmentCarousel from "../components/team/DepartmentCarousel";
import ExecutiveCard from "../components/team/ExecutiveCard";
import SocialLinks from "../components/team/SocialLinks";
import { hoverLight } from "../components/hoverLight";
import { thumbSrc } from "../components/team/teamPhotos";

// Advisory data

const Advisory = [
  { id: 1, name: "Kashish Kumar", designation: "Advisory", img: "/teams/EC/advisory.webp", instagram: "https://www.instagram.com/kashish._kumar_?utm_source=qr", linkedin: "http://linkedin.com/in/kashish-kumar-527ba72b3" }
];

// Executive Committee Data
const executiveCommittee = [
  {
    "id": 54,
    "name": "Palakshi Sirsat",
    "designation": "Chairperson",
    "img": "/teams/EC/palakshi_sirsat.webp",
    "instagram": "https://www.instagram.com/palakshiiii_?igsh=MXdld3ptcnc4bXNzOQ==",
    "linkedin": "https://www.linkedin.com/in/palakshi-sirsat-8185b4351?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    "github": ""
  },
  {
    "id": 53,
    "name": "Kshiti Singh",
    "designation": "Vice Chairperson",
    "img": "/teams/EC/kshiti_singh.webp",
    "instagram": "https://www.instagram.com/kshitisingh._?igsh=MWFwbG1ubWZ0N21xeA==",
    "linkedin": "https://www.linkedin.com/in/kshiti-singh-6515b8319?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    "github": ""
  },
  {
    "id": 49,
    "name": "Akshat Raheja",
    "designation": "General Secretary",
    "img": "/teams/EC/Akshat Raheja.jpeg",
    "instagram": "https://www.instagram.com/akshat_raheja06/",
    "linkedin": "https://www.linkedin.com/in/akshat-raheja06",
    "github": ""
  },
  {
    "id": 50,
    "name": "Ashita Saxena",
    "designation": "Managing Director",
    "img": "/teams/EC/ashita_saxena.webp",
    "instagram": "https://www.instagram.com/ashitaaaa_0808/",
    "linkedin": "https://www.linkedin.com/in/ashita-saxena-a3178824a/",
    "github": ""
  },
  {
    "id": 52,
    "name": "Sarath Mohanraj",
    "designation": "Treasurer",
    "img": "/teams/EC/sarath_mohanraj.webp",
    "instagram": "https://www.instagram.com/sarathmohanraj?igsh=MTRva3d5cGtjaGhhNg==",
    "linkedin": "https://www.linkedin.com/in/sarath-mohanraj",
    "github": "https://github.com/sarathTechie"
  },
  {
    "id": 55,
    "name": "Shivangi Kotnala",
    "designation": "Human Resource Director",
    "img": "/teams/EC/shivangi_kotnala.webp",
    "instagram": "https://www.instagram.com/_simplyshivangi_?igsh=a2xyb2t1ZnJ4NGJh&utm_source=qr",
    "linkedin": "https://www.linkedin.com/in/shivangi-kotnala-41a4b3359?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app",
    "github": "https://github.com/shivangi-kotnala"
  },
  {
    "id": 51,
    "name": "Vaibhav Kumar",
    "designation": "Technical Secretary",
    "img": "/teams/EC/vaibhav_kumar.webp",
    "instagram": "https://www.instagram.com/vbv.kr/",
    "linkedin": "https://www.linkedin.com/in/vaibhav-kumar-b8817038a/",
    "github": "https://github.com/vbvkr"
  }
];
const coreDepartments = [
  {
    "department": "Technical Projects",
    "members": [
      {
        "id": 32,
        "name": "Yash Singh",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/yash_singh.webp",
        "instagram": "https://www.instagram.com/yashs61?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
        "linkedin": "https://www.linkedin.com/in/yash-singh-56431a374?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/Yashbaghel12"
      },
      {
        "id": 33,
        "name": "Aum Lenka",
        "designation": "Head",
        "img": "/teams/CC/aum_lenka.webp",
        "instagram": "https://www.instagram.com/lnk.dot/",
        "linkedin": "https://www.linkedin.com/in/aum-lenka/",
        "github": "https://github.com/Faze-Mortal"
      },
      {
        "id": 34,
        "name": "Shaurya Saxena",
        "designation": "Joint Head",
        "img": "/teams/CC/shaurya_saxena.webp",
        "instagram": "https://www.instagram.com/shaurya_s_16?igsh=MTRnd3Jwd25wYXhwZQ==",
        "linkedin": "",
        "github": ""
      },
      {
        "id": 35,
        "name": "Aparna",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/aparna_mishra.webp",
        "instagram": "https://www.instagram.com/aparna_mishra98?igsh=MWhjYmNsemttZW1qMQ==",
        "linkedin": "https://www.linkedin.com/in/aparna-4a2486380?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/baparna526-ai"
      },
      {
        "id": 36,
        "name": "Dhruv Sahrawat",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/dhruv_sahrawat.webp",
        "instagram": "https://www.instagram.com/dhruv.17t_t?igsh=MWFubXdvYzlrNGE0OA%3D%3D&utm_source=qr",
        "linkedin": "",
        "github": ""
      }
    ]
  },
  {
    "department": "Logistics",
    "members": [
      {
        "id": 37,
        "name": "Ritesh Soni",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/ritesh.webp",
        "instagram": "https://www.instagram.com/soni._.ritesh?igsh=MXJjajcybG9wcTMweA==",
        "linkedin": "",
        "github": ""
      },
      {
        "id": 38,
        "name": "Daksh Saxena",
        "designation": "Head",
        "img": "/teams/CC/daksh_saxena.webp",
        "instagram": "https://www.instagram.com/daksh_13_11?igsh=ZTE3eWs5bW9zMWt1",
        "linkedin": "https://www.linkedin.com/in/daksh-saxena-ab541337b?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 39,
        "name": "Arpit Singh",
        "designation": "Joint Head",
        "img": "/teams/CC/arpit_singh.webp",
        "instagram": "https://www.instagram.com/arpitsinnghh?igsh=ZnVhdHhybTk0MXhy",
        "linkedin": "https://www.linkedin.com/in/arpit-singh-3538a138b",
        "github": ""
      },
      {
        "id": 40,
        "name": "Atharv garg",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/atharv_garg.webp",
        "instagram": "https://www.instagram.com/atharvgarg4570/",
        "linkedin": "https://www.linkedin.com/in/atharv-garg-12972036b?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/atharvgarg30-hub"
      },
      {
        "id": 41,
        "name": "Kiana agarwal",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/kiana_agarwal.webp",
        "instagram": "https://www.instagram.com/kiana_k_agarwal?igsh=MXhjODVvZ2thNWg1dA%3D%3D&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/kiana-agarwal",
        "github": "https://github.com/kianaagarwal"
      },
      {
        "id": 42,
        "name": "Arnav Asrani",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/arnav_asrani.webp",
        "instagram": "https://www.instagram.com/arnav.asrani",
        "linkedin": "",
        "github": "https://github.com/arnavasrani"
      }
    ]
  },
  {
    "department": "Media",
    "members": [
      {
        "id": 51,
        "name": "Yashika Agarwal",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/yashika_agarwal.webp",
        "instagram": "https://www.instagram.com/yashika_agarwal22?igsh=ZDAyMXN4d2lqaTJj",
        "linkedin": "https://www.linkedin.com/in/yashika-agarwal-070ab03a4?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 44,
        "name": "Krishna Tripathi",
        "designation": "Head",
        "img": "/teams/CC/krishna_tripathi.webp",
        "instagram": "https://www.instagram.com/tripathi_ji1884?igsh=MTRsZWptb3NzejBsZA==",
        "linkedin": "https://www.linkedin.com/in/krishna-tripathi-8513a3217?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 46,
        "name": "Tamanna",
        "designation": "Joint Head",
        "img": "/teams/CC/tamanna_kinha.webp",
        "instagram": "https://www.instagram.com/itamanna02?igsh=aDhiMmQ3aXR5dXh6",
        "linkedin": "https://www.linkedin.com/in/tamanna-kinha-a6687237b?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 52,
        "name": "Naman Saini",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/naman_saini.webp",
        "instagram": "https://www.instagram.com/saininaman_0001?igsh=ZWgzOTZwN3B0M3gx&utm_source=qr",
        "linkedin": "",
        "github": ""
      }
    ]
  },
  {
    "department": "Social Media",
    "members": [
      {
        "id": 47,
        "name": "Nehal Sharma",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/nehal_sharma.webp",
        "instagram": "https://www.instagram.com/nehall.08?igsh=czZra21yZjF3aHp6",
        "linkedin": "https://www.linkedin.com/in/nehal-sharma-6a554a3a4?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/nehallsharma002-gif"
      },
      {
        "id": 45,
        "name": "Ananya Kedia",
        "designation": "Head",
        "img": "/teams/CC/ananya_kedia.webp",
        "instagram": "https://www.instagram.com/ananyaa.kedia?igsh=MWUyaXJ1bWh0aGFsZA%3D%3D&utm_source=qr",
        "linkedin": "https://in.linkedin.com/in/ananya-kedia-848829348",
        "github": "https://github.com/ananyak09"
      },
      {
        "id": 43,
        "name": "Gaadha Amal Nair",
        "designation": "Joint Head",
        "img": "/teams/CC/gaadha_amal_nair.webp",
        "instagram": "https://www.instagram.com/gaadha_amalnair?igsh=ODJjOXlsNGJoYWNx&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/gaadha-amal-nair-255760371?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": ""
      },
      {
        "id": 48,
        "name": "Divya Sinha",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/divya.webp",
        "instagram": "https://www.instagram.com/divya._s20/",
        "linkedin": "https://www.linkedin.com/in/divya-sinha-400159415/",
        "github": ""
      },
      {
        "id": 49,
        "name": "Raima Ali",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/raima_ali.webp",
        "instagram": "https://www.instagram.com/raimaali.18",
        "linkedin": "",
        "github": ""
      },
      {
        "id": 50,
        "name": "Spreha Verma",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/spreha_verma.webp",
        "instagram": "https://www.instagram.com/spiaowo?igsh=MTBhMGIwNWVsODRvMA==",
        "linkedin": "https://www.linkedin.com/in/spreha-verma-017465315?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 53,
        "name": "Yashu Suresh Pandey",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/yashu_pandey.webp",
        "instagram": "https://www.instagram.com/yashu_pandey04/",
        "linkedin": "https://www.linkedin.com/in/yashu-pandey-9b9685414?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": "https://github.com/yashupandey29"
      }
    ]
  },
  {
    "department": "Editorial",
    "members": [
      {
        "id": 54,
        "name": "Prarthana Agarwal",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/prarthana_agarwal.webp",
        "instagram": "https://www.instagram.com/prarthana_agarwal8/",
        "linkedin": "https://www.linkedin.com/in/prarthana-agarwal-8131b137b?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app",
        "github": "https://github.com/PrarthanaAgarwal82"
      },
      {
        "id": 55,
        "name": "Akshita Sinha",
        "designation": "Head",
        "img": "/teams/CC/akshita_sinha.webp",
        "instagram": "https://www.instagram.com/akshiiii.ta_07?igsh=MWdybXFrd25qcGxuYQ%3D%3D&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/akshita-sinha-2aa74b1a7?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": ""
      },
      {
        "id": 56,
        "name": "Tanishka Panda",
        "designation": "Joint Head",
        "img": "/teams/CC/tanishka_panda.webp",
        "instagram": "https://www.instagram.com/tanxishka",
        "linkedin": "https://linkedin.com/in/tanishka-panda",
        "github": "https://github.com/tanishkapanda18"
      },
      {
        "id": 57,
        "name": "Andrea Benjamin",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/andrea_benjamin.webp",
        "instagram": "https://www.instagram.com/andrea.diaa?igsh=ZWkwOHJ2bm93cWFm",
        "linkedin": "https://www.linkedin.com/in/andrea-benjamin-658238311?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      }
    ]
  },
  {
    "department": "Corporate Affairs",
    "members": [
      {
        "id": 58,
        "name": "Kavya das",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/kavya_das.webp",
        "instagram": "https://www.instagram.com/kabuli_chanaaa?igsh=MWJudXgyeTV0YXhhOA==",
        "linkedin": "https://www.linkedin.com/in/kavya-das-4728b936a?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 59,
        "name": "Yash Sharma",
        "designation": "Head",
        "img": "/teams/CC/yash_sharma.webp",
        "instagram": "https://www.instagram.com/busyguy_18?igsh=aDMybmV3MWwzNjVw",
        "linkedin": "https://www.linkedin.com/in/yash-sharma-a46ab7339?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 60,
        "name": "Vaibhav Sharma",
        "designation": "Joint Head",
        "img": "/teams/CC/vaibhav_sharma.webp",
        "instagram": "https://www.instagram.com/vbhvshrma1?igsh=bjlyZTh5Zm05YXdm&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/vaibhav-sharma-a03025399?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app",
        "github": "https://github.com/vaibhavrsharma01-cell"
      }
    ]
  },
  {
    "department": "Curations",
    "members": [
      {
        "id": 61,
        "name": "Alisha Chaudhary",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/alisha_chaudhary.webp",
        "instagram": "https://www.instagram.com/_its.alishaaa_?utm_source=qr&igsh=MXNmdHMwMmpseHQzeg==",
        "linkedin": "https://www.linkedin.com/in/alisha-chaudhary-771056372?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 62,
        "name": "Aanya Singhal",
        "designation": "Head",
        "img": "/teams/CC/aanya_singhal.webp",
        "instagram": "https://www.instagram.com/aanyasinghal03",
        "linkedin": "https://www.linkedin.com/in/aanya-singhal-583796378?",
        "github": "https://github.com/aanyasinghal03"
      },
      {
        "id": 63,
        "name": "Saisha Narang",
        "designation": "Joint Head",
        "img": "/teams/CC/saisha_narang.webp",
        "instagram": "https://www.instagram.com/saishanarang.7?igsh=cjQ5Zmljd3d1Ym8=",
        "linkedin": "https://www.linkedin.com/in/saisha-narang-8246533a5?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/saishanarang13-source"
      },
      {
        "id": 64,
        "name": "Saurish",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/saurish_mishra.webp",
        "instagram": "https://www.instagram.com/saurish_idk?igsh=MWd5eWRrMW93bXlpcQ==",
        "linkedin": "https://www.linkedin.com/in/saurish-mishra-b1a30936b?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/Saurish187"
      }
    ]
  },
  {
    "department": "Promotions",
    "members": [
      {
        "id": 65,
        "name": "Tanisha Salian",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/tanisha_salian.webp",
        "instagram": "https://www.instagram.com/tanii_salian17?igsh=MWo5MmE3cnkzN2I1cQ==",
        "linkedin": "https://www.linkedin.com/in/tanisha-salian-5a3591376?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": "https://github.com/Tanisha-123-tech"
      },
      {
        "id": 66,
        "name": "Mahi Mehrotra",
        "designation": "Head",
        "img": "/teams/CC/mahi_mehrotra.webp",
        "instagram": "https://www.instagram.com/mahimehrotraa?igsh=bTNrcTEyNXVudjV4&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/mahi-mehrotra-a260723a7?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": "https://github.com/mahimehrotra1234-cell"
      },
      {
        "id": 67,
        "name": "Jannat Ghuman",
        "designation": "Joint Head",
        "img": "/teams/CC/jannat_ghuman.webp",
        "instagram": "https://www.instagram.com/jannat.ghuman?igsh=NnZkanRkdmdwZGZh&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/jannat-ghuman-8923913b9?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": ""
      },
      {
        "id": 68,
        "name": "Abhishek Vishnoi",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/abhishek_vishnoi.webp",
        "instagram": "https://www.instagram.com/abhishek.v10?igsh=MW4wNHp1dmpqbDMwbQ==",
        "linkedin": "",
        "github": ""
      },
      {
        "id": 69,
        "name": "Shouryam Sharma",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/shouryam_sharma.webp",
        "instagram": "https://www.instagram.com/shoury4mz?igsh=NTIwZ3E2cHgwZTl3&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/shouryam-sharma-8839843a0?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": ""
      },
      {
        "id": 82,
        "name": "Presha Gusain",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/presha_gusain.webp",
        "instagram": "https://www.instagram.com/preshagusain__?igsh=aTVidHV5ZDBwam05",
        "linkedin": "https://www.linkedin.com/in/presha-gusain-7198863a6?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      }
    ]
  },
  {
    "department": "Graphics Design",
    "members": [
      {
        "id": 70,
        "name": "Anika Gujral",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/anika_gujral.webp",
        "instagram": "https://www.instagram.com/anika.gujral?igsh=MTIwMTUzdmlpZW43bA==",
        "linkedin": "https://www.linkedin.com/in/anika-gujral-529a17409?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 71,
        "name": "Vaani Dhiman",
        "designation": "Head",
        "img": "/teams/CC/vaani.webp",
        "instagram": "https://www.instagram.com/vxxni_19?utm_source=qr&igsh=MWtranEzd3lrZmo1eQ==",
        "linkedin": "https://www.linkedin.com/in/vaani-dhiman-a6b242378?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      },
      {
        "id": 72,
        "name": "Sahil",
        "designation": "Joint Head",
        "img": "/teams/CC/sahil_parashar.webp",
        "instagram": "https://www.instagram.com/thisisme.sahil/",
        "linkedin": "https://www.linkedin.com/in/thisis-mesahil/",
        "github": ""
      },
      {
        "id": 73,
        "name": "Vidhi Makkar",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/vidhi_makkar.webp",
        "instagram": "https://www.instagram.com/vidhiimakkarr",
        "linkedin": "https://www.linkedin.com/in/vidhi-makkar-75a010270?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
        "github": ""
      },
      {
        "id": 74,
        "name": "Shivanshi Punj",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/shivanshi_punj.webp",
        "instagram": "https://www.instagram.com/shivanshipunj?igsh=MTVsdWdhdW0zYnV4cA%3D%3D&utm_source=qr",
        "linkedin": "",
        "github": ""
      },
      {
        "id": 75,
        "name": "Utkarsh Jain",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/utkarsh_jain.webp",
        "instagram": "https://www.instagram.com/utkxrsh_307/",
        "linkedin": "https://www.linkedin.com/in/utkarshjain007/",
        "github": ""
      },
      {
        "id": 76,
        "name": "Ifra Inam",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/ifra_inam.webp",
        "instagram": "https://www.instagram.com/ifraaa.com_?igsh=MXFoYWFwaGVlaTVwZw%3D%3D&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/ifra-inam-984a5937b?trk=contact-info",
        "github": ""
      }
    ]
  },
  {
    "department": "Events",
    "members": [
      {
        "id": 77,
        "name": "Ananya Singh",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/ananya_singh.webp",
        "instagram": "https://www.instagram.com/20._.ananya",
        "linkedin": "https://www.linkedin.com/in/ananya-singh-077267410",
        "github": "https://github.com/Ananya20-Singh"
      },
      {
        "id": 78,
        "name": "Aditi Agarwal",
        "designation": "Head",
        "img": "/teams/CC/aditi.webp",
        "instagram": "https://www.instagram.com/aditiiagarwalll/",
        "linkedin": "https://linkedin.com/in/aditi-agarwal-064bb6377",
        "github": "https://github.com/aditiiagarwalll"
      },
      {
        "id": 79,
        "name": "Manya Singh",
        "designation": "Joint Head",
        "img": "/teams/CC/manya_singh.webp",
        "instagram": "https://www.instagram.com/manyaa.14?igsh=Zjl6MjQ2NDEzMTJq&utm_source=qr",
        "linkedin": "https://www.linkedin.com/in/manya-singh-8852a7420/?skipRedirect=true",
        "github": "https://github.com/manyasingh1477/Manya-Singh"
      },
      {
        "id": 80,
        "name": "Abhigyan Padhy",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/abhigyan_padhy.webp",
        "instagram": "https://www.instagram.com/abhigyanpadhy",
        "linkedin": "",
        "github": ""
      },
      {
        "id": 81,
        "name": "Niharika Singh",
        "designation": "Senior Coordinator",
        "img": "/teams/CC/niharika.webp",
        "instagram": "https://www.instagram.com/niharikaezz?igsh=azFka2wwdnV2ZnEz",
        "linkedin": "https://www.linkedin.com/in/niharika-singh-96b967380?utm_source=share_via&utm_content=profile&utm_medium=member_android",
        "github": ""
      }
    ]
  }
];


// Shuffle Utility (Locks index 0 and 1)
const shuffleMembers = (members) => {
  if (members.length <= 2) return members;
  const heads = members.slice(0, 2);
  const others = members.slice(2);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  return [...heads, ...others];
};

// Animation Variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 },
  },
};

// Base Static Card Component (used for Faculty/Advisory)
const TeamCard = ({ member }) => {
  const { name, designation, img } = member;
  return (
    <motion.div
      variants={cardVariants}
      className="bg-gradient-to-b from-[#2a0d50] to-[#1a0636] border border-[#e0c8ff]/15 hover:border-[#e0c8ff]/40 rounded-3xl p-6 w-full max-w-xs transition-colors duration-300"
    >
      <div className="tm-photo relative h-80 rounded-2xl overflow-hidden mb-4" {...hoverLight}>
        <img
          src={thumbSrc(img)}
          alt={name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-[center_20%] md:object-center"
        />
        <span className="tm-light" />
      </div>
      <h3 className="relative z-10 text-xl font-semibold text-purple-100 mb-1 text-center">{name}</h3>
      <p className="relative z-10 text-purple-400 text-sm mb-4 text-center">{designation}</p>
      <SocialLinks member={member} />
    </motion.div>
  );
};

export default function Team() {
  const [introComplete, setIntroComplete] = useState(false);
  const execSectionRef = useRef(null);
  const cardInnerRefs = useRef([]);
  const cardTextRefs = useRef([]);

  useEffect(() => {
    if (!introComplete) return undefined;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tl = gsap.timeline({ paused: true });

    if (prefersReducedMotion) {
      tl.to(cardInnerRefs.current, { rotationY: 180, duration: 0.1 }, 0);
      tl.to(cardTextRefs.current, { y: 0, opacity: 1, duration: 0.1 }, 0);
    } else {
      tl.to(cardInnerRefs.current, {
        rotationY: 180,
        stagger: 0.1,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto"
      }, 0);

      tl.to(cardTextRefs.current, {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.5,
        ease: "power2.out",
        overwrite: "auto"
      }, 0.2);
    }

    // Face up once the section reaches the middle of the screen, and for as long as it stays in view
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? tl.play() : tl.reverse()),
      { rootMargin: "0px 0px -50% 0px" }
    );
    observer.observe(execSectionRef.current);
    return () => {
      observer.disconnect();
      tl.kill();
    };
  }, [introComplete]);

  return (
    <div className="relative min-h-screen bg-transparent text-white pt-8 pb-24 px-4 md:px-8 overflow-hidden z-0">
      <TeamIntro onComplete={() => setIntroComplete(true)} />
      {/* Page-wide Ambient Grid */}
      <div className="max-w-[1400px] mx-auto relative z-10">



        {/* Executive Committee - Night Market Reveal */}
        <div ref={execSectionRef} className="mt-2 md:mt-12 mb-16 md:mb-24 max-w-[1200px] mx-auto">
          <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="text-4xl md:text-5xl font-bold font-montserrat text-center text-purple-100 mb-8 md:mb-20">
            Executive Committee
          </motion.h2>

          <div className="tm-exec-row">
            {executiveCommittee.map((member, index) => (
              <ExecutiveCard
                key={member.id}
                member={member}
                innerRef={el => cardInnerRefs.current[index] = el}
                textRef={el => cardTextRefs.current[index] = el}
              />
            ))}
          </div>
        </div>

        {/* Advisory */}
        <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="text-4xl md:text-5xl font-bold font-montserrat text-center text-purple-100 mt-16 md:mt-28 mb-8 md:mb-16">
          Advisory
        </motion.h2>
        <motion.div className="flex flex-wrap justify-center gap-8 md:gap-10" variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          {Advisory.map((member) => <TeamCard key={member.id} member={member} />)}
        </motion.div>

        {/* Core Committee - Dynamic Rows/Sliders */}
        <div className="mt-20 md:mt-32 mb-16">
          <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="text-4xl md:text-5xl font-bold font-montserrat text-center text-purple-100 mb-10 md:mb-20">
            Core Committee
          </motion.h2>

          {coreDepartments.map((dept, idx) => (
            <DepartmentCarousel key={idx} dept={dept} />
          ))}
        </div>

      </div>
    </div>
  );
}
