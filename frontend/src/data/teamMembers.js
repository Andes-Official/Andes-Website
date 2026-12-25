import Aryan from "../assets/AryanGupta.png";
import Gaurav from "../assets/Gaurav_Bind.jpeg";
import Pranay from "../assets/Pranaysingh.jpeg";
import prathamesh from "../assets/prathmesh.jpeg";
import Tanishq from "../assets/Tanishq_Desale.jpeg";
import Satya from "../assets/Satya_Nayak.jpeg";
import Saichandan from "../assets/Saichandan_Gorli.jpeg";

export const TEAM_MEMBERS = [
  {
    slug: "aryan",
    seed: 101,
    src: Aryan,
    name: "Aryan Gupta",
    title: "Chief Executive Officer",
    shortRole: "CEO",
    linkedin: "https://www.linkedin.com/in/aryangupta164/",
    x: "https://x.com/aryangupta_2505",
    aliases: ["aryan", "aryan-gupta", "aryangupta", "ceo"],
    ogImage: "/og/team-aryan.jpg?v=2",
    bio: "Leading vision, partnerships, and daily execution across Pune.",
    imgClassName: "object-top",
    imgHoverClassName: "group-hover:scale-[1.03]",
  },
  {
    slug: "gaurav",
    seed: 202,
    src: Gaurav,
    name: "Gaurav Bind",
    title: "Chief Technology Officer",
    shortRole: "CTO",
    linkedin: "https://www.linkedin.com/in/gauravbind/",
    aliases: ["gaurav", "gaurav-bind", "gauravbind", "cto"],
    ogImage: "/og/team-gaurav.jpg?v=2",
    bio: "Building the apps, web platform, and store systems behind Andes.",
    imgClassName: "object-top",
    imgHoverClassName: "group-hover:scale-[1.03]",
  },
  {
    slug: "prathamesh",
    seed: 303,
    src: prathamesh,
    name: "Prathamesh Birajdar",
    title: "Chief Operating Officer",
    shortRole: "COO",
    linkedin: "https://www.linkedin.com/in/prathmesh-birajdar-96a763249/",
    aliases: [
      "prathamesh",
      "prathmesh",
      "prathamesh-birajdar",
      "prathmesh-birajdar",
      "coo",
    ],
    ogImage: "/og/team-prathamesh.jpg?v=2",
    bio: "Running dark-store operations, quality control, and Pune logistics.",
    imgClassName: "object-top",
    imgHoverClassName: "group-hover:scale-[1.03]",
  },
  {
    slug: "pranay",
    seed: 404,
    src: Pranay,
    name: "Pranay Singh",
    title: "Chief Financial Officer",
    shortRole: "CFO",
    linkedin: "https://www.linkedin.com/in/pranay-singh-aa381a249/",
    aliases: ["pranay", "pranay-singh", "pranaysingh", "cfo"],
    ogImage: "/og/team-pranay.jpg?v=2",
    bio: "Steering unit economics, pricing discipline, and sustainable growth.",
    imgClassName: "object-top",
    imgHoverClassName: "group-hover:scale-[1.03]",
  },
  {
    slug: "tanishq",
    seed: 505,
    src: Tanishq,
    name: "Tanishq Desale",
    title: "Chief Experience Officer",
    shortRole: "CXO",
    linkedin: null,
    aliases: ["tanishq", "tanishq-desale", "tanishqdesale", "cxo"],
    ogImage: "/og/team-tanishq.jpg?v=2",
    bio: "Shaping doorstep service, customer care, and every touchpoint.",
    imgClassName: "object-[46%_18%] scale-[1.12]",
    imgHoverClassName: "group-hover:scale-[1.16]",
  },
];

export const SOFTWARE_INTERNS = [
  {
    slug: "satya",
    seed: 606,
    src: Satya,
    initials: "SN",
    name: "Satya Siba Nayak",
    title: "Software Intern",
    shortRole: "Software Intern",
    linkedin: "https://www.linkedin.com/in/nayak-satya/",
    x: "https://x.com/SatyaNayak_dev",
    aliases: ["satya", "satya-nayak", "satya-siba-nayak"],
    ogImage: "/og/team-satya.jpg?v=2",
    bio: "Building web, mobile, and dark-store engineering systems at Andes.",
    imgClassName: "object-center",
    imgHoverClassName: "group-hover:scale-[1.03]",
  },
  {
    slug: "saichandan",
    seed: 707,
    src: Saichandan,
    initials: "SG",
    name: "Saichandan Gorli",
    title: "Software Intern",
    shortRole: "Software Intern",
    linkedin: "https://www.linkedin.com/in/saichandan-gorli-5ba638374/",
    aliases: ["saichandan", "chandan", "saichandan-gorli", "sai-chandan"],
    ogImage: "/og/team-saichandan.jpg?v=2",
    bio: "Shipping Android, iOS, and backend features across Andes apps.",
    imgClassName: "object-center",
    imgHoverClassName: "group-hover:scale-[1.03]",
  },
];

export function findTeamMember(rawSlug) {
  const clean = String(rawSlug || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!clean) return null;

  const allMembers = [...TEAM_MEMBERS, ...SOFTWARE_INTERNS];
  const exact = allMembers.find(
    (m) => m.slug === clean || m.aliases.includes(clean)
  );
  if (exact) return exact;

  const compact = clean.replace(/-/g, "");
  return (
    allMembers.find(
      (m) =>
        m.slug === compact ||
        m.aliases.some((a) => a.replace(/-/g, "") === compact) ||
        clean.startsWith(`${m.slug}-`)
    ) || null
  );
}
